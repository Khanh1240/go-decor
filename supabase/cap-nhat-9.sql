-- Cập nhật 9: nhập, xuất kho cho từng SKU. Dán toàn bộ vào Supabase > SQL Editor rồi bấm Run, chạy sau cap-nhat-8.sql, trước khi đăng mã mới lên web.
-- Không đổi số tồn nào đang có. Chạy lại lần nữa cũng không sao.
begin;
-- Nhập, xuất kho. delta âm là xuất, delta null là ngừng đếm.
create or replace function adjust_stock(pid text,delta int,reason text) returns void language plpgsql security definer set search_path='' as $$ declare s int; begin perform public.need_admin();
  select stock into s from public.products where id=pid for update; if not found then raise exception 'Không thấy sản phẩm này.'; end if;
  if delta is null then
    if s is not null then update public.products set stock=null where id=pid; insert into public.stock_moves(product_id,delta,reason) values(pid,-s,coalesce(adjust_stock.reason,'')); end if; return; end if;
  if coalesce(s,0)+delta<0 then raise exception 'Số xuất lớn hơn số đang có.'; end if;
  update public.products set stock=coalesce(s,0) where id=pid; perform public.move_stock(pid,delta,coalesce(adjust_stock.reason,'')); end $$;
create or replace function adjust_sku(sid uuid,delta int,reason text) returns void language plpgsql security definer set search_path='' as $$ declare k public.skus; begin perform public.need_admin();
  select * into k from public.skus where id=sid for update; if not found then raise exception 'Không thấy SKU này.'; end if;
  if delta is null then
    if k.stock is not null then update public.skus set stock=null where id=sid; insert into public.stock_moves(product_id,sku_id,variant,delta,reason) values(k.product_id,sid,k.name,-k.stock,coalesce(adjust_sku.reason,'')); end if; return; end if;
  if coalesce(k.stock,0)+delta<0 then raise exception 'Số xuất lớn hơn số đang có.'; end if;
  update public.skus set stock=coalesce(k.stock,0) where id=sid; perform public.move_sku(sid,delta,coalesce(adjust_sku.reason,'')); end $$;
revoke execute on function adjust_stock(text,int,text),adjust_sku(uuid,int,text) from public,anon,authenticated;
grant execute on function adjust_stock(text,int,text),adjust_sku(uuid,int,text) to authenticated;
commit;
notify pgrst,'reload schema';
