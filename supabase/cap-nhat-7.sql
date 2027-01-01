-- Cập nhật 7: mã 2 bước cho quản trị và khóa việc đổi số tài khoản nhận tiền. Dán toàn bộ vào Supabase > SQL Editor rồi bấm Run, chạy sau cap-nhat-6.sql.
-- Chạy lại lần nữa cũng không sao. Chưa bật mã 2 bước thì trang quản trị vẫn vào như cũ.
begin;
-- Tài khoản đang đăng nhập đã bật mã 2 bước chưa
create or replace function co_ma2() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from auth.mfa_factors where user_id=auth.uid() and status='verified') $$;
-- Đã bật mã 2 bước thì phiên đăng nhập phải qua bước nhập mã mới được tính là quản trị. Mọi bảng và hàm quản trị đều hỏi qua hàm này.
create or replace function is_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.admins where user_id=auth.uid()) and (coalesce(auth.jwt()->>'aal','')='aal2' or not public.co_ma2()) $$;
-- Vừa nhập mã trong 10 phút qua
create or replace function ma_moi() returns boolean language sql stable set search_path='' as $$ select exists(select 1 from jsonb_array_elements(case when jsonb_typeof(auth.jwt()->'amr')='array' then auth.jwt()->'amr' else '[]' end) a where a->>'method' like '%totp%' and to_timestamp((a->>'timestamp')::numeric)>now()-interval '10 minutes') $$;

-- Nhật ký đổi tài khoản nhận tiền. Trang quản trị chỉ đọc được, không sửa hay xóa được.
create table if not exists doi_tk(id bigint generated always as identity primary key, at timestamptz not null default clock_timestamp(), cu jsonb, moi jsonb, ai text not null default '');
alter table doi_tk enable row level security; revoke all on doi_tk from anon,authenticated; grant select on doi_tk to authenticated;
drop policy if exists quan_tri on doi_tk; create policy quan_tri on doi_tk for select to authenticated using ((select public.is_admin()));
create or replace function giu_tk() returns trigger language plpgsql security definer set search_path='' as $$ declare cu jsonb; moi jsonb; begin
  if tg_op<>'INSERT' and old.key='public' then cu:=old.value->'pay'; end if;
  if tg_op<>'DELETE' and new.key='public' then moi:=new.value->'pay'; end if;
  if cu is not distinct from moi then return null; end if;
  if auth.uid() is not null and public.co_ma2() and not public.ma_moi() then raise exception 'Đổi tài khoản nhận tiền phải nhập mã 2 bước mới. Bạn bấm lưu lại rồi nhập mã.'; end if;
  insert into public.doi_tk(cu,moi,ai) values(cu,moi,coalesce(auth.jwt()->>'email','Sửa thẳng trong Supabase')); return null; end $$;
drop trigger if exists giu_tk on settings; create trigger giu_tk after insert or update or delete on settings for each row execute function giu_tk();
revoke execute on function co_ma2(),ma_moi(),giu_tk() from public,anon,authenticated;
commit;
notify pgrst,'reload schema';
