-- Cập nhật 6: siết bảo mật. Dán toàn bộ vào Supabase > SQL Editor rồi bấm Run, chạy sau cap-nhat-5.sql. Chạy lại lần nữa cũng không sao.
-- Không đụng tới đơn, tin nhắn hay sản phẩm đang có. Mã web đang chạy vẫn dùng được, không cần đăng cùng lúc.
begin;
-- Giới hạn số lần theo từng mạng, để một người không phá được cả shop. Chỉ lưu mã băm của địa chỉ mạng, tự xóa sau 1 ngày.
create table if not exists luot(viec text not null, ai text not null, at timestamptz not null default now());
create index if not exists luot_dem on luot(viec,ai,at); create index if not exists luot_at on luot(at);
alter table luot enable row level security; revoke all on luot from anon,authenticated;
-- cf-connecting-ip do Cloudflare của Supabase ghi, khách không tự đặt được. Không đọc được địa chỉ thì bỏ qua giới hạn này, các giới hạn chung vẫn chạy.
create or replace function nguoi_goi() returns text language plpgsql stable set search_path='' as $$ declare h jsonb; i inet; begin
  h:=nullif(current_setting('request.headers',true),'')::jsonb; i:=trim(coalesce(h->>'cf-connecting-ip',split_part(h->>'x-forwarded-for',',',1)))::inet;
  if family(i)=6 then i:=network(set_masklen(i,64)); end if; return left(md5(i::text),16); exception when others then return null; end $$;
create or replace function qua_luot(v text,n int,k interval) returns boolean language plpgsql security definer set search_path='' as $$ declare a text:=public.nguoi_goi(); begin
  if a is null then return false; end if; perform pg_advisory_xact_lock(hashtext(v||a)); return (select count(*) from public.luot where viec=v and ai=a and at>now()-k)>=n; end $$;
create or replace function ghi_luot(v text) returns void language plpgsql security definer set search_path='' as $$ declare a text:=public.nguoi_goi(); begin
  delete from public.luot where at<now()-interval '1 day'; if a is not null then insert into public.luot(viec,ai) values(v,a); end if; end $$;
-- Báo lỗi cho khách mà vẫn giữ lại lượt vừa đếm. raise exception thì lượt đếm cũng bị hủy theo.
create or replace function bao_loi(m text) returns jsonb language plpgsql set search_path='' as $$ begin perform set_config('response.status','400',true); return jsonb_build_object('message',m); end $$;

create or replace function new_code() returns text language sql volatile set search_path='' as $$ select 'GO'||string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789',1+get_byte(b,i)%31,1),'') from (select uuid_send(gen_random_uuid()) b offset 0) x,generate_series(0,5) i $$;
create or replace function giam_ma(c text,sub int) returns int language plpgsql stable security definer set search_path='' as $$ declare m public.promos; begin
  select * into m from public.promos where kind='code' and code=upper(trim(c)) and active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now());
  if not found then raise exception 'Mã này không đúng hoặc đã hết hạn.'; end if;
  if sub<m.min_total then raise exception 'Mã này dùng cho đơn từ %đ.',replace(to_char(m.min_total,'FM999,999,999'),',','.'); end if;
  return least(sub,case when m.unit='percent' then (round(sub*m.value/100.0/100)*100)::int else m.value end); end $$;
create or replace function co_ma(c text) returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.promos where kind='code' and code=upper(trim(c)) and active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now())) $$;
-- Hai hàm đổi kiểu trả về nên phải tạo lại
drop function if exists check_code(text,int); drop function if exists claim_paid(text,text);
create or replace function check_code(c text,sub int) returns jsonb language plpgsql security definer set search_path='' as $$ begin
  if public.qua_luot('ma',15,interval '1 hour') then raise exception 'Bạn thử mã sai nhiều lần quá, chờ khoảng 1 giờ rồi thử lại nhé.'; end if;
  if not public.co_ma(c) then perform public.ghi_luot('ma'); return public.bao_loi('Mã này không đúng hoặc đã hết hạn.'); end if;
  return to_jsonb(public.giam_ma(c,sub)); end $$;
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
create or replace function track_order(c text,p text) returns jsonb language plpgsql security definer set search_path='' as $$ declare r jsonb; begin perform public.expire_orders();
  if public.qua_luot('tra',30,interval '1 hour') then raise exception 'Bạn nhập sai nhiều lần quá, chờ khoảng 1 giờ rồi thử lại, hoặc nhắn shop giúp nhé.'; end if;
  r:=(select jsonb_build_object('code',o.code,'status',o.status,'created_at',o.created_at,'total',o.total,'left',case when o.status='moi' then greatest(0,extract(epoch from o.expires_at-now()))::int end,'carrier',o.carrier,'tracking',o.tracking,
    'items',(select jsonb_agg(jsonb_build_object('name',name,'qty',qty,'variant',variant) order by id) from public.order_items where order_id=o.id),
    'events',(select jsonb_agg(jsonb_build_object('status',status,'at',at) order by at) from public.order_events where order_id=o.id))
  from public.orders o where o.code=upper(trim(c)) and o.phone=public.clean_phone(p) and o.phone<>'');
  if r is null then perform public.ghi_luot('tra'); end if; return r; end $$;
create or replace function claim_paid(c text,p text) returns jsonb language plpgsql security definer set search_path='' as $$ declare o public.orders; late boolean; n text:='Khách báo đã chuyển khoản'; begin
  if public.qua_luot('tra',30,interval '1 hour') then raise exception 'Bạn nhập sai nhiều lần quá, chờ khoảng 1 giờ rồi thử lại, hoặc nhắn shop giúp nhé.'; end if;
  select * into o from public.orders where code=upper(trim(c)) and phone=public.clean_phone(p) and phone<>'' and channel='web' for update;
  if not found then perform public.ghi_luot('tra'); return public.bao_loi('Không thấy đơn này.'); end if;
  if o.status not in('moi','huy') then return null; end if;
  late:=o.status='huy';
  if late and (o.expires_at is null or now()<o.expires_at or o.expires_at<now()-interval '24 hours' or exists(select 1 from public.order_events where order_id=o.id and status='chokiem')) then raise exception 'Đơn này đã đóng. Nếu bạn đã chuyển tiền, nhắn shop kèm mã đơn nhé.'; end if;
  if late then n:=n||', sau khi đơn đã đóng'; begin perform public.hold(o.id,'Mở lại đơn '||o.code); exception when raise_exception then n:=n||'. Kho không đủ hàng'; end; end if;
  update public.orders set status='chokiem' where id=o.id;
  insert into public.order_events(order_id,status,note) values(o.id,'chokiem',n); return null; end $$;
create or replace function chat_send(t uuid,nm text,ph text,b text,since bigint,im jsonb default null) returns jsonb language plpgsql security definer set search_path='' as $$ declare c public.chats; p text:=''; g uuid; begin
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

revoke execute on all functions in schema public from public,anon;
revoke execute on function nguoi_goi(),qua_luot(text,int,interval),ghi_luot(text),bao_loi(text),giam_ma(text,int),co_ma(text),new_code() from authenticated;
grant execute on function shop_data(),check_code(text,int),place_order(jsonb),track_order(text,text),claim_paid(text,text),chat_poll(uuid,bigint),chat_send(uuid,text,text,text,bigint,jsonb),chat_img(uuid,uuid),is_admin() to anon,authenticated;
-- Bỏ các quyền mặc định không dùng tới. Bảng và hàm tạo thêm sau này mặc định đóng, muốn mở thì phải ghi rõ.
revoke truncate,references,trigger on all tables in schema public from anon,authenticated; revoke all on admins from anon,authenticated;
alter default privileges in schema public revoke all on tables from anon,authenticated;
alter default privileges in schema public revoke execute on functions from anon,authenticated;
alter default privileges revoke execute on functions from public;
commit;
notify pgrst,'reload schema';
