-- Cập nhật 3 cho web đang chạy: đơn ghi hình khách chọn, báo khi giá đổi, chặn đơn trùng. Chạy sau cap-nhat-2.sql, trong Supabase > SQL Editor.
-- Không xóa hay sửa đơn hàng đã có. Chạy lại lần nữa cũng không sao.
begin;
alter table orders add column if not exists khoa uuid unique;
create or replace function place_order(o jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare ph text:=public.clean_phone(o->>'phone'); i record; p public.products; s jsonb; sub int:=0; dis int:=0; sh int; oid uuid; ex timestamptz:=now()+interval '30 minutes'; cd text; pc text:=upper(trim(coalesce(o->>'code',''))); begin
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
  for i in select x->>'id' pid,sum((x->>'qty')::int)::int n from jsonb_array_elements(o->'items') x group by 1 order by 1 loop
    select * into p from public.products where id=i.pid and active for update;
    if not found then raise exception 'Có mẫu vừa ngừng bán, bạn tải lại trang giúp shop.'; end if;
    if i.n is null or i.n not between 1 and 99 then raise exception 'Số lượng chưa đúng.'; end if;
    if p.stock is not null and p.stock<i.n then raise exception '% chỉ còn % cái.',p.name,p.stock; end if;
    insert into public.order_items(order_id,product_id,name,price,cost,qty,variant) select oid,p.id,p.name,public.price_of(p),(select cost from public.product_costs where product_id=p.id),sum((x->>'qty')::int)::int,left(trim(coalesce(x->>'variant','')),60) from jsonb_array_elements(o->'items') x where x->>'id'=i.pid group by left(trim(coalesce(x->>'variant','')),60) order by 7;
    sub:=sub+public.price_of(p)*i.n;
  end loop;
  perform public.hold(oid,'Đơn '||cd);
  if pc<>'' then dis:=public.check_code(pc,sub); update public.promos set used=used+1 where code=pc; end if;
  sh:=public.ship_of(s,(select sum(qty)::int from public.order_items where order_id=oid));
  if coalesce((s->>'free_ship_min')::int,0)>0 and sub-dis>=(s->>'free_ship_min')::int then sh:=0; end if;
  if jsonb_typeof(o->'tong')='number' and (o->>'tong')::int<>sub-dis+coalesce(sh,0) then raise exception 'Giá hoặc phí giao vừa đổi. Bạn xem lại tổng tiền rồi bấm đặt lần nữa nhé.'; end if;
  update public.orders set subtotal=sub,discount=dis,ship_fee=sh,promo_code=pc where id=oid;
  insert into public.order_events(order_id,status) values(oid,'moi');
  return jsonb_build_object('code',cd,'total',sub-dis+coalesce(sh,0)); end $$;
create or replace function track_order(c text,p text) returns jsonb language plpgsql security definer set search_path='' as $$ begin perform public.expire_orders(); return (
  select jsonb_build_object('code',o.code,'status',o.status,'created_at',o.created_at,'total',o.total,'left',case when o.status='moi' then greatest(0,extract(epoch from o.expires_at-now()))::int end,'carrier',o.carrier,'tracking',o.tracking,
    'items',(select jsonb_agg(jsonb_build_object('name',name,'qty',qty,'variant',variant) order by id) from public.order_items where order_id=o.id),
    'events',(select jsonb_agg(jsonb_build_object('status',status,'at',at) order by at) from public.order_events where order_id=o.id))
  from public.orders o where o.code=upper(trim(c)) and o.phone=public.clean_phone(p) and o.phone<>''); end $$;
notify pgrst,'reload schema';
commit;
