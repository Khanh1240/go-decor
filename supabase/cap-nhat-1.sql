-- Cập nhật cho web đang chạy: phí giao theo số phần và khung chat. Dán vào Supabase > SQL Editor rồi bấm Run.
-- Không xóa hay sửa đơn hàng, sản phẩm. Chạy lại lần nữa cũng không mất tin nhắn.
begin;
-- Phí giao theo số phần trong đơn: lấy mức có "from" lớn nhất mà đơn đạt tới, chưa đạt mức nào thì lấy ship_fee.
create or replace function ship_of(s jsonb,n int) returns int language sql immutable set search_path='' as $$
  select coalesce((select (t->>'fee')::int from jsonb_array_elements(case when jsonb_typeof(s->'ship_tiers')='array' and jsonb_typeof(s->'ship_fee')='number' then s->'ship_tiers' else '[]' end) t where n>=(t->>'from')::int order by (t->>'from')::int desc limit 1),(s->>'ship_fee')::int) $$;

create or replace function place_order(o jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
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
update settings set value=value||'{"ship_tiers":[{"from":11,"fee":20000},{"from":20,"fee":25000}]}' where key='public' and not value ? 'ship_tiers';

-- Tin nhắn giữa khách và shop. Khách giữ một mã bí mật (token) trong trình duyệt, chỉ đọc được đúng cuộc chat của mã đó.
create table if not exists chats(id uuid primary key default gen_random_uuid(), token uuid not null unique default gen_random_uuid(), name text not null, phone text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default clock_timestamp(), last_who text not null default 'khach', last_body text not null default '', unread int not null default 0);
create index if not exists chats_updated on chats(updated_at desc); create index if not exists chats_created on chats(created_at);
create table if not exists chat_msgs(id bigint generated always as identity primary key, chat_id uuid not null references chats on delete cascade, who text not null check(who in('khach','shop')), body text not null check(length(body) between 1 and 1000), at timestamptz not null default clock_timestamp());
create index if not exists chat_msgs_chat on chat_msgs(chat_id,id); create index if not exists chat_msgs_at on chat_msgs(at);
do $$ declare t text; begin foreach t in array array['chats','chat_msgs'] loop
  execute format('alter table public.%I enable row level security',t); execute format('revoke all on public.%I from anon,authenticated',t);
  execute format('grant select,delete on public.%I to authenticated',t);
  execute format('drop policy if exists quan_tri on public.%I',t); execute format('create policy quan_tri on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',t); end loop; end $$;

create or replace function chat_poll(t uuid,since bigint) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('name',c.name,'msgs',(select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'who',m.who,'body',m.body,'at',m.at) order by m.id),'[]') from (select * from public.chat_msgs where chat_id=c.id and id>coalesce(since,0) order by id desc limit 200) m)) from public.chats c where c.token=t $$;
-- Chưa có mã thì mở cuộc chat mới. Mã không còn (shop đã xóa) thì trả về null.
create or replace function chat_send(t uuid,nm text,ph text,b text,since bigint) returns jsonb language plpgsql security definer set search_path='' as $$ declare c public.chats; p text:=''; begin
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
create or replace function chat_reply(cid uuid,b text) returns void language plpgsql security definer set search_path='' as $$ begin perform public.need_admin();
  b:=trim(coalesce(b,'')); if length(b) not between 1 and 1000 then raise exception 'Tin nhắn cần từ 1 đến 1000 ký tự.'; end if;
  perform 1 from public.chats where id=cid for update; if not found then raise exception 'Cuộc chat này đã bị xóa.'; end if;
  insert into public.chat_msgs(chat_id,who,body) values(cid,'shop',b);
  update public.chats set updated_at=clock_timestamp(),last_who='shop',last_body=left(b,120) where id=cid; end $$;
-- Chỉ đánh dấu đã đọc tới tin shop đang thấy, tin khách gửi sau đó vẫn tính là chưa đọc.
create or replace function chat_read(cid uuid,upto bigint) returns void language plpgsql security definer set search_path='' as $$ begin perform public.need_admin();
  perform 1 from public.chats where id=cid for update;
  update public.chats set updated_at=clock_timestamp(),unread=(select count(*) from public.chat_msgs where chat_id=cid and who='khach' and id>upto) where id=cid; end $$;

revoke execute on function ship_of(jsonb,int),chat_poll(uuid,bigint),chat_send(uuid,text,text,text,bigint),chat_reply(uuid,text),chat_read(uuid,bigint) from public,anon,authenticated;
grant execute on function chat_poll(uuid,bigint),chat_send(uuid,text,text,text,bigint) to anon,authenticated;
grant execute on function chat_reply(uuid,text),chat_read(uuid,bigint) to authenticated;
notify pgrst,'reload schema';
commit;
