// Lớp dữ liệu dùng chung cho trang bán hàng và trang quản trị.
// 3 chế độ: supabase (đã nối), demo (dữ liệu mẫu trong trình duyệt), static (chỉ xem hàng, chưa nhận đơn trên web)
window.GD = (() => {
  const C = window.GODECOR || {}, isAdmin = !!document.body?.dataset.admin || /admin/.test(location.pathname);
  const mode = C.url && C.key ? 'supabase' : isAdmin || /[?&]demo/.test(location.search) ? 'demo' : 'static';
  const STATUS = {moi:'Chờ thanh toán',chokiem:'Chờ kiểm tra tiền',xacnhan:'Đã xác nhận',donggoi:'Đang đóng gói',danggiao:'Đang giao',hoanthanh:'Đã giao',huy:'Đã đóng',hoan:'Hoàn hàng'};
  const CHANNEL = {web:'Web',shopee:'Shopee',zalo:'Zalo',instagram:'Instagram',threads:'Threads',khac:'Khác'};
  const LINK = {shopee:'Shopee',zalo:'Zalo',tiktok:'TikTok',instagram:'Instagram',threads:'Threads'}; // link của shop, hiện ở chân trang và trang Đặt hàng
  const DEF = {public:{links:{shopee:'https://shopee.vn/tiemgodecor.since2026',zalo:'',tiktok:'',instagram:'',threads:''},ship_fee:14000,ship_tiers:[{from:11,fee:20000},{from:20,fee:25000}],free_ship_min:null,pay:{bin:'',acc:'',name:''},banner:''},private:{low_stock:5,last_backup:'',fees:{web:0,shopee:0,zalo:0,instagram:0,threads:0,khac:0}}};
  const clone = o => JSON.parse(JSON.stringify(o)), now = () => new Date().toISOString();
  const uid = () => crypto.randomUUID ? crypto.randomUUID() : 'x' + Date.now() + Math.random().toString(16).slice(2);
  const settings = rows => ({chat:rows.chat,public:{...clone(DEF.public),...(rows.public||{}),ship_tiers:rows.public?.ship_tiers||[],links:{...DEF.public.links,...(rows.public?.links||{})},pay:{...DEF.public.pay,...(rows.public?.pay||{})}},private:{...clone(DEF.private),...(rows.private||{}),fees:{...DEF.private.fees,...(rows.private?.fees||{})}}});
  const live = (m,t=Date.now()) => m.active && (!m.starts_at || +new Date(m.starts_at)<=t) && (!m.ends_at || +new Date(m.ends_at)>t);
  // Giá sau chương trình giảm tự động. Phải khớp với hàm price_of trong schema.sql
  function price(p, promos){
    let best=0; for(const m of promos) if(m.kind==='sale' && live(m) && (m.scope==='all'||m.scope===p.theme||m.scope===p.id)) best=Math.max(best,m.value);
    return best ? Math.round(p.price*(100-best)/100/100)*100 : p.price;
  }
  // Giá một SKU: có giá riêng thì lấy giá riêng, vẫn được giảm theo chương trình. Phải khớp với hàm price_sku
  const priceSku = (p,k,promos) => price(k?.price?{...p,price:k.price}:p,promos);
  // Phí giao theo số phần trong đơn. Phải khớp với hàm ship_of trong schema.sql
  const ship = (S,n) => S.ship_fee==null ? S.ship_fee : (S.ship_tiers||[]).filter(t=>n>=t.from).sort((a,b)=>b.from-a.from)[0]?.fee ?? S.ship_fee;
  const shipRows = S => { if(S.ship_fee==null) return []; const T=[{from:1,fee:S.ship_fee},...(S.ship_tiers||[]).slice().sort((a,b)=>a.from-b.from)]; return T.map((t,i)=>[T.length<2?'Mỗi đơn':T[i+1]?`${t.from} đến ${T[i+1].from-1} phần`:`Từ ${t.from} phần`,t.fee]) };
  const cut = (m,sub) => Math.min(sub, m.unit==='percent' ? Math.round(sub*m.value/100/100)*100 : m.value);
  const phone = s => { s=String(s||'').replace(/[^\d+]/g,'').replace(/^\+?84/,'0'); return /^0\d{9}$/.test(s) ? s : ''; };
  const err = m => { throw new Error(m) };
  const code = () => 'GO' + Array.from({length:6},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');

  // Ngân hàng nhận VietQR
  const BANKS = {970436:'Vietcombank',970415:'VietinBank',970418:'BIDV',970405:'Agribank',970407:'Techcombank',970422:'MB Bank',970416:'ACB',970432:'VPBank',970423:'TPBank',970403:'Sacombank',970437:'HDBank',970441:'VIB',970443:'SHB',970426:'MSB',970448:'OCB',970431:'Eximbank',970440:'SeABank',970449:'LPBank',970428:'Nam A Bank',970425:'ABBank',970409:'Bac A Bank',970412:'PVcomBank',970454:'BVBank',970452:'KienlongBank',970429:'SCB',970419:'NCB',970427:'VietABank',970433:'VietBank',970424:'Shinhan Bank',970400:'SaigonBank',970430:'PG Bank',970438:'BaoViet Bank',970406:'Vikki Bank',970414:'MBV',963388:'Timo',546034:'CAKE',546035:'Ubank',971025:'MoMo'};
  // Chuỗi VietQR ghi sẵn số tiền và nội dung, tự tạo trên máy khách nên không gửi thông tin đơn cho bên nào
  function vietqr(pay,amount,note){
    const f=(id,v)=>id+String(v.length).padStart(2,'0')+v, body=f('00','01')+f('01','12')+f('38',f('00','A000000727')+f('01',f('00',pay.bin)+f('01',pay.acc))+f('02','QRIBFTTA'))+f('53','704')+f('54',String(amount))+f('58','VN')+f('62',f('08',note))+'6304';
    let c=0xffff; for(const ch of body){ c^=ch.charCodeAt(0)<<8; for(let i=0;i<8;i++) c=c&0x8000?(c<<1^0x1021)&0xffff:c<<1&0xffff } return body+c.toString(16).toUpperCase().padStart(4,'0');
  }

  // ---------- Chế độ demo: lưu trong trình duyệt ----------
  const KEY='godecor-db-v2'; let mem=null;
  const read = () => { try{ mem=JSON.parse(localStorage.getItem(KEY))||mem }catch(e){} return mem || (mem=sample()) }; // đọc lại mỗi lần vì tab khác có thể vừa sửa
  const write = d => { mem=d; try{ localStorage.setItem(KEY,JSON.stringify(d)) }catch(e){ err('Trình duyệt đã đầy bộ nhớ, thử ảnh nhỏ hơn.') } };
  function empty(){ return {products:clone(window.GD_SEED),skus:[],costs:{},promos:[],orders:[],expenses:[],moves:[],settings:clone(DEF),sample:false} }
  function sample(){
    const d=empty(); d.sample=true; let s=7; const R=()=>(s=(s*16807)%2147483647)/2147483647, pick=a=>a[R()*a.length|0];
    d.products.forEach((p,i)=>{ d.costs[p.id]=Math.round(p.price*.45/500)*500; p.stock=[42,95,18,3,27,33,12,0,21,16,24,9][i%12] });
    const day=864e5, t0=Date.now(), at=x=>new Date(t0-x*day).toISOString(), w=['meo-rung','meo-rung','meo-tho','meo-tho','meo-tho','little-puppy','tao-meo','to-ma-to','pastel','gau-meo','donut','gach-hoa','cun-vang','li-xi','li-xi','hop-qua'];
    for(let i=0;i<64;i++){
      const age=i<9?R()*1.6:1.6+R()*56, ch=i<2?'web':pick(['shopee','shopee','shopee','web','web','zalo','instagram','threads']), items=[];
      for(let k=0,n=1+(R()*3|0);k<n;k++){ const id=pick(w), p=d.products.find(x=>x.id===id); if(!items.some(x=>x.product_id===p.id)) items.push({product_id:p.id,name:p.name,price:p.price,cost:d.costs[p.id],qty:1+(R()*3|0),variant:''}) }
      const st = i<2?'chokiem':i<4?'xacnhan':i<6?'xacnhan':i<9?'donggoi':age<6?'danggiao':R()<.07?'huy':R()<.05?'hoan':'hoanthanh', path=['moi','xacnhan','donggoi','danggiao','hoanthanh'], webp=['moi','chokiem',...path.slice(1)];
      const seq = st==='huy'?['moi','huy']:st==='hoan'?['moi','xacnhan','donggoi','danggiao','hoan']:st==='chokiem'?['moi','chokiem']:ch==='web'?webp.slice(0,webp.indexOf(st)+1):path.slice(0,path.indexOf(st)+1), subtotal=items.reduce((a,x)=>a+x.price*x.qty,0), u=1+(R()*34|0);
      d.orders.push(norm({id:'s'+i,code:'GOMAU'+String(i+1).padStart(2,'0'),created_at:at(age),channel:ch,status:st,customer_name:'Khách mẫu '+u,phone:'09000000'+String(u).padStart(2,'0'),address:'Địa chỉ mẫu '+u+', TP. Hồ Chí Minh',note:R()<.2?'Gói quà giúp mình':'',admin_note:'',subtotal,discount:0,ship_fee:ch==='shopee'?0:14000,promo_code:'',pay_method:ch==='shopee'?'san':'ck',paid:i>1&&st!=='huy',held:st!=='huy',expires_at:null,carrier:seq.includes('danggiao')?'SPX':'',tracking:seq.includes('danggiao')?'MAU'+(100000+(R()*9e5|0)):'',items,events:seq.map((x,j)=>({status:x,at:at(Math.max(0.01,age-j*Math.min(.9,age/seq.length))),note:''}))}));
    }
    [[2,-2],[3,0],[4,0],[5,1],[6,3],[7,6]].forEach(([i,n])=>{ const o=d.orders[i], x=new Date(t0+n*day); o.ngay_giao=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0') });
    d.promos=[{id:'m1',name:'Giảm giá đầu năm',kind:'sale',scope:'an',unit:'percent',value:10,min_total:0,code:'',starts_at:at(1),ends_at:at(-14),active:true,used:0},{id:'m2',name:'Mã cho khách quen',kind:'code',scope:'all',unit:'amount',value:15000,min_total:150000,code:'KHACQUEN',starts_at:at(1),ends_at:at(-30),active:true,used:0}];
    d.expenses=[{id:'e1',date:at(20).slice(0,10),category:'Bao bì',amount:320000,note:'Hộp và nơ'},{id:'e2',date:at(9).slice(0,10),category:'Quảng cáo',amount:500000,note:''},{id:'e3',date:at(3).slice(0,10),category:'Bao bì',amount:180000,note:'Giấy chống sốc'}];
    d.settings.public.pay={bin:'970436',acc:'0000000000',name:'TAI KHOAN MAU'}; return d;
  }
  const norm = o => ({...o,total:o.subtotal-o.discount+(o.ship_fee||0)});
  const move = (d,pid,delta,reason) => { const p=d.products.find(x=>x.id===pid); if(!p||p.stock==null) return; p.stock+=delta; d.moves.unshift({id:uid(),product_id:pid,delta,reason,at:now()}); d.moves.length=Math.min(d.moves.length,500) };
  // Dòng hàng có SKU đếm riêng thì trừ kho của SKU đó, còn lại trừ kho chung của sản phẩm
  const skuOf = (d,pid,v) => (d.skus||[]).find(k=>k.product_id===pid&&k.name===v);
  const moveI = (d,i,sg,r) => { const k=i.kho_sku&&d.skus.find(k=>k.id===i.sku_id); if(!i.kho_sku) return move(d,i.product_id,sg*i.qty,r); if(!k||k.stock==null) return; k.stock+=sg*i.qty; d.moves.unshift({id:uid(),product_id:i.product_id,sku_id:k.id,variant:k.name,delta:sg*i.qty,reason:r,at:now()}) };
  const hold = (d,o,r) => { if(o.held) return; const can={}; for(const i of o.items){ const k=(d.skus||[]).find(k=>k.id===i.sku_id), p=d.products.find(x=>x.id===i.product_id); i.kho_sku=k?.stock!=null; const t=i.kho_sku?k:p, key=i.kho_sku?k.id:i.product_id; can[key]=(can[key]||0)+i.qty; if(t&&t.stock!=null&&t.stock<can[key]) err(p.name+(i.kho_sku?', '+k.name:'')+' chỉ còn '+t.stock+' cái.') } o.items.forEach(i=>moveI(d,i,-1,r)); o.held=true };
  const release = (d,o,r) => { if(!o.held) return; o.items.forEach(i=>moveI(d,i,1,r)); o.held=false };
  const fresh = () => { const d=clone(read()); let n=0; for(const o of d.orders) if(o.status==='moi'&&o.expires_at&&new Date(o.expires_at)<new Date()){ release(d,o,'Trả kho, đơn '+o.code); o.status='huy'; o.events.push({status:'huy',at:now(),note:'Quá 30 phút chưa chuyển khoản'}); n++ } if(n) write(d); return d };
  const off = s => s==='huy'||s==='hoan';

  // Mẫu ban đầu của bộ trả lời tự động, chưa bật cho tới khi shop lưu
  const AUTO = {bat:false,chao:'Chào {ten}, shop đã nhận được tin nhắn. Shop đọc rồi trả lời bạn trong khung này nhé.',mo:'',dong:'',ngoai:'Chào {ten}, giờ này shop đang nghỉ. Shop sẽ trả lời bạn khi làm việc lại.',luat:[
    {tu:'phí ship, phí giao, tiền ship, ship bao nhiêu',tl:'Phí giao qua SPX tính theo số phần trong đơn: {phi_giao}.'},
    {tu:'cod, trả tiền khi nhận, thanh toán khi nhận',tl:'Shop không nhận trả tiền khi nhận hàng. Đơn đặt trên web chuyển khoản trước bằng mã QR trong 30 phút.'},
    {tu:'tra đơn, đơn tới đâu, mã vận đơn',tl:'Bạn bấm "Tra đơn" ở đầu trang, nhập mã đơn và số điện thoại là xem được đơn đang tới đâu.'},
    {tu:'bị vỡ, bị nứt, bị lỗi, hàng lỗi',tl:'Bạn gửi ảnh và mã đơn vào đây giúp shop, giữ lại video lúc mở hộp để shop kiểm tra đổi trả.'}]};
  // Phải khớp với bo_dau và chat_tu_dong trong schema.sql
  const boDau = s => ' '+String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim()+' ';
  function tuDong(d,c,b,dau){ const s=d.settings.chat; if(!s?.bat) return; const g=new Date().toTimeString().slice(0,5), co=(k,ms)=>d.chat_msgs.some(m=>m.chat_id===c.id&&m.auto===k&&Date.now()-new Date(m.at)<ms), ra=[], x=boDau(b), nghi=s.mo&&s.dong&&s.ngoai?.trim()&&(s.mo<s.dong?g<s.mo||g>=s.dong:s.mo>s.dong&&g<s.mo&&g>=s.dong);
    if(nghi){ if(!co('ngoai',216e5)) ra.push([s.ngoai,'ngoai']) } else if(dau&&s.chao?.trim()) ra.push([s.chao,'chao']);
    const l=(s.luat||[]).find(l=>l.tl?.trim()&&l.tu.split(',').some(k=>k.trim()&&x.includes(boDau(k)))); if(l&&!co('k'+l.tl,6e5)) ra.push([l.tl,'k'+l.tl]);
    const phi=shipRows(d.settings.public).map(([t,f])=>t.toLowerCase()+' '+f.toLocaleString('vi-VN')+'đ').join(', ')||'shop báo sau';
    for(const [t,k] of ra) say(d,c,'shop',t.replaceAll('{ten}',c.name).replaceAll('{phi_giao}',phi).slice(0,1000),null,k) }
  const khoAnh = d => ({n:(d.chat_imgs||[]).length,bytes:(d.chat_imgs||[]).reduce((a,i)=>a+i.d.length*.75,0),cu:(d.chat_imgs||[]).filter(i=>Date.now()-new Date(i.at)>90*864e5).length});
  const say = (d,c,who,body,im,auto='') => { let img=null; if(im){ img=uid(); d.chat_imgs=[...(d.chat_imgs||[]),{id:img,chat_id:c.id,d:im.d,mime:im.d.startsWith('/9j/')?'image/jpeg':'image/webp',at:now()}] } d.chat_msgs.push({id:Math.max(0,...d.chat_msgs.map(m=>m.id))+1,chat_id:c.id,who,body,at:now(),img,iw:im?.w,ih:im?.h,auto}); if(!auto){ c.last_who=who; c.last_body=body.slice(0,120)||'Đã gửi ảnh' } c.updated_at=now() };
  const demo = {
    async shop(){ const d=fresh(); return {products:d.products.filter(p=>p.active).sort((a,b)=>a.sort-b.sort).map(p=>({...p,skus:(d.skus||[]).filter(k=>k.product_id===p.id).sort((a,b)=>a.sort-b.sort)})),promos:d.promos.filter(m=>m.kind!=='code'&&live(m)),settings:d.settings.public} },
    async checkCode(c,sub){ const m=read().promos.find(m=>m.kind==='code'&&live(m)&&m.code===String(c).trim().toUpperCase()); if(!m) err('Mã này không đúng hoặc đã hết hạn.'); if(sub<m.min_total) err('Mã này dùng cho đơn từ '+m.min_total.toLocaleString('vi-VN')+'đ.'); return cut(m,sub) },
    async placeOrder(o){
      const d=fresh(), ph=phone(o.phone); if(d.settings.public.ship_fee==null) err('Shop chưa cài phí giao nên web tạm chưa nhận đơn. Bạn nhắn shop giúp nhé.'); if(!d.settings.public.pay?.acc) err('Shop chưa mở nhận đơn trên web. Bạn nhắn shop giúp nhé.'); if(!o.name?.trim()) err('Bạn chưa nhập tên.'); if(!ph) err('Số điện thoại cần đủ 10 số.'); if((o.address||'').trim().length<8) err('Địa chỉ còn thiếu, bạn ghi rõ số nhà, đường, phường.'); if(!o.items?.length) err('Bạn chưa chọn mẫu nào.');
      const items=o.items.map(i=>{ const p=d.products.find(x=>x.id===i.id&&x.active); if(!p) err('Có mẫu vừa ngừng bán, bạn tải lại trang giúp shop.'); const k=skuOf(d,p.id,i.variant||''); if(k&&!k.active) err(`${p.name}, hình ${k.name} vừa ngừng bán, bạn tải lại trang giúp shop.`); return {product_id:p.id,name:p.name,price:priceSku(p,k,d.promos),cost:d.costs[p.id]??null,qty:i.qty,variant:i.variant||'',sku_id:k?.id||null} });
      const subtotal=items.reduce((a,x)=>a+x.price*x.qty,0); let discount=0; if(o.code){ discount=await demo.checkCode(o.code,subtotal); d.promos.find(m=>m.code===o.code.trim().toUpperCase()).used++ }
      const S=d.settings.public, fee=S.free_ship_min&&subtotal-discount>=S.free_ship_min?0:ship(S,items.reduce((a,x)=>a+x.qty,0)), n=norm({id:uid(),code:code(),created_at:now(),channel:'web',status:'moi',customer_name:o.name.trim(),phone:ph,address:o.address.trim(),note:(o.note||'').trim(),admin_note:'',subtotal,discount,ship_fee:fee,promo_code:o.code?o.code.trim().toUpperCase():'',pay_method:'ck',paid:false,held:false,expires_at:new Date(Date.now()+18e5).toISOString(),carrier:'',tracking:'',items,events:[{status:'moi',at:now(),note:''}]});
      if(o.tong!=null&&o.tong!==n.total) err('Giá hoặc phí giao vừa đổi. Bạn xem lại tổng tiền rồi bấm đặt lần nữa nhé.');
      hold(d,n,'Đơn '+n.code); d.orders.unshift(n); write(d); return {code:n.code,total:n.total};
    },
    async track(c,p){ const o=fresh().orders.find(o=>o.code===String(c).trim().toUpperCase()&&o.phone===phone(p)); return o?{...o,left:o.status==='moi'&&o.expires_at?Math.max(0,Math.round((new Date(o.expires_at)-Date.now())/1000)):null}:null },
    async claim(c,p){ const d=fresh(), o=d.orders.find(o=>o.code===String(c).trim().toUpperCase()&&o.phone===phone(p)); if(!o) err('Không thấy đơn này.'); if(o.status!=='moi'&&o.status!=='huy') return; let n='Khách báo đã chuyển khoản'; if(o.status==='huy'){ if(!o.expires_at||Date.now()-new Date(o.expires_at)>864e5||o.events.some(e=>e.status==='chokiem')) err('Đơn này đã đóng. Nếu bạn đã chuyển tiền, nhắn shop kèm mã đơn nhé.'); n+=', sau khi đơn đã đóng'; try{ hold(d,o,'Mở lại đơn '+o.code) }catch(e){ n+='. Kho không đủ hàng' } } o.status='chokiem'; o.events.push({status:'chokiem',at:now(),note:n}); write(d) },
    async chatPoll(t,since=0){ const d=read(), c=(d.chats||[]).find(c=>c.token===t); return c?{name:c.name,msgs:d.chat_msgs.filter(m=>m.chat_id===c.id&&m.id>since)}:null },
    async chatSend(o){ const d=clone(read()), b=(o.body||'').trim(); d.chats=d.chats||[]; d.chat_msgs=d.chat_msgs||[]; let c; if(!b&&!o.im) err('Bạn chưa nhập tin nhắn.'); if(o.token){ c=d.chats.find(c=>c.token===o.token); if(!c) return null } else { if(!o.name?.trim()) err('Bạn chưa nhập tên.'); if(o.phone?.trim()&&!phone(o.phone)) err('Số điện thoại cần đủ 10 số.'); c={id:uid(),token:uid(),name:o.name.trim(),phone:phone(o.phone),created_at:now(),unread:0}; d.chats.push(c) }
      say(d,c,'khach',b,o.im); tuDong(d,c,b,!o.token); c.unread++; write(d); return {...await demo.chatPoll(c.token,o.since),token:c.token} },
    async chats(){ return clone(read().chats||[]).sort((a,b)=>a.updated_at<b.updated_at?1:-1) },
    async msgs(cid,after=0){ return (read().chat_msgs||[]).filter(m=>m.chat_id===cid&&m.id>after) },
    async chatReply(cid,b,im){ const d=clone(read()), c=d.chats.find(c=>c.id===cid); if(!c) err('Cuộc chat này đã bị xóa.'); say(d,c,'shop',b.trim(),im); write(d) },
    async chatImg(t,i){ return (read().chat_imgs||[]).find(x=>x.id===i)||null }, async adImg(i){ return demo.chatImg('',i) },
    async khoAnh(xoa){ const d=clone(read()); if(xoa){ d.chat_imgs=(d.chat_imgs||[]).filter(i=>Date.now()-new Date(i.at)<xoa*864e5); write(d) } return khoAnh(d) },
    async saveAuto(c){ const d=clone(read()); d.settings.chat=c; write(d) },
    async chatRead(cid,upto){ const d=clone(read()), c=d.chats.find(c=>c.id===cid); if(!c) return; c.unread=d.chat_msgs.filter(m=>m.chat_id===cid&&m.who==='khach'&&m.id>upto).length; write(d) },
    async delChat(cid){ const d=clone(read()); d.chats=d.chats.filter(c=>c.id!==cid); d.chat_msgs=d.chat_msgs.filter(m=>m.chat_id!==cid); d.chat_imgs=(d.chat_imgs||[]).filter(m=>m.chat_id!==cid); write(d) },
    async session(){ return {email:'Dữ liệu mẫu'} }, async login(){}, async logout(){},
    async load(){ const d=fresh(); return {...d,settings:settings(d.settings)} },
    async saveProduct(p,cost){ const d=clone(read()), i=d.products.findIndex(x=>x.id===p.id), old=d.products[i]; i<0?d.products.push({stock:null,...p}):d.products[i]={...old,...p}; if(cost==null) delete d.costs[p.id]; else d.costs[p.id]=cost; write(d) },
    async saveProducts(ps){ const d=clone(read()); ps.forEach(p=>{ const i=d.products.findIndex(x=>x.id===p.id); if(i>=0) d.products[i]={...p,stock:d.products[i].stock} }); write(d) },
    async delProduct(id){ const d=clone(read()); d.products=d.products.filter(p=>p.id!==id); d.skus=(d.skus||[]).filter(k=>k.product_id!==id); delete d.costs[id]; write(d) },
    async saveSku(k){ const d=clone(read()); d.skus=d.skus||[]; if(d.skus.some(x=>x.product_id===k.product_id&&x.name===k.name&&x.id!==k.id)) err('Sản phẩm này đã có SKU tên '+k.name+'.'); const i=d.skus.findIndex(x=>x.id===k.id); i<0?d.skus.push({stock:null,...k,id:uid()}):d.skus[i]={...d.skus[i],...k}; write(d) },
    async delSku(id){ const d=clone(read()); d.skus=d.skus.filter(k=>k.id!==id); write(d) },
    async upload(blob){ return new Promise((r,j)=>{ const f=new FileReader(); f.onload=()=>r(f.result); f.onerror=j; f.readAsDataURL(blob) }) },
    // delta null là ngừng đếm
    async adjust(id,delta,reason){ const d=clone(read()), p=d.products.find(x=>x.id===id); if(delta===null){ if(p.stock!=null){ move(d,id,-p.stock,reason); p.stock=null } return write(d) } if(p.stock==null) p.stock=0; if(p.stock+delta<0) err('Số xuất lớn hơn số đang có.'); move(d,id,delta,reason); write(d) },
    async adjustSku(id,delta,reason){ const d=clone(read()), k=d.skus.find(x=>x.id===id), cu=k.stock||0; if(delta===null&&k.stock==null) return; if(cu+(delta||0)<0) err('Số xuất lớn hơn số đang có.'); k.stock=delta===null?null:cu+delta; d.moves.unshift({id:uid(),product_id:k.product_id,sku_id:id,variant:k.name,delta:delta??-cu,reason,at:now()}); write(d) },
    async createOrder(o){ const d=clone(read()), n=norm({...o,items:o.items.map(i=>({...i,sku_id:skuOf(d,i.product_id,i.variant)?.id||null})),id:uid(),code:o.code||code(),events:[{status:o.status,at:now(),note:'Tạo ở trang quản trị'}],created_at:o.created_at||now(),promo_code:''}); if(d.orders.some(x=>x.code===n.code)) err('Mã đơn này đã có.'); n.held=false; if(!off(n.status)) hold(d,n,'Đơn '+n.code); d.orders.unshift(n); write(d) },
    async updateOrder(id,f){ const d=clone(read()), i=d.orders.findIndex(o=>o.id===id); d.orders[i]=norm({...d.orders[i],...f}); write(d) },
    async setStatus(id,st,note){ const d=clone(read()), o=d.orders.find(o=>o.id===id); if(o.status===st) return; if(st==='huy') release(d,o,'Trả kho, đơn '+o.code); else if(st!=='hoan') hold(d,o,'Đơn '+o.code); o.status=st; if(st==='moi'&&o.channel==='web') o.expires_at=new Date(Date.now()+18e5).toISOString(); if(st==='hoanthanh'||o.channel==='web'&&['xacnhan','donggoi','danggiao'].includes(st)) o.paid=true; o.events.push({status:st,at:now(),note:note||''}); write(d) },
    async delOrder(id){ const d=clone(read()), o=d.orders.find(o=>o.id===id); if(o.status!=='hoan') release(d,o,'Xóa đơn '+o.code); d.orders=d.orders.filter(x=>x!==o); write(d) },
    async savePromo(m){ const d=clone(read()), i=d.promos.findIndex(x=>x.id===m.id); if(m.kind==='code'&&d.promos.some(x=>x.code===m.code&&x.id!==m.id)) err('Mã này đã có.'); i<0?d.promos.push({...m,id:uid(),used:0}):d.promos[i]={...d.promos[i],...m}; write(d) },
    async delPromo(id){ const d=clone(read()); d.promos=d.promos.filter(m=>m.id!==id); write(d) },
    async saveExpense(x){ const d=clone(read()); d.expenses.push({...x,id:uid()}); write(d) },
    async delExpense(id){ const d=clone(read()); d.expenses=d.expenses.filter(m=>m.id!==id); write(d) },
    async saveSettings(s){ const d=clone(read()); d.settings={...d.settings,...s}; write(d) },
    async poll(){ return demo.load() }, async older(){ return [] }, async moves(){ return read().moves }, async backup(){ return demo.load() }, async restore(f){ write({...empty(),...f,sample:false}); return f.orders?.length||0 },
    async reset(withSample){ write(withSample?sample():empty()) }
  };

  // ---------- Chế độ supabase ----------
  let sb; const cl = () => sb || (sb=window.supabase.createClient(C.url,C.key));
  const q = async p => { const {data,error}=await p; if(error) err(/fetch|network/i.test(error.message)?'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.':error.message); return data };
  const pages = async f => { let out=[]; for(let i=0;;i+=1000){ const r=await q(f().range(i,i+999)); out=out.concat(r); if(r.length<1000) return out } };
  const OSEL='*,items:order_items(*),events:order_events(*)', DAYS=62, evs=L=>(L.forEach(o=>o.events.sort((a,b)=>a.at<b.at?-1:1)),L);
  // Trang bán hàng gọi thẳng bằng fetch, khách không phải tải thư viện Supabase
  const rpc = async (fn,body={}) => { let r; try{ r=await fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:C.key,...(C.key.startsWith('eyJ')?{Authorization:'Bearer '+C.key}:{})},body:JSON.stringify(body)}) }catch(e){ err('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.') } const t=await r.text(), v=t?JSON.parse(t):null; if(!r.ok) err(v?.message||'Máy chủ đang bận, bạn thử lại sau.'); return v };
  const oRow = ({items,events,total,id,code,created_at,promo_code,...r}) => r;
  const supa = {
    async shop(){ const d=await rpc('shop_data'); return {products:d.products.map(p=>({...p,active:true})),promos:d.promos,settings:settings({public:d.settings}).public} },
    checkCode:(c,sub)=>rpc('check_code',{c,sub}), placeOrder:o=>rpc('place_order',{o}), track:(c,p)=>rpc('track_order',{c,p}), claim:(c,p)=>rpc('claim_paid',{c,p}),
    chatPoll:(t,since=0)=>rpc('chat_poll',{t,since}), chatSend:o=>rpc('chat_send',{t:o.token||null,nm:o.name||'',ph:o.phone||'',b:o.body,since:o.since||0,im:o.im||null}), chatImg:(t,i)=>rpc('chat_img',{t,i}), adImg:i=>q(cl().rpc('chat_img',{t:null,i})),
    khoAnh:xoa=>q(cl().rpc('chat_kho_anh',{xoa:xoa||null})), saveAuto:c=>q(cl().from('settings').upsert({key:'chat',value:c})),
    chats:since=>{ let x=cl().from('chats').select('id,name,phone,created_at,updated_at,last_who,last_body,unread'); if(since) x=x.gte('updated_at',since); return q(x.order('updated_at',{ascending:false}).limit(200)) },
    msgs:(cid,after=0)=>q(cl().from('chat_msgs').select('id,who,body,at,img,iw,ih,auto').eq('chat_id',cid).gt('id',after).order('id',{ascending:false}).limit(200)).then(L=>L.reverse()),
    chatReply:(cid,b,im)=>q(cl().rpc('chat_reply',{cid,b,im:im||null})), chatRead:(cid,upto)=>q(cl().rpc('chat_read',{cid,upto})), delChat:cid=>q(cl().from('chats').delete().eq('id',cid)),
    async session(){ const {data}=await cl().auth.getSession(); if(!data.session) return null; const a=(await cl().auth.mfa.getAuthenticatorAssuranceLevel()).data; if(a?.nextLevel==='aal2'&&a.currentLevel!=='aal2') return {email:data.session.user.email,ma2:true}; if(!await q(cl().rpc('is_admin'))){ await cl().auth.signOut(); err('Tài khoản này chưa được cấp quyền quản trị.') } return {email:data.session.user.email} },
    // Mã 2 bước. Có nhiều máy thì mã của máy nào cũng dùng được.
    async ma2May(){ const {data,error}=await cl().auth.mfa.listFactors(); if(error) err('Không đọc được phần mã 2 bước, bạn tải lại trang.'); return data.totp.filter(f=>f.status==='verified') },
    async ma2Nhap(code,id){ const L=id?[{id}]:await supa.ma2May(); let e; for(const f of L){ e=(await cl().auth.mfa.challengeAndVerify({factorId:f.id,code})).error; if(!e) return } err(/rate|429|too many/i.test(e?.message+e?.status)?'Bạn thử nhiều lần quá, chờ vài phút nhé.':/fetch|network/i.test(e?.message)?'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.':'Mã chưa đúng hoặc đã hết hạn. Bạn lấy mã mới trong app.') },
    async ma2Them(){ const l=await cl().auth.mfa.listFactors(); for(const f of l.data?.all||[]) if(f.status!=='verified') await cl().auth.mfa.unenroll({factorId:f.id}); const {data,error}=await cl().auth.mfa.enroll({factorType:'totp',friendlyName:'May '+Date.now(),issuer:'Go Decor'}); if(error) err('Không bật được mã 2 bước: '+error.message); return {id:data.id,qr:data.totp.qr_code,khoa:data.totp.secret} },
    ma2Bo:id=>q(cl().auth.mfa.unenroll({factorId:id})).then(()=>cl().auth.refreshSession()),
    doiTk:()=>q(cl().from('doi_tk').select('*').order('id',{ascending:false}).limit(10)),
    async login(email,password){ const {error}=await cl().auth.signInWithPassword({email,password}); if(error) err('Email hoặc mật khẩu chưa đúng.') }, async logout(){ await cl().auth.signOut() },
    // Bảng nhỏ tải lại sau mỗi lần sửa. Đơn hàng thì chỉ tải phần mới thay đổi, để ít tốn băng thông.
    async small(){ const [products,skus,cs,promos,expenses,ss]=await Promise.all([q(cl().from('products').select('*').order('sort')),q(cl().from('skus').select('*').order('sort').order('name')),q(cl().from('product_costs').select('*')),q(cl().from('promos').select('*').order('created_at')),pages(()=>cl().from('expenses').select('*').order('date',{ascending:false}).order('id')),q(cl().from('settings').select('*'))]); return {products,skus,costs:Object.fromEntries(cs.map(c=>[c.product_id,c.cost])),promos,expenses,settings:settings(Object.fromEntries(ss.map(s=>[s.key,s.value])))} },
    async load(old){
      if(old?.since){ const [r,s]=await Promise.all([q(cl().rpc('admin_sync',{since:old.since})),supa.small()]); return {...old,...s,...supa.merge(old,r)} }
      const from=new Date(Date.now()-DAYS*864e5).toISOString(), r=await q(cl().rpc('admin_sync',{since:new Date(Date.now()+6e5).toISOString()}));
      const [s,orders]=await Promise.all([supa.small(),pages(()=>cl().from('orders').select(OSEL).or(`created_at.gte.${from},status.in.(moi,chokiem,xacnhan,donggoi,danggiao)`).order('created_at',{ascending:false}).order('id'))]);
      return {...s,orders:evs(orders),moves:[],from,since:r.now} },
    merge(old,r){ const m=new Map(old.orders.map(o=>[o.id,o])); r.orders.forEach(o=>m.set(o.id,o)); return {orders:[...m.values()],since:r.now} },
    async poll(old){ const r=await q(cl().rpc('admin_sync',{since:old.since})), m=new Map(old.orders.map(o=>[o.id,o.updated_at])); if(r.orders.every(o=>m.get(o.id)===o.updated_at)) return null; return {...old,...await supa.small(),...supa.merge(old,r)} },
    older:(from,to)=>pages(()=>{ let x=cl().from('orders').select(OSEL).lt('created_at',to); if(from) x=x.gte('created_at',from); return x.order('created_at',{ascending:false}).order('id') }).then(evs),
    moves:()=>q(cl().from('stock_moves').select('*').order('at',{ascending:false}).limit(150)),
    async backup(){ const [s,orders]=await Promise.all([supa.small(),pages(()=>cl().from('orders').select(OSEL).order('created_at',{ascending:false}).order('id'))]); return {...s,orders:evs(orders)} },
    async restore(f){ const {orders=[],moves,...r}=f; let n=await q(cl().rpc('restore_data',{d:r})); for(let i=0;i<orders.length;i+=300) n+=await q(cl().rpc('restore_data',{d:{orders:orders.slice(i,i+300)}})); return n },
    // Tồn kho không sửa thì không gửi, để khỏi đè lên số vừa bị đơn mới trừ. Đổi giá thì không bao giờ gửi tồn kho.
    async saveProduct(p,cost){ await q(cl().from('products').upsert(p)); await q(cost==null?cl().from('product_costs').delete().eq('product_id',p.id):cl().from('product_costs').upsert({product_id:p.id,cost})) },
    saveProducts:ps=>q(cl().from('products').upsert(ps.map(({stock,...p})=>p))), delProduct:id=>q(cl().from('products').delete().eq('id',id)),
    // Chỉ gửi những ô có trong k. Tồn kho không sửa thì không gửi, để khỏi đè lên số vừa bị đơn mới trừ.
    async saveSku(k){ const {id,...r}=k; try{ await q(id?cl().from('skus').update(r).eq('id',id):cl().from('skus').insert(r)) }catch(e){ err(/duplicate key/.test(e.message)?'Sản phẩm này đã có SKU tên '+k.name+'.':e.message) } },
    delSku:id=>q(cl().from('skus').delete().eq('id',id)),
    async upload(blob){ const n=uid()+'.webp'; await q(cl().storage.from('products').upload(n,blob,{contentType:'image/webp',cacheControl:'31536000'})); return cl().storage.from('products').getPublicUrl(n).data.publicUrl },
    async dropImage(u){ const n=String(u||'').split('/storage/v1/object/public/products/')[1]; if(n) await cl().storage.from('products').remove([n]).catch(()=>{}) },
    adjust:(pid,delta,reason)=>q(cl().rpc('adjust_stock',{pid,delta,reason})), adjustSku:(sid,delta,reason)=>q(cl().rpc('adjust_sku',{sid,delta,reason})), createOrder:o=>q(cl().rpc('create_order',{o})), updateOrder:(id,f)=>q(cl().from('orders').update(oRow(f)).eq('id',id)),
    setStatus:(oid,st,note)=>q(cl().rpc('set_status',{oid,st,n:note||''})), delOrder:oid=>q(cl().rpc('delete_order',{oid})),
    savePromo:m=>{ const {used,created_at,...r}=m; if(!r.id) delete r.id; return q(cl().from('promos').upsert(r)) }, delPromo:id=>q(cl().from('promos').delete().eq('id',id)),
    saveExpense:x=>q(cl().from('expenses').insert(x)), delExpense:id=>q(cl().from('expenses').delete().eq('id',id)),
    saveSettings:s=>q(cl().from('settings').upsert([{key:'public',value:s.public},{key:'private',value:s.private}]))
  };
  const stat = {async shop(){ return {products:clone(window.GD_SEED),promos:[],settings:clone(DEF.public)} }};
  return {mode,AUTO,STATUS,CHANNEL,LINK,BANKS,vietqr,price,priceSku,boDau,ship,shipRows,phone,live,uid,...(mode==='supabase'?supa:mode==='demo'?demo:stat)};
})();
