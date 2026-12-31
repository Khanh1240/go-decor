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
window.GD_INFO = {
'meo-rung':['Tròn','mèo đen trắng trên nền vải chắp, sọc xanh lá, viền Happy day'],'meo-tho':['Tròn','mèo Good, mèo giơ tay, thỏ cài hoa, thỏ giơ tay'],'little-puppy':['Tròn','cún đốm, cún đeo tai nghe, nền xanh rêu Happy, cún dài'],
'tao-meo':['Tròn','mèo đen trong quả táo, táo thắt nơ, chữ Apple, nền xanh lá'],'to-ma-to':['Tròn','cà chua lớn, chùm cà chua, nền kẻ ô, túi lưới Lucky'],'pastel':['Tròn','sao, trái tim, nơ, sọc lượn'],
'gau-meo':['Tròn','gấu trúc, mèo đen, gấu đen, voi'],'donut':['Tròn','dâu tây, kem xanh, sô cô la, dâu hồng. Miếng lót có lỗ ở giữa'],'banh-ngot':['Tròn','pretzel, croissant, doughnut dâu, bánh mì sô cô la'],
'cun-vang':['Vuông','bốn chú cún trên nền vàng, có cún nơ đỏ và cún đội mũ xanh'],'gach-hoa':['Vuông','hai mẫu hoa hồng, hai mẫu hoa xanh lá'],'starlight':['Tròn','sao đen nền ca rô, sao hồng nền sọc đen, sao xanh nền cam, sao đen nền trắng'],
'khuy-ao':['Tròn','khuy vàng, khuy hồng chấm bi, khuy xanh ca rô, khuy chắp vải'],'tao-meo-do':['Tròn','mèo và táo đỏ, chữ Do you enjoy, nền nhiều táo, kem và táo'],'emoji':['Vuông','bốn khuôn mặt màu vàng, hồng, trắng tím, xanh dương'],
'tao-apple':['Cắt theo hình','táo ca rô xanh, táo xanh lá, táo đỏ chấm bi, táo hồng'],'be-cuu':['Tròn','cừu ôm trăng, cừu gặm cỏ, cừu nền hồng, cừu nền xanh'],'bien-ca':['Lục giác','sao biển, ốc và sò, màu xanh hoặc màu cam đất'],
'animal':['Cắt theo hình','hổ, cừu, gấu, chuột hamster'],'cherry':['Vuông','cherry nền ca rô, bánh kem hồng, bánh kem xanh, cherry nhỏ'],'meo-cung':['Lục giác','bốn chú mèo vẽ như thật: nâu trắng, trắng, cam, xám'],'bunny':['Tròn','hai thỏ Lucky Bunny, thỏ và sao, ba chú thỏ, thỏ Have a nice day']
};
