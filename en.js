// Bản tiếng Anh của trang bán hàng. Chỉ tải khi khách chọn English.
// Trang vẫn viết bằng tiếng Việt, file này thay chữ ngay khi chữ hiện ra, nên đơn hàng gửi về shop vẫn là tiếng Việt.
// Thêm câu mới: ghi "câu tiếng Việt|câu tiếng Anh" vào D. Câu có số hoặc tên thay đổi thì ghi vào R.
(() => {
const D=new Map(`
một phần|each
Nước lạnh đang đọng dưới đáy ly.|Cold water is collecting under the glass.
Vệt nước ngấm vào đá rồi khô dần. Hình mô phỏng, đã tua nhanh.|The water mark soaks into the stone and dries. Simulated and sped up.
Cách gói|Wrapping
Gói thường|Standard wrap
Gói quà|Gift wrap
Hết hộp|Boxes sold out
đổi cách gói|change wrapping
Bạn chọn một hộp quà ở trên trước nhé.|Please choose a gift box above first.
Lời nhắn hơi dài, bạn viết ngắn lại giúp shop nhé.|Your note is a little long. Please shorten it.
Đơn có nhiều món gói quà quá, bạn tách làm hai đơn giúp shop nhé.|There are too many gift-wrapped items in this order. Please split it into two orders.
Shop có gói quà không?|Do you offer gift wrapping?
Có. Lúc chọn mẫu, bạn bấm "Gói quà" rồi chọn loại hộp. Mỗi miếng một hộp, tiền hộp cộng vào đơn. Không chọn thì shop gói thường, không thêm tiền.|Yes. While choosing a design, tap "Gift wrap" and pick a box. Each coaster gets its own box, and the box price is added to your order. Otherwise the shop wraps it the standard way at no extra cost.
Một hộp quà đựng được mấy miếng?|How many coasters fit in a gift box?
Một miếng. Tặng hai miếng thì bạn chọn hai hộp.|One. For two coasters, choose two boxes.
Thông tin miếng lót|About the coasters
Mẫu nào cũng cùng chất liệu và cỡ này, chỉ khác hình in và dáng.|Every coaster shares this material and size. Only the print and shape differ.
Đá diatomite, nhiều nơi gọi là đá tảo bùn hoặc đất tảo bùn.|Diatomite stone, also sold as diatomaceous earth stone.
10 × 10 cm, dày 0,9 cm.|10 × 10 cm, 0.9 cm thick.
Công dụng|Use
Hút nước đọng dưới đáy ly trà sữa, cà phê, nước đá để bàn không bị ướt.|Absorbs the water under milk tea, coffee and iced drinks so the table stays dry.
Cách bán|Sold as
Bán từng miếng. Một sản phẩm có nhiều mẫu, bạn chọn đúng mẫu muốn lấy, mỗi mẫu lấy một miếng cũng được.|Sold one by one. A coaster comes in several designs. Pick the exact ones you want, even one of each.
Số mẫu đang có|Designs available
Hàng in lệch|Misprints
Miếng có hình in hơi lệch, màu mờ, loang hoặc dính dơ nhẹ nên bán rẻ hơn.|Pieces with a slightly off-centre, faded, smudged or lightly stained print, sold for less.
Xem hàng in lệch|See misprints
Chọn theo dáng|Choose by shape
Ly của bạn có vừa không?|Will your glass fit?
Lật ly lại, đo ngang chỗ rộng nhất của đáy rồi so với bảng.|Turn the glass over, measure across the widest part of the base, then check the table.
Đáy ly rộng|Base width
Đặt giữa miếng lót 10 cm|Centred on a 10 cm coaster
6 cm|6 cm
Dư 2 cm mỗi bên.|2 cm to spare on each side.
7,6 cm|7.6 cm
Dư 1,2 cm mỗi bên, giống ly ở mục Thử lên bàn.|1.2 cm to spare on each side, like the glass in Try on a desk.
9 cm|9 cm
Dư 0,5 cm mỗi bên, đặt lệch là đáy ly ra tới mép.|0.5 cm to spare on each side, so an off-centre glass reaches the edge.
Trên 10 cm|Over 10 cm
Đáy ly lòi ra ngoài, nước ở phần đó vẫn rơi xuống bàn.|The base sticks out, and water there still drips on the table.
Cần chừa bao nhiêu chỗ?|How much space do you need?
Một miếng|One piece
Ô 10 × 10 cm, để cạnh laptop hoặc chuột.|A 10 × 10 cm spot next to your laptop or mouse.
Hai miếng|Two pieces
Xếp cạnh nhau dài 20 cm.|Side by side, 20 cm long.
Bốn miếng|Four pieces
Xếp thành ô vuông 20 × 20 cm, hoặc một hàng dài 40 cm cho bàn khách.|A 20 × 20 cm square, or a 40 cm row for a coffee table.
Chồng lên nhau|Stacked
Bốn miếng chồng lại cao 3,6 cm.|Four stacked pieces are 3.6 cm high.
Tặng ai thì chọn mẫu nào?|Which coaster for whom?
Gửi quà thẳng cho người nhận|Send it straight to them
Điền tên, số điện thoại và địa chỉ của người nhận ở bước "Giao tới đâu?".|Enter the recipient's name, phone number and address at the "Where should we deliver?" step.
Bạn chuyển khoản trước nên người nhận không phải trả gì khi lấy hàng.|You pay in advance, so the recipient pays nothing on delivery.
Lời nhắn|Note
Ghi ở ô "Lời nhắn cho shop", ví dụ miếng nào bỏ vào hộp nào.|Use the "Note to the shop" box, for example which coaster goes in which box.
Theo dõi|Tracking
Tra đơn bằng mã đơn và đúng số điện thoại đã điền, tức là số của người nhận.|Track it with the order code and the phone number you entered, which is the recipient's.
Đặt số lượng nhiều|Large orders
Nhắn shop trước|Message the shop first
để hỏi số hàng còn.|to ask about stock.
Dùng mỗi ngày|Everyday use
Đặt mặt in lên trên|Print side up
Để trên mặt bàn phẳng, đặt ly vào giữa.|Lay it on a flat table and put the glass in the middle.
Uống xong thì nhấc ly ra|Lift the glass when you finish
Nước vừa ngấm cần thoáng mới bay hơi được. Ly đè cả ngày thì miếng lót lâu khô.|The absorbed water needs air to evaporate. Under a glass all day, the coaster dries slowly.
Vài ngày phơi một lần|Air it every few days
Dựng nghiêng ở chỗ thoáng cho khô cả hai mặt.|Lean it somewhere airy so both sides dry.
Gặp chuyện này thì làm sao?|What to do when
Đổ trà, cà phê lên mặt đá|Tea or coffee spills on it
Rửa ngay bằng nước sạch. Để lâu màu ngấm vào lỗ đá, lúc đó phải mài nhẹ bằng giấy nhám mịn.|Rinse straight away with clean water. Left too long, the colour soaks in and you need to sand it lightly with fine sandpaper.
Mài lên mặt có hình|Sanding the printed side
Hình in nằm trên mặt đá nên mài mạnh sẽ mòn hình. Thử ở mép trước, mài ít một.|The print sits on the surface, so hard sanding wears it off. Test the edge first and go lightly.
Miếng lót còn ẩm|It still feels damp
Phơi khô hẳn rồi mới cất vào hộp hoặc chồng lên nhau.|Dry it fully before boxing or stacking it.
Làm rơi|You drop it
Đá mỏng 0,9 cm, rơi xuống nền cứng có thể mẻ hoặc vỡ. Đừng để sát mép bàn.|The stone is only 0.9 cm thick and can chip or break on a hard floor. Keep it away from the table edge.
Dùng cho ly nóng|Using it with hot drinks
Ly nóng ít đọng nước bên ngoài, miếng lót lúc này chủ yếu để kê ly.|Hot cups leave little water outside, so the coaster mostly just holds the cup.
Đơn đi qua những bước nào?|What happens to your order?
Mở "Tra đơn" lúc nào cũng thấy đơn đang ở bước nào, kèm giờ chuyển bước.|Open "Track order" any time to see the current step and when it changed.
Shop giữ hàng cho bạn 30 phút.|The shop holds your items for 30 minutes.
Bắt đầu khi bạn bấm "Tôi đã chuyển khoản". Đồng hồ 30 phút ngừng đếm, shop tự xem tài khoản rồi xác nhận.|Starts when you tap "I have transferred". The 30-minute timer stops and the shop checks its account by hand.
Shop xác nhận xong thì bắt đầu chuẩn bị hàng.|Once confirmed, the shop starts preparing your items.
Shop chuẩn bị đúng mẫu và hình bạn đã chọn.|The shop packs the exact designs you chose.
Đơn thường đi qua SPX, 2 đến 3 ngày là bạn nhận được hàng. Có mã vận đơn thì mã hiện ngay trong phần tra đơn.|Regular orders go by SPX and reach you in 2 to 3 days. Once there is a tracking number, it appears on the tracking screen.
Nhớ quay video lúc mở hàng, từ khi còn nguyên seal.|Remember to film the unboxing, starting with the seal intact.
Lúc chuyển khoản hay gặp|Common payment questions
Đang dùng điện thoại, không quét được mã|You are on a phone and can't scan
Bấm "Lưu ảnh QR" rồi chọn ảnh đó trong app ngân hàng, hoặc sao chép từng dòng bên cạnh mã.|Tap "Save QR image" and pick it in your banking app, or copy each line next to the code.
Lỡ đóng trang|You closed the page
Mở lại web trên đúng máy đó, đơn đang chờ sẽ tự hiện lại.|Open the site again on the same device and the waiting order comes back.
Chuyển sai số tiền hoặc quên nội dung|Wrong amount or missing message
Nhắn shop kèm mã đơn và ảnh chụp giao dịch.|Message the shop with the order code and a screenshot of the transfer.
Quá 30 phút mới chuyển|You paid after 30 minutes
Trong vòng 24 giờ vẫn vào "Tra đơn" bấm "Tôi đã chuyển khoản" được. Sau đó thì nhắn shop.|Within 24 hours you can still open "Track order" and tap "I have transferred". After that, message the shop.
Phí giao tính thế nào?|How delivery fees work
Cộng số miếng lót và số hộp quà trong đơn. Phí này áp dụng cho đơn giao qua SPX.|Add up the coasters and gift boxes in your order. These fees are for SPX delivery.
Đơn gồm|Order
Số phần|Items
Hàng lỗi hoặc vỡ thì làm theo thứ tự này|If something arrives faulty or broken
Giữ lại video mở hàng|Keep the unboxing video
Video quay liền từ lúc còn nguyên seal, thấy rõ chỗ lỗi hoặc vỡ.|One continuous video from the intact seal, clearly showing the fault or break.
Nhắn shop kèm mã đơn|Message the shop with your order code
Nhắn ngay khi nhận hàng, gửi ảnh chỗ lỗi trong khung chat. Khung chat không nhận video nên shop sẽ chỉ bạn chỗ gửi.|Write as soon as you receive the order and send photos of the fault in the chat. The chat can't take videos, so the shop will tell you where to send it.
Giữ nguyên hàng và hộp|Keep the item and packaging
Chờ shop xem xong rồi hai bên thống nhất cách đổi trả.|Wait until the shop has checked, then agree on the exchange or return together.
Chính sách bảo mật|Privacy policy
chính sách bảo mật|privacy policy
Điều khoản sử dụng|Terms of use
Áp dụng từ 02/01/2027.|In effect from 2 January 2027.
Điện thoại: 0868 870 027|Phone: +84 868 870 027
Tôi đã đọc|I have read the
và đồng ý cho shop dùng thông tin trên để giao đơn.|and agree that the shop may use the details above to deliver this order.
Giữ bao lâu|How long it is kept
Tên, số điện thoại, địa chỉ và lời nhắn trong đơn tự xóa sau 12 tháng kể từ ngày giao xong. Đơn hủy hoặc hoàn thì tính từ ngày đóng đơn.|The name, phone number, address and note in an order are deleted automatically 12 months after delivery. For cancelled or returned orders, 12 months after the order was closed.
Tin nhắn và ảnh trong khung chat tự xóa sau 12 tháng kể từ tin cuối.|Chat messages and photos are deleted automatically 12 months after the last message.
Shop giữ lại mã đơn, sản phẩm và số tiền để tính sổ, không kèm thông tin của bạn.|The shop keeps the order code, items and amounts for its accounts, without your details.
Địa chỉ mạng|Network address
Khi bạn đặt đơn, tra đơn hoặc nhắn shop, web lưu một mã rút gọn từ địa chỉ mạng trong 1 đến 2 ngày để chặn người phá. Máy chủ của GitHub và Supabase có thể tự ghi địa chỉ mạng của người xem.|When you order, track an order or message the shop, the website keeps a short code made from your network address for 1 to 2 days to stop abuse. GitHub and Supabase servers may log visitors' network addresses themselves.
kèm mã đơn và số điện thoại đã đặt, hoặc gọi|with your order code and the phone number you used, or call
. Bạn cũng có thể rút lại đồng ý. Đơn đang giao thì giao xong shop mới xóa.|. You can also withdraw your consent. If an order is on its way, the details are deleted after delivery.
Áp dụng khi nào|When these terms apply
Khi bạn xem hoặc đặt hàng trên web này. Đơn mua trên Shopee theo quy định của Shopee.|When you browse or order on this website. Orders on Shopee follow Shopee's rules.
Bạn điền đúng tên, số điện thoại và địa chỉ người nhận. Đơn chờ chuyển khoản trong 30 phút, quá giờ thì tự đóng. Shop nhận đơn khi đã thấy tiền vào tài khoản.|Enter the recipient's correct name, phone number and address. An order waits 30 minutes for your transfer, then closes automatically. The shop accepts the order once the money has arrived.
Giá, giảm giá và phí giao tính theo lúc bạn đặt. Shop đổi giá sau đó thì đơn đã đặt vẫn giữ giá cũ.|Prices, discounts and delivery fees are those shown when you order. Later price changes do not affect orders already placed.
Giá|Prices
Hết hàng hoặc ghi nhầm giá|Out of stock or wrong price
Shop nhắn bạn trước khi gói hàng. Bạn không đồng ý đổi thì shop hoàn đủ số tiền đã chuyển.|The shop contacts you before packing. If you do not accept the change, you get a full refund.
Chuyển khoản nhầm|Wrong transfer
ngay. Shop chỉ kiểm tra được khoản đã vào tài khoản của shop.|right away. The shop can only check money that reached its own account.
Hình ảnh|Images
Màu trên màn hình có thể hơi khác màu thật. Bạn hỏi shop trước khi dùng ảnh trên web để bán hàng.|Colours on screen may differ slightly from the real item. Ask the shop before using images from this website to sell anything.
Shop chịu trách nhiệm|What the shop is responsible for
Giao đúng mẫu và số lượng đã đặt. Hàng lỗi hoặc vỡ thì xử lý theo|Delivering the designs and quantities you ordered. Faulty or broken items are handled under the
Bạn không được|What you may not do
Đặt đơn ảo, dùng thông tin của người khác khi họ chưa cho phép hoặc tìm cách phá web. Shop có thể đóng đơn và ngừng trả lời.|Place fake orders, use someone else's details without permission or try to break the website. The shop may close the order and stop replying.
Khi hai bên chưa thống nhất|If we disagree
để cùng giải quyết trước. Quyền của người mua theo pháp luật Việt Nam vẫn giữ nguyên.|first so we can settle it together. Your rights as a buyer under Vietnamese law still apply.
Khi shop sửa điều khoản|If these terms change
Shop ghi ngày mới ở đầu trang này. Đơn đã đặt theo bản có lúc bạn đặt.|The new date is shown at the top of this page. Orders follow the version in effect when they were placed.
Shop giữ gì|What the shop keeps
Tên, số điện thoại, địa chỉ và lời nhắn bạn điền khi đặt, dùng để giao đơn đó. Tin nhắn và ảnh bạn gửi trong khung chat, dùng để trả lời bạn.|The name, phone number, address and note you enter when ordering, used to deliver that order. Messages and photos you send in the chat, used to answer you.
Đưa cho ai|Who receives it
Đơn vị giao hàng nhận tên, số điện thoại và địa chỉ để giao đơn. Dữ liệu lưu trên máy chủ thuê của Supabase. Shop không bán và không đưa cho bên quảng cáo.|The delivery company receives your name, phone number and address to deliver the order. Data is stored on servers rented from Supabase. The shop does not sell it or give it to advertisers.
Muốn xem, sửa hoặc xóa|To see, correct or delete it
kèm mã đơn và số điện thoại đã đặt.|with your order code and the phone number you used.
Theo dõi, quảng cáo|Tracking and ads
Web không gắn công cụ đo lượt xem, không gắn mã quảng cáo.|This website has no visitor analytics and no advertising code.
Tôi đồng ý cho shop dùng thông tin trên để giao đơn.|I agree that the shop may use the details above to deliver this order.
Bạn đánh dấu vào ô này thì shop mới giao được đơn.|Please tick this box so the shop can deliver your order.
Shop chỉ dùng tên và số này để trả lời bạn.|The shop uses this name and number only to answer you.
Tên, số điện thoại, địa chỉ và lời nhắn bạn điền khi đặt, dùng để giao đơn đó.|The name, phone number, address and note you enter when ordering, used to deliver that order.
Máy bạn giữ gì|What your device keeps
Các mẫu đang chọn, mã đơn gần nhất kèm số điện thoại và cuộc chat. Xóa dữ liệu trình duyệt là mất.|Your current picks, your latest order code with its phone number, and the chat. Clearing browser data removes them.
Ai xem được đơn|Who can see an order
Phải có cả mã đơn và số điện thoại mới tra được. Đừng đăng mã đơn lên mạng.|Tracking needs both the order code and the phone number. Don't post your order code online.
Lọc câu hỏi|Filter questions
Đặt và trả tiền|Ordering and payment
Giao hàng|Shipping
Sau khi nhận|After delivery
Người nuôi mèo|Cat owners
Người nuôi chó|Dog owners
Người mê đồ ngọt|Sweet tooths
Người thích hoa văn|Pattern lovers
Một miếng lót, một hộp quà|One coaster, one gift box
Bốn miếng lót, một hộp quà|Four coasters, one gift box
Mười miếng lót, một hộp quà|Ten coasters, one gift box
Hai mươi miếng lót|Twenty coasters
Đá diatomite có phải đá tảo bùn không?|Is diatomite the same as diatomaceous earth?
Phải, là một loại. Trên Shopee shop ghi là đá tảo bùn hoặc đất tảo bùn.|Yes, it is the same material. On Shopee the shop calls it "đá tảo bùn" or "đất tảo bùn".
Hình xoay trên web có giống hàng thật không?|Does the 3D view match the real thing?
Mặt trước là ảnh thật của mẫu. Vân đá, cạnh và mặt sau dựng theo ảnh chụp miếng thật, vị trí từng đường vân trên miếng bạn nhận sẽ khác. Vết nước là mô phỏng. Màu có thể lệch chút tùy màn hình.|The front is a real photo. The stone grain, edge and back are modelled on photos of a real coaster, and the exact lines on yours will differ. The water mark is simulated. Colours may vary slightly by screen.
Mua một miếng được không?|Can I buy just one?
Mẫu mình thích hết hàng thì sao?|What if the design I like is sold out?
Nhắn shop hỏi đặt trước. Hàng order cọc 50%, phần còn lại trả sau khi shop gửi mã vận đơn.|Ask the shop about a pre-order. Pre-orders need a 50% deposit, and you pay the rest after the shop sends a tracking number.
Có cần tạo tài khoản không?|Do I need an account?
Không. Bạn chỉ điền tên, số điện thoại và địa chỉ giao.|No. Just enter a name, phone number and delivery address.
Chọn mẫu rồi thoát web có mất không?|Do I lose my picks if I leave the site?
Không mất, miễn là bạn mở lại bằng đúng máy và trình duyệt đó. Chọn mẫu chưa phải là giữ hàng, đặt đơn rồi shop mới giữ.|No, as long as you come back on the same device and browser. Picking does not reserve stock; placing the order does.
Bao lâu thì nhận được hàng?|How long does delivery take?
Đơn giao qua SPX thường 2 đến 3 ngày là tới tay bạn. Có mã vận đơn thì bạn xem đơn tới đâu ở phần "Tra đơn".|SPX orders usually reach you in 2 to 3 days. Once there is a tracking number, you can follow your order under "Track order".
Muốn nhận trong ngày thì làm sao?|Can I get it the same day?
Shop nhận đơn nội thành TP. Hồ Chí Minh trong ngày. Bạn nhắn shop để đặt, hai bên gọi xe qua app hoặc bạn qua lấy.|The shop takes same-day orders within Ho Chi Minh City. Message the shop, then either side books a driver, or you pick it up.
Gửi thẳng cho người khác làm quà được không?|Can I send it directly as a gift?
Được. Bạn điền tên, số điện thoại, địa chỉ của người nhận. Đơn đã trả trước nên người nhận không phải trả tiền.|Yes. Enter the recipient's details. The order is prepaid, so they pay nothing.
Điền sai địa chỉ thì sửa thế nào?|I entered the wrong address. What now?
Nhắn shop ngay kèm mã đơn để shop xem đơn đã gửi đi chưa.|Message the shop right away with your order code so they can check whether it has shipped.
Mẫu lót ly của shop|Our coasters
Xem tất cả mẫu|See all coasters
Mỗi miếng rộng 10 cm, dày 0,9 cm. Bấm vào một sản phẩm để xem từng mẫu và xoay thử trước khi chọn.|Each coaster is 10 cm wide and 0.9 cm thick. Tap one to see every design and turn it around before you choose.
Miếng lót|Coaster
Rộng 10 cm, dày 0,9 cm. Ly có đáy nhỏ hơn 10 cm thì nằm gọn bên trong.|10 cm wide, 0.9 cm thick. A glass with a base under 10 cm fits inside it.
Ly trong hình|Glass in the picture
Rộng 7,6 cm. Bạn đo ly của mình rồi so với số này.|7.6 cm wide. Measure your own glass and compare.
Laptop trong hình|Laptop in the picture
Rộng 30 cm, để bạn ước chừng chỗ còn trống trên bàn.|30 cm wide, to help you judge the space left on your desk.
Chọn hộp theo dịp tặng|Choose a box for the occasion
Mỗi hộp đựng một miếng lót ly. Hộp bán riêng, tặng mấy miếng thì chọn bấy nhiêu hộp. Lúc chọn mẫu, bạn cũng có thể bấm "Gói quà" để thêm hộp luôn.|Each box holds one coaster. Boxes are sold separately, so choose one box per coaster. You can also tap "Gift wrap" while choosing a design to add a box.
Bạn cần tìm gì?|What are you looking for?
Đặt miếng lót cạnh laptop và ly để xem cỡ|See the size next to a laptop and a glass
Phần ghép sẵn và hộp quà theo dịp|Ready-made sets and gift boxes for each occasion
Rửa lần đầu, mài vết bẩn, phơi khô|First rinse, sanding off stains, drying
Cách đặt hàng|How to order
Mẫu lót ly|Coasters
Thử lên bàn|Try on a desk
Phần quà|Gift sets
Cách dùng|How to use
Chính sách|Policy
Thắc mắc|FAQ
Tra đơn|Track order
Tìm mẫu|Search
Tìm mẫu lót ly|Search coasters
Tên mẫu hoặc hình|Coaster or design name
Gõ tên mẫu, ví dụ mèo cam|Type a name, for example orange cat
Mèo|Cat
Thỏ|Rabbit
Cún|Puppy
Bánh|Cake
Cả bộ|Whole collection
Mẫu này chưa bán trên web, bạn xem trên Shopee.|This one is not sold on this site yet. See it on Shopee.
Chưa thấy mẫu nào khớp. Bạn thử từ ngắn hơn, ví dụ "mèo" hoặc "bánh".|No match found. Try a shorter word, for example "cat" or "cake".
Đã chọn|Selected
Chính|Main
Bản xem thử, đơn đặt ở đây chỉ lưu trong trình duyệt này.|Demo version. Orders placed here are saved in this browser only.
Về trang quản trị|Back to admin
Lót ly đá diatomite|Diatomite stone coasters
Các mẫu khác, bấm để đưa vào giữa|Other designs, select one to bring it to the centre
một miếng|per piece
Chọn đúng mẫu bạn thích|Pick the exact design you like
Ly đổ mồ hôi, bàn vẫn khô|The glass sweats, the table stays dry
Lót ly đá diatomite in hình mèo, thỏ, bánh trái. Hút nước đọng dưới đáy ly, gửi từ TP. Hồ Chí Minh.|Diatomite stone coasters printed with cats, rabbits, cakes and fruit. They absorb the water under your glass. Shipped from Ho Chi Minh City.
Đặt thử lên bàn|Try it on a desk
Mặt trước|Front
Trang chủ|Home
Sản phẩm|Products
Hỗ trợ|Help
Hỏi đáp|FAQ
Lót ly|Coasters
Thông tin sản phẩm|Product details
Cách đặt hàng, phí giao, đổi trả|Ordering, delivery fees, returns
Mặt trước miếng lót ly|Front of the coaster
Đá diatomite, dày 0,9 cm|Diatomite stone, 0.9 cm thick
Giá một miếng|Price per piece
5.0 trên Shopee|5.0 on Shopee
219 đánh giá, tính đến 31/12/2026|219 reviews, as of 31 Dec 2026
TP. Hồ Chí Minh|Ho Chi Minh City
Nơi shop gửi hàng|Where the shop ships from
Tính theo số phần, gửi từ TP. Hồ Chí Minh|Based on the number of items, sent from Ho Chi Minh City
Gửi từ TP. Hồ Chí Minh|Sent from Ho Chi Minh City
Chọn mẫu lót ly bạn thích|Choose the coasters you like
Lọc theo chủ đề|Filter by theme
Tất cả|All
Thú cưng|Pets
Bánh trái|Cakes and fruit
Họa tiết|Patterns
Quà tặng|Gifts
Hình dáng|Shape
Tròn|Round
Vuông|Square
Lục giác|Hexagon
Cắt theo hình|Cut to shape
Tròn, có lỗ ở giữa|Round, with a hole in the middle
Sắp xếp|Sort
Theo shop|Shop's order
Giá thấp trước|Lowest price first
Giá cao trước|Highest price first
Xem hết các mẫu|See all coasters
Chưa có mẫu nào ở nhóm này.|No coasters in this group yet.
Các mẫu nhân vật và đồ dùng khác, xem hình trên Shopee|Other character designs and items, see pictures on Shopee
Giá trên web và trên Shopee có thể khác nhau theo từng chương trình.|Prices here and on Shopee may differ depending on each promotion.
Giá một miếng, ghi ngày 31/12/2026. Shopee hay có khuyến mãi nên giá cuối tính theo trang sản phẩm.|Price per piece, recorded on 31 Dec 2026. Shopee often runs promotions, so the final price is the one on the product page.
Chọn|Select
Chọn mẫu|Choose design
Hết hàng|Sold out
Đặt thử lên bàn của bạn|Try it on your desk
Chọn miếng lót ly|Choose a coaster
Màu mặt bàn|Desk colour
Gỗ sáng|Light wood
Gỗ tối|Dark wood
Trắng|White
Đặt ly lên|Put the glass on
Nhấc ly ra|Lift the glass off
Chọn mẫu này|Choose this design
Đã thêm|Added
Ghép sẵn vài phần quà|A few ready-made gift sets
Bấm một nút là cả phần vào đơn. Bạn vẫn đổi mẫu, bớt hoặc thêm từng món được.|One tap puts the whole set in your order. You can still change designs, remove or add single items.
Cho người nuôi mèo|For cat owners
Một miếng mèo đen trắng, một miếng mèo trong quả táo, mỗi miếng một hộp buộc nơ.|One black and white cat coaster and one cat-in-an-apple coaster, each in its own box tied with a bow.
Cho người hảo ngọt|For those with a sweet tooth
Một miếng bánh, một miếng cà chua, mỗi miếng một hộp buộc nơ.|One pastry coaster and one tomato coaster, each in its own box tied with a bow.
Cả phần|Whole set
Chọn cả phần|Choose the whole set
Đang thiếu món|An item is out of stock
Không đủ hàng|Not enough stock
Hộp quà buộc nơ|Gift box with a bow
Một miếng đá mỏng, hút nước dưới đáy ly|A thin piece of stone that absorbs the water under your glass
Lót ly rộng 10 cm, dày 0,9 cm|Coaster, 10 cm wide and 0.9 cm thick
0,9 cm|0.9 cm
Vì sao đá hút được nước|Why the stone absorbs water
Đá diatomite có nhiều lỗ rất nhỏ. Nước dưới đáy ly ngấm vào các lỗ này rồi bay hơi dần.|Diatomite has many tiny pores. Water under the glass soaks into them and slowly evaporates.
Mới mở hộp|Fresh out of the box
Mặt đá có thể còn ít bột mịn. Rửa sơ bằng nước sạch rồi dùng.|There may be a little fine powder on the surface. Rinse it with clean water, then use it.
Hút nước chậm hơn trước|Absorbs more slowly than before
Để ở chỗ thoáng cho hơi ẩm bên trong bay hết, miếng lót sẽ hút lại như cũ.|Leave it in an airy place until the moisture inside is gone and it will absorb as before.
Dính bẩn hoặc trầy|Stains or scratches
Dùng giấy nhám mịn mài nhẹ chỗ bẩn.|Gently rub the stain with fine sandpaper.
Hàng lỗi hoặc vỡ khi giao|Faulty or broken on arrival
Quay video lúc mở hộp và báo shop ngay khi nhận hàng. Shop nhận xử lý và đổi trả, kể cả lỗi do vận chuyển.|Film yourself opening the box and tell the shop as soon as you receive it. The shop will handle it and accept exchanges or returns, including for shipping damage.
219 đánh giá trên Shopee,|219 reviews on Shopee,
tính đến 31/12/2026|as of 31 Dec 2026
"Lot ly xinh, hinh in dep ro net, sop dong goi hang can than, giao hang nhanh"|"Pretty coaster, the print is nice and sharp, the shop packed it carefully, fast delivery" (translated from Vietnamese)
l*****7 trên Shopee, mẫu Mèo mạnh mẽ, 02/11/2026|l*****7 on Shopee, Strong Cat design, 2 Nov 2026
Đặt ngay trên web, không cần tài khoản|Order right here, no account needed
Mở sản phẩm bạn thích, chọn mẫu, cách gói và số miếng.|Open a coaster you like, pick the design, wrapping and quantity.
Điền nơi giao|Enter delivery details
Tên, số điện thoại và địa chỉ. Tổng tiền gồm phí giao hiện sẵn.|Name, phone number and address. The total, delivery included, is already shown.
Chuyển khoản|Bank transfer
Quét mã QR trong 30 phút, số tiền và nội dung điền sẵn.|Scan the QR code within 30 minutes. The amount and message are filled in for you.
Theo dõi đơn|Follow your order
Bấm "Tra đơn" ở đầu trang, nhập mã đơn và số điện thoại. Shop giao qua SPX.|Tap "Track order" at the top of the page, then enter your order code and phone number. The shop delivers with SPX.
Xem đơn của bạn|View your order
Xem các mẫu|See the coasters
Mua trên Shopee thì bấm vào từng sản phẩm. Cần hỏi thêm thì|To buy on Shopee, open each product. For questions,
nhắn shop|message the shop
Nhắn shop|Message us
Mua trên Shopee|Buy on Shopee
Theo dõi shop|Follow us
Xem trang của shop|Visit our page
Xem cả gian hàng|See the whole store
Chính sách mua hàng|Purchase policy
chính sách mua hàng|purchase policy
Áp dụng khi bạn mua trực tiếp với shop. Đơn mua trên Shopee theo quy định của Shopee.|Applies when you buy directly from the shop. Orders on Shopee follow Shopee's rules.
Thanh toán|Payment
Shop không hỗ trợ thanh toán khi nhận hàng (COD).|The shop does not offer cash on delivery (COD).
Đơn đặt trên web|Orders on this website
Chuyển khoản trước 100% tiền hàng và phí giao, trong 30 phút từ lúc đặt.|Transfer 100% of the goods and delivery fee in advance, within 30 minutes of ordering.
Đơn hỏa tốc trong ngày,|Same-day express orders,
để đặt|to order
Thanh toán 100% sau khi shop lên đơn và tiến hành gửi hàng.|Pay 100% once the shop has confirmed the order and starts sending it.
Hàng order,|Pre-orders,
Cọc 50% để shop lên đơn và giữ mẫu. Phần còn lại thanh toán sau khi shop gửi link theo dõi hoặc mã vận đơn.|Pay a 50% deposit so the shop can place the order and hold your design. Pay the rest after the shop sends a tracking link or tracking number.
Vận chuyển|Delivery
Đơn nội thành trong ngày,|Same-day orders within the city,
Shop hoặc bạn đặt xe qua app, hoặc bạn qua lấy trực tiếp. Shop hỗ trợ một phần phí tùy số lượng mỗi đơn.|The shop or you can book a driver through an app, or you can pick it up yourself. The shop covers part of the fee depending on the quantity.
Hỗ trợ sau khi mua|After-sales support
Quay video khi nhận hàng|Film the unboxing
Quay từ lúc hàng còn nguyên seal tới khi mở xong, thấy rõ tình trạng hàng.|Film from when the seal is intact until the package is fully open, clearly showing the condition of the goods.
Shop nhận đổi trả|The shop accepts exchanges and returns
Khi sản phẩm lỗi từ phía shop hoặc hư hại do vận chuyển. Bạn báo shop ngay khi nhận hàng.|When the product has a fault on the shop's side or was damaged in transit. Tell the shop as soon as you receive it.
Shop không nhận hoàn trả|The shop does not accept returns
Khi bạn đổi nhu cầu hoặc sở thích sau khi đơn đã được xác nhận.|When you change your mind after the order has been confirmed.
Thắc mắc thường gặp|Frequently asked questions
Tìm câu trả lời|Find an answer
Ví dụ: phí giao, vỡ, mã đơn|For example: delivery fee, broken, order code
Chưa có câu trả lời cho ý này, bạn thử từ khác hoặc nhắn shop.|No answer for this yet. Try another word or message the shop.
Giá ghi trên web là giá một miếng hay cả bộ?|Is the price for one piece or a whole set?
Một sản phẩm có nhiều mẫu, chọn thế nào?|Each coaster has several designs. How do I choose one?
Bấm "Chọn mẫu" ở sản phẩm bạn thích rồi bấm vào mẫu muốn lấy. Mẫu nào cũng được thì để shop chọn giúp. Trong đơn vẫn đổi mẫu được, trước khi bấm đặt.|Tap "Choose design" on a coaster you like, then tap the design you want. If any design is fine, let the shop choose. You can still change it in your order before you place it.
Bấm vào sản phẩm để xem các mẫu, rồi nhắn shop mẫu bạn muốn lấy.|Tap a coaster to see its designs, then message the shop with the one you want.
Phí giao hàng bao nhiêu?|How much is delivery?
Có được trả tiền khi nhận hàng không?|Can I pay on delivery?
Không. Đơn đặt trên web chuyển khoản trước toàn bộ.|No. Orders on this website are paid in full by bank transfer in advance.
Quá 30 phút chưa kịp chuyển khoản thì sao?|What if I can't transfer within 30 minutes?
Đơn tự đóng, bạn đặt lại đơn mới. Nếu tiền đã chuyển rồi, bấm "Tra đơn" ở đầu trang rồi bấm "Tôi đã chuyển khoản" để shop kiểm tra.|The order closes by itself and you can place a new one. If you have already sent the money, tap "Track order" at the top of the page, then "I have transferred" so the shop can check.
Đặt rồi có hủy được không?|Can I cancel after ordering?
Đơn đã đặt trên web không hủy được, bạn xem lại mẫu và địa chỉ trước khi bấm đặt. Shop không nhận hoàn trả khi bạn đổi ý sau khi đơn đã được xác nhận.|Orders placed on this website cannot be cancelled, so please check the designs and address first. The shop does not accept returns if you change your mind after the order is confirmed.
Tôi không nhớ mã đơn thì tra bằng cách nào?|How do I track my order if I forgot the code?
Mở lại web bằng đúng máy và trình duyệt đã đặt rồi bấm "Tra đơn", đơn gần nhất đã điền sẵn.|Open this website on the same device and browser you ordered with and tap "Track order". Your latest order is already filled in.
Mua trên web và mua trên Shopee khác nhau chỗ nào?|What is the difference between buying here and on Shopee?
Giá và số hàng ở hai nơi tính riêng. Mua trên web thì chuyển khoản trước cho shop, mua trên Shopee thì theo quy định của Shopee.|Prices and stock are separate. Here you pay the shop by bank transfer in advance; on Shopee, Shopee's rules apply.
Lót ly bị bẩn hoặc hút nước chậm thì làm sao?|What if the coaster is stained or absorbs slowly?
Mài nhẹ chỗ bẩn bằng giấy nhám mịn. Hút chậm thì để ở chỗ thoáng cho khô hẳn, miếng lót sẽ hút lại như cũ.|Gently rub stains with fine sandpaper. If it absorbs slowly, leave it in an airy place to dry completely and it will absorb as before.
Hàng tới bị vỡ hoặc lỗi thì làm gì?|What if it arrives broken or faulty?
Quay video từ lúc hàng còn nguyên seal tới khi mở xong rồi nhắn shop ngay khi nhận hàng để được hướng dẫn gửi video. Shop nhận đổi trả khi sản phẩm lỗi từ phía shop hoặc hư hại do vận chuyển.|Film from when the seal is intact until the package is fully open, then message the shop as soon as you receive it. They will tell you how to send the video. The shop accepts exchanges and returns when the product has a fault on the shop's side or was damaged in transit.
Đóng|Close
Đóng khung chat|Close chat
Tin nhắn|Messages
Tên của bạn|Your name
Số điện thoại, không bắt buộc|Phone number, optional
Nhập tin nhắn|Type a message
Gửi|Send
Đang gửi|Sending
Ảnh|Photo
Gửi ảnh|Send a photo
Icon|Emoji
Chọn icon|Choose an emoji
Bỏ ảnh|Remove photo
Ảnh sắp gửi|Photo to send
Ảnh trong tin nhắn|Photo in message
Đang tải ảnh|Loading photo
Ảnh này không còn lưu|This photo is no longer stored
Bạn cần hỏi mẫu, đặt hàng order hay giao trong ngày thì nhắn ở đây, gửi kèm ảnh cũng được. Câu trả lời của shop hiện trong khung này. Để xem lại, bạn mở web bằng đúng máy và trình duyệt đang dùng.|Message us here to ask about a coaster, pre-order or get same-day delivery. You can attach photos too. The shop's replies appear in this box, usually in Vietnamese. To see them again, open the website on this same device and browser.
Câu trả lời của shop hiện trong khung này. Để xem lại, bạn mở web bằng đúng máy và trình duyệt đang dùng.|The shop's replies appear in this box. To see them again, open the website on this same device and browser.
Cuộc chat trước đã đóng. Bạn nhắn tin mới để bắt đầu lại nhé.|The previous chat was closed. Send a new message to start again.
Cuộc chat trước đã đóng. Bạn điền tên rồi gửi lại nhé.|The previous chat was closed. Enter your name and send again.
Không đọc được ảnh này, bạn thử ảnh JPG hoặc PNG.|This photo can't be read. Try a JPG or PNG.
Ảnh này quá nặng, bạn chọn ảnh khác giúp nhé.|This photo is too large. Please choose another.
Không nhận được ảnh này, bạn chọn ảnh khác giúp nhé.|This photo can't be accepted. Please choose another.
Bạn chưa nhập tin nhắn.|Please type a message.
Bạn gửi hơi nhiều ảnh, chờ một lúc rồi gửi tiếp nhé.|You've sent a lot of photos. Wait a while, then send more.
Bạn nhắn hơi nhanh, chờ vài phút rồi gửi tiếp nhé.|You're sending messages a bit fast. Wait a few minutes, then continue.
Shop đang nhận nhiều tin nhắn, bạn thử lại sau ít phút.|The shop is receiving many messages. Please try again in a few minutes.
Tin nhắn cần từ 1 đến 1000 ký tự.|Messages must be 1 to 1,000 characters.
Tin nhắn dài quá 1000 ký tự, bạn tách ra giúp nhé.|The message is over 1,000 characters. Please split it.
Xem đơn|View order
Đơn của bạn|Your order
Quay lại|Back
Mẫu đã chọn|Your picks
Nơi giao|Delivery
Giao tới đâu?|Where should we deliver?
Sửa|Edit
Tên người nhận|Recipient's name
Số điện thoại|Phone number
Tỉnh, thành phố|Province or city
Phường, xã|Ward or commune
Địa chỉ chi tiết|Street address
Gõ hoặc chọn tỉnh thành|Type or choose a province or city
Gõ hoặc chọn phường, xã|Type or choose a ward or commune
Chọn tỉnh thành trước|Choose a province or city first
Số nhà, tên đường, tòa nhà hoặc thôn, ấp|House number, street, building or hamlet
Không có tên này trong danh sách mới.|This name is not in the current official list.
Bạn chọn tỉnh thành nhé.|Please choose a province or city.
Bạn chọn một tên trong danh sách tỉnh thành nhé.|Please choose a province or city from the list.
Bạn chọn phường, xã nhé.|Please choose a ward or commune.
Bạn chọn một tên trong danh sách phường, xã nhé.|Please choose a ward or commune from the list.
Bạn điền số nhà, tên đường nhé.|Please enter the house number and street.
Địa chỉ còn thiếu, bạn ghi rõ số nhà, tên đường.|The address is incomplete. Please include the house number and street.
Lời nhắn cho shop, không bắt buộc|Note to the shop, optional
Ví dụ: gọi trước khi giao|For example: call before delivery
Có mã giảm giá|I have a discount code
Mã giảm giá|Discount code
Áp dụng|Apply
Shop nhận chuyển khoản trước, không thu tiền khi giao. Đơn đã đặt không hủy được, xem|The shop takes bank transfers in advance and does not collect cash on delivery. Orders cannot be cancelled once placed, see the
. Shop chỉ dùng tên, số điện thoại và địa chỉ để giao đơn này.|. The shop uses your name, phone number and address only to deliver this order.
Tiếp tục, điền nơi giao|Continue to delivery details
Đặt hàng và lấy mã QR|Place order and get QR code
Đang gửi đơn|Placing your order
Đơn đang trống|Your order is empty
Đơn đang trống. Mở một sản phẩm rồi chọn mẫu bạn thích là bắt đầu được.|Your order is empty. Open a coaster and choose a design you like to get started.
Mở một sản phẩm, chọn mẫu bạn thích rồi bấm "Thêm vào đơn".|Open a coaster, choose a design you like, then tap "Add to order".
đổi mẫu|change design
Tiền hàng|Goods
Phí giao|Delivery fee
Miễn phí|Free
Tổng cộng|Total
Bạn điền tên người nhận nhé.|Please enter the recipient's name.
Bạn điền số điện thoại để shop và người giao gọi được.|Please enter a phone number so the shop and the courier can call you.
Số điện thoại cần đủ 10 số, ví dụ 0901234567.|The phone number needs 10 digits, for example 0901234567.
Số điện thoại cần đủ 10 số.|The phone number needs 10 digits.
Địa chỉ còn thiếu, bạn ghi rõ số nhà, đường, phường.|The address is incomplete. Please include the house number, street and ward.
Bạn chưa nhập tên.|Please enter your name.
Bạn chưa chọn mẫu nào.|You haven't chosen a coaster yet.
Đơn vừa đổi, bạn bấm áp dụng mã giảm giá lại nhé.|Your order has changed. Please apply the discount code again.
Mã này không đúng hoặc đã hết hạn.|This code is wrong or has expired.
Giá hoặc phí giao vừa đổi. Bạn xem lại tổng tiền rồi bấm đặt lần nữa nhé.|The price or delivery fee has just changed. Check the total, then place the order again.
Có mẫu vừa ngừng bán, bạn tải lại trang giúp shop.|An item is no longer on sale. Please reload the page.
Số lượng chưa đúng.|The quantity is not valid.
Số này vừa đặt nhiều đơn. Bạn nhắn shop giúp nhé.|This number has just placed many orders. Please message the shop.
Số này đang có 2 đơn chờ chuyển khoản. Bạn hoàn tất các đơn đó trước nhé.|This number already has 2 orders waiting for payment. Please complete those first.
Shop đang nhận nhiều đơn, bạn thử lại sau ít phút.|The shop is receiving many orders. Please try again in a few minutes.
Shop chưa cài phí giao nên web tạm chưa nhận đơn. Bạn nhắn shop giúp nhé.|The delivery fee hasn't been set, so the website can't take orders yet. Please message the shop.
Shop chưa mở nhận đơn trên web. Bạn nhắn shop giúp nhé.|The shop isn't taking orders on the website yet. Please message the shop.
Web tạm chưa nhận đơn vì shop đang cài đặt tài khoản nhận tiền hoặc phí giao. Các mẫu bạn chọn vẫn được giữ trên máy này.|The website isn't taking orders for now because the shop is setting up its bank account or delivery fee. Your picks are kept on this device.
Web đang không kết nối được để nhận đơn, bạn thử tải lại trang. Các mẫu bạn chọn vẫn được giữ trên máy này.|The website can't connect to take orders. Try reloading the page. Your picks are kept on this device.
Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.|Can't connect to the server. Check your connection and try again.
Máy chủ đang bận, bạn thử lại sau.|The server is busy. Please try again later.
Trình duyệt đã đầy bộ nhớ, thử ảnh nhỏ hơn.|The browser's storage is full. Try a smaller photo.
Xem ảnh cả bộ|See the whole set
Xem riêng mẫu đang chọn|See the chosen design
Miếng lót ly 3D, kéo để xoay mọi hướng|3D coaster, drag to turn it any way
Mẫu nào cũng được, shop chọn giúp|Any design, let the shop choose
Shop chọn giúp|Shop's choice
Bớt số lượng|Decrease quantity
Thêm số lượng|Increase quantity
Chất liệu|Material
Đá diatomite|Diatomite stone
Cỡ|Size
10 × 10 cm, dày 0,9 cm|10 × 10 cm, 0.9 cm thick
Còn lại|Left
Xem trên Shopee|View on Shopee
Lưu thay đổi|Save changes
Xem đơn và đặt|View order and check out
Bạn chọn một mẫu ở trên trước nhé.|Please choose a design above first.
Đặt hàng thành công|Order placed
Đơn của bạn tới đâu rồi?|Where is your order?
Mã đơn|Order code
Số điện thoại đặt hàng|Phone number used to order
Đang tìm đơn|Looking for your order
Không thấy đơn khớp với mã và số điện thoại này. Bạn kiểm tra lại giúp nhé.|No order matches this code and phone number. Please check them again.
Không thấy đơn này.|This order was not found.
Chờ bạn chuyển khoản|Waiting for your transfer
Shop đang kiểm tra tiền|The shop is checking your payment
Shop đã nhận tiền|Payment received
Đơn đã đóng|Order closed
Đang đóng gói|Packing
Đang giao|Out for delivery
Đã giao|Delivered
Hoàn hàng|Returned
Shop xem tài khoản rồi xác nhận, bạn không cần làm gì thêm. Giữ mã đơn này để theo dõi.|The shop checks its account and confirms. You don't need to do anything else. Keep this order code to follow your order.
Shop chưa thấy tiền của đơn này. Nếu bạn đã chuyển,|The shop hasn't seen the payment for this order. If you have sent it,
kèm mã đơn nhé.|with your order code.
Đơn chưa được báo chuyển khoản trong 30 phút nên đã đóng. Bạn đã chuyển tiền rồi thì bấm nút dưới đây.|No transfer was reported within 30 minutes, so the order was closed. If you have already sent the money, tap the button below.
Đơn này đã đóng. Nếu bạn đã chuyển tiền, nhắn shop kèm mã đơn nhé.|This order is closed. If you have sent the money, message the shop with your order code.
Tôi đã chuyển khoản|I have transferred
Còn|You have
để chuyển khoản.|left to transfer.
Quét mã bằng app ngân hàng, số tiền và nội dung đã điền sẵn. Đang mở web trên điện thoại thì lưu ảnh QR rồi chọn ảnh trong app ngân hàng.|Scan the code with a Vietnamese banking app. The amount and message are already filled in. If you're on your phone, save the QR image and open it in your banking app.
Trước khi chuyển, bạn xem tên người nhận trong app ngân hàng có đúng tên chủ tài khoản ở trên không. Khác tên thì dừng lại và|Before you pay, check that the recipient name in your banking app matches the account holder above. If it is different, stop and
Chưa lấy được số tài khoản của shop. Bạn bấm tra đơn lại nhé.|Could not load the shop's bank account. Please track your order again.
Bản xem thử, đừng chuyển tiền thật.|This is a demo. Do not send real money.
Ngân hàng|Bank
Số tài khoản|Account number
Chủ tài khoản|Account holder
Số tiền|Amount
Nội dung|Message
Sao chép|Copy
Đã sao chép|Copied
Lưu ảnh QR|Save QR image
Không tạo được mã QR, bạn chuyển theo thông tin bên cạnh nhé.|The QR code couldn't be created. Please transfer using the details shown.
Lót ly đá diatomite, bán từ 2026.|Diatomite coasters, on sale since 2026.
Phường Phước Long, TP. Hồ Chí Minh|Phước Long Ward, Ho Chi Minh City
Xem hàng|Browse
Đặt hàng|Place an order
Mèo rừng|Wildcat
Mèo Thỏ bá đạo|Cheeky Cat and Rabbit
Táo mèo|Apple Cat
Tô ma tô|Tomato
Pastel đáng yêu|Lovely Pastel
Gấu mèo đen|Black Bear and Cat
Bánh donut|Donut
Bánh ngọt|Pastries
Cún vàng vuông|Square Yellow Puppy
Gạch hoa|Floral Tile
Khuy cài áo|Shirt Buttons
Táo mèo đỏ|Red Apple Cat
Emoji hoạt hình|Cartoon Emoji
Táo Apple|Apple
Bé Cừu|Little Sheep
Biển cả|The Sea
Mèo cưng|Pet Cats
Thỏ Bunny|Bunny
Bao lì xì Thỏ Mèo, set 10|Rabbit and Cat lucky money envelopes, set of 10
Bé Sao Nhỏ|Little Star
Cún iu Puppy|Puppy Love
Đĩa CD retro|Retro CD
Câu chuyện đồ chơi|Toy Story
Maruko và Hanawa|Maruko and Hanawa
Xóm nhí nhố|Silly Neighbourhood
Lót chuột kê tay|Mouse pad with wrist rest
Bình nước 500ml|500 ml water bottle
Hàng in lệch, 40.000đ|Misprinted items, 40,000đ
Vải chắp xanh lá|Green patchwork
Mèo đen trắng|Black and white cat
Sọc vàng|Yellow stripes
Mèo Good|Good cat
Thỏ cài hoa|Rabbit with a flower
Thỏ giơ tay|Rabbit, arms up
Mèo giơ tay|Cat, arms up
Cún đốm|Spotted puppy
Cún đeo tai nghe|Puppy with headphones
Happy xanh rêu|Moss green Happy
Cún dài|Long puppy
Táo thắt nơ|Apple with a bow
Chữ Apple|The word Apple
Mèo trong quả táo|Cat in an apple
Nền xanh lá|Green background
Cà chua lớn|Big tomato
Chùm cà chua|Tomatoes on the vine
Nền kẻ ô|Checked background
Túi lưới Lucky|Lucky net bag
Trái tim|Hearts
Sao|Stars
Nơ|Bows
Sọc lượn|Wavy stripes
Gấu trúc|Panda
Mèo đen|Black cat
Gấu đen|Black bear
Voi|Elephant
Dâu tây|Strawberry
Kem xanh|Blue icing
Sô cô la|Chocolate
Dâu hồng|Pink strawberry
Doughnut dâu|Strawberry doughnut
Bánh mì sô cô la|Chocolate bread
Cún nơ đỏ|Puppy, red bow
Cún vòng cổ xanh|Puppy, blue collar
Cún đội mũ xanh|Puppy, blue hat
Cún lông xù|Fluffy puppy
Hồng dây xoắn|Pink scrolls
Hồng nhánh hoa|Pink flower branch
Xanh lá bông lớn|Green, big flower
Xanh lá viền đậm|Green, bold outline
Sao hồng nền sọc|Pink stars on stripes
Sao đen nền ca rô|Black stars on checks
Sao xanh nền cam|Blue stars on orange
Sao đen nền trắng|Black stars on white
Khuy xanh ca rô|Blue checked button
Khuy vàng|Yellow button
Khuy hồng chấm bi|Pink polka dot button
Khuy chắp vải|Patchwork button
Mèo và táo đỏ|Cat and red apples
Nhiều táo|Lots of apples
Kem và táo|Ice cream and apple
Mặt vàng|Yellow face
Mặt hồng|Pink face
Mặt trắng tím|White and purple face
Mặt xanh dương|Blue face
Táo ca rô xanh|Blue checked apple
Táo xanh lá|Green apple
Táo đỏ chấm bi|Red polka dot apple
Táo hồng|Pink apple
Cừu nền hồng|Sheep on pink
Cừu ôm trăng|Sheep holding the moon
Cừu gặm cỏ|Grazing sheep
Cừu nền xanh|Sheep on blue
Sao biển cam|Orange starfish
Ốc cam|Orange sea snail
Ốc xanh|Blue sea snail
Sò xanh|Blue scallop
Sao biển xanh|Blue starfish
Sò cam|Orange scallop
Hổ|Tiger
Cừu|Sheep
Gấu|Bear
Chuột hamster|Hamster
Cherry nền ca rô|Cherry on checks
Bánh kem hồng|Pink cake
Bánh kem xanh|Blue cake
Cherry nhỏ|Small cherries
Mèo nâu trắng|Brown and white cat
Mèo trắng|White cat
Mèo cam|Orange cat
Mèo xám|Grey cat
Thỏ và sao|Rabbit and stars
Ba chú thỏ|Three rabbits
Mỗi miếng một hộp.|One box per coaster.
Giao qua SPX, thường 2 đến 3 ngày là bạn nhận được hàng.|Delivered by SPX. Orders usually reach you in 2 to 3 days.
Phí giao tính theo số phần trong đơn.|The delivery fee depends on the number of items in the order.
Mỗi miếng lót ly hay hộp quà là một phần.|Each coaster or gift box counts as one item.
Shop báo phí giao khi bạn nhắn.|Message the shop for the delivery fee.
Được. Shop bán từng miếng, mỗi mẫu lấy một miếng cũng được.|Yes. Coasters are sold one by one, and you can take one of each design.
`.trim().split('\n').map(l=>{const i=l.indexOf('|');return [l.slice(0,i),l.slice(i+1)]}));
const nh=(n,a,b=a+'s')=>n+' '+(+n===1?a:b),tien=s=>s.replace(/\d{1,3}(?:\.\d{3})+(?=đ|$)/g,x=>x.replace(/\./g,','));
// Bảng phí: "1 đến 10 phần: 14.000đ; từ 20 phần: 25.000đ"
const phi=s=>tien(s).replace(/Mỗi đơn/i,'Per order').replace(/(\d+) đến (\d+) phần/g,'$1 to $2 items').replace(/từ (\d+) phần/gi,'$1 items or more');
// "Tên mẫu (Hình) x 2, Tên khác x 1"
const mon=s=>s.replace(/(.+?)(?: \((.+?)\))? x (\d+)(, |$)/g,(_,a,b,n,c)=>d(a)+(b?' ('+d(b)+')':'')+' x '+n+c);
const cap=s=>{if(D.has(s))return D.get(s);const i=s.lastIndexOf(', ');return i<0?d(s):d(s.slice(0,i))+', '+d(s.slice(i+2))};
const giam=s=>s.split(' · ').map(x=>x.replace(/^(.+): giảm (\d+)%(?: (.+))?$/,(_,a,n,b)=>`${d(a)}: ${n}% off`+(b?' '+(nho.get(b)||b):''))).join(' · '),nho=new Map([...D].map(([a,b])=>[a.toLowerCase(),b.toLowerCase()]));
const R=[[/^(.+), về đầu trang$/,(_,a)=>a+', back to top'],[/^Gồm (.+) cũ$/,(_,a)=>'Includes former '+a],[/^(\d+) mẫu còn hàng, thuộc (\d+) sản phẩm\.$/,(_,a,b)=>`${a} designs in stock across ${b} collections.`],
[/^.+: giảm \d+%.*$/,s=>giam(s)],
[/^Từ ([\d.]+đ)$/,(_,a)=>'From '+tien(a)],[/^Giao từ ([\d.]+đ)$/,(_,a)=>'Delivery from '+tien(a)],[/^Giao ([\d.]+đ)$/,(_,a)=>'Delivery '+tien(a)],
[/^(\d+) sản phẩm$/,(_,n)=>nh(n,'coaster')],[/^Đã chọn (\d+)$/,(_,n)=>'Selected '+n],[/^Chỉ còn (\d+)$/,(_,n)=>'Only '+n+' left'],[/^(\d+) miếng$/,(_,n)=>nh(n,'piece')],
[/^([\d.]+đ) một (miếng|phần)$/,(_,a,b)=>tien(a)+(b==='phần'?' each':' per piece')],[/^Thêm vào đơn, (.+)$/,(_,a)=>'Add to order, '+tien(a)],
[/^Đã thêm (\d+) miếng, shop chọn mẫu(, gói quà)?\.$/,(_,n,g)=>`Added ${nh(n,'piece')}, shop's choice of design${g?', gift-wrapped':''}.`],[/^Đã thêm (\d+) miếng (.+?)(, gói quà)?\.$/,(_,n,h,g)=>`Added ${nh(n,'piece')}: ${d(h)}${g?', gift-wrapped':''}.`],[/^Đã thêm (\d+)(, gói quà)?\.$/,(_,n,g)=>`Added ${n}${g?', gift-wrapped':''}.`],
[/^(.+), hình (.+), 10 × 10 cm\. Laptop và ly vẽ theo cùng tỉ lệ\.$/,(_,a,b)=>`${d(a)}, ${d(b)} design, 10 × 10 cm. The laptop and glass are drawn to the same scale.`],
[/^Lót ly (.+), (.+), trên mặt bàn$/,(_,a,b)=>`${d(a)} coaster, ${d(b)}, on a desk`],[/^Lót ly (.+)$/,(_,a)=>d(a)+' coaster'],
[/^Đang xem (.+)$/,(_,a)=>'Showing '+cap(a)],[/^Chọn (.+)$/,(_,a)=>'Choose '+d(a)],[/^Xem (.+) trên Shopee$/,(_,a)=>`View ${d(a)} on Shopee`],[/^Đổi mẫu (.+)$/,(_,a)=>'Change design: '+cap(a)],[/^Đổi cách gói (.+)$/,(_,a)=>'Change wrapping: '+cap(a)],[/^Gói quà, hộp (.+)$/,(_,a)=>'Gift wrap, '+d(a)+' box'],[/^hộp ([\d.]+đ)$/,(_,a)=>'box '+tien(a)],[/^Thêm (từ )?([\d.]+đ)$/,(_,t,a)=>(t?'From ':'')+'+'+tien(a)],[/^Bớt (.+)$/,(_,a)=>'Remove one: '+cap(a)],[/^Thêm (.+)$/,(_,a)=>'Add one: '+cap(a)],
[/^(\d+) món, chưa gồm phí giao$/,(_,n)=>nh(n,'item')+', delivery not included'],[/^Đơn đang có (\d+) món, tạm tính (.+)\.$/,(_,n,a)=>`Your order has ${nh(n,'item')}, subtotal ${tien(a)}.`],
[/^Phí giao, (\d+) phần$/,(_,n)=>'Delivery fee, '+nh(n,'item')],[/^Mua thêm (.+) để được miễn phí giao$/,(_,a)=>`Add ${tien(a)} more for free delivery`],[/^Mã QR chuyển khoản (.+)$/,(_,a)=>'Transfer QR code '+tien(a)],[/^Mã này dùng cho đơn từ (.+)\.$/,(_,a)=>`This code is for orders from ${tien(a)}.`],
[/^Tìm thấy (\d+) kết quả$/,(_,n)=>nh(n,'result')],[/^Cả bộ, (\d+) mẫu$/,(_,n)=>'Whole collection, '+nh(n,'design')],[/^Mẫu này còn (\d+) miếng\.$/,(_,n)=>`Only ${n} left in this design.`],[/^Mã (.+)$/,(_,a)=>'Code '+a],[/^(.+) đã hết hàng\.$/,(_,a)=>d(a)+' is sold out.'],[/^(.+) chỉ còn (\d+) cái, bạn bớt lại giúp shop\.$/,(_,a,n)=>`Only ${n} of ${d(a)} left. Please reduce the quantity.`],[/^(.+) chỉ còn (\d+) cái, bạn đã chọn (\d+)\.$/,(_,a,n,m)=>`Only ${n} of ${d(a)} left, and you have already selected ${m}.`],[/^(.+) chỉ còn (\d+) cái\.$/,(_,a,n)=>`Only ${n} of ${d(a)} left.`],
[/^(.+) vừa hết hàng, bạn bỏ ra rồi đặt tiếp nhé\.$/,(_,a)=>d(a)+' has just sold out. Remove it, then continue.'],[/^(.+) vừa ngừng bán nên đã bỏ khỏi đơn\.$/,(_,a)=>d(a)+' is no longer on sale, so it was removed from your order.'],
[/^Giá hoặc phí giao vừa đổi, tổng mới là (.+?đ)\. .+$/,(_,a)=>`The price or delivery fee has just changed. The new total is ${tien(a)}. Check it, then place the order again.`],
[/^Giá một miếng\. Hiện các mẫu từ (.+) đến (.+)\.$/,(_,a,b)=>`For one piece. Coasters currently range from ${tien(a)} to ${tien(b)}.`],[/^Phí giao (.+đ) một đơn, không tính theo số lượng\.$/,(_,a)=>`Delivery is ${tien(a)} per order, whatever the quantity.`],[/^Miễn phí giao cho đơn từ (.+đ)(\.?)$/,(_,a,c)=>'Free delivery on orders from '+tien(a)+c],
[/^(?:\d+ đến \d+ phần|Mỗi đơn): .+$/,s=>phi(s)],[/^(GO\w+): (.+)$/,(_,a,b)=>a+': '+d(b)],[/^(.+ x \d+)\. Tổng (.+)\.$/,(_,a,b)=>`${mon(a)}. Total ${tien(b)}.`],[/^.+ x \d+$/,s=>mon(s)],
[/^(.+), mã vận đơn$/,(_,a)=>a+', tracking number'],[/^Nhắn shop, có (\d+) tin mới$/,(_,n)=>`Message us, ${nh(n,'new message')}`],[/^Trả lời tự động, (.+)$/,(_,a)=>'Automatic reply, '+a],
[/^, ([\d.]+đ)$/,(_,a)=>', '+tien(a)],[/^(.+), ([^,]+)$/,(s,a,b)=>D.has(a)||D.has(b)?d(a)+', '+d(b):s],[/^(.+),$/,(s,a)=>D.has(a)?D.get(a)+',':s],[/^-?[\d.]+đ$/,s=>tien(s)],[/^([\d.]+đ|[A-Z0-9]+)$/,s=>tien(s)]];
// Dịch một câu, giữ khoảng trắng hai đầu. Không có trong bảng thì để nguyên.
function d(s){const k=s.trim().replace(/\s+/g,' ');const ten=HIEU.ten(),duoi=' - '+ten;if(!k||k===ten)return s;if(k.endsWith(duoi))return d(k.slice(0,-duoi.length))+duoi;let v=D.get(k);if(v===undefined)for(const [r,f] of R)if(r.test(k)){v=k.replace(r,f);break}return v===undefined||v===k?s:s.match(/^\s*/)[0]+v+s.match(/\s*$/)[0]}
const TT=['placeholder','aria-label','alt','title'],bo=e=>!e||e.closest('script,style,textarea,.tn,[translate=no]')&&!e.closest('.tn small,.tn .anh');
const chu=n=>{if(bo(n.parentElement))return;const v=d(n.data);if(v!==n.data)n.data=v},tt=e=>{for(const a of TT)if(e.hasAttribute(a)){const s=e.getAttribute(a),v=d(s);if(v!==s)e.setAttribute(a,v)}};
const cay=g=>{if(g.nodeType===3)return chu(g);if(g.nodeType!==1)return;tt(g);const w=document.createTreeWalker(g,5);while(w.nextNode())w.currentNode.nodeType===3?chu(w.currentNode):tt(w.currentNode)};
(window.GD_TEN||[]).forEach(([a,b])=>{if(a&&b&&!D.has(a))D.set(a,b)});
new MutationObserver(L=>{for(const m of L)m.type==='childList'?m.addedNodes.forEach(cay):m.type==='characterData'?chu(m.target):tt(m.target)}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:TT});
if(document.body)cay(document.body);
window.GD_EN=d;
// Tên tiếng Anh của SKU do shop nhập ở trang quản trị
d.them=(a,b)=>{if(a&&b&&!D.has(a))D.set(a,b)};
})();
