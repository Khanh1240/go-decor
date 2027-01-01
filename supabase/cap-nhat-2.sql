-- Cập nhật 2 cho web đang chạy: trả lời tự động và ảnh trong tin nhắn. Chạy sau cap-nhat-1.sql, trong Supabase > SQL Editor.
-- Không xóa hay sửa đơn hàng, sản phẩm, tin nhắn. Chạy lại lần nữa cũng không sao.
begin;
alter table settings drop constraint if exists settings_key_check; alter table settings add constraint settings_key_check check(key in('public','private','chat'));
alter table chat_msgs add column if not exists img uuid, add column if not exists iw int, add column if not exists ih int, add column if not exists auto text not null default '', alter column body set default '';
alter table chat_msgs drop constraint if exists chat_msgs_body_check; alter table chat_msgs drop constraint if exists chat_msgs_noi_dung;
alter table chat_msgs add constraint chat_msgs_noi_dung check(length(body)<=1000 and (body<>'' or img is not null));
-- Ảnh trong tin nhắn đã thu nhỏ còn tối đa 160 KB. Không ai đọc thẳng được bảng này, chỉ lấy từng ảnh qua hàm chat_img.
create table if not exists chat_imgs(id uuid primary key default gen_random_uuid(), chat_id uuid not null references chats on delete cascade, data bytea not null, mime text not null, bytes int not null, who text not null, at timestamptz not null default now());
create index if not exists chat_imgs_chat on chat_imgs(chat_id,at); create index if not exists chat_imgs_at on chat_imgs(at); alter table chat_imgs alter column data set storage external;
alter table chat_imgs enable row level security; revoke all on chat_imgs from anon,authenticated;
drop function if exists chat_send(uuid,text,text,text,bigint); drop function if exists chat_reply(uuid,text);

create or replace function chat_poll(t uuid,since bigint) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('name',c.name,'msgs',(select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'who',m.who,'body',m.body,'at',m.at,'img',m.img,'iw',m.iw,'ih',m.ih,'auto',m.auto<>'') order by m.id),'[]') from (select * from public.chat_msgs where chat_id=c.id and id>coalesce(since,0) order by id desc limit 200) m)) from public.chats c where c.token=t $$;
-- Một ảnh: khách cần đúng mã của cuộc chat có ảnh đó, shop thì cần đăng nhập quản trị.
create or replace function chat_img(t uuid,i uuid) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('mime',g.mime,'d',translate(encode(g.data,'base64'),E'\n','')) from public.chat_imgs g join public.chats c on c.id=g.chat_id where g.id=i and (c.token=t or public.is_admin()) $$;
create or replace function chat_luu_anh(cid uuid,w text,im jsonb) returns uuid language plpgsql security definer set search_path='' as $$ declare d bytea; m text; i uuid; begin
  if length(coalesce(im->>'d',''))>220000 then raise exception 'Ảnh này quá nặng, bạn chọn ảnh khác giúp nhé.'; end if;
  begin d:=decode(coalesce(im->>'d',''),'base64'); exception when others then d:=''; end;
  m:=case when encode(substr(d,1,3),'hex')='ffd8ff' then 'image/jpeg' when encode(substr(d,1,4),'hex')='52494646' and encode(substr(d,9,4),'hex')='57454250' then 'image/webp' end;
  if m is null or length(d)>160000 then raise exception 'Không nhận được ảnh này, bạn chọn ảnh khác giúp nhé.'; end if;
  if w='khach' and ((select count(*) from public.chat_imgs where chat_id=cid and who='khach' and at>now()-interval '1 hour')>=10 or (select count(*) from public.chat_imgs where who='khach' and at>now()-interval '1 day')>=300) then raise exception 'Bạn gửi hơi nhiều ảnh, chờ một lúc rồi gửi tiếp nhé.'; end if;
  if (select coalesce(sum(bytes),0) from public.chat_imgs)>200000000 then raise exception '%',case when w='khach' then 'Shop tạm chưa nhận thêm ảnh, bạn nhắn bằng chữ giúp nhé.' else 'Kho ảnh tin nhắn đã đầy. Bạn xóa bớt ảnh cũ trong phần Trả lời tự động và ảnh.' end; end if;
  insert into public.chat_imgs(chat_id,data,mime,bytes,who) values(cid,d,m,length(d),w) returning id into i; return i; end $$;
-- Bỏ dấu, viết thường, chừa lại chữ và số để so từ khóa.
create or replace function bo_dau(x text) returns text language sql immutable set search_path='' as $$
  select ' '||trim(regexp_replace(replace(lower(regexp_replace(normalize(coalesce(x,''),NFD),'[\u0300-\u036f]','','g')),'đ','d'),'[^a-z0-9]+',' ','g'))||' ' $$;
-- Trả lời tự động theo settings 'chat'. Cài đặt sai thì bỏ qua, không làm hỏng tin của khách.
create or replace function chat_tu_dong(c public.chats,b text,dau boolean) returns void language plpgsql security definer set search_path='' as $$ declare s jsonb; pub jsonb; l jsonb; k text; x text:=public.bo_dau(b); g time:=(now() at time zone 'Asia/Ho_Chi_Minh')::time; m1 time; m2 time; nghi boolean:=false; ra text[]:='{}'; loai text[]:='{}'; phi text; i int; begin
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
create or replace function chat_send(t uuid,nm text,ph text,b text,since bigint,im jsonb default null) returns jsonb language plpgsql security definer set search_path='' as $$ declare c public.chats; p text:=''; g uuid; begin
  if jsonb_typeof(im)='null' then im:=null; end if;
  b:=trim(coalesce(b,'')); if b='' and im is null then raise exception 'Bạn chưa nhập tin nhắn.'; end if; if length(b)>1000 then raise exception 'Tin nhắn dài quá 1000 ký tự, bạn tách ra giúp nhé.'; end if;
  if (select count(*) from public.chat_msgs where who='khach' and at>now()-interval '10 minutes')>=300 or (select count(*) from public.chat_msgs where who='khach' and at>now()-interval '1 day')>=3000 then raise exception 'Shop đang nhận nhiều tin nhắn, bạn thử lại sau ít phút.'; end if;
  if t is null then
    if length(trim(coalesce(nm,''))) not between 1 and 80 then raise exception 'Bạn chưa nhập tên.'; end if;
    if trim(coalesce(ph,''))<>'' then p:=public.clean_phone(ph); if p !~ '^0[0-9]{9}$' then raise exception 'Số điện thoại cần đủ 10 số.'; end if; end if;
    if (select count(*) from public.chats where created_at>now()-interval '10 minutes')>=40 then raise exception 'Shop đang nhận nhiều tin nhắn, bạn thử lại sau ít phút.'; end if;
    insert into public.chats(name,phone) values(trim(nm),p) returning * into c;
  else select * into c from public.chats where token=t for update; if not found then return null; end if;
    if (select count(*) from public.chat_msgs where chat_id=c.id and who='khach' and at>now()-interval '5 minutes')>=20 then raise exception 'Bạn nhắn hơi nhanh, chờ vài phút rồi gửi tiếp nhé.'; end if;
  end if;
  if im is not null then g:=public.chat_luu_anh(c.id,'khach',im); end if;
  insert into public.chat_msgs(chat_id,who,body,img,iw,ih) values(c.id,'khach',b,g,case when g is not null then least(4000,greatest(1,(im->>'w')::int)) end,case when g is not null then least(4000,greatest(1,(im->>'h')::int)) end);
  perform public.chat_tu_dong(c,b,t is null);
  update public.chats set updated_at=clock_timestamp(),last_who='khach',last_body=coalesce(nullif(left(b,120),''),'Đã gửi ảnh'),unread=unread+1 where id=c.id;
  return public.chat_poll(c.token,since)||jsonb_build_object('token',c.token); end $$;
create or replace function chat_reply(cid uuid,b text,im jsonb default null) returns void language plpgsql security definer set search_path='' as $$ declare g uuid; begin perform public.need_admin();
  if jsonb_typeof(im)='null' then im:=null; end if;
  b:=trim(coalesce(b,'')); if length(b)>1000 or b='' and im is null then raise exception 'Tin nhắn cần từ 1 đến 1000 ký tự.'; end if;
  perform 1 from public.chats where id=cid for update; if not found then raise exception 'Cuộc chat này đã bị xóa.'; end if;
  if im is not null then g:=public.chat_luu_anh(cid,'shop',im); end if;
  insert into public.chat_msgs(chat_id,who,body,img,iw,ih) values(cid,'shop',b,g,case when g is not null then least(4000,greatest(1,(im->>'w')::int)) end,case when g is not null then least(4000,greatest(1,(im->>'h')::int)) end);
  update public.chats set updated_at=clock_timestamp(),last_who='shop',last_body=coalesce(nullif(left(b,120),''),'Đã gửi ảnh') where id=cid; end $$;
-- Dung lượng ảnh đang dùng. Có xoa thì xóa ảnh cũ hơn số ngày đó trước, tin nhắn chữ vẫn giữ.
create or replace function chat_kho_anh(xoa int default null) returns jsonb language plpgsql security definer set search_path='' as $$ begin perform public.need_admin();
  if xoa is not null then delete from public.chat_imgs where at<now()-make_interval(days=>greatest(1,xoa)); end if;
  return (select jsonb_build_object('n',count(*),'bytes',coalesce(sum(bytes),0),'cu',count(*) filter(where at<now()-interval '90 days')) from public.chat_imgs); end $$;

create or replace function restore_data(d jsonb) returns int language plpgsql security definer set search_path='' as $$ declare o jsonb; oid uuid; n int:=0; begin perform public.need_admin();
  insert into public.products select * from jsonb_populate_recordset(null::public.products,coalesce(d->'products','[]')) on conflict(id) do update set name=excluded.name,price=excluded.price,theme=excluded.theme,shopee_id=excluded.shopee_id,image=excluded.image,stock=excluded.stock,active=excluded.active,sort=excluded.sort;
  insert into public.product_costs select key,value::int from jsonb_each_text(coalesce(d->'costs','{}')) where exists(select 1 from public.products where id=key) on conflict(product_id) do update set cost=excluded.cost;
  insert into public.promos select * from jsonb_populate_recordset(null::public.promos,coalesce(d->'promos','[]')) on conflict do nothing;
  insert into public.expenses select * from jsonb_populate_recordset(null::public.expenses,coalesce(d->'expenses','[]')) on conflict do nothing;
  insert into public.settings select key,value from jsonb_each(coalesce(d->'settings','{}')) where key in('public','private','chat') on conflict(key) do update set value=excluded.value;
  for o in select * from jsonb_array_elements(coalesce(d->'orders','[]')) loop
    insert into public.orders(id,code,created_at,channel,status,customer_name,phone,address,note,admin_note,subtotal,discount,ship_fee,promo_code,pay_method,paid,carrier,tracking,expires_at,held)
      select r.id,r.code,r.created_at,r.channel,r.status,r.customer_name,r.phone,r.address,r.note,r.admin_note,r.subtotal,r.discount,r.ship_fee,r.promo_code,r.pay_method,r.paid,r.carrier,r.tracking,r.expires_at,r.held from jsonb_populate_record(null::public.orders,o) r on conflict do nothing returning id into oid;
    if found then n:=n+1;
      insert into public.order_items(order_id,product_id,name,price,cost,qty,variant) select oid,r.product_id,r.name,r.price,r.cost,r.qty,r.variant from jsonb_populate_recordset(null::public.order_items,o->'items') r;
      insert into public.order_events(order_id,status,at,note) select oid,r.status,r.at,r.note from jsonb_populate_recordset(null::public.order_events,o->'events') r;
    end if; end loop; return n; end $$;

revoke execute on function chat_poll(uuid,bigint),chat_img(uuid,uuid),chat_luu_anh(uuid,text,jsonb),bo_dau(text),chat_tu_dong(chats,text,boolean),chat_send(uuid,text,text,text,bigint,jsonb),chat_reply(uuid,text,jsonb),chat_kho_anh(int) from public,anon,authenticated;
grant execute on function chat_poll(uuid,bigint),chat_send(uuid,text,text,text,bigint,jsonb),chat_img(uuid,uuid) to anon,authenticated;
grant execute on function chat_reply(uuid,text,jsonb),chat_kho_anh(int) to authenticated;
notify pgrst,'reload schema';
commit;
