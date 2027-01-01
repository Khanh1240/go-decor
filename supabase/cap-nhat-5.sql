-- Cập nhật 5 cho web đang chạy: đơn có ngày giao đã hẹn với khách. Chạy sau cap-nhat-4.sql, trong Supabase > SQL Editor.
-- Không xóa hay sửa đơn hàng, sản phẩm đã có. Chạy lại lần nữa cũng không sao.
begin;
alter table orders add column if not exists ngay_giao date;
create or replace function create_order(o jsonb) returns void language plpgsql security definer set search_path='' as $$ declare oid uuid; cd text:=upper(trim(coalesce(o->>'code',''))); i jsonb; begin perform public.need_admin();
  if cd='' then cd:=public.new_code(); end if; if exists(select 1 from public.orders where code=cd) then raise exception 'Mã đơn này đã có.'; end if;
  insert into public.orders(code,created_at,channel,status,customer_name,phone,address,note,admin_note,subtotal,discount,ship_fee,pay_method,paid,carrier,tracking,ngay_giao) values(cd,coalesce((o->>'created_at')::timestamptz,now()),o->>'channel',o->>'status',o->>'customer_name',o->>'phone',o->>'address',o->>'note',o->>'admin_note',(o->>'subtotal')::int,(o->>'discount')::int,(o->>'ship_fee')::int,o->>'pay_method',(o->>'paid')::boolean,o->>'carrier',o->>'tracking',nullif(o->>'ngay_giao','')::date) returning id into oid;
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
    insert into public.orders(id,code,created_at,channel,status,customer_name,phone,address,note,admin_note,subtotal,discount,ship_fee,promo_code,pay_method,paid,carrier,tracking,expires_at,held,ngay_giao)
      select r.id,r.code,r.created_at,r.channel,r.status,r.customer_name,r.phone,r.address,r.note,r.admin_note,r.subtotal,r.discount,r.ship_fee,r.promo_code,r.pay_method,r.paid,r.carrier,r.tracking,r.expires_at,r.held,r.ngay_giao from jsonb_populate_record(null::public.orders,o) r on conflict do nothing returning id into oid;
    if found then n:=n+1;
      insert into public.order_items(order_id,product_id,name,price,cost,qty,variant,sku_id,kho_sku) select oid,r.product_id,r.name,r.price,r.cost,r.qty,coalesce(r.variant,''),r.sku_id,coalesce(r.kho_sku,false) from jsonb_populate_recordset(null::public.order_items,o->'items') r;
      insert into public.order_events(order_id,status,at,note) select oid,r.status,r.at,r.note from jsonb_populate_recordset(null::public.order_events,o->'events') r;
    end if; end loop; return n; end $$;
notify pgrst,'reload schema';
commit;
