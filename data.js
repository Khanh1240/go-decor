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
