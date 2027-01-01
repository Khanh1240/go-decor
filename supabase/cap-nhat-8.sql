-- Cập nhật 8: chặn đường vòng khi đổi số tài khoản nhận tiền. Dán toàn bộ vào Supabase > SQL Editor rồi bấm Run, chạy sau cap-nhat-7.sql.
-- Trước đây ai đang giữ phiên đăng nhập có thể gỡ mã 2 bước hoặc thêm máy của họ rồi đổi số. Giờ muốn đổi số phải có mã 2 bước và mọi máy lấy mã đều thêm từ 24 giờ trước.
-- Cần đổi gấp thì sửa thẳng trong Supabase > Table Editor > settings. Chạy lại lần nữa cũng không sao.
begin;
-- Có máy lấy mã nào mới thêm trong 24 giờ qua không
create or replace function may_moi() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from auth.mfa_factors where user_id=auth.uid() and status='verified' and created_at>now()-interval '24 hours') $$;
-- Mã vừa nhập chỉ dùng để đổi số trong 2 phút, trước đây là 10 phút
create or replace function ma_moi() returns boolean language sql stable set search_path='' as $$ select exists(select 1 from jsonb_array_elements(case when jsonb_typeof(auth.jwt()->'amr')='array' then auth.jwt()->'amr' else '[]' end) a where a->>'method' like '%totp%' and to_timestamp((a->>'timestamp')::numeric)>now()-interval '2 minutes') $$;
create or replace function giu_tk() returns trigger language plpgsql security definer set search_path='' as $$ declare cu jsonb; moi jsonb; begin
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
revoke execute on function may_moi(),ma_moi(),giu_tk() from public,anon,authenticated;
commit;
notify pgrst,'reload schema';
