-- Cập nhật 4 cho web đang chạy: mỗi sản phẩm có nhiều SKU, mỗi SKU có hình, giá và tồn kho riêng. Chạy sau cap-nhat-3.sql, trong Supabase > SQL Editor.
-- Không xóa hay sửa đơn hàng, sản phẩm đã có. Chạy lại lần nữa cũng không sao.
begin;
-- SKU: từng hình của một sản phẩm. image là ảnh mặt trước đã nắn thẳng. price, stock để trống thì theo giá và kho chung của sản phẩm.
create table if not exists skus(id uuid primary key default gen_random_uuid(), product_id text not null references products on delete cascade, name text not null check(length(trim(name)) between 1 and 60), name_en text not null default '', code text not null default '', shape text not null default 'tron' check(shape in('tron','vuong','khac')), image text not null, price int check(price>0), stock int check(stock>=0), active boolean not null default true, sort int not null default 0, unique(product_id,name));
alter table order_items add column if not exists sku_id uuid, add column if not exists kho_sku boolean not null default false;
alter table stock_moves add column if not exists sku_id uuid, add column if not exists variant text not null default '';
alter table skus enable row level security; revoke all on skus from anon; grant select,insert,update,delete on skus to authenticated;
drop policy if exists quan_tri on skus; create policy quan_tri on skus for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create or replace function price_sku(p products,k skus) returns int language sql stable security definer set search_path='' as $$ select public.price_of(jsonb_populate_record(p,case when k.price is null then '{}' else jsonb_build_object('price',k.price) end)) $$;
create or replace function move_sku(sid uuid,d int,r text) returns void language plpgsql security definer set search_path='' as $$ declare k public.skus; begin
  select * into k from public.skus where id=sid for update; if not found or k.stock is null then return; end if;
  if k.stock+d<0 then raise exception '% chỉ còn % cái.',(select name from public.products where id=k.product_id)||', '||k.name,k.stock; end if;
  update public.skus set stock=stock+d where id=sid;
  insert into public.stock_moves(product_id,sku_id,variant,delta,reason) values(k.product_id,sid,k.name,d,r); end $$;
create or replace function hold(oid uuid,r text) returns void language plpgsql security definer set search_path='' as $$ declare i record; begin
  if (select held from public.orders where id=oid) then return; end if;
  perform 1 from public.products where id in(select product_id from public.order_items where order_id=oid) order by id for update;
  perform 1 from public.skus where id in(select sku_id from public.order_items where order_id=oid) order by id for update;
  update public.order_items x set kho_sku=exists(select 1 from public.skus k where k.id=x.sku_id and k.stock is not null) where order_id=oid;
  for i in select product_id,case when kho_sku then sku_id end sid,sum(qty)::int n from public.order_items where order_id=oid group by 1,2 order by 1,2 loop
    if i.sid is null then perform public.move_stock(i.product_id,-i.n,r); else perform public.move_sku(i.sid,-i.n,r); end if; end loop;
  update public.orders set held=true where id=oid; end $$;
create or replace function release(oid uuid,r text) returns void language plpgsql security definer set search_path='' as $$ declare i record; begin
  if not (select held from public.orders where id=oid) then return; end if;
  for i in select product_id,case when kho_sku then sku_id end sid,sum(qty)::int n from public.order_items where order_id=oid group by 1,2 order by 1,2 loop
    if i.sid is null then perform public.move_stock(i.product_id,i.n,r); else perform public.move_sku(i.sid,i.n,r); end if; end loop;
  update public.orders set held=false where id=oid; end $$;
create or replace function shop_data() returns jsonb language plpgsql security definer set search_path='' as $$ begin perform public.expire_orders();
  return jsonb_build_object(
    'products',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name,'price',price,'theme',theme,'shopee_id',shopee_id,'image',image,'stock',stock,'skus',(select coalesce(jsonb_agg(jsonb_build_object('id',k.id,'name',k.name,'name_en',k.name_en,'code',k.code,'shape',k.shape,'image',k.image,'price',k.price,'stock',k.stock,'active',k.active) order by k.sort,k.name),'[]') from public.skus k where k.product_id=p.id)) order by sort),'[]') from public.products p where active),
    'promos',(select coalesce(jsonb_agg(jsonb_build_object('name',name,'kind',kind,'scope',scope,'value',value,'active',active,'starts_at',starts_at,'ends_at',ends_at)),'[]') from public.promos where kind='sale' and active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now())),
    'settings',(select value from public.settings where key='public')); end $$;
create or replace function place_order(o jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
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
    gia:=public.price_sku(p,k);
    insert into public.order_items(order_id,product_id,name,price,cost,qty,variant,sku_id) values(oid,p.id,p.name,gia,(select cost from public.product_costs where product_id=p.id),i.n,i.vr,k.id);
    sub:=sub+gia*i.n;
  end loop;
  perform public.hold(oid,'Đơn '||cd);
  if pc<>'' then dis:=public.check_code(pc,sub); update public.promos set used=used+1 where code=pc; end if;
  sh:=public.ship_of(s,(select sum(qty)::int from public.order_items where order_id=oid));
  if coalesce((s->>'free_ship_min')::int,0)>0 and sub-dis>=(s->>'free_ship_min')::int then sh:=0; end if;
  if jsonb_typeof(o->'tong')='number' and (o->>'tong')::int<>sub-dis+coalesce(sh,0) then raise exception 'Giá hoặc phí giao vừa đổi. Bạn xem lại tổng tiền rồi bấm đặt lần nữa nhé.'; end if;
  update public.orders set subtotal=sub,discount=dis,ship_fee=sh,promo_code=pc where id=oid;
  insert into public.order_events(order_id,status) values(oid,'moi');
  return jsonb_build_object('code',cd,'total',sub-dis+coalesce(sh,0)); end $$;
create or replace function create_order(o jsonb) returns void language plpgsql security definer set search_path='' as $$ declare oid uuid; cd text:=upper(trim(coalesce(o->>'code',''))); i jsonb; begin perform public.need_admin();
  if cd='' then cd:=public.new_code(); end if; if exists(select 1 from public.orders where code=cd) then raise exception 'Mã đơn này đã có.'; end if;
  insert into public.orders(code,created_at,channel,status,customer_name,phone,address,note,admin_note,subtotal,discount,ship_fee,pay_method,paid,carrier,tracking) values(cd,coalesce((o->>'created_at')::timestamptz,now()),o->>'channel',o->>'status',o->>'customer_name',o->>'phone',o->>'address',o->>'note',o->>'admin_note',(o->>'subtotal')::int,(o->>'discount')::int,(o->>'ship_fee')::int,o->>'pay_method',(o->>'paid')::boolean,o->>'carrier',o->>'tracking') returning id into oid;
  for i in select * from jsonb_array_elements(o->'items') loop
    insert into public.order_items(order_id,product_id,name,price,cost,qty,variant,sku_id) values(oid,i->>'product_id',i->>'name',(i->>'price')::int,(i->>'cost')::int,(i->>'qty')::int,coalesce(i->>'variant',''),(select id from public.skus where product_id=i->>'product_id' and name=i->>'variant'));
  end loop;
  if o->>'status' not in('huy','hoan') then perform public.hold(oid,'Đơn '||cd); end if;
  insert into public.order_events(order_id,status,note) values(oid,o->>'status','Tạo ở trang quản trị'); end $$;
create or replace function restore_data(d jsonb) returns int language plpgsql security definer set search_path='' as $$ declare o jsonb; oid uuid; n int:=0; begin perform public.need_admin();
  insert into public.products select * from jsonb_populate_recordset(null::public.products,coalesce(d->'products','[]')) on conflict(id) do update set name=excluded.name,price=excluded.price,theme=excluded.theme,shopee_id=excluded.shopee_id,image=excluded.image,stock=excluded.stock,active=excluded.active,sort=excluded.sort;
  for o in select * from jsonb_array_elements(coalesce(d->'skus','[]')) loop
    insert into public.skus select k.* from jsonb_populate_record(null::public.skus,o) k where exists(select 1 from public.products where id=k.product_id) and not exists(select 1 from public.skus x where x.product_id=k.product_id and x.name=k.name and x.id<>k.id)
      on conflict(id) do update set name=excluded.name,name_en=excluded.name_en,code=excluded.code,shape=excluded.shape,image=excluded.image,price=excluded.price,stock=excluded.stock,active=excluded.active,sort=excluded.sort; end loop;
  insert into public.product_costs select key,value::int from jsonb_each_text(coalesce(d->'costs','{}')) where exists(select 1 from public.products where id=key) on conflict(product_id) do update set cost=excluded.cost;
  insert into public.promos select * from jsonb_populate_recordset(null::public.promos,coalesce(d->'promos','[]')) on conflict do nothing;
  insert into public.expenses select * from jsonb_populate_recordset(null::public.expenses,coalesce(d->'expenses','[]')) on conflict do nothing;
  insert into public.settings select key,value from jsonb_each(coalesce(d->'settings','{}')) where key in('public','private','chat') on conflict(key) do update set value=excluded.value;
  for o in select * from jsonb_array_elements(coalesce(d->'orders','[]')) loop
    insert into public.orders(id,code,created_at,channel,status,customer_name,phone,address,note,admin_note,subtotal,discount,ship_fee,promo_code,pay_method,paid,carrier,tracking,expires_at,held)
      select r.id,r.code,r.created_at,r.channel,r.status,r.customer_name,r.phone,r.address,r.note,r.admin_note,r.subtotal,r.discount,r.ship_fee,r.promo_code,r.pay_method,r.paid,r.carrier,r.tracking,r.expires_at,r.held from jsonb_populate_record(null::public.orders,o) r on conflict do nothing returning id into oid;
    if found then n:=n+1;
      insert into public.order_items(order_id,product_id,name,price,cost,qty,variant,sku_id,kho_sku) select oid,r.product_id,r.name,r.price,r.cost,r.qty,coalesce(r.variant,''),r.sku_id,coalesce(r.kho_sku,false) from jsonb_populate_recordset(null::public.order_items,o->'items') r;
      insert into public.order_events(order_id,status,at,note) select oid,r.status,r.at,r.note from jsonb_populate_recordset(null::public.order_events,o->'events') r;
    end if; end loop; return n; end $$;
revoke all on function price_sku(products,skus),move_sku(uuid,int,text) from public,anon,authenticated;
notify pgrst,'reload schema';
commit;
