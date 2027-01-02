-- Cập nhật 11: thêm kiểu miếng lót sáu cạnh, xoay 3D được. Dán toàn bộ vào Supabase > SQL Editor rồi bấm Run, chạy sau cap-nhat-10.sql và sau khi mã mới đã lên web.
-- lucgiac: cạnh phẳng ở trên. lucdung: góc nhọn ở trên. Chạy lại lần nữa cũng không sao.
-- 10 SKU của Biển cả và Mèo cưng đổi sang kiểu này, dùng ảnh đã cắt sẵn trong kho ảnh (l-bien-ca-1.webp tới l-meo-cung-4.webp). Ảnh chụp cũ vẫn để nguyên trong kho. SKU nào shop đã tự đổi kiểu thì giữ nguyên.
begin;
alter table skus drop constraint if exists skus_shape_check;
alter table skus add constraint skus_shape_check check(shape in('tron','vuong','lucgiac','lucdung','khac'));
update skus k set shape=v.s,image='https://hqysvetzudiqhzgjragw.supabase.co/storage/v1/object/public/products/'||v.i from (values
  ('bien-ca','Sao biển xanh','lucdung','l-bien-ca-1.webp'),
  ('bien-ca','Sò xanh','lucgiac','l-bien-ca-2.webp'),
  ('bien-ca','Ốc xanh','lucgiac','l-bien-ca-3.webp'),
  ('bien-ca','Sao biển cam','lucgiac','l-bien-ca-4.webp'),
  ('bien-ca','Ốc cam','lucgiac','l-bien-ca-5.webp'),
  ('bien-ca','Sò cam','lucgiac','l-bien-ca-6.webp'),
  ('meo-cung','Mèo xám','lucgiac','l-meo-cung-1.webp'),
  ('meo-cung','Mèo nâu trắng','lucgiac','l-meo-cung-2.webp'),
  ('meo-cung','Mèo trắng','lucdung','l-meo-cung-3.webp'),
  ('meo-cung','Mèo cam','lucdung','l-meo-cung-4.webp')
) v(p,n,s,i) where k.product_id=v.p and k.name=v.n and k.shape='khac';
commit;
notify pgrst,'reload schema';
