# Website Gỗ Decor 'n more

| File | Dùng để |
|---|---|
| `index.html`, `shop.js` | Trang bán hàng khách nhìn thấy |
| `trang.js` | Chia trang bán hàng thành 4 tab, mỗi tab có vài mục nhỏ (danh sách ở `TAB`). Mỗi trang có link riêng, ví dụ `#phan-qua`, `#chinh-sach`. Trong `index.html`, `data-p` ghi phần đó thuộc trang nào |
| `en.js` | Bản tiếng Anh của trang bán hàng, chỉ tải khi khách bấm English hoặc mở link có `?lang=en`. Thêm mẫu mới thì ghi tên tiếng Anh vào đây |
| `dia-chi.js` | Danh sách 34 tỉnh thành, 3.321 phường xã theo Cục Thống kê và ô chọn địa chỉ. Tên đổi thì sửa trong file này |
| `trang.css` | Kiểu gốc của trang bán hàng |
| `moi.css`, `moi.js` | Lớp giao diện mới, đè lên `trang.css`: menu, đầu trang, dải chữ uốn lượn, ô thông tin, thẻ sản phẩm |
| `mat.js` | Miếng lót ly 3D xoay được. Mặt trước lấy ảnh thật, vân đá, cạnh và mặt sau dựng theo ảnh chụp miếng thật |
| `sku.js` | Kéo khung và nắn ảnh chụp thành mặt miếng lót khi thêm SKU ở trang quản trị |
| `admin.html`, `admin.js`, `admin.css` | Trang quản trị |
| `dau.js` | Chạy đầu tiên ở trang bán hàng: chọn tiếng Việt hay tiếng Anh, mở đúng trang theo link. Số `?v=` của `en.js` nằm ở đây |
| `hieu.js` | Tên shop, logo và ảnh trên tab của cả hai trang, lấy từ Cài đặt. Bản có sẵn ghi ở `GOC` |
| `khung.js` | Không cho trang khác nhúng trang quản trị vào khung |
| `hai.js` | Mã 2 bước và nhật ký đổi tài khoản nhận tiền trong trang quản trị |
| `.github/workflows/canh-tai-khoan.yml` | Khoảng 15 phút xem tài khoản nhận tiền một lần, bị đổi thì GitHub gửi email |
| `chat.js` | Khung chat của khách trên trang bán hàng |
| `tin.js`, `tin.css` | Icon, ảnh và ô nhập tin nhắn, dùng chung cho khách và trang quản trị |
| `store.js` | Lớp dữ liệu chung của hai trang |
| `data.js` | Sản phẩm ban đầu, dùng khi chưa nối Supabase. Danh sách hình để khách chọn của từng mẫu (`GD_INFO`) cũng nằm ở đây |
| `vendor/qrcode.js` | Tạo mã QR chuyển khoản |
| `config.js` | Địa chỉ và khóa công khai của Supabase |
| `supabase/schema.sql` | Tạo bảng, phân quyền, các hàm đặt hàng và chat |
| `supabase/cap-nhat-1.sql` | Thêm phí giao theo số phần và khung chat cho database đã chạy từ trước. Database mới chỉ cần `schema.sql` |
| `supabase/cap-nhat-2.sql` | Thêm trả lời tự động và ảnh trong tin nhắn, chạy sau `cap-nhat-1.sql` |
| `supabase/cap-nhat-3.sql` | Đơn ghi hình khách chọn, báo khi giá đổi, chặn đơn trùng, chạy sau `cap-nhat-2.sql` |
| `supabase/cap-nhat-4.sql` | Thêm bảng SKU, mỗi SKU có hình, giá và tồn kho riêng, chạy sau `cap-nhat-3.sql`. Chạy file này trước rồi mới đăng mã mới lên web |
| `supabase/cap-nhat-5.sql` | Thêm ngày giao cho đơn, chạy sau `cap-nhat-4.sql`. Chạy file này trước rồi mới đăng mã mới lên web |
| `supabase/cap-nhat-6.sql` | Siết bảo mật: giới hạn số lần theo từng mạng, chặn sửa tên mẫu để được giá thấp. Chạy sau `cap-nhat-5.sql` |
| `supabase/cap-nhat-7.sql` | Mã 2 bước, khóa và ghi nhật ký việc đổi tài khoản nhận tiền. Chạy sau `cap-nhat-6.sql` |
| `supabase/cap-nhat-8.sql` | Chặn đường vòng gỡ mã 2 bước hoặc thêm máy lạ rồi đổi số tài khoản. Chạy sau `cap-nhat-7.sql` |
| `supabase/cap-nhat-9.sql` | Nhập, xuất kho cho từng SKU. Chạy sau `cap-nhat-8.sql`. Chạy file này trước rồi mới đăng mã mới lên web |
| `supabase/cap-nhat-10.sql` | Tự xóa thông tin khách sau 12 tháng. Chạy sau `cap-nhat-9.sql` |
| `supabase/cap-nhat-11.sql` | Thêm kiểu miếng lót lục giác, đổi 10 SKU của Biển cả và Mèo cưng sang xoay 3D. Chạy sau `cap-nhat-10.sql`. Đăng mã mới lên web trước rồi mới chạy file này |

Khi `config.js` còn trống:
- Trang bán hàng chỉ cho xem và chọn mẫu, kèm dòng báo chưa nhận đơn trên web.
- Trang quản trị chạy bằng dữ liệu mẫu, lưu trong trình duyệt đang mở.
- Mở `index.html?demo` để thử đặt hàng, đơn sẽ hiện ở trang quản trị trong cùng trình duyệt.

## Nối Supabase để nhận đơn thật

Tên nút trên Supabase có thể thay đổi theo thời gian. Làm đúng thứ tự.

1. Tạo tài khoản và một project gói Free ở https://supabase.com. Chọn khu vực Singapore. Giữ mật khẩu database cho riêng mình.
2. Vào Authentication > Users, bấm Add user, nhập email và mật khẩu để vào trang quản trị. Đánh dấu tự xác nhận email. Chỉ tạo đúng một tài khoản.
3. Vào SQL Editor, dán toàn bộ `supabase/schema.sql`, bấm Run. Chỉ chạy một lần. File này tự cấp quyền quản trị cho tài khoản ở bước 2.
4. Trong phần cài đặt đăng nhập của Authentication, tắt cho phép người lạ tự đăng ký.
5. Vào Project Settings, lấy Project URL và khóa publishable (hoặc anon). Dán vào `config.js`.
6. Mở `admin.html`, đăng nhập, vào Cài đặt điền tài khoản nhận tiền. Chưa điền thì web chưa nhận đơn.
7. Đặt thử một đơn, quét mã QR xem đúng tên chủ tài khoản chưa.

Khóa `service_role` hoặc `secret` có toàn quyền với dữ liệu. Không dán vào `config.js`, không đưa lên GitHub, không gửi cho ai.

## Đơn đi như thế nào
1. Khách đặt, web hiện mã QR ghi sẵn số tiền và mã đơn. Hàng được giữ 30 phút.
2. Khách bấm "Tôi đã chuyển khoản", đơn ngừng đếm giờ. Không bấm thì đủ 30 phút đơn tự đóng và hàng về kho.
3. Shop xem app ngân hàng, bấm "Đã nhận tiền". Không thấy tiền thì đóng đơn.
4. Shop gói hàng, chép từng ô sang MoMo để book ship, dán mã vận đơn lại.
5. Khách tra đơn bằng mã đơn và số điện thoại.

Khách chuyển tiền rồi mới thấy đơn đã đóng vẫn bấm báo được trong 24 giờ. Đơn hoàn không tự cộng lại kho, shop kiểm hàng rồi nhập tay.

## Lịch giao
- Chọn ngày giao khi tạo đơn, hoặc mở đơn có sẵn để thêm, đổi. Đơn khách đặt trên web cũng thêm được.
- Mục Lịch giao xếp đơn chưa giao xong thành đã trễ, hôm nay, sắp tới. Số trên menu là số đơn trễ cộng đơn phải giao hôm nay.
- Đơn rời khỏi Lịch giao khi chuyển sang Đã giao, Đã đóng hoặc Hoàn hàng.

## Bảo mật
- Khách không đọc thẳng được bảng nào, chỉ gọi được 9 hàm ghi ở cuối `schema.sql`. Thêm bảng hay hàm mới thì mặc định bị đóng, muốn mở phải ghi `grant` riêng.
- Hai trang chỉ chạy mã nằm trong kho này và chỉ nối tới Supabase của shop (dòng `Content-Security-Policy` ở đầu `index.html`, `admin.html`). Không viết `<script>` có nội dung bên trong, không dùng `onclick="..."`, trình duyệt sẽ chặn. Đổi project Supabase thì sửa địa chỉ ở `config.js` và cả hai dòng đó.
- Giới hạn cho một mạng: 10 đơn trong 30 phút, 15 lần sai mã giảm giá trong 1 giờ, 30 lần tra sai đơn trong 1 giờ, 5 cuộc chat mới trong 10 phút, 20 ảnh trong 1 giờ. Sửa số trong `place_order`, `check_code`, `track_order`, `claim_paid`, `chat_send`.
- Đơn có tên mẫu không khớp mẫu nào trên web thì trang quản trị hiện dòng chữ đỏ. Xem lại giá trước khi gói.
- Bật mã 2 bước ở Cài đặt, mục Bảo vệ tài khoản. Nên thêm máy thứ hai hoặc chép khóa ra giấy.
- Mất điện thoại và cả khóa dự phòng: vào Supabase > SQL Editor, chạy `delete from auth.mfa_factors where user_id in (select user_id from public.admins);` rồi đăng nhập bằng mật khẩu và bật lại.
- Thông tin khách trong đơn tự xóa 12 tháng sau khi giao, tin nhắn tự xóa 12 tháng sau tin cuối. File sao lưu đã tải về máy thì không tự xóa, bạn tự xóa file cũ. Đổi số tháng thì sửa cả `don_thong_tin_cu` lẫn trang Chính sách bảo mật.
- Đổi tài khoản nhận tiền phải bật mã 2 bước, mọi máy lấy mã đã thêm từ 24 giờ trước và mã vừa nhập trong 2 phút. Cần gấp thì sửa dòng `public` trong Supabase > Table Editor > settings. Mỗi lần đổi đều được ghi lại, trang quản trị không xóa được.
- Email báo đổi tài khoản do GitHub gửi khi lần chạy Canh số tài khoản báo lỗi, có thể trễ hơn 15 phút. Kho không có thay đổi gì trong 60 ngày thì GitHub có thể tắt lịch chạy, vào mục Actions bật lại.
- Tài khoản GitHub và Supabase phải bật xác minh 2 bước. Ai vào được GitHub thì đổi được số tài khoản trên mã QR.

## Giữ trong gói miễn phí
- Gói Free của Supabase: 500 MB dữ liệu, 1 GB ảnh, 5 GB băng thông mỗi tháng, tự tạm dừng nếu cả tuần ít người dùng. Bị tạm dừng thì vào trang Supabase bấm khôi phục.
- Ảnh có sẵn nằm trên GitHub Pages. Ảnh tải lên ở trang quản trị được thu nhỏ rồi mới lưu vào Supabase.
- Trang quản trị chỉ tải đơn 62 ngày gần đây, sau đó mỗi phút chỉ hỏi đơn mới thay đổi.
- Gói Free không tự sao lưu. Vào Cài đặt bấm "Tải bản sao lưu" mỗi tuần, trang Tổng quan sẽ nhắc. File có thông tin khách nên không để lên GitHub.

## Tên shop, logo, ảnh trên tab
- Đổi ở Cài đặt, mục đầu tiên. Trang bán hàng và trang quản trị đặt riêng, trang quản trị để trống ô nào thì lấy theo trang bán hàng.
- Hình và tên hiện ra khi gửi link qua Zalo, Facebook nằm sẵn trong `index.html` (các dòng `og:`), đổi trong Cài đặt không ảnh hưởng tới. Muốn đổi thì sửa file đó.

## SKU
- Vào Sản phẩm và kho, bấm SKU ở dòng của sản phẩm, rồi Thêm SKU mới: chọn kiểu miếng lót, tải ảnh, kéo ảnh cho mép miếng lót khớp khung, xem trước rồi lưu.
- SKU để trống giá thì lấy giá chung của sản phẩm. SKU chưa có tồn kho riêng thì trừ vào kho chung.
- Mẫu xoay 3D ở đầu trang chọn trong Cài đặt, mục Mẫu đại diện đầu trang. Đổi tên SKU thì chọn lại ở đó.
- Hình có sẵn nằm trong `data.js`. SKU trùng tên với hình có sẵn thì web dùng SKU.
- Tròn, vuông bo góc và lục giác xoay 3D được. Lục giác có hai kiểu: cạnh phẳng ở trên hoặc góc nhọn ở trên, chọn theo chiều hình in. Kiểu khác (bánh donut, cắt theo hình) thì khách xem ảnh.
- SKU đang để kiểu khác, đổi sang kiểu xoay được thì web lấy luôn ảnh cũ ra cho bạn canh lại.

## Tin nhắn
- Khách nhắn không cần đăng nhập. Trình duyệt của khách giữ một mã riêng, chỉ mã đó mở được cuộc chat. Đổi máy hoặc xóa dữ liệu trình duyệt thì khách không xem lại được.
- Tên và số điện thoại do khách tự nhập, web không kiểm tra. Hỏi mã đơn trước khi nói chi tiết đơn.
- Trang quản trị hỏi tin mới 8 giây một lần khi đang mở mục Tin nhắn, còn lại khoảng 1 phút một lần.
- Khách nhắn cùng số điện thoại từ máy khác được gom thành một dòng ở trang quản trị, nhưng vẫn là các cuộc chat riêng. Khách không mở lại tin cũ bằng số điện thoại được, vì ai biết số cũng nhập được.
- Ảnh được thu nhỏ trên máy người gửi, tối đa 160 KB mỗi ảnh, lưu trong database. Tổng ảnh tối đa 200 MB, đầy thì web ngừng nhận ảnh. Xóa ảnh cũ trong "Trả lời tự động và ảnh".
- Trả lời tự động do database gửi, không cần mở trang quản trị. Giờ làm việc tính theo giờ Việt Nam.
- File sao lưu có phần cài đặt trả lời tự động, không có tin nhắn và ảnh.

## Lưu ý khi vận hành
- Số tồn chỉ đổi ở nút Nhập, xuất, lần nào cũng ghi vào Lịch sử kho. Chỉ lúc thêm sản phẩm hay SKU mới được nhập số ban đầu.
- Sản phẩm chưa đếm kho thì web vẫn cho đặt. Nhập số lần đầu là bắt đầu đếm, muốn thôi thì chọn Ngừng đếm kho.
- Doanh thu trong báo cáo chỉ tính đơn đã giao.
- Tồn kho trên web tách riêng với Shopee. Đơn Shopee nhập tay bằng nút Tạo đơn nếu muốn gộp báo cáo.
