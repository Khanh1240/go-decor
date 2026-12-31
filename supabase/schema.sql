-- Gỗ Decor 'n more: dán toàn bộ file này vào Supabase > SQL Editor rồi bấm Run (chạy một lần).
-- Trước khi chạy: vào Authentication > Users tạo đúng 1 tài khoản quản trị. File này tự cấp quyền cho tài khoản đó.
do $$ begin if (select count(*) from auth.users)<>1 then raise exception 'Cần đúng 1 tài khoản trong Authentication > Users trước khi chạy file này. Hiện có % tài khoản.',(select count(*) from auth.users); end if; end $$;

create table products(id text primary key check(id ~ '^[a-z0-9-]{1,60}$'), name text not null, price int not null check(price>=0), theme text not null default 'thu', shopee_id text default '', image text default '', stock int check(stock>=0), active boolean not null default true, sort int not null default 0);
create table product_costs(product_id text primary key references products on delete cascade, cost int not null check(cost>=0));
create table promos(id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), name text not null, kind text not null check(kind in('sale','code')), scope text not null default 'all', unit text not null default 'percent' check(unit in('percent','amount')), value int not null check(value>0), min_total int not null default 0, code text not null default '', starts_at timestamptz, ends_at timestamptz, active boolean not null default true, used int not null default 0, check(unit='amount' or value<=100), check(kind='code' or unit='percent'));
create unique index promos_code on promos(code) where code<>'';
create table orders(id uuid primary key default gen_random_uuid(), code text not null unique, created_at timestamptz not null default now(), channel text not null default 'web' check(channel in('web','shopee','zalo','instagram','threads','khac')), status text not null default 'moi' check(status in('moi','chokiem','xacnhan','donggoi','danggiao','hoanthanh','huy','hoan')), customer_name text not null, phone text not null default '', address text not null default '', note text not null default '', admin_note text not null default '', subtotal int not null, discount int not null default 0, ship_fee int, total int generated always as (subtotal-discount+coalesce(ship_fee,0)) stored, promo_code text not null default '', pay_method text not null default 'cod' check(pay_method in('cod','ck','san')), paid boolean not null default false, carrier text not null default '', tracking text not null default '', expires_at timestamptz, held boolean not null default false, updated_at timestamptz not null default clock_timestamp());
create index orders_created on orders(created_at desc); create index orders_phone on orders(phone,created_at); create index orders_updated on orders(updated_at); create index orders_expire on orders(expires_at) where status='moi';
create table order_items(id bigint generated always as identity primary key, order_id uuid not null references orders on delete cascade, product_id text not null, name text not null, price int not null, cost int, qty int not null check(qty between 1 and 999), variant text not null default '');
create index items_order on order_items(order_id);
create table order_events(id bigint generated always as identity primary key, order_id uuid not null references orders on delete cascade, status text not null, at timestamptz not null default clock_timestamp(), note text not null default '');
create index events_order on order_events(order_id);
create table expenses(id uuid primary key default gen_random_uuid(), date date not null, category text not null, amount int not null check(amount>0), note text not null default '');
create table stock_moves(id bigint generated always as identity primary key, product_id text not null, delta int not null, reason text not null default '', at timestamptz not null default now());
create table settings(key text primary key check(key in('public','private')), value jsonb not null);
create table admins(user_id uuid primary key references auth.users on delete cascade);

create function is_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.admins where user_id=auth.uid()) $$;

-- Phân quyền: mọi bảng đều cần quyền quản trị.
do $$ declare t text; begin
  foreach t in array array['products','product_costs','promos','orders','order_items','order_events','expenses','stock_moves','settings','admins'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon',t);
    if t<>'admins' then execute format('grant select,insert,update,delete on public.%I to authenticated',t);
      execute format('create policy quan_tri on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',t); end if;
  end loop; end $$;
-- Khách không đọc bảng nào trực tiếp, chỉ gọi được các hàm mở ở cuối file.

create function price_of(p products) returns int language sql stable security definer set search_path='' as $$
  select case when m.v is null then p.price else (round(p.price*(100-m.v)/100.0/100)*100)::int end from (select max(value) v from public.promos where kind='sale' and active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now()) and scope in('all',p.theme,p.id)) m $$;
create function new_code() returns text language sql volatile set search_path='' as $$ select 'GO'||string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789',1+floor(random()*31)::int,1),'') from generate_series(1,6) $$;
create function clean_phone(s text) returns text language sql immutable set search_path='' as $$ select regexp_replace(regexp_replace(coalesce(s,''),'[^0-9+]','','g'),'^\+?84','0') $$;
create function move_stock(pid text,d int,r text) returns void language plpgsql security definer set search_path='' as $$ begin
  if exists(select 1 from public.products where id=pid and stock+d<0) then raise exception '% chỉ còn % cái.',(select name from public.products where id=pid),(select stock from public.products where id=pid); end if;
  update public.products set stock=stock+d where id=pid and stock is not null;
  if found then insert into public.stock_moves(product_id,delta,reason) values(pid,d,r); end if; end $$;

create function touch() returns trigger language plpgsql set search_path='' as $$ begin new.updated_at:=clock_timestamp(); return new; end $$;
create trigger orders_touch before update on public.orders for each row execute function public.touch();

-- held = đơn đang giữ hàng trong kho. Mọi lần trừ, trả kho của đơn đều đi qua hai hàm này nên không bị trừ hai lần.
create function hold(oid uuid,r text) returns void language plpgsql security definer set search_path='' as $$ declare i record; begin
  if (select held from public.orders where id=oid) then return; end if;
  perform 1 from public.products where id in(select product_id from public.order_items where order_id=oid) order by id for update;
  for i in select product_id,sum(qty)::int n from public.order_items where order_id=oid group by 1 order by 1 loop perform public.move_stock(i.product_id,-i.n,r); end loop;
  update public.orders set held=true where id=oid; end $$;
create function release(oid uuid,r text) returns void language plpgsql security definer set search_path='' as $$ declare i record; begin
  if not (select held from public.orders where id=oid) then return; end if;
  for i in select product_id,sum(qty)::int n from public.order_items where order_id=oid group by 1 order by 1 loop perform public.move_stock(i.product_id,i.n,r); end loop;
  update public.orders set held=false where id=oid; end $$;

-- Đóng đơn quá 30 phút chưa báo chuyển khoản. Tự chạy mỗi khi có người mở web, đặt, tra đơn hoặc mở trang quản trị, nên không cần dịch vụ hẹn giờ.
create function expire_orders() returns void language plpgsql security definer set search_path='' as $$ declare o record; begin
  for o in select id,code from public.orders where status='moi' and expires_at<now() order by id for update skip locked loop
    perform public.release(o.id,'Trả kho, đơn '||o.code);
    update public.orders set status='huy' where id=o.id;
    insert into public.order_events(order_id,status,note) values(o.id,'huy','Quá 30 phút chưa chuyển khoản');
  end loop; end $$;

-- Mọi thứ trang bán hàng cần, gói trong một lần gọi.
create function shop_data() returns jsonb language plpgsql security definer set search_path='' as $$ begin perform public.expire_orders();
  return jsonb_build_object(
    'products',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name,'price',price,'theme',theme,'shopee_id',shopee_id,'image',image,'stock',stock) order by sort),'[]') from public.products where active),
    'promos',(select coalesce(jsonb_agg(jsonb_build_object('name',name,'kind',kind,'scope',scope,'value',value,'active',active,'starts_at',starts_at,'ends_at',ends_at)),'[]') from public.promos where kind='sale' and active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now())),
    'settings',(select value from public.settings where key='public')); end $$;

create function check_code(c text,sub int) returns int language plpgsql stable security definer set search_path='' as $$ declare m public.promos; begin
  select * into m from public.promos where kind='code' and code=upper(trim(c)) and active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now());
  if not found then raise exception 'Mã này không đúng hoặc đã hết hạn.'; end if;
  if sub<m.min_total then raise exception 'Mã này dùng cho đơn từ %đ.',replace(to_char(m.min_total,'FM999,999,999'),',','.'); end if;
  return least(sub,case when m.unit='percent' then (round(sub*m.value/100.0/100)*100)::int else m.value end); end $$;

-- Phí giao theo số phần trong đơn: lấy mức có "from" lớn nhất mà đơn đạt tới, chưa đạt mức nào thì lấy ship_fee.
create function ship_of(s jsonb,n int) returns int language sql immutable set search_path='' as $$
  select coalesce((select (t->>'fee')::int from jsonb_array_elements(case when jsonb_typeof(s->'ship_tiers')='array' and jsonb_typeof(s->'ship_fee')='number' then s->'ship_tiers' else '[]' end) t where n>=(t->>'from')::int order by (t->>'from')::int desc limit 1),(s->>'ship_fee')::int) $$;

-- Khách đặt hàng: giá, giảm giá và phí giao đều tính lại ở máy chủ, không tin số từ trình duyệt.
create function place_order(o jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare ph text:=public.clean_phone(o->>'phone'); i record; p public.products; s jsonb; sub int:=0; dis int:=0; sh int; oid uuid; ex timestamptz:=now()+interval '30 minutes'; cd text; pc text:=upper(trim(coalesce(o->>'code',''))); begin
  perform public.expire_orders();
  select value into s from public.settings where key='public';
  if coalesce(s->'pay'->>'acc','')='' then raise exception 'Shop chưa mở nhận đơn trên web. Bạn nhắn shop giúp nhé.'; end if;
  if length(trim(coalesce(o->>'name',''))) not between 1 and 80 then raise exception 'Bạn chưa nhập tên.'; end if;
  if ph !~ '^0[0-9]{9}$' then raise exception 'Số điện thoại cần đủ 10 số.'; end if;
  if length(trim(coalesce(o->>'address',''))) not between 8 and 300 then raise exception 'Địa chỉ còn thiếu, bạn ghi rõ số nhà, đường, phường.'; end if;
  if jsonb_typeof(o->'items') is distinct from 'array' or jsonb_array_length(o->'items') not between 1 and 50 then raise exception 'Bạn chưa chọn mẫu nào.'; end if;
  if (select count(*) from public.orders where phone=ph and channel='web' and status='moi')>=2 then raise exception 'Số này đang có 2 đơn chờ chuyển khoản. Bạn hoàn tất các đơn đó trước nhé.'; end if;
  if (select count(*) from public.orders where phone=ph and channel='web' and created_at>now()-interval '1 hour')>=5 then raise exception 'Số này vừa đặt nhiều đơn. Bạn nhắn shop giúp nhé.'; end if;
  if (select count(*) from public.orders where channel='web' and created_at>now()-interval '10 minutes')>=60 then raise exception 'Shop đang nhận nhiều đơn, bạn thử lại sau ít phút.'; end if;
  loop cd:=public.new_code(); exit when not exists(select 1 from public.orders where code=cd); end loop;
  insert into public.orders(code,customer_name,phone,address,note,subtotal,pay_method,expires_at) values(cd,trim(o->>'name'),ph,trim(o->>'address'),left(trim(coalesce(o->>'note','')),500),0,'ck',ex) returning id into oid;
  for i in select x->>'id' pid,sum((x->>'qty')::int)::int n from jsonb_array_elements(o->'items') x group by 1 order by 1 loop
    select * into p from public.products where id=i.pid and active for update;
    if not found then raise exception 'Có mẫu vừa ngừng bán, bạn tải lại trang giúp shop.'; end if;
    if i.n is null or i.n not between 1 and 99 then raise exception 'Số lượng chưa đúng.'; end if;
    if p.stock is not null and p.stock<i.n then raise exception '% chỉ còn % cái.',p.name,p.stock; end if;
    insert into public.order_items(order_id,product_id,name,price,cost,qty) values(oid,p.id,p.name,public.price_of(p),(select cost from public.product_costs where product_id=p.id),i.n);
    sub:=sub+public.price_of(p)*i.n;
  end loop;
  perform public.hold(oid,'Đơn '||cd);
  if pc<>'' then dis:=public.check_code(pc,sub); update public.promos set used=used+1 where code=pc; end if;
  sh:=public.ship_of(s,(select sum(qty)::int from public.order_items where order_id=oid));
  if coalesce((s->>'free_ship_min')::int,0)>0 and sub-dis>=(s->>'free_ship_min')::int then sh:=0; end if;
  update public.orders set subtotal=sub,discount=dis,ship_fee=sh,promo_code=pc where id=oid;
  insert into public.order_events(order_id,status) values(oid,'moi');
  return jsonb_build_object('code',cd,'total',sub-dis+coalesce(sh,0)); end $$;

-- Khách tra đơn: cần đúng cả mã đơn và số điện thoại. Không trả về địa chỉ hay ghi chú nội bộ.
create function track_order(c text,p text) returns jsonb language plpgsql security definer set search_path='' as $$ begin perform public.expire_orders(); return (
  select jsonb_build_object('code',o.code,'status',o.status,'created_at',o.created_at,'total',o.total,'left',case when o.status='moi' then greatest(0,extract(epoch from o.expires_at-now()))::int end,'carrier',o.carrier,'tracking',o.tracking,
    'items',(select jsonb_agg(jsonb_build_object('name',name,'qty',qty)) from public.order_items where order_id=o.id),
    'events',(select jsonb_agg(jsonb_build_object('status',status,'at',at) order by at) from public.order_events where order_id=o.id))
  from public.orders o where o.code=upper(trim(c)) and o.phone=public.clean_phone(p) and o.phone<>''); end $$;

-- Khách bấm "Tôi đã chuyển khoản": đơn ngừng đếm giờ, chờ shop xem ngân hàng.
-- Bấm trễ trong 24 giờ vẫn nhận, vì tiền có thể đã chuyển. Hết hàng thì đơn vẫn hiện cho shop xử lý.
create function claim_paid(c text,p text) returns void language plpgsql security definer set search_path='' as $$ declare o public.orders; late boolean; n text:='Khách báo đã chuyển khoản'; begin
  select * into o from public.orders where code=upper(trim(c)) and phone=public.clean_phone(p) and phone<>'' and channel='web' for update;
  if not found then raise exception 'Không thấy đơn này.'; end if;
  if o.status not in('moi','huy') then return; end if;
  late:=o.status='huy';
  if late and (o.expires_at is null or now()<o.expires_at or o.expires_at<now()-interval '24 hours' or exists(select 1 from public.order_events where order_id=o.id and status='chokiem')) then raise exception 'Đơn này đã đóng. Nếu bạn đã chuyển tiền, nhắn shop kèm mã đơn nhé.'; end if;
  if late then n:=n||', sau khi đơn đã đóng'; begin perform public.hold(o.id,'Mở lại đơn '||o.code); exception when raise_exception then n:=n||'. Kho không đủ hàng'; end; end if;
  update public.orders set status='chokiem' where id=o.id;
  insert into public.order_events(order_id,status,note) values(o.id,'chokiem',n); end $$;

create function need_admin() returns void language plpgsql stable set search_path='' as $$ begin if not public.is_admin() then raise exception 'Bạn cần đăng nhập quản trị.'; end if; end $$;
create function adjust_stock(pid text,delta int,reason text) returns void language plpgsql security definer set search_path='' as $$ declare s int; begin perform public.need_admin();
  select coalesce(stock,0) into s from public.products where id=pid for update; if s+delta<0 then raise exception 'Số xuất lớn hơn số đang có.'; end if;
  update public.products set stock=s where id=pid; perform public.move_stock(pid,delta,reason); end $$;
create function create_order(o jsonb) returns void language plpgsql security definer set search_path='' as $$ declare oid uuid; cd text:=upper(trim(coalesce(o->>'code',''))); i jsonb; begin perform public.need_admin();
  if cd='' then cd:=public.new_code(); end if; if exists(select 1 from public.orders where code=cd) then raise exception 'Mã đơn này đã có.'; end if;
  insert into public.orders(code,created_at,channel,status,customer_name,phone,address,note,admin_note,subtotal,discount,ship_fee,pay_method,paid,carrier,tracking) values(cd,coalesce((o->>'created_at')::timestamptz,now()),o->>'channel',o->>'status',o->>'customer_name',o->>'phone',o->>'address',o->>'note',o->>'admin_note',(o->>'subtotal')::int,(o->>'discount')::int,(o->>'ship_fee')::int,o->>'pay_method',(o->>'paid')::boolean,o->>'carrier',o->>'tracking') returning id into oid;
  for i in select * from jsonb_array_elements(o->'items') loop
    insert into public.order_items(order_id,product_id,name,price,cost,qty) values(oid,i->>'product_id',i->>'name',(i->>'price')::int,(i->>'cost')::int,(i->>'qty')::int);
  end loop;
  if o->>'status' not in('huy','hoan') then perform public.hold(oid,'Đơn '||cd); end if;
  insert into public.order_events(order_id,status,note) values(oid,o->>'status','Tạo ở trang quản trị'); end $$;
-- Hủy thì trả hàng về kho. Hoàn thì không tự cộng kho: shop kiểm hàng xong nhập kho bằng tay.
create function set_status(oid uuid,st text,n text) returns void language plpgsql security definer set search_path='' as $$ declare o public.orders; begin perform public.need_admin();
  select * into o from public.orders where id=oid for update; if not found or o.status=st then return; end if;
  if st='huy' then perform public.release(oid,'Trả kho, đơn '||o.code); elsif st<>'hoan' then perform public.hold(oid,'Đơn '||o.code); end if;
  update public.orders set status=st,expires_at=case when st='moi' and channel='web' then now()+interval '30 minutes' else expires_at end,
    paid=paid or st='hoanthanh' or (channel='web' and st in('xacnhan','donggoi','danggiao')) where id=oid;
  insert into public.order_events(order_id,status,note) values(oid,st,coalesce(n,'')); end $$;
create function delete_order(oid uuid) returns void language plpgsql security definer set search_path='' as $$ declare o public.orders; begin perform public.need_admin();
  select * into o from public.orders where id=oid for update; if not found then return; end if;
  if o.status<>'hoan' then perform public.release(oid,'Xóa đơn '||o.code); end if;
  delete from public.orders where id=oid; end $$;

-- Trang quản trị hỏi định kỳ: chỉ trả về đơn vừa thay đổi, không tải lại tất cả.
create function admin_sync(since timestamptz) returns jsonb language plpgsql security definer set search_path='' as $$ begin perform public.need_admin(); perform public.expire_orders();
  return jsonb_build_object('now',clock_timestamp(),'orders',(select coalesce(jsonb_agg(to_jsonb(o)||jsonb_build_object(
    'items',(select coalesce(jsonb_agg(to_jsonb(i)),'[]') from public.order_items i where i.order_id=o.id),
    'events',(select coalesce(jsonb_agg(to_jsonb(e) order by e.at),'[]') from public.order_events e where e.order_id=o.id))),'[]')
    from public.orders o where o.updated_at>=since-interval '10 seconds')); end $$;

-- Khôi phục từ file sao lưu. Đơn đã có thì giữ nguyên, chỉ thêm phần thiếu.
create function restore_data(d jsonb) returns int language plpgsql security definer set search_path='' as $$ declare o jsonb; oid uuid; n int:=0; begin perform public.need_admin();
  insert into public.products select * from jsonb_populate_recordset(null::public.products,coalesce(d->'products','[]')) on conflict(id) do update set name=excluded.name,price=excluded.price,theme=excluded.theme,shopee_id=excluded.shopee_id,image=excluded.image,stock=excluded.stock,active=excluded.active,sort=excluded.sort;
  insert into public.product_costs select key,value::int from jsonb_each_text(coalesce(d->'costs','{}')) where exists(select 1 from public.products where id=key) on conflict(product_id) do update set cost=excluded.cost;
  insert into public.promos select * from jsonb_populate_recordset(null::public.promos,coalesce(d->'promos','[]')) on conflict do nothing;
  insert into public.expenses select * from jsonb_populate_recordset(null::public.expenses,coalesce(d->'expenses','[]')) on conflict do nothing;
  insert into public.settings select key,value from jsonb_each(coalesce(d->'settings','{}')) where key in('public','private') on conflict(key) do update set value=excluded.value;
  for o in select * from jsonb_array_elements(coalesce(d->'orders','[]')) loop
    insert into public.orders(id,code,created_at,channel,status,customer_name,phone,address,note,admin_note,subtotal,discount,ship_fee,promo_code,pay_method,paid,carrier,tracking,expires_at,held)
      select r.id,r.code,r.created_at,r.channel,r.status,r.customer_name,r.phone,r.address,r.note,r.admin_note,r.subtotal,r.discount,r.ship_fee,r.promo_code,r.pay_method,r.paid,r.carrier,r.tracking,r.expires_at,r.held from jsonb_populate_record(null::public.orders,o) r on conflict do nothing returning id into oid;
    if found then n:=n+1;
      insert into public.order_items(order_id,product_id,name,price,cost,qty,variant) select oid,r.product_id,r.name,r.price,r.cost,r.qty,r.variant from jsonb_populate_recordset(null::public.order_items,o->'items') r;
      insert into public.order_events(order_id,status,at,note) select oid,r.status,r.at,r.note from jsonb_populate_recordset(null::public.order_events,o->'events') r;
    end if; end loop; return n; end $$;

-- Tin nhắn giữa khách và shop. Khách giữ một mã bí mật (token) trong trình duyệt, chỉ đọc được đúng cuộc chat của mã đó.
create table chats(id uuid primary key default gen_random_uuid(), token uuid not null unique default gen_random_uuid(), name text not null, phone text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default clock_timestamp(), last_who text not null default 'khach', last_body text not null default '', unread int not null default 0);
create index chats_updated on chats(updated_at desc); create index chats_created on chats(created_at);
create table chat_msgs(id bigint generated always as identity primary key, chat_id uuid not null references chats on delete cascade, who text not null check(who in('khach','shop')), body text not null check(length(body) between 1 and 1000), at timestamptz not null default clock_timestamp());
create index chat_msgs_chat on chat_msgs(chat_id,id); create index chat_msgs_at on chat_msgs(at);
do $$ declare t text; begin foreach t in array array['chats','chat_msgs'] loop
  execute format('alter table public.%I enable row level security',t); execute format('revoke all on public.%I from anon,authenticated',t);
  execute format('grant select,delete on public.%I to authenticated',t);
  execute format('create policy quan_tri on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',t); end loop; end $$;

create function chat_poll(t uuid,since bigint) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('name',c.name,'msgs',(select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'who',m.who,'body',m.body,'at',m.at) order by m.id),'[]') from (select * from public.chat_msgs where chat_id=c.id and id>coalesce(since,0) order by id desc limit 200) m)) from public.chats c where c.token=t $$;
-- Chưa có mã thì mở cuộc chat mới. Mã không còn (shop đã xóa) thì trả về null.
create function chat_send(t uuid,nm text,ph text,b text,since bigint) returns jsonb language plpgsql security definer set search_path='' as $$ declare c public.chats; p text:=''; begin
  b:=trim(coalesce(b,'')); if b='' then raise exception 'Bạn chưa nhập tin nhắn.'; end if; if length(b)>1000 then raise exception 'Tin nhắn dài quá 1000 ký tự, bạn tách ra giúp nhé.'; end if;
  if (select count(*) from public.chat_msgs where who='khach' and at>now()-interval '10 minutes')>=300 or (select count(*) from public.chat_msgs where who='khach' and at>now()-interval '1 day')>=3000 then raise exception 'Shop đang nhận nhiều tin nhắn, bạn thử lại sau ít phút.'; end if;
  if t is null then
    if length(trim(coalesce(nm,''))) not between 1 and 80 then raise exception 'Bạn chưa nhập tên.'; end if;
    if trim(coalesce(ph,''))<>'' then p:=public.clean_phone(ph); if p !~ '^0[0-9]{9}$' then raise exception 'Số điện thoại cần đủ 10 số.'; end if; end if;
    if (select count(*) from public.chats where created_at>now()-interval '10 minutes')>=40 then raise exception 'Shop đang nhận nhiều tin nhắn, bạn thử lại sau ít phút.'; end if;
    insert into public.chats(name,phone) values(trim(nm),p) returning * into c;
  else select * into c from public.chats where token=t for update; if not found then return null; end if;
    if (select count(*) from public.chat_msgs where chat_id=c.id and who='khach' and at>now()-interval '5 minutes')>=20 then raise exception 'Bạn nhắn hơi nhanh, chờ vài phút rồi gửi tiếp nhé.'; end if;
  end if;
  insert into public.chat_msgs(chat_id,who,body) values(c.id,'khach',b);
  update public.chats set updated_at=clock_timestamp(),last_who='khach',last_body=left(b,120),unread=unread+1 where id=c.id;
  return public.chat_poll(c.token,since)||jsonb_build_object('token',c.token); end $$;
create function chat_reply(cid uuid,b text) returns void language plpgsql security definer set search_path='' as $$ begin perform public.need_admin();
  b:=trim(coalesce(b,'')); if length(b) not between 1 and 1000 then raise exception 'Tin nhắn cần từ 1 đến 1000 ký tự.'; end if;
  perform 1 from public.chats where id=cid for update; if not found then raise exception 'Cuộc chat này đã bị xóa.'; end if;
  insert into public.chat_msgs(chat_id,who,body) values(cid,'shop',b);
  update public.chats set updated_at=clock_timestamp(),last_who='shop',last_body=left(b,120) where id=cid; end $$;
-- Chỉ đánh dấu đã đọc tới tin shop đang thấy, tin khách gửi sau đó vẫn tính là chưa đọc.
create function chat_read(cid uuid,upto bigint) returns void language plpgsql security definer set search_path='' as $$ begin perform public.need_admin();
  perform 1 from public.chats where id=cid for update;
  update public.chats set updated_at=clock_timestamp(),unread=(select count(*) from public.chat_msgs where chat_id=cid and who='khach' and id>upto) where id=cid; end $$;

-- Hàm nội bộ không cho gọi từ ngoài.
revoke execute on all functions in schema public from public,anon,authenticated;
grant execute on function shop_data(),check_code(text,int),place_order(jsonb),track_order(text,text),claim_paid(text,text),chat_poll(uuid,bigint),chat_send(uuid,text,text,text,bigint),is_admin() to anon,authenticated;
grant execute on function adjust_stock(text,int,text),create_order(jsonb),set_status(uuid,text,text),delete_order(uuid),admin_sync(timestamptz),restore_data(jsonb),chat_reply(uuid,text),chat_read(uuid,bigint),need_admin() to authenticated;

-- Người quản trị
insert into admins select id from auth.users;

-- Kho ảnh sản phẩm
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('products','products',true,2097152,array['image/webp']);
create policy anh_quan_tri on storage.objects for all to authenticated using (bucket_id='products' and (select public.is_admin())) with check (bucket_id='products' and (select public.is_admin()));

insert into settings values('public','{"links":{"shopee":"https://shopee.vn/tiemgodecor.since2026"},"ship_fee":14000,"ship_tiers":[{"from":11,"fee":20000},{"from":20,"fee":25000}]}'),('private','{}');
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
