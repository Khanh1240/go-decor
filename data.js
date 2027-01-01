// Sản phẩm ban đầu, dùng khi chưa nối cơ sở dữ liệu. Giá ghi ngày 31/12/2026.
window.GD_SEED = [
['meo-rung','Mèo rừng',59400,'thu','47167621569'],['meo-tho','Mèo Thỏ bá đạo',59400,'thu','54415757596'],['little-puppy','Little Puppy',58800,'thu','57765748256'],['tao-meo','Táo mèo',59400,'thu','53117592434'],
['to-ma-to','Tô ma tô',59800,'an','57768762155'],['pastel','Pastel đáng yêu',59400,'hoa','51817567972'],['gau-meo','Gấu mèo đen',59400,'thu','50564185778'],['donut','Bánh donut',58800,'an','42781760981'],
['banh-ngot','Bánh ngọt',59400,'an','44234314042'],['cun-vang','Cún vàng vuông',69750,'thu','46067612810'],['gach-hoa','Gạch hoa',69750,'hoa','57318450282'],['starlight','Starlight',59800,'hoa','47465784351'],
['khuy-ao','Khuy cài áo',58500,'hoa','53818911097'],['tao-meo-do','Táo mèo đỏ',59400,'thu','57761100428'],['emoji','Emoji hoạt hình',69750,'thu','50817583433'],['tao-apple','Táo Apple',84600,'an','46117587500'],
['be-cuu','Bé Cừu',58800,'thu','46765782801'],['bien-ca','Biển cả',69750,'hoa','57973906541'],['animal','Animal Friends',67900,'thu','52567376193'],['cherry','Cherry ice cream',69750,'an','46822860525'],
['meo-cung','Mèo cưng',69750,'thu','49523928770'],['bunny','Thỏ Bunny',58500,'thu','45268924984'],
['li-xi','Bao lì xì Thỏ Mèo, set 10',24750,'qua','55623673417'],['hop-qua','Hộp quà buộc nơ',8000,'qua','48967283071']
].map(([id,name,price,theme,shopee_id],i)=>({id,name,price,theme,shopee_id,image:`img/${id}.webp`,stock:null,active:true,sort:(i+1)*10}));
window.GD_THEMES = {thu:'Thú cưng',an:'Bánh trái',hoa:'Họa tiết',qua:'Quà tặng'};

// Hình dáng và các hình trong bộ, ghi theo ảnh sản phẩm. Mẫu mới chưa có ở đây thì web bỏ qua phần này.
// Mỗi hình: tên | tâm x, tâm y, bán kính trong ảnh bộ (tính trên cỡ 470 x 384) | ảnh cắt rời, có thì mới xoay 3D được.
// Tên hình đi theo đơn hàng, đừng đổi khi đang có đơn chưa giao.
window.GD_INFO = Object.fromEntries(Object.entries({
'meo-rung':['Tròn',['Vải chắp xanh lá|295,10,90|c-rung', 'Mèo đen trắng|385,198,85', 'Happy day|195,282,88', 'Sọc vàng|97,105,90||p']],
'meo-tho':['Tròn',['Mèo Good|157,90,92|c-meo-good', 'Thỏ cài hoa|346,75,93|c-tho-hoa', 'Thỏ giơ tay|122,272,97|c-tho-manh', 'Mèo giơ tay|315,253,95|c-meo-manh']],
'little-puppy':['Tròn',['Cún đốm|335,92,90|c-puppy', 'Cún đeo tai nghe|139,272,97', 'Happy xanh rêu|148,85,90', 'Cún dài|337,275,97']],
'tao-meo':['Tròn',['Táo thắt nơ|160,280,97|c-tao', 'Chữ Apple|380,205,92', 'Mèo trong quả táo|93,75,90', 'Nền xanh lá|305,0,90']],
'to-ma-to':['Tròn',['Cà chua lớn|153,83,93|c-toma', 'Chùm cà chua|352,58,93', 'Nền kẻ ô|118,285,97', 'Túi lưới Lucky|315,253,95']],
'pastel':['Tròn',['Trái tim|348,55,90|c-tim', 'Sao|155,90,90', 'Nơ|122,273,96', 'Sọc lượn|328,243,94']],
'gau-meo':['Tròn',['Gấu trúc|167,95,88|c-panda', 'Mèo đen|348,83,88', 'Gấu đen|125,275,95', 'Voi|319,260,94']],
'donut':['Tròn, có lỗ ở giữa',['Dâu tây|151,90,93', 'Kem xanh|353,60,93', 'Sô cô la|118,285,100', 'Dâu hồng|327,253,97']],
'banh-ngot':['Tròn',['Croissant|333,66,87|c-banh', 'Pretzel|151,80,88', 'Doughnut dâu|127,272,95', 'Bánh mì sô cô la|319,248,94']],
'cun-vang':['Vuông',['Cún nơ đỏ|150,102,86', 'Cún vòng cổ xanh|348,82,85', 'Cún đội mũ xanh|130,281,92', 'Cún lông xù|327,251,94']],
'gach-hoa':['Vuông',['Hồng dây xoắn|143,88,90|c-gach', 'Hồng nhánh hoa|343,244,97|c-gach2', 'Xanh lá bông lớn|335,66,88||p', 'Xanh lá viền đậm|140,278,94||3']],
'starlight':['Tròn',['Sao hồng nền sọc|332,65,94|c-sao', 'Sao đen nền ca rô|140,80,94', 'Sao xanh nền cam|128,282,100', 'Sao đen nền trắng|330,258,98']],
'khuy-ao':['Tròn',['Khuy xanh ca rô|125,270,97|c-khuy', 'Khuy vàng|153,78,93', 'Khuy hồng chấm bi|355,65,95', 'Khuy chắp vải|320,257,99']],
'tao-meo-do':['Tròn',['Mèo và táo đỏ|130,70,97', 'Do you enjoy|318,40,92', 'Nhiều táo|137,275,104', 'Kem và táo|340,235,103']],
'emoji':['Vuông',['Mặt vàng|145,97,86', 'Mặt hồng|335,65,86', 'Mặt trắng tím|138,278,92', 'Mặt xanh dương|332,245,93']],
'tao-apple':['Cắt theo hình',['Táo ca rô xanh|130,88,95', 'Táo xanh lá|328,80,97', 'Táo đỏ chấm bi|143,263,100', 'Táo hồng|348,268,103']],
'be-cuu':['Tròn',['Cừu nền hồng|128,275,100|c-cuu', 'Cừu ôm trăng|133,83,95', 'Cừu gặm cỏ|323,43,92', 'Cừu nền xanh|343,228,98']],
'bien-ca':['Lục giác',['Sao biển cam|100,43,82', 'Ốc cam|373,43,82', 'Ốc xanh|237,120,80', 'Sò xanh|88,200,85', 'Sao biển xanh|376,200,85', 'Sò cam|233,288,88']],
'animal':['Cắt theo hình',['Hổ|143,73,90', 'Cừu|327,88,90', 'Gấu|136,248,97', 'Chuột hamster|325,278,97']],
'cherry':['Vuông',['Cherry nền ca rô|152,86,93', 'Bánh kem hồng|342,68,93', 'Bánh kem xanh|135,276,108', 'Cherry nhỏ|350,238,100']],
'meo-cung':['Lục giác',['Mèo nâu trắng|132,96,92', 'Mèo trắng|328,91,88', 'Mèo cam|150,256,95', 'Mèo xám|335,254,97']],
'bunny':['Tròn',['Lucky Bunny|167,89,92|c-bunny', 'Thỏ và sao|352,78,90', 'Ba chú thỏ|128,274,97', 'Have a nice day|330,256,97']]
}).map(([k,[dang,h]])=>[k,{dang,hinh:h.map((x,n)=>{const [ten,o,cat,rieng]=x.split('|'),[cx,cy,r]=o.split(',').map(Number);return {ten,cx,cy,r,cat:cat||'',rieng:rieng?`r-${k}-${n+1}`:'',xoay:rieng==='3'}})}]));

// Danh mục và hình dáng. Shop sửa ở trang quản trị thì web dùng bản đã lưu trong cài đặt, chưa sửa thì dùng bản dưới đây.
// k là mã, không đổi khi đổi tên. t là tên, e là tên tiếng Anh. d là kiểu xoay 3D: tron, vuong, hoặc khac (không xoay).
window.GD_NHOM = S => S?.nhom?.length ? S.nhom : Object.entries({thu:'Thú cưng',an:'Bánh trái',hoa:'Họa tiết',qua:'Quà tặng'}).map(([k,t])=>({k,t,e:''}));
const DANG0 = [['tron','Tròn','tron'],['vuong','Vuông','vuong'],['lucgiac','Lục giác','khac'],['cat','Cắt theo hình','khac']].map(([k,t,d])=>({k,t,e:'',d}));
window.GD_DANG = S => S?.dang?.length ? S.dang : DANG0;
// Hình dáng của một sản phẩm: shop chọn trong quản trị, không thì theo bảng ở trên, không nữa thì theo SKU đầu tiên
window.GD_DANGSP = (S,id,sku) => {const L=window.GD_DANG(S),c=window.GD_INFO[id]?.dang||'',k=S?.dangsp?.[id]??(DANG0.find(x=>c.startsWith(x.t))?.k||{tron:'tron',vuong:'vuong',khac:'cat'}[sku]||'');return L.find(x=>x.k===k)};

// Phần quà ghép sẵn ban đầu. Khi shop đã sửa ở trang quản trị thì web dùng bản đã lưu. Mỗi món: [mã sản phẩm, tên mẫu]
window.GD_QUA = [
{t:'Tết cho nhóm bạn',m:'Bốn miếng Mèo Thỏ bốn hình khác nhau và một set 10 bao lì xì. Mỗi người một miếng, còn bao để lì xì.',k:[['meo-tho','Mèo Good'],['meo-tho','Thỏ cài hoa'],['meo-tho','Mèo giơ tay'],['meo-tho','Thỏ giơ tay'],['li-xi','']]},
{t:'Cho người nuôi mèo',m:'Một miếng mèo đen trắng, một miếng mèo trong quả táo, mỗi miếng một hộp buộc nơ.',k:[['meo-rung','Mèo đen trắng'],['tao-meo','Táo thắt nơ'],['hop-qua',''],['hop-qua','']]},
{t:'Cho người hảo ngọt',m:'Một miếng bánh, một miếng cà chua, mỗi miếng một hộp buộc nơ.',k:[['banh-ngot','Croissant'],['to-ma-to','Chùm cà chua'],['hop-qua',''],['hop-qua','']]}
];
// Lựa chọn gói hàng khi khách chọn mẫu, chủ shop sửa trong trang quản trị, nút Gói quà
window.GD_GOI = S => ({bat:true,thuong:'Gói thường',thuongE:'',qua:'Gói quà',quaE:'',ghi:'Mỗi miếng một hộp. Mỗi hộp cũng tính là một phần khi tính phí giao.',ghiE:'',...S?.goiq});
