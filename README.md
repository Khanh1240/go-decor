# Website Gỗ Decor 'n more

| File | Dùng để |
|---|---|
| `index.html`, `shop.js` | Trang bán hàng khách nhìn thấy |
| `admin.html`, `admin.js`, `admin.css` | Trang quản trị |
| `store.js` | Lớp dữ liệu chung của hai trang |
| `data.js` | Sản phẩm ban đầu, dùng khi chưa nối Supabase |
| `config.js` | Địa chỉ và khóa công khai của Supabase |
| `supabase/schema.sql` | Tạo bảng, phân quyền và các hàm đặt hàng |

Khi `config.js` còn trống:
- Trang bán hàng chỉ cho chọn mẫu và sao chép tin nhắn, chưa nhận đơn trên web.
- Trang quản trị chạy bằng dữ liệu mẫu, lưu trong trình duyệt đang mở.
- Mở `index.html?demo` để thử đặt hàng, đơn sẽ hiện ở trang quản trị trong cùng trình duyệt.

## Nối Supabase để nhận đơn thật

Tên nút trên Supabase có thể thay đổi theo thời gian.

1. Tạo tài khoản và một project ở https://supabase.com. Chọn khu vực gần Việt Nam như Singapore. Giữ mật khẩu database cho riêng mình.
2. Vào SQL Editor, dán toàn bộ `supabase/schema.sql`, bấm Run. Chỉ chạy một lần.
3. Vào Authentication, mục Users, bấm Add user, nhập email và mật khẩu của người quản trị. Đánh dấu tự xác nhận email.
4. Trong phần cài đặt đăng nhập của Authentication, tắt cho phép người lạ tự đăng ký.
5. Quay lại SQL Editor, chạy câu này với email vừa tạo:

   ```sql
   insert into admins select id from auth.users where email = 'email-cua-ban@example.com';
   ```

6. Vào Project Settings, mục API, lấy Project URL và khóa công khai (anon hoặc publishable). Dán hai giá trị vào `config.js`.
7. Mở `admin.html`, đăng nhập, vào Cài đặt để điền link shop, phí giao và thông tin chuyển khoản.
8. Đặt thử một đơn trên trang bán hàng, kiểm tra đơn hiện ở trang quản trị.

Khóa `service_role` hoặc `secret` có toàn quyền với dữ liệu. Không dán vào `config.js`, không đưa lên GitHub, không gửi cho ai.

## Lưu ý khi vận hành
- Tồn kho để trống nghĩa là không theo dõi, web vẫn cho đặt.
- Đơn mới tự trừ kho. Đơn hủy hoặc hoàn tự cộng lại kho.
- Doanh thu trong báo cáo chỉ tính đơn đã giao.
- Đơn Shopee hiện nhập tay bằng nút Tạo đơn. Sẽ tự kéo về khi shop được Shopee duyệt API.
