# Website Gỗ Decor 'n more

Trang tĩnh, mở `index.html` là chạy, không cần cài gì.

## Sửa nội dung
Mở `index.html`, tìm dòng "CHỖ SỬA CỦA SHOP":
- `LINK`: dán link Zalo, Instagram, Threads.
- `P`: tên, giá, chủ đề, mã sản phẩm Shopee.
- Ảnh nằm trong `img/`, tên ảnh trùng mã đầu tiên của từng dòng trong `P`.

## Đưa lên GitHub Pages
1. Tạo repo công khai trên GitHub, ví dụ `go-decor`.
2. Chọn Add file > Upload files, kéo toàn bộ file và thư mục ở đây vào, bấm Commit changes.
3. Vào Settings > Pages, mục Source chọn "Deploy from a branch", nhánh `main`, thư mục `/ (root)`, bấm Save.
4. Chờ vài phút, trang có địa chỉ `https://<tên-github>.github.io/go-decor/`.

## Gắn tên miền riêng
Mua tên miền, rồi điền vào Settings > Pages > Custom domain. Với `www.tenmien.vn`, tạo bản ghi CNAME trỏ về `<tên-github>.github.io`. Bật Enforce HTTPS khi GitHub cho phép.
