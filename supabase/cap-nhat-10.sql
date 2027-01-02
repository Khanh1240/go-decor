-- Cập nhật 10: tự xóa thông tin khách sau 12 tháng, đúng như trang Chính sách bảo mật. Dán toàn bộ vào Supabase > SQL Editor rồi bấm Run, chạy sau cap-nhat-9.sql.
-- Mỗi ngày dọn một lần, lúc có người mở web. Đơn giao xong, hủy hoặc hoàn quá 12 tháng thì xóa tên, số điện thoại, địa chỉ, lời nhắn, ghi chú và mã vận đơn, giữ lại sản phẩm và số tiền.
-- Cuộc chat quá 12 tháng không có tin mới thì xóa cả tin và ảnh. Đã xóa là không lấy lại được. Chạy lại lần nữa cũng không sao.
begin;
create table if not exists don_dep(mot boolean primary key default true check(mot), ngay date not null default '2000-01-01');
insert into don_dep default values on conflict do nothing;
alter table don_dep enable row level security; revoke all on don_dep from anon,authenticated;
create or replace function don_thong_tin_cu() returns void language plpgsql security definer set search_path='' as $$ declare o record; begin
  for o in select d.id from public.orders d where d.status in('hoanthanh','huy','hoan') and d.customer_name<>'Đã xóa thông tin'
      and coalesce((select max(e.at) from public.order_events e where e.order_id=d.id and e.status=d.status),d.updated_at)<now()-interval '12 months' loop
    update public.orders set customer_name='Đã xóa thông tin',phone='',address='',note='',admin_note='',tracking='' where id=o.id;
    update public.order_events set note='' where order_id=o.id and note<>'';
  end loop;
  delete from public.chats c where coalesce((select max(m.at) from public.chat_msgs m where m.chat_id=c.id),c.created_at)<now()-interval '12 months';
  delete from public.luot where at<now()-interval '1 day'; end $$;
create or replace function expire_orders() returns void language plpgsql security definer set search_path='' as $$ declare o record; begin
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
revoke execute on function don_thong_tin_cu(),expire_orders() from public,anon,authenticated;
commit;
notify pgrst,'reload schema';
