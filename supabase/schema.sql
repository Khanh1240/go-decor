-- Gỗ Decor 'n more: dán toàn bộ file này vào Supabase > SQL Editor rồi bấm Run (chạy một lần).
create table products(id text primary key check(id ~ '^[a-z0-9-]{1,60}$'), name text not null, price int not null check(price>=0), theme text not null default 'thu', shopee_id text default '', image text default '', stock int check(stock>=0), active boolean not null default true, sort int not null default 0);
create table product_costs(product_id text primary key references products on delete cascade, cost int not null check(cost>=0));
create table promos(id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), name text not null, kind text not null check(kind in('sale','code')), scope text not null default 'all', unit text not null default 'percent' check(unit in('percent','amount')), value int not null check(value>0), min_total int not null default 0, code text not null default '', starts_at timestamptz, ends_at timestamptz, active boolean not null default true, used int not null default 0, check(unit='amount' or value<=100), check(kind='code' or unit='percent'));
create unique index promos_code on promos(code) where code<>'';
create table orders(id uuid primary key default gen_random_uuid(), code text not null unique, created_at timestamptz not null default now(), channel text not null default 'web' check(channel in('web','shopee','zalo','instagram','threads','khac')), status text not null default 'moi' check(status in('moi','xacnhan','donggoi','danggiao','hoanthanh','huy','hoan')), customer_name text not null, phone text not null default '', address text not null default '', note text not null default '', admin_note text not null default '', subtotal int not null, discount int not null default 0, ship_fee int, total int generated always as (subtotal-discount+coalesce(ship_fee,0)) stored, promo_code text not null default '', pay_method text not null default 'cod' check(pay_method in('cod','ck','san')), paid boolean not null default false, carrier text not null default '', tracking text not null default '');
create index orders_created on orders(created_at desc); create index orders_phone on orders(phone,created_at);
create table order_items(id bigint generated always as identity primary key, order_id uuid not null references orders on delete cascade, product_id text not null, name text not null, price int not null, cost int, qty int not null check(qty between 1 and 999), variant text not null default '');
create index items_order on order_items(order_id);
create table order_events(id bigint generated always as identity primary key, order_id uuid not null references orders on delete cascade, status text not null, at timestamptz not null default clock_timestamp(), note text not null default '');
create index events_order on order_events(order_id);
create table expenses(id uuid primary key default gen_random_uuid(), date date not null, category text not null, amount int not null check(amount>0), note text not null default '');
create table stock_moves(id bigint generated always as identity primary key, product_id text not null, delta int not null, reason text not null default '', at timestamptz not null default now());
create table settings(key text primary key check(key in('public','private')), value jsonb not null);
create table admins(user_id uuid primary key references auth.users on delete cascade);

create function is_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.admins where user_id=auth.uid()) $$;

-- Phân quyền: khách chỉ đọc sản phẩm đang bán, chương trình giảm tự động và cài đặt công khai. Mọi thứ khác cần quyền quản trị.
do $$ declare t text; begin
  foreach t in array array['products','product_costs','promos','orders','order_items','order_events','expenses','stock_moves','settings','admins'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon',t);
    if t<>'admins' then execute format('grant select,insert,update,delete on public.%I to authenticated',t);
      execute format('create policy quan_tri on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',t); end if;
  end loop; end $$;
grant select on products,promos,settings to anon;
create policy khach_xem on products for select to anon,authenticated using (active);
create policy khach_xem on promos for select to anon,authenticated using (kind='sale' and active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now()));
create policy khach_xem on settings for select to anon,authenticated using (key='public');

create function price_of(p products) returns int language sql stable security definer set search_path='' as $$
  select case when m.v is null then p.price else (round(p.price*(100-m.v)/100.0/100)*100)::int end from (select max(value) v from public.promos where kind='sale' and active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now()) and scope in('all',p.theme,p.id)) m $$;
create function new_code() returns text language sql volatile set search_path='' as $$ select 'GO'||string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789',1+floor(random()*31)::int,1),'') from generate_series(1,6) $$;
create function clean_phone(s text) returns text language sql immutable set search_path='' as $$ select regexp_replace(regexp_replace(coalesce(s,''),'[^0-9+]','','g'),'^\+?84','0') $$;
create function move_stock(pid text,d int,r text) returns void language plpgsql security definer set search_path='' as $$ begin
  update public.products set stock=stock+d where id=pid and stock is not null;
  if found then insert into public.stock_moves(product_id,delta,reason) values(pid,d,r); end if; end $$;

create function check_code(c text,sub int) returns int language plpgsql stable security definer set search_path='' as $$ declare m public.promos; begin
  select * into m from public.promos where kind='code' and code=upper(trim(c)) and active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now());
  if not found then raise exception 'Mã này không đúng hoặc đã hết hạn.'; end if;
  if sub<m.min_total then raise exception 'Mã này dùng cho đơn từ %đ.',replace(to_char(m.min_total,'FM999,999,999'),',','.'); end if;
  return least(sub,case when m.unit='percent' then (round(sub*m.value/100.0/100)*100)::int else m.value end); end $$;

-- Khách đặt hàng: giá, giảm giá và phí giao đều tính lại ở máy chủ, không tin số từ trình duyệt.
create function place_order(o jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare ph text:=public.clean_phone(o->>'phone'); i record; p public.products; s jsonb; sub int:=0; dis int:=0; sh int; oid uuid; cd text; pc text:=upper(trim(coalesce(o->>'code',''))); begin
  if length(trim(coalesce(o->>'name',''))) not between 1 and 80 then raise exception 'Bạn chưa nhập tên.'; end if;
  if ph !~ '^0[0-9]{9}$' then raise exception 'Số điện thoại cần đủ 10 số.'; end if;
  if length(trim(coalesce(o->>'address',''))) not between 8 and 300 then raise exception 'Địa chỉ còn thiếu, bạn ghi rõ số nhà, đường, phường.'; end if;
  if jsonb_typeof(o->'items') is distinct from 'array' or jsonb_array_length(o->'items') not between 1 and 50 then raise exception 'Bạn chưa chọn mẫu nào.'; end if;
  if (select count(*) from public.orders where phone=ph and channel='web' and created_at>now()-interval '1 hour')>=5 then raise exception 'Số này vừa đặt nhiều đơn. Bạn nhắn shop giúp nhé.'; end if;
  if (select count(*) from public.orders where channel='web' and created_at>now()-interval '10 minutes')>=60 then raise exception 'Shop đang nhận nhiều đơn, bạn thử lại sau ít phút.'; end if;
  loop cd:=public.new_code(); exit when not exists(select 1 from public.orders where code=cd); end loop;
  insert into public.orders(code,customer_name,phone,address,note,subtotal,pay_method) values(cd,trim(o->>'name'),ph,trim(o->>'address'),left(trim(coalesce(o->>'note','')),500),0,case when o->>'pay'='ck' then 'ck' else 'cod' end) returning id into oid;
  for i in select x->>'id' pid,sum((x->>'qty')::int)::int n from jsonb_array_elements(o->'items') x group by 1 order by 1 loop
    select * into p from public.products where id=i.pid and active for update;
    if not found then raise exception 'Có mẫu vừa ngừng bán, bạn tải lại trang giúp shop.'; end if;
    if i.n is null or i.n not between 1 and 99 then raise exception 'Số lượng chưa đúng.'; end if;
    if p.stock is not null and p.stock<i.n then raise exception '% chỉ còn % cái.',p.name,p.stock; end if;
    insert into public.order_items(order_id,product_id,name,price,cost,qty) values(oid,p.id,p.name,public.price_of(p),(select cost from public.product_costs where product_id=p.id),i.n);
    sub:=sub+public.price_of(p)*i.n; perform public.move_stock(p.id,-i.n,'Đơn '||cd);
  end loop;
  if pc<>'' then dis:=public.check_code(pc,sub); update public.promos set used=used+1 where code=pc; end if;
  select value into s from public.settings where key='public'; sh:=(s->>'ship_fee')::int;
  if coalesce((s->>'free_ship_min')::int,0)>0 and sub-dis>=(s->>'free_ship_min')::int then sh:=0; end if;
  update public.orders set subtotal=sub,discount=dis,ship_fee=sh,promo_code=pc where id=oid;
  insert into public.order_events(order_id,status) values(oid,'moi');
  return jsonb_build_object('code',cd,'total',sub-dis+coalesce(sh,0),'ship_fee',sh); end $$;

-- Khách tra đơn: cần đúng cả mã đơn và số điện thoại. Không trả về địa chỉ hay ghi chú nội bộ.
create function track_order(c text,p text) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('code',o.code,'status',o.status,'created_at',o.created_at,'total',o.total,'ship_fee',o.ship_fee,'carrier',o.carrier,'tracking',o.tracking,
    'items',(select jsonb_agg(jsonb_build_object('name',name,'qty',qty)) from public.order_items where order_id=o.id),
    'events',(select jsonb_agg(jsonb_build_object('status',status,'at',at) order by at) from public.order_events where order_id=o.id))
  from public.orders o where o.code=upper(trim(c)) and o.phone=public.clean_phone(p) and o.phone<>'' $$;

create function need_admin() returns void language plpgsql stable set search_path='' as $$ begin if not public.is_admin() then raise exception 'Bạn cần đăng nhập quản trị.'; end if; end $$;
create function adjust_stock(pid text,delta int,reason text) returns void language plpgsql security definer set search_path='' as $$ declare s int; begin perform public.need_admin();
  select coalesce(stock,0) into s from public.products where id=pid for update; if s+delta<0 then raise exception 'Số xuất lớn hơn số đang có.'; end if;
  update public.products set stock=s where id=pid; perform public.move_stock(pid,delta,reason); end $$;
create function create_order(o jsonb) returns void language plpgsql security definer set search_path='' as $$ declare oid uuid; cd text:=upper(trim(coalesce(o->>'code',''))); i jsonb; begin perform public.need_admin();
  if cd='' then cd:=public.new_code(); end if; if exists(select 1 from public.orders where code=cd) then raise exception 'Mã đơn này đã có.'; end if;
  insert into public.orders(code,created_at,channel,status,customer_name,phone,address,note,admin_note,subtotal,discount,ship_fee,pay_method,paid,carrier,tracking) values(cd,coalesce((o->>'created_at')::timestamptz,now()),o->>'channel',o->>'status',o->>'customer_name',o->>'phone',o->>'address',o->>'note',o->>'admin_note',(o->>'subtotal')::int,(o->>'discount')::int,(o->>'ship_fee')::int,o->>'pay_method',(o->>'paid')::boolean,o->>'carrier',o->>'tracking') returning id into oid;
  for i in select * from jsonb_array_elements(o->'items') loop
    insert into public.order_items(order_id,product_id,name,price,cost,qty) values(oid,i->>'product_id',i->>'name',(i->>'price')::int,(i->>'cost')::int,(i->>'qty')::int);
    if o->>'status' not in('huy','hoan') then perform public.move_stock(i->>'product_id',-(i->>'qty')::int,'Đơn '||cd); end if; end loop;
  insert into public.order_events(order_id,status,note) values(oid,o->>'status','Tạo ở trang quản trị'); end $$;
create function set_status(oid uuid,st text,n text) returns void language plpgsql security definer set search_path='' as $$ declare o public.orders; i record; b boolean:=st in('huy','hoan'); begin perform public.need_admin();
  select * into o from public.orders where id=oid for update; if not found or o.status=st then return; end if;
  if b<>(o.status in('huy','hoan')) then for i in select * from public.order_items where order_id=oid loop perform public.move_stock(i.product_id,case when b then i.qty else -i.qty end,case when b then 'Trả kho, đơn ' else 'Mở lại đơn ' end||o.code); end loop; end if;
  update public.orders set status=st,paid=paid or st='hoanthanh' where id=oid; insert into public.order_events(order_id,status,note) values(oid,st,n); end $$;
create function delete_order(oid uuid) returns void language plpgsql security definer set search_path='' as $$ declare o public.orders; i record; begin perform public.need_admin();
  select * into o from public.orders where id=oid for update; if not found then return; end if;
  if o.status not in('huy','hoan') then for i in select * from public.order_items where order_id=oid loop perform public.move_stock(i.product_id,i.qty,'Xóa đơn '||o.code); end loop; end if;
  delete from public.orders where id=oid; end $$;

-- Hàm nội bộ không cho gọi từ ngoài.
revoke execute on all functions in schema public from public,anon,authenticated;
grant execute on function check_code(text,int),place_order(jsonb),track_order(text,text),is_admin() to anon,authenticated;
grant execute on function adjust_stock(text,int,text),create_order(jsonb),set_status(uuid,text,text),delete_order(uuid),need_admin() to authenticated;

-- Kho ảnh sản phẩm
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('products','products',true,2097152,array['image/webp']);
create policy anh_quan_tri on storage.objects for all to authenticated using (bucket_id='products' and (select public.is_admin())) with check (bucket_id='products' and (select public.is_admin()));

insert into settings values('public','{"links":{"shopee":"https://shopee.vn/tiemgodecor.since2026"}}'),('private','{}');
insert into products(id,name,price,theme,shopee_id,image,sort) values
('meo-rung','Mèo rừng',59400,'thu','47167621569','img/meo-rung.webp',10),
('meo-tho','Mèo Thỏ bá đạo',59400,'thu','54415757596','img/meo-tho.webp',20),
('little-puppy','Little Puppy',58800,'thu','57765748256','img/little-puppy.webp',30),
('tao-meo','Táo mèo',59400,'thu','53117592434','img/tao-meo.webp',40),
('to-ma-to','Tô ma tô',59800,'an','57768762155','img/to-ma-to.webp',50),
('pastel','Pastel đáng yêu',59400,'hoa','51817567972','img/pastel.webp',60),
('gau-meo','Gấu mèo đen',59400,'thu','50564185778','img/gau-meo.webp',70),
('donut','Bánh donut',58800,'an','42781760981','img/donut.webp',80),
('banh-ngot','Bánh ngọt',59400,'an','44234314042','img/banh-ngot.webp',90),
('cun-vang','Cún vàng vuông',69750,'thu','46067612810','img/cun-vang.webp',100),
('gach-hoa','Gạch hoa',69750,'hoa','57318450282','img/gach-hoa.webp',110),
('starlight','Starlight',59800,'hoa','47465784351','img/starlight.webp',120),
('khuy-ao','Khuy cài áo',58500,'hoa','53818911097','img/khuy-ao.webp',130),
('tao-meo-do','Táo mèo đỏ',59400,'thu','57761100428','img/tao-meo-do.webp',140),
('emoji','Emoji hoạt hình',69750,'thu','50817583433','img/emoji.webp',150),
('tao-apple','Táo Apple',84600,'an','46117587500','img/tao-apple.webp',160),
('be-cuu','Bé Cừu',58800,'thu','46765782801','img/be-cuu.webp',170),
('bien-ca','Biển cả',69750,'hoa','57973906541','img/bien-ca.webp',180),
('animal','Animal Friends',67900,'thu','52567376193','img/animal.webp',190),
('cherry','Cherry ice cream',69750,'an','46822860525','img/cherry.webp',200),
('meo-cung','Mèo cưng',69750,'thu','49523928770','img/meo-cung.webp',210),
('bunny','Thỏ Bunny',58500,'thu','45268924984','img/bunny.webp',220),
('li-xi','Bao lì xì Thỏ Mèo, set 10',24750,'qua','55623673417','img/li-xi.webp',230),
('hop-qua','Hộp quà buộc nơ',8000,'qua','48967283071','img/hop-qua.webp',240);
