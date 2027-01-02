-- Gỗ Decor 'n more: dán toàn bộ file này vào Supabase > SQL Editor rồi bấm Run (chạy một lần).
-- Trước khi chạy: vào Authentication > Users tạo đúng 1 tài khoản quản trị. File này tự cấp quyền cho tài khoản đó.
do $$ begin if (select count(*) from auth.users)<>1 then raise exception 'Cần đúng 1 tài khoản trong Authentication > Users trước khi chạy file này. Hiện có % tài khoản.',(select count(*) from auth.users); end if; end $$;

create table products(id text primary key check(id ~ '^[a-z0-9-]{1,60}$'), name text not null, price int not null check(price>=0), theme text not null default 'thu', shopee_id text default '', image text default '', stock int check(stock>=0), active boolean not null default true, sort int not null default 0);
-- SKU: từng hình của một sản phẩm. image là ảnh mặt trước đã nắn thẳng. price, stock để trống thì theo giá và kho chung của sản phẩm.
create table skus(id uuid primary key default gen_random_uuid(), product_id text not null references products on delete cascade, name text not null check(length(trim(name)) between 1 and 60), name_en text not null default '', code text not null default '', shape text not null default 'tron' check(shape in('tron','vuong','lucgiac','lucdung','khac')), image text not null, price int check(price>0), stock int check(stock>=0), active boolean not null default true, sort int not null default 0, unique(product_id,name));
create table product_costs(product_id text primary key references products on delete cascade, cost int not null check(cost>=0));
create table promos(id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), name text not null, kind text not null check(kind in('sale','code')), scope text not null default 'all', unit text not null default 'percent' check(unit in('percent','amount')), value int not null check(value>0), min_total int not null default 0, code text not null default '', starts_at timestamptz, ends_at timestamptz, active boolean not null default true, used int not null default 0, check(unit='amount' or value<=100), check(kind='code' or unit='percent'));
create unique index promos_code on promos(code) where code<>'';
create table orders(id uuid primary key default gen_random_uuid(), code text not null unique, created_at timestamptz not null default now(), channel text not null default 'web' check(channel in('web','shopee','zalo','instagram','threads','khac')), status text not null default 'moi' check(status in('moi','chokiem','xacnhan','donggoi','danggiao','hoanthanh','huy','hoan')), customer_name text not null, phone text not null default '', address text not null default '', note text not null default '', admin_note text not null default '', subtotal int not null, discount int not null default 0, ship_fee int, total int generated always as (subtotal-discount+coalesce(ship_fee,0)) stored, promo_code text not null default '', pay_method text not null default 'cod' check(pay_method in('cod','ck','san')), paid boolean not null default false, carrier text not null default '', tracking text not null default '', expires_at timestamptz, held boolean not null default false, ngay_giao date, updated_at timestamptz not null default clock_timestamp());
-- khoa: mã của một lần bấm đặt, gửi lại vì rớt mạng thì không tạo đơn thứ hai.
alter table orders add column khoa uuid unique;
create index orders_created on orders(created_at desc); create index orders_phone on orders(phone,created_at); create index orders_updated on orders(updated_at); create index orders_expire on orders(expires_at) where status='moi';
create table order_items(id bigint generated always as identity primary key, order_id uuid not null references orders on delete cascade, product_id text not null, name text not null, price int not null, cost int, qty int not null check(qty between 1 and 999), variant text not null default '', sku_id uuid, kho_sku boolean not null default false);
-- kho_sku: dòng này đã trừ kho riêng của SKU, lúc trả hàng thì trả về đúng chỗ đó.
create index items_order on order_items(order_id);
create table order_events(id bigint generated always as identity primary key, order_id uuid not null references orders on delete cascade, status text not null, at timestamptz not null default clock_timestamp(), note text not null default '');
create index events_order on order_events(order_id);
create table expenses(id uuid primary key default gen_random_uuid(), date date not null, category text not null, amount int not null check(amount>0), note text not null default '');
create table stock_moves(id bigint generated always as identity primary key, product_id text not null, delta int not null, reason text not null default '', at timestamptz not null default now(), sku_id uuid, variant text not null default '');
create table settings(key text primary key check(key in('public','private','chat')), value jsonb not null);
create table admins(user_id uuid primary key references auth.users on delete cascade);

-- Tài khoản đang đăng nhập đã bật mã 2 bước chưa
create function co_ma2() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from auth.mfa_factors where user_id=auth.uid() and status='verified') $$;
-- Đã bật mã 2 bước thì phiên đăng nhập phải qua bước nhập mã mới được tính là quản trị. Mọi bảng và hàm quản trị đều hỏi qua hàm này.
create function is_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.admins where user_id=auth.uid()) and (coalesce(auth.jwt()->>'aal','')='aal2' or not public.co_ma2()) $$;
-- Vừa nhập mã trong 2 phút qua
create function ma_moi() returns boolean language sql stable set search_path='' as $$ select exists(select 1 from jsonb_array_elements(case when jsonb_typeof(auth.jwt()->'amr')='array' then auth.jwt()->'amr' else '[]' end) a where a->>'method' like '%totp%' and to_timestamp((a->>'timestamp')::numeric)>now()-interval '2 minutes') $$;

-- Phân quyền: mọi bảng đều cần quyền quản trị.
do $$ declare t text; begin
  foreach t in array array['products','skus','product_costs','promos','orders','order_items','order_events','expenses','stock_moves','settings','admins'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon',t);
    if t<>'admins' then execute format('grant select,insert,update,delete on public.%I to authenticated',t);
      execute format('create policy quan_tri on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',t); end if;
  end loop; end $$;
-- Khách không đọc bảng nào trực tiếp, chỉ gọi được các hàm mở ở cuối file.

-- Giới hạn số lần theo từng mạng, để một người không phá được cả shop. Chỉ lưu mã băm của địa chỉ mạng, tự xóa sau 1 ngày.
create table luot(viec text not null, ai text not null, at timestamptz not null default now());
create index luot_dem on luot(viec,ai,at); create index luot_at on luot(at);
alter table luot enable row level security; revoke all on luot from anon,authenticated;
-- cf-connecting-ip do Cloudflare của Supabase ghi, khách không tự đặt được. Không đọc được địa chỉ thì bỏ qua giới hạn này, các giới hạn chung vẫn chạy.
create function nguoi_goi() returns text language plpgsql stable set search_path='' as $$ declare h jsonb; i inet; begin
  h:=nullif(current_setting('request.headers',true),'')::jsonb; i:=trim(coalesce(h->>'cf-connecting-ip',split_part(h->>'x-forwarded-for',',',1)))::inet;
  if family(i)=6 then i:=network(set_masklen(i,64)); end if; return left(md5(i::text),16); exception when others then return null; end $$;
create function qua_luot(v text,n int,k interval) returns boolean language plpgsql security definer set search_path='' as $$ declare a text:=public.nguoi_goi(); begin
  if a is null then return false; end if; perform pg_advisory_xact_lock(hashtext(v||a)); return (select count(*) from public.luot where viec=v and ai=a and at>now()-k)>=n; end $$;
create function ghi_luot(v text) returns void language plpgsql security definer set search_path='' as $$ declare a text:=public.nguoi_goi(); begin
  delete from public.luot where at<now()-interval '1 day'; if a is not null then insert into public.luot(viec,ai) values(v,a); end if; end $$;
-- Báo lỗi cho khách mà vẫn giữ lại lượt vừa đếm. raise exception thì lượt đếm cũng bị hủy theo.
create function bao_loi(m text) returns jsonb language plpgsql set search_path='' as $$ begin perform set_config('response.status','400',true); return jsonb_build_object('message',m); end $$;

create function price_of(p products) returns int language sql stable security definer set search_path='' as $$
  select case when m.v is null then p.price else (round(p.price*(100-m.v)/100.0/100)*100)::int end from (select max(value) v from public.promos where kind='sale' and active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now()) and scope in('all',p.theme,p.id)) m $$;
create function price_sku(p products,k skus) returns int language sql stable security definer set search_path='' as $$ select public.price_of(jsonb_populate_record(p,case when k.price is null then '{}' else jsonb_build_object('price',k.price) end)) $$;
create function new_code() returns text language sql volatile set search_path='' as $$ select 'GO'||string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789',1+get_byte(b,i)%31,1),'') from (select uuid_send(gen_random_uuid()) b offset 0) x,generate_series(0,5) i $$;
create function clean_phone(s text) returns text language sql immutable set search_path='' as $$ select regexp_replace(regexp_replace(coalesce(s,''),'[^0-9+]','','g'),'^\+?84','0') $$;
create function move_stock(pid text,d int,r text) returns void language plpgsql security definer set search_path='' as $$ begin
  if exists(select 1 from public.products where id=pid and stock+d<0) then raise exception '% chỉ còn % cái.',(select name from public.products where id=pid),(select stock from public.products where id=pid); end if;
  update public.products set stock=stock+d where id=pid and stock is not null;
  if found then insert into public.stock_moves(product_id,delta,reason) values(pid,d,r); end if; end $$;

create function move_sku(sid uuid,d int,r text) returns void language plpgsql security definer set search_path='' as $$ declare k public.skus; begin
  select * into k from public.skus where id=sid for update; if not found or k.stock is null then return; end if;
  if k.stock+d<0 then raise exception '% chỉ còn % cái.',(select name from public.products where id=k.product_id)||', '||k.name,k.stock; end if;
  update public.skus set stock=stock+d where id=sid;
  insert into public.stock_moves(product_id,sku_id,variant,delta,reason) values(k.product_id,sid,k.name,d,r); end $$;

create function touch() returns trigger language plpgsql set search_path='' as $$ begin new.updated_at:=clock_timestamp(); return new; end $$;
create trigger orders_touch before update on public.orders for each row execute function public.touch();

-- held = đơn đang giữ hàng trong kho. Mọi lần trừ, trả kho của đơn đều đi qua hai hàm này nên không bị trừ hai lần.
create function hold(oid uuid,r text) returns void language plpgsql security definer set search_path='' as $$ declare i record; begin
  if (select held from public.orders where id=oid) then return; end if;
  perform 1 from public.products where id in(select product_id from public.order_items where order_id=oid) order by id for update;
  perform 1 from public.skus where id in(select sku_id from public.order_items where order_id=oid) order by id for update;
  update public.order_items x set kho_sku=exists(select 1 from public.skus k where k.id=x.sku_id and k.stock is not null) where order_id=oid;
  for i in select product_id,case when kho_sku then sku_id end sid,sum(qty)::int n from public.order_items where order_id=oid group by 1,2 order by 1,2 loop
    if i.sid is null then perform public.move_stock(i.product_id,-i.n,r); else perform public.move_sku(i.sid,-i.n,r); end if; end loop;
  update public.orders set held=true where id=oid; end $$;
create function release(oid uuid,r text) returns void language plpgsql security definer set search_path='' as $$ declare i record; begin
  if not (select held from public.orders where id=oid) then return; end if;
  for i in select product_id,case when kho_sku then sku_id end sid,sum(qty)::int n from public.order_items where order_id=oid group by 1,2 order by 1,2 loop
    if i.sid is null then perform public.move_stock(i.product_id,i.n,r); else perform public.move_sku(i.sid,i.n,r); end if; end loop;
  update public.orders set held=false where id=oid; end $$;

-- Đóng đơn quá 30 phút chưa báo chuyển khoản. Tự chạy mỗi khi có người mở web, đặt, tra đơn hoặc mở trang quản trị, nên không cần dịch vụ hẹn giờ.
-- Tự xóa thông tin khách sau 12 tháng, như trang Chính sách bảo mật. Mỗi ngày dọn một lần, lúc có người mở web.
create table don_dep(mot boolean primary key default true check(mot), ngay date not null default '2000-01-01');
insert into don_dep default values;
alter table don_dep enable row level security; revoke all on don_dep from anon,authenticated;
create function don_thong_tin_cu() returns void language plpgsql security definer set search_path='' as $$ declare o record; begin
  for o in select d.id from public.orders d where d.status in('hoanthanh','huy','hoan') and d.customer_name<>'Đã xóa thông tin'
      and coalesce((select max(e.at) from public.order_events e where e.order_id=d.id and e.status=d.status),d.updated_at)<now()-interval '12 months' loop
    update public.orders set customer_name='Đã xóa thông tin',phone='',address='',note='',admin_note='',tracking='' where id=o.id;
    update public.order_events set note='' where order_id=o.id and note<>'';
  end loop;
  delete from public.chats c where coalesce((select max(m.at) from public.chat_msgs m where m.chat_id=c.id),c.created_at)<now()-interval '12 months';
  delete from public.luot where at<now()-interval '1 day'; end $$;
create function expire_orders() returns void language plpgsql security definer set search_path='' as $$ declare o record; begin
  for o in select id,code from public.orders where status='moi' and expires_at<now() order by id for update skip locked loop
    perform public.release(o.id,'Trả kho, đơn '||o.code);
    update public.orders set status='huy' where id=o.id;
    insert into public.order_events(order_id,status,note) values(o.id,'huy','Quá 30 phút chưa chuyển khoản');
  end loop;
  -- Dọn thông tin cũ mỗi ngày một lần. Dọn lỗi thì web vẫn bán bình thường, lần mở sau thử lại.
  if exists(select 1 from public.don_dep where ngay<current_date) then
    begin update public.don_dep set ngay=current_date where ngay<current_date; if found then perform public.don_thong_tin_cu(); end if;
    exception when others then raise warning 'Chưa dọn được thông tin cũ: %',sqlerrm; end;
  end if; end $$;

-- Mọi thứ trang bán hàng cần, gói trong một lần gọi.
create function shop_data() returns jsonb language plpgsql security definer set search_path='' as $$ begin perform public.expire_orders();
  return jsonb_build_object(
    'products',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name,'price',price,'theme',theme,'shopee_id',shopee_id,'image',image,'stock',stock,'skus',(select coalesce(jsonb_agg(jsonb_build_object('id',k.id,'name',k.name,'name_en',k.name_en,'code',k.code,'shape',k.shape,'image',k.image,'price',k.price,'stock',k.stock,'active',k.active) order by k.sort,k.name),'[]') from public.skus k where k.product_id=p.id)) order by sort),'[]') from public.products p where active),
    'promos',(select coalesce(jsonb_agg(jsonb_build_object('name',name,'kind',kind,'scope',scope,'value',value,'active',active,'starts_at',starts_at,'ends_at',ends_at)),'[]') from public.promos where kind='sale' and active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now())),
    'settings',(select value from public.settings where key='public')); end $$;

create function giam_ma(c text,sub int) returns int language plpgsql stable security definer set search_path='' as $$ declare m public.promos; begin
  select * into m from public.promos where kind='code' and code=upper(trim(c)) and active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now());
  if not found then raise exception 'Mã này không đúng hoặc đã hết hạn.'; end if;
  if sub<m.min_total then raise exception 'Mã này dùng cho đơn từ %đ.',replace(to_char(m.min_total,'FM999,999,999'),',','.'); end if;
  return least(sub,case when m.unit='percent' then (round(sub*m.value/100.0/100)*100)::int else m.value end); end $$;

create function co_ma(c text) returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.promos where kind='code' and code=upper(trim(c)) and active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now())) $$;
-- Khách thử mã: sai 15 lần trong 1 giờ thì phải chờ, để không dò được mã giảm giá.
create function check_code(c text,sub int) returns jsonb language plpgsql security definer set search_path='' as $$ begin
  if public.qua_luot('ma',15,interval '1 hour') then raise exception 'Bạn thử mã sai nhiều lần quá, chờ khoảng 1 giờ rồi thử lại nhé.'; end if;
  if not public.co_ma(c) then perform public.ghi_luot('ma'); return public.bao_loi('Mã này không đúng hoặc đã hết hạn.'); end if;
  return to_jsonb(public.giam_ma(c,sub)); end $$;

-- Phí giao theo số phần trong đơn: lấy mức có "from" lớn nhất mà đơn đạt tới, chưa đạt mức nào thì lấy ship_fee.
create function ship_of(s jsonb,n int) returns int language sql immutable set search_path='' as $$
  select coalesce((select (t->>'fee')::int from jsonb_array_elements(case when jsonb_typeof(s->'ship_tiers')='array' and jsonb_typeof(s->'ship_fee')='number' then s->'ship_tiers' else '[]' end) t where n>=(t->>'from')::int order by (t->>'from')::int desc limit 1),(s->>'ship_fee')::int) $$;

-- Khách đặt hàng: giá, giảm giá và phí giao đều tính lại ở máy chủ, không tin số từ trình duyệt.
create function place_order(o jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare ph text:=public.clean_phone(o->>'phone'); i record; p public.products; k public.skus; s jsonb; gia int; sub int:=0; dis int:=0; sh int; oid uuid; ex timestamptz:=now()+interval '30 minutes'; cd text; pc text:=upper(trim(coalesce(o->>'code',''))); begin
  if coalesce(o->>'khoa','')<>'' then select code,total into i from public.orders where khoa=(o->>'khoa')::uuid; if found then return jsonb_build_object('code',i.code,'total',i.total); end if; end if;
  perform public.expire_orders();
  select value into s from public.settings where key='public';
  if jsonb_typeof(s->'ship_fee') is distinct from 'number' then raise exception 'Shop chưa cài phí giao nên web tạm chưa nhận đơn. Bạn nhắn shop giúp nhé.'; end if;
  if coalesce(s->'pay'->>'acc','')='' then raise exception 'Shop chưa mở nhận đơn trên web. Bạn nhắn shop giúp nhé.'; end if;
  if length(trim(coalesce(o->>'name',''))) not between 1 and 80 then raise exception 'Bạn chưa nhập tên.'; end if;
  if ph !~ '^0[0-9]{9}$' then raise exception 'Số điện thoại cần đủ 10 số.'; end if;
  if length(trim(coalesce(o->>'address',''))) not between 8 and 300 then raise exception 'Địa chỉ còn thiếu, bạn ghi rõ số nhà, đường, phường.'; end if;
  if jsonb_typeof(o->'items') is distinct from 'array' or jsonb_array_length(o->'items') not between 1 and 50 then raise exception 'Bạn chưa chọn mẫu nào.'; end if;
  if (select count(*) from public.orders where phone=ph and channel='web' and status='moi')>=2 then raise exception 'Số này đang có 2 đơn chờ chuyển khoản. Bạn hoàn tất các đơn đó trước nhé.'; end if;
  if (select count(*) from public.orders where phone=ph and channel='web' and created_at>now()-interval '1 hour')>=5 then raise exception 'Số này vừa đặt nhiều đơn. Bạn nhắn shop giúp nhé.'; end if;
  if (select count(*) from public.orders where channel='web' and created_at>now()-interval '10 minutes')>=60 then raise exception 'Shop đang nhận nhiều đơn, bạn thử lại sau ít phút.'; end if;
  if public.qua_luot('don',10,interval '30 minutes') then raise exception 'Mạng của bạn vừa đặt nhiều đơn. Bạn chờ ít phút hoặc nhắn shop giúp nhé.'; end if;
  if pc<>'' then if public.qua_luot('ma',15,interval '1 hour') then raise exception 'Bạn thử mã sai nhiều lần quá, chờ khoảng 1 giờ rồi thử lại nhé.'; end if;
    if not public.co_ma(pc) then perform public.ghi_luot('ma'); return public.bao_loi('Mã này không đúng hoặc đã hết hạn.'); end if; end if;
  perform public.ghi_luot('don');
  loop cd:=public.new_code(); exit when not exists(select 1 from public.orders where code=cd); end loop;
  insert into public.orders(khoa,code,customer_name,phone,address,note,subtotal,pay_method,expires_at) values(nullif(o->>'khoa','')::uuid,cd,trim(o->>'name'),ph,trim(o->>'address'),left(trim(coalesce(o->>'note','')),500),0,'ck',ex) returning id into oid;
  -- Khóa theo đúng thứ tự của hold() để hai đơn cùng lúc không chờ nhau
  perform 1 from public.products where id in(select x->>'id' from jsonb_array_elements(o->'items') x) order by id for update;
  for i in select x->>'id' pid,left(trim(coalesce(x->>'variant','')),60) vr,sum((x->>'qty')::int)::int n,bool_or((x->>'qty')::int<1) am from jsonb_array_elements(o->'items') x group by 1,2 order by 1,2 loop
    select * into p from public.products where id=i.pid and active;
    if not found then raise exception 'Có mẫu vừa ngừng bán, bạn tải lại trang giúp shop.'; end if;
    if i.n is null or i.am or i.n not between 1 and 99 then raise exception 'Số lượng chưa đúng.'; end if;
    select * into k from public.skus where product_id=p.id and name=i.vr;
    if k.id is not null and not k.active then raise exception '%, hình % vừa ngừng bán, bạn tải lại trang giúp shop.',p.name,k.name; end if;
    -- Tên gần giống một SKU (khác hoa thường, dấu, khoảng trắng, chữ nhìn giống) mà không trùng hẳn: không nhận, vì sẽ bị tính theo giá chung.
    if k.id is null and i.vr<>'' and (i.vr ~ '[^ -\u024F\u0300-\u036F\u1E00-\u1EFF\u2010-\u2027]' or exists(select 1 from public.skus x where x.product_id=p.id and public.bo_dau(x.name)=public.bo_dau(i.vr))) then raise exception 'Mẫu % vừa đổi, bạn tải lại trang rồi chọn lại giúp shop.',p.name; end if;
    gia:=public.price_sku(p,k);
    insert into public.order_items(order_id,product_id,name,price,cost,qty,variant,sku_id) values(oid,p.id,p.name,gia,(select cost from public.product_costs where product_id=p.id),i.n,i.vr,k.id);
    sub:=sub+gia*i.n;
  end loop;
  perform public.hold(oid,'Đơn '||cd);
  if pc<>'' then dis:=public.giam_ma(pc,sub); update public.promos set used=used+1 where code=pc; end if;
  sh:=public.ship_of(s,(select sum(qty)::int from public.order_items where order_id=oid));
  if coalesce((s->>'free_ship_min')::int,0)>0 and sub-dis>=(s->>'free_ship_min')::int then sh:=0; end if;
  if jsonb_typeof(o->'tong')='number' and (o->>'tong')::int<>sub-dis+coalesce(sh,0) then raise exception 'Giá hoặc phí giao vừa đổi. Bạn xem lại tổng tiền rồi bấm đặt lần nữa nhé.'; end if;
  update public.orders set subtotal=sub,discount=dis,ship_fee=sh,promo_code=pc where id=oid;
  insert into public.order_events(order_id,status) values(oid,'moi');
  return jsonb_build_object('code',cd,'total',sub-dis+coalesce(sh,0)); end $$;

-- Khách tra đơn: cần đúng cả mã đơn và số điện thoại. Không trả về địa chỉ hay ghi chú nội bộ.
create function track_order(c text,p text) returns jsonb language plpgsql security definer set search_path='' as $$ declare r jsonb; begin perform public.expire_orders();
  if public.qua_luot('tra',30,interval '1 hour') then raise exception 'Bạn nhập sai nhiều lần quá, chờ khoảng 1 giờ rồi thử lại, hoặc nhắn shop giúp nhé.'; end if;
  r:=(select jsonb_build_object('code',o.code,'status',o.status,'created_at',o.created_at,'total',o.total,'left',case when o.status='moi' then greatest(0,extract(epoch from o.expires_at-now()))::int end,'carrier',o.carrier,'tracking',o.tracking,
    'items',(select jsonb_agg(jsonb_build_object('name',name,'qty',qty,'variant',variant) order by id) from public.order_items where order_id=o.id),
    'events',(select jsonb_agg(jsonb_build_object('status',status,'at',at) order by at) from public.order_events where order_id=o.id))
  from public.orders o where o.code=upper(trim(c)) and o.phone=public.clean_phone(p) and o.phone<>'');
  if r is null then perform public.ghi_luot('tra'); end if; return r; end $$;

-- Khách bấm "Tôi đã chuyển khoản": đơn ngừng đếm giờ, chờ shop xem ngân hàng.
-- Bấm trễ trong 24 giờ vẫn nhận, vì tiền có thể đã chuyển. Hết hàng thì đơn vẫn hiện cho shop xử lý.
create function claim_paid(c text,p text) returns jsonb language plpgsql security definer set search_path='' as $$ declare o public.orders; late boolean; n text:='Khách báo đã chuyển khoản'; begin
  if public.qua_luot('tra',30,interval '1 hour') then raise exception 'Bạn nhập sai nhiều lần quá, chờ khoảng 1 giờ rồi thử lại, hoặc nhắn shop giúp nhé.'; end if;
  select * into o from public.orders where code=upper(trim(c)) and phone=public.clean_phone(p) and phone<>'' and channel='web' for update;
  if not found then perform public.ghi_luot('tra'); return public.bao_loi('Không thấy đơn này.'); end if;
  if o.status not in('moi','huy') then return null; end if;
  late:=o.status='huy';
  if late and (o.expires_at is null or now()<o.expires_at or o.expires_at<now()-interval '24 hours' or exists(select 1 from public.order_events where order_id=o.id and status='chokiem')) then raise exception 'Đơn này đã đóng. Nếu bạn đã chuyển tiền, nhắn shop kèm mã đơn nhé.'; end if;
  if late then n:=n||', sau khi đơn đã đóng'; begin perform public.hold(o.id,'Mở lại đơn '||o.code); exception when raise_exception then n:=n||'. Kho không đủ hàng'; end; end if;
  update public.orders set status='chokiem' where id=o.id;
  insert into public.order_events(order_id,status,note) values(o.id,'chokiem',n); return null; end $$;

create function need_admin() returns void language plpgsql stable set search_path='' as $$ begin if not public.is_admin() then raise exception 'Bạn cần đăng nhập quản trị.'; end if; end $$;
-- Nhập, xuất kho. delta âm là xuất, delta null là ngừng đếm.
create function adjust_stock(pid text,delta int,reason text) returns void language plpgsql security definer set search_path='' as $$ declare s int; begin perform public.need_admin();
  select stock into s from public.products where id=pid for update; if not found then raise exception 'Không thấy sản phẩm này.'; end if;
  if delta is null then
    if s is not null then update public.products set stock=null where id=pid; insert into public.stock_moves(product_id,delta,reason) values(pid,-s,coalesce(adjust_stock.reason,'')); end if; return; end if;
  if coalesce(s,0)+delta<0 then raise exception 'Số xuất lớn hơn số đang có.'; end if;
  update public.products set stock=coalesce(s,0) where id=pid; perform public.move_stock(pid,delta,coalesce(adjust_stock.reason,'')); end $$;
create function adjust_sku(sid uuid,delta int,reason text) returns void language plpgsql security definer set search_path='' as $$ declare k public.skus; begin perform public.need_admin();
  select * into k from public.skus where id=sid for update; if not found then raise exception 'Không thấy SKU này.'; end if;
  if delta is null then
    if k.stock is not null then update public.skus set stock=null where id=sid; insert into public.stock_moves(product_id,sku_id,variant,delta,reason) values(k.product_id,sid,k.name,-k.stock,coalesce(adjust_sku.reason,'')); end if; return; end if;
  if coalesce(k.stock,0)+delta<0 then raise exception 'Số xuất lớn hơn số đang có.'; end if;
  update public.skus set stock=coalesce(k.stock,0) where id=sid; perform public.move_sku(sid,delta,coalesce(adjust_sku.reason,'')); end $$;
create function create_order(o jsonb) returns void language plpgsql security definer set search_path='' as $$ declare oid uuid; cd text:=upper(trim(coalesce(o->>'code',''))); i jsonb; begin perform public.need_admin();
  if cd='' then cd:=public.new_code(); end if; if exists(select 1 from public.orders where code=cd) then raise exception 'Mã đơn này đã có.'; end if;
  insert into public.orders(code,created_at,channel,status,customer_name,phone,address,note,admin_note,subtotal,discount,ship_fee,pay_method,paid,carrier,tracking,ngay_giao) values(cd,coalesce((o->>'created_at')::timestamptz,now()),o->>'channel',o->>'status',o->>'customer_name',o->>'phone',o->>'address',o->>'note',o->>'admin_note',(o->>'subtotal')::int,(o->>'discount')::int,(o->>'ship_fee')::int,o->>'pay_method',(o->>'paid')::boolean,o->>'carrier',o->>'tracking',nullif(o->>'ngay_giao','')::date) returning id into oid;
  for i in select * from jsonb_array_elements(o->'items') loop
    insert into public.order_items(order_id,product_id,name,price,cost,qty,variant,sku_id) values(oid,i->>'product_id',i->>'name',(i->>'price')::int,(i->>'cost')::int,(i->>'qty')::int,coalesce(i->>'variant',''),(select id from public.skus where product_id=i->>'product_id' and name=i->>'variant'));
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
  for o in select * from jsonb_array_elements(coalesce(d->'skus','[]')) loop
    insert into public.skus select k.* from jsonb_populate_record(null::public.skus,o) k where exists(select 1 from public.products where id=k.product_id) and not exists(select 1 from public.skus x where x.product_id=k.product_id and x.name=k.name and x.id<>k.id)
      on conflict(id) do update set name=excluded.name,name_en=excluded.name_en,code=excluded.code,shape=excluded.shape,image=excluded.image,price=excluded.price,stock=excluded.stock,active=excluded.active,sort=excluded.sort; end loop;
  insert into public.product_costs select key,value::int from jsonb_each_text(coalesce(d->'costs','{}')) where exists(select 1 from public.products where id=key) on conflict(product_id) do update set cost=excluded.cost;
  insert into public.promos select * from jsonb_populate_recordset(null::public.promos,coalesce(d->'promos','[]')) on conflict do nothing;
  insert into public.expenses select * from jsonb_populate_recordset(null::public.expenses,coalesce(d->'expenses','[]')) on conflict do nothing;
  insert into public.settings select key,value from jsonb_each(coalesce(d->'settings','{}')) where key in('public','private','chat') on conflict(key) do update set value=excluded.value;
  for o in select * from jsonb_array_elements(coalesce(d->'orders','[]')) loop
    insert into public.orders(id,code,created_at,channel,status,customer_name,phone,address,note,admin_note,subtotal,discount,ship_fee,promo_code,pay_method,paid,carrier,tracking,expires_at,held,ngay_giao)
      select r.id,r.code,r.created_at,r.channel,r.status,r.customer_name,r.phone,r.address,r.note,r.admin_note,r.subtotal,r.discount,r.ship_fee,r.promo_code,r.pay_method,r.paid,r.carrier,r.tracking,r.expires_at,r.held,r.ngay_giao from jsonb_populate_record(null::public.orders,o) r on conflict do nothing returning id into oid;
    if found then n:=n+1;
      insert into public.order_items(order_id,product_id,name,price,cost,qty,variant,sku_id,kho_sku) select oid,r.product_id,r.name,r.price,r.cost,r.qty,coalesce(r.variant,''),r.sku_id,coalesce(r.kho_sku,false) from jsonb_populate_recordset(null::public.order_items,o->'items') r;
      insert into public.order_events(order_id,status,at,note) select oid,r.status,r.at,r.note from jsonb_populate_recordset(null::public.order_events,o->'events') r;
    end if; end loop; return n; end $$;

-- Tin nhắn giữa khách và shop. Khách giữ một mã bí mật (token) trong trình duyệt, chỉ đọc được đúng cuộc chat của mã đó.
create table chats(id uuid primary key default gen_random_uuid(), token uuid not null unique default gen_random_uuid(), name text not null, phone text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default clock_timestamp(), last_who text not null default 'khach', last_body text not null default '', unread int not null default 0);
create index chats_updated on chats(updated_at desc); create index chats_created on chats(created_at);
create table chat_msgs(id bigint generated always as identity primary key, chat_id uuid not null references chats on delete cascade, who text not null check(who in('khach','shop')), body text not null default '', at timestamptz not null default clock_timestamp(), img uuid, iw int, ih int, auto text not null default '', constraint chat_msgs_noi_dung check(length(body)<=1000 and (body<>'' or img is not null)));
-- Ảnh trong tin nhắn đã thu nhỏ còn tối đa 160 KB. Không ai đọc thẳng được bảng này, chỉ lấy từng ảnh qua hàm chat_img.
create table chat_imgs(id uuid primary key default gen_random_uuid(), chat_id uuid not null references chats on delete cascade, data bytea not null, mime text not null, bytes int not null, who text not null, at timestamptz not null default now());
create index chat_imgs_chat on chat_imgs(chat_id,at); create index chat_imgs_at on chat_imgs(at); alter table chat_imgs alter column data set storage external;
alter table chat_imgs enable row level security; revoke all on chat_imgs from anon,authenticated;
create index chat_msgs_chat on chat_msgs(chat_id,id); create index chat_msgs_at on chat_msgs(at);
do $$ declare t text; begin foreach t in array array['chats','chat_msgs'] loop
  execute format('alter table public.%I enable row level security',t); execute format('revoke all on public.%I from anon,authenticated',t);
  execute format('grant select,delete on public.%I to authenticated',t);
  execute format('create policy quan_tri on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',t); end loop; end $$;

create function chat_poll(t uuid,since bigint) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('name',c.name,'msgs',(select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'who',m.who,'body',m.body,'at',m.at,'img',m.img,'iw',m.iw,'ih',m.ih,'auto',m.auto<>'') order by m.id),'[]') from (select * from public.chat_msgs where chat_id=c.id and id>coalesce(since,0) order by id desc limit 200) m)) from public.chats c where c.token=t $$;
-- Một ảnh: khách cần đúng mã của cuộc chat có ảnh đó, shop thì cần đăng nhập quản trị.
create function chat_img(t uuid,i uuid) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('mime',g.mime,'d',translate(encode(g.data,'base64'),E'\n','')) from public.chat_imgs g join public.chats c on c.id=g.chat_id where g.id=i and (c.token=t or public.is_admin()) $$;
create function chat_luu_anh(cid uuid,w text,im jsonb) returns uuid language plpgsql security definer set search_path='' as $$ declare d bytea; m text; i uuid; begin
  if length(coalesce(im->>'d',''))>220000 then raise exception 'Ảnh này quá nặng, bạn chọn ảnh khác giúp nhé.'; end if;
  begin d:=decode(coalesce(im->>'d',''),'base64'); exception when others then d:=''; end;
  m:=case when encode(substr(d,1,3),'hex')='ffd8ff' then 'image/jpeg' when encode(substr(d,1,4),'hex')='52494646' and encode(substr(d,9,4),'hex')='57454250' then 'image/webp' end;
  if m is null or length(d)>160000 then raise exception 'Không nhận được ảnh này, bạn chọn ảnh khác giúp nhé.'; end if;
  if w='khach' and ((select count(*) from public.chat_imgs where chat_id=cid and who='khach' and at>now()-interval '1 hour')>=10 or (select count(*) from public.chat_imgs where who='khach' and at>now()-interval '1 day')>=300) then raise exception 'Bạn gửi hơi nhiều ảnh, chờ một lúc rồi gửi tiếp nhé.'; end if;
  if (select coalesce(sum(bytes),0) from public.chat_imgs)>200000000 then raise exception '%',case when w='khach' then 'Shop tạm chưa nhận thêm ảnh, bạn nhắn bằng chữ giúp nhé.' else 'Kho ảnh tin nhắn đã đầy. Bạn xóa bớt ảnh cũ trong phần Trả lời tự động và ảnh.' end; end if;
  insert into public.chat_imgs(chat_id,data,mime,bytes,who) values(cid,d,m,length(d),w) returning id into i; return i; end $$;
-- Bỏ dấu, viết thường, chừa lại chữ và số để so từ khóa.
create function bo_dau(x text) returns text language sql immutable set search_path='' as $$
  select ' '||trim(regexp_replace(replace(lower(regexp_replace(normalize(coalesce(x,''),NFD),'[\u0300-\u036f]','','g')),'đ','d'),'[^a-z0-9]+',' ','g'))||' ' $$;
-- Trả lời tự động theo settings 'chat'. Cài đặt sai thì bỏ qua, không làm hỏng tin của khách.
create function chat_tu_dong(c public.chats,b text,dau boolean) returns void language plpgsql security definer set search_path='' as $$ declare s jsonb; pub jsonb; l jsonb; k text; x text:=public.bo_dau(b); g time:=(now() at time zone 'Asia/Ho_Chi_Minh')::time; m1 time; m2 time; nghi boolean:=false; ra text[]:='{}'; loai text[]:='{}'; phi text; i int; begin
  select value into s from public.settings where key='chat'; if coalesce((s->>'bat')::boolean,false)=false then return; end if;
  select value into pub from public.settings where key='public';
  if coalesce(s->>'mo','')<>'' and coalesce(s->>'dong','')<>'' and trim(coalesce(s->>'ngoai',''))<>'' then m1:=(s->>'mo')::time; m2:=(s->>'dong')::time;
    nghi:=case when m1<m2 then g<m1 or g>=m2 when m1>m2 then g<m1 and g>=m2 else false end; end if;
  if nghi then if not exists(select 1 from public.chat_msgs where chat_id=c.id and auto='ngoai' and at>now()-interval '6 hours') then ra:=ra||(s->>'ngoai'); loai:=loai||'ngoai'::text; end if;
  elsif dau and trim(coalesce(s->>'chao',''))<>'' then ra:=ra||(s->>'chao'); loai:=loai||'chao'::text; end if;
  if trim(x)<>'' then <<tim>> for l in select * from jsonb_array_elements(coalesce(s->'luat','[]')) loop
    for k in select public.bo_dau(u) from unnest(string_to_array(l->>'tu',',')) u loop
      if trim(k)<>'' and trim(coalesce(l->>'tl',''))<>'' and position(k in x)>0 then
        if not exists(select 1 from public.chat_msgs where chat_id=c.id and auto='k'||left(md5(l->>'tl'),8) and at>now()-interval '10 minutes') then ra:=ra||(l->>'tl'); loai:=loai||('k'||left(md5(l->>'tl'),8)); end if;
        exit tim; end if; end loop; end loop; end if;
  select string_agg(case when nx is null then 'từ '||f||' phần' else f||' đến '||(nx-1)||' phần' end||' '||replace(to_char(fee,'FM999,999,990'),',','.')||'đ',', ' order by f) into phi
    from (select f,fee,lead(f) over(order by f) nx from (select 1 f,(pub->>'ship_fee')::int fee union all select (t->>'from')::int,(t->>'fee')::int from jsonb_array_elements(coalesce(pub->'ship_tiers','[]')) t) a where fee is not null) z;
  for i in 1..coalesce(array_length(ra,1),0) loop
    insert into public.chat_msgs(chat_id,who,body,auto) values(c.id,'shop',left(trim(replace(replace(ra[i],'{ten}',c.name),'{phi_giao}',coalesce(phi,'shop báo sau'))),1000),loai[i]); end loop;
  exception when others then null; end $$;
-- Chưa có mã thì mở cuộc chat mới. Mã không còn (shop đã xóa) thì trả về null.
create function chat_send(t uuid,nm text,ph text,b text,since bigint,im jsonb default null) returns jsonb language plpgsql security definer set search_path='' as $$ declare c public.chats; p text:=''; g uuid; begin
  if jsonb_typeof(im)='null' then im:=null; end if;
  b:=trim(coalesce(b,'')); if b='' and im is null then raise exception 'Bạn chưa nhập tin nhắn.'; end if; if length(b)>1000 then raise exception 'Tin nhắn dài quá 1000 ký tự, bạn tách ra giúp nhé.'; end if;
  if (select count(*) from public.chat_msgs where who='khach' and at>now()-interval '10 minutes')>=300 or (select count(*) from public.chat_msgs where who='khach' and at>now()-interval '1 day')>=3000 then raise exception 'Shop đang nhận nhiều tin nhắn, bạn thử lại sau ít phút.'; end if;
  if t is null then
    if length(trim(coalesce(nm,''))) not between 1 and 80 then raise exception 'Bạn chưa nhập tên.'; end if;
    if trim(coalesce(ph,''))<>'' then p:=public.clean_phone(ph); if p !~ '^0[0-9]{9}$' then raise exception 'Số điện thoại cần đủ 10 số.'; end if; end if;
    if (select count(*) from public.chats where created_at>now()-interval '10 minutes')>=40 then raise exception 'Shop đang nhận nhiều tin nhắn, bạn thử lại sau ít phút.'; end if;
    if public.qua_luot('chat',5,interval '10 minutes') then raise exception 'Bạn vừa mở nhiều cuộc chat, chờ ít phút rồi thử lại nhé.'; end if; perform public.ghi_luot('chat');
    insert into public.chats(name,phone) values(trim(nm),p) returning * into c;
  else select * into c from public.chats where token=t for update; if not found then return null; end if;
    if (select count(*) from public.chat_msgs where chat_id=c.id and who='khach' and at>now()-interval '5 minutes')>=20 then raise exception 'Bạn nhắn hơi nhanh, chờ vài phút rồi gửi tiếp nhé.'; end if;
  end if;
  if im is not null then if public.qua_luot('anh',20,interval '1 hour') then raise exception 'Bạn gửi hơi nhiều ảnh, chờ một lúc rồi gửi tiếp nhé.'; end if; perform public.ghi_luot('anh'); g:=public.chat_luu_anh(c.id,'khach',im); end if;
  insert into public.chat_msgs(chat_id,who,body,img,iw,ih) values(c.id,'khach',b,g,case when g is not null then least(4000,greatest(1,(im->>'w')::int)) end,case when g is not null then least(4000,greatest(1,(im->>'h')::int)) end);
  perform public.chat_tu_dong(c,b,t is null);
  update public.chats set updated_at=clock_timestamp(),last_who='khach',last_body=coalesce(nullif(left(b,120),''),'Đã gửi ảnh'),unread=unread+1 where id=c.id;
  return public.chat_poll(c.token,since)||jsonb_build_object('token',c.token); end $$;
create function chat_reply(cid uuid,b text,im jsonb default null) returns void language plpgsql security definer set search_path='' as $$ declare g uuid; begin perform public.need_admin();
  if jsonb_typeof(im)='null' then im:=null; end if;
  b:=trim(coalesce(b,'')); if length(b)>1000 or b='' and im is null then raise exception 'Tin nhắn cần từ 1 đến 1000 ký tự.'; end if;
  perform 1 from public.chats where id=cid for update; if not found then raise exception 'Cuộc chat này đã bị xóa.'; end if;
  if im is not null then g:=public.chat_luu_anh(cid,'shop',im); end if;
  insert into public.chat_msgs(chat_id,who,body,img,iw,ih) values(cid,'shop',b,g,case when g is not null then least(4000,greatest(1,(im->>'w')::int)) end,case when g is not null then least(4000,greatest(1,(im->>'h')::int)) end);
  update public.chats set updated_at=clock_timestamp(),last_who='shop',last_body=coalesce(nullif(left(b,120),''),'Đã gửi ảnh') where id=cid; end $$;
-- Dung lượng ảnh đang dùng. Có xoa thì xóa ảnh cũ hơn số ngày đó trước, tin nhắn chữ vẫn giữ.
create function chat_kho_anh(xoa int default null) returns jsonb language plpgsql security definer set search_path='' as $$ begin perform public.need_admin();
  if xoa is not null then delete from public.chat_imgs where at<now()-make_interval(days=>greatest(1,xoa)); end if;
  return (select jsonb_build_object('n',count(*),'bytes',coalesce(sum(bytes),0),'cu',count(*) filter(where at<now()-interval '90 days')) from public.chat_imgs); end $$;
-- Chỉ đánh dấu đã đọc tới tin shop đang thấy, tin khách gửi sau đó vẫn tính là chưa đọc.
create function chat_read(cid uuid,upto bigint) returns void language plpgsql security definer set search_path='' as $$ begin perform public.need_admin();
  perform 1 from public.chats where id=cid for update;
  update public.chats set updated_at=clock_timestamp(),unread=(select count(*) from public.chat_msgs where chat_id=cid and who='khach' and id>upto) where id=cid; end $$;

-- Nhật ký đổi tài khoản nhận tiền. Trang quản trị chỉ đọc được, không sửa hay xóa được.
create table doi_tk(id bigint generated always as identity primary key, at timestamptz not null default clock_timestamp(), cu jsonb, moi jsonb, ai text not null default '');
alter table doi_tk enable row level security; revoke all on doi_tk from anon,authenticated; grant select on doi_tk to authenticated;
create policy quan_tri on doi_tk for select to authenticated using ((select public.is_admin()));
-- Có máy lấy mã nào mới thêm trong 24 giờ qua không
create function may_moi() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from auth.mfa_factors where user_id=auth.uid() and status='verified' and created_at>now()-interval '24 hours') $$;
create function giu_tk() returns trigger language plpgsql security definer set search_path='' as $$ declare cu jsonb; moi jsonb; begin
  if tg_op<>'INSERT' and old.key='public' then cu:=old.value->'pay'; end if;
  if tg_op<>'DELETE' and new.key='public' then moi:=new.value->'pay'; end if;
  if cu is not distinct from moi then return null; end if;
  if auth.uid() is not null then
    if coalesce(cu->>'acc','')<>'' then
      if not public.co_ma2() then raise exception 'Muốn đổi tài khoản nhận tiền thì phải bật mã 2 bước trước, ở mục Bảo vệ tài khoản.'; end if;
      if public.may_moi() then raise exception 'Mã 2 bước vừa thêm máy mới nên chưa đổi được tài khoản nhận tiền. Bạn chờ đủ 24 giờ từ lúc thêm máy.'; end if;
    end if;
    if public.co_ma2() and not public.ma_moi() then raise exception 'Đổi tài khoản nhận tiền phải nhập mã 2 bước mới. Bạn bấm lưu lại rồi nhập mã.'; end if;
  end if;
  insert into public.doi_tk(cu,moi,ai) values(cu,moi,coalesce(auth.jwt()->>'email','Sửa thẳng trong Supabase')); return null; end $$;
create trigger giu_tk after insert or update or delete on settings for each row execute function giu_tk();

-- Hàm nội bộ không cho gọi từ ngoài.
revoke execute on all functions in schema public from public,anon,authenticated;
grant execute on function shop_data(),check_code(text,int),place_order(jsonb),track_order(text,text),claim_paid(text,text),chat_poll(uuid,bigint),chat_send(uuid,text,text,text,bigint,jsonb),chat_img(uuid,uuid),is_admin() to anon,authenticated;
grant execute on function adjust_stock(text,int,text),adjust_sku(uuid,int,text),create_order(jsonb),set_status(uuid,text,text),delete_order(uuid),admin_sync(timestamptz),restore_data(jsonb),chat_reply(uuid,text,jsonb),chat_read(uuid,bigint),chat_kho_anh(int),need_admin() to authenticated;

-- Bỏ các quyền mặc định không dùng tới. Bảng và hàm tạo thêm sau này mặc định đóng, muốn mở thì phải ghi rõ.
revoke truncate,references,trigger on all tables in schema public from anon,authenticated; revoke all on admins from anon,authenticated;
alter default privileges in schema public revoke all on tables from anon,authenticated;
alter default privileges in schema public revoke execute on functions from anon,authenticated;
alter default privileges revoke execute on functions from public;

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
