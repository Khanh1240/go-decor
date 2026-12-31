// Lớp dữ liệu dùng chung cho trang bán hàng và trang quản trị.
// 3 chế độ: supabase (đã nối), demo (dữ liệu mẫu trong trình duyệt), static (chỉ xem hàng, chưa nhận đơn trên web)
window.GD = (() => {
  const C = window.GODECOR || {}, isAdmin = !!document.body?.dataset.admin || /admin/.test(location.pathname);
  const mode = C.url && C.key ? 'supabase' : isAdmin || /[?&]demo/.test(location.search) ? 'demo' : 'static';
  const STATUS = {moi:'Đơn mới',xacnhan:'Đã xác nhận',donggoi:'Đang đóng gói',danggiao:'Đang giao',hoanthanh:'Đã giao',huy:'Đã hủy',hoan:'Hoàn hàng'};
  const CHANNEL = {web:'Web',shopee:'Shopee',zalo:'Zalo',instagram:'Instagram',threads:'Threads',khac:'Khác'};
  const DEF = {public:{links:{shopee:'https://shopee.vn/tiemgodecor.since2026',zalo:'',instagram:'',threads:''},ship_fee:null,free_ship_min:null,bank:'',banner:''},private:{low_stock:5,fees:{web:0,shopee:0,zalo:0,instagram:0,threads:0,khac:0}}};
  const clone = o => JSON.parse(JSON.stringify(o)), now = () => new Date().toISOString();
  const uid = () => crypto.randomUUID ? crypto.randomUUID() : 'x' + Date.now() + Math.random().toString(16).slice(2);
  const settings = rows => ({public:{...clone(DEF.public),...(rows.public||{}),links:{...DEF.public.links,...(rows.public?.links||{})}},private:{...clone(DEF.private),...(rows.private||{}),fees:{...DEF.private.fees,...(rows.private?.fees||{})}}});
  const live = (m,t=Date.now()) => m.active && (!m.starts_at || +new Date(m.starts_at)<=t) && (!m.ends_at || +new Date(m.ends_at)>t);
  // Giá sau chương trình giảm tự động. Phải khớp với hàm price_of trong schema.sql
  function price(p, promos){
    let best=0; for(const m of promos) if(m.kind==='sale' && live(m) && (m.scope==='all'||m.scope===p.theme||m.scope===p.id)) best=Math.max(best,m.value);
    return best ? Math.round(p.price*(100-best)/100/100)*100 : p.price;
  }
  const cut = (m,sub) => Math.min(sub, m.unit==='percent' ? Math.round(sub*m.value/100/100)*100 : m.value);
  const phone = s => { s=String(s||'').replace(/[^\d+]/g,'').replace(/^\+?84/,'0'); return /^0\d{9}$/.test(s) ? s : ''; };
  const err = m => { throw new Error(m) };
  const code = () => 'GO' + Array.from({length:6},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');

  // ---------- Chế độ demo: lưu trong trình duyệt ----------
  const KEY='godecor-db-v1'; let mem=null;
  const read = () => { try{ mem=JSON.parse(localStorage.getItem(KEY))||mem }catch(e){} return mem || (mem=sample()) }; // đọc lại mỗi lần vì tab khác có thể vừa sửa
  const write = d => { mem=d; try{ localStorage.setItem(KEY,JSON.stringify(d)) }catch(e){ err('Trình duyệt đã đầy bộ nhớ, thử ảnh nhỏ hơn.') } };
  function empty(){ return {products:clone(window.GD_SEED),costs:{},promos:[],orders:[],expenses:[],moves:[],settings:clone(DEF),sample:false} }
  function sample(){
    const d=empty(); d.sample=true; let s=7; const R=()=>(s=(s*16807)%2147483647)/2147483647, pick=a=>a[R()*a.length|0];
    d.products.forEach((p,i)=>{ d.costs[p.id]=Math.round(p.price*.45/500)*500; p.stock=[42,95,18,3,27,33,12,0,21,16,24,9][i%12] });
    const day=864e5, t0=Date.now(), at=x=>new Date(t0-x*day).toISOString(), w=['meo-rung','meo-rung','meo-tho','meo-tho','meo-tho','little-puppy','tao-meo','to-ma-to','pastel','gau-meo','donut','gach-hoa','cun-vang','li-xi','li-xi','hop-qua'];
    for(let i=0;i<64;i++){
      const age=i<9?R()*1.6:1.6+R()*56, ch=pick(['shopee','shopee','shopee','web','web','zalo','instagram','threads']), items=[];
      for(let k=0,n=1+(R()*3|0);k<n;k++){ const id=pick(w), p=d.products.find(x=>x.id===id); if(!items.some(x=>x.product_id===p.id)) items.push({product_id:p.id,name:p.name,price:p.price,cost:d.costs[p.id],qty:1+(R()*3|0),variant:''}) }
      const st = i<4?'moi':i<6?'xacnhan':i<9?'donggoi':age<6?'danggiao':R()<.07?'huy':R()<.05?'hoan':'hoanthanh', path=['moi','xacnhan','donggoi','danggiao','hoanthanh'];
      const seq = st==='huy'?['moi','huy']:st==='hoan'?['moi','xacnhan','donggoi','danggiao','hoan']:path.slice(0,path.indexOf(st)+1), subtotal=items.reduce((a,x)=>a+x.price*x.qty,0), u=1+(R()*34|0);
      d.orders.push(norm({id:'s'+i,code:'GOMAU'+String(i+1).padStart(2,'0'),created_at:at(age),channel:ch,status:st,customer_name:'Khách mẫu '+u,phone:'09000000'+String(u).padStart(2,'0'),address:'Địa chỉ mẫu '+u+', TP. Hồ Chí Minh',note:R()<.2?'Gói quà giúp mình':'',admin_note:'',subtotal,discount:0,ship_fee:ch==='shopee'?0:25000,promo_code:'',pay_method:ch==='shopee'?'san':pick(['cod','ck']),paid:st==='hoanthanh'||R()<.3,carrier:seq.includes('danggiao')?pick(['SPX','GHN','GHTK']):'',tracking:seq.includes('danggiao')?'MAU'+(100000+(R()*9e5|0)):'',items,events:seq.map((x,j)=>({status:x,at:at(Math.max(0.01,age-j*Math.min(.9,age/seq.length))),note:''}))}));
    }
    d.promos=[{id:'m1',name:'Giảm giá đầu năm',kind:'sale',scope:'an',unit:'percent',value:10,min_total:0,code:'',starts_at:at(1),ends_at:at(-14),active:true,used:0},{id:'m2',name:'Mã cho khách quen',kind:'code',scope:'all',unit:'amount',value:15000,min_total:150000,code:'KHACQUEN',starts_at:at(1),ends_at:at(-30),active:true,used:0}];
    d.expenses=[{id:'e1',date:at(20).slice(0,10),category:'Bao bì',amount:320000,note:'Hộp và nơ'},{id:'e2',date:at(9).slice(0,10),category:'Quảng cáo',amount:500000,note:''},{id:'e3',date:at(3).slice(0,10),category:'Bao bì',amount:180000,note:'Giấy chống sốc'}];
    d.settings.public.ship_fee=25000; d.settings.public.free_ship_min=300000; return d;
  }
  const norm = o => ({...o,total:o.subtotal-o.discount+(o.ship_fee||0)});
  const move = (d,pid,delta,reason) => { const p=d.products.find(x=>x.id===pid); if(!p||p.stock==null) return; p.stock+=delta; d.moves.unshift({id:uid(),product_id:pid,delta,reason,at:now()}); d.moves.length=Math.min(d.moves.length,500) };
  const off = s => s==='huy'||s==='hoan';

  const demo = {
    async shop(){ const d=read(); return {products:d.products.filter(p=>p.active).sort((a,b)=>a.sort-b.sort),promos:d.promos.filter(m=>m.kind!=='code'&&live(m)),settings:d.settings.public} },
    async checkCode(c,sub){ const m=read().promos.find(m=>m.kind==='code'&&live(m)&&m.code===String(c).trim().toUpperCase()); if(!m) err('Mã này không đúng hoặc đã hết hạn.'); if(sub<m.min_total) err('Mã này dùng cho đơn từ '+m.min_total.toLocaleString('vi-VN')+'đ.'); return cut(m,sub) },
    async placeOrder(o){
      const d=clone(read()), ph=phone(o.phone); if(!o.name?.trim()) err('Bạn chưa nhập tên.'); if(!ph) err('Số điện thoại cần đủ 10 số.'); if((o.address||'').trim().length<8) err('Địa chỉ còn thiếu, bạn ghi rõ số nhà, đường, phường.'); if(!o.items?.length) err('Bạn chưa chọn mẫu nào.');
      const items=o.items.map(i=>{ const p=d.products.find(x=>x.id===i.id&&x.active); if(!p) err('Có mẫu vừa ngừng bán, bạn tải lại trang giúp shop.'); if(p.stock!=null&&p.stock<i.qty) err(p.name+' chỉ còn '+p.stock+' cái.'); return {product_id:p.id,name:p.name,price:price(p,d.promos),cost:d.costs[p.id]??null,qty:i.qty,variant:''} });
      const subtotal=items.reduce((a,x)=>a+x.price*x.qty,0); let discount=0; if(o.code){ discount=await demo.checkCode(o.code,subtotal); d.promos.find(m=>m.code===o.code.trim().toUpperCase()).used++ }
      const S=d.settings.public, ship=S.free_ship_min&&subtotal-discount>=S.free_ship_min?0:S.ship_fee, n=norm({id:uid(),code:code(),created_at:now(),channel:'web',status:'moi',customer_name:o.name.trim(),phone:ph,address:o.address.trim(),note:(o.note||'').trim(),admin_note:'',subtotal,discount,ship_fee:ship,promo_code:o.code?o.code.trim().toUpperCase():'',pay_method:o.pay==='ck'?'ck':'cod',paid:false,carrier:'',tracking:'',items,events:[{status:'moi',at:now(),note:''}]});
      items.forEach(i=>move(d,i.product_id,-i.qty,'Đơn '+n.code)); d.orders.unshift(n); write(d); return {code:n.code,total:n.total,ship_fee:n.ship_fee};
    },
    async track(c,p){ const o=read().orders.find(o=>o.code===String(c).trim().toUpperCase()&&o.phone===phone(p)); return o?clone(o):null },
    async session(){ return {email:'Dữ liệu mẫu'} }, async login(){}, async logout(){},
    async load(){ const d=clone(read()); return {...d,settings:settings(d.settings)} },
    async saveProduct(p,cost){ const d=clone(read()), i=d.products.findIndex(x=>x.id===p.id), old=d.products[i]; if(old&&old.stock!=null&&p.stock!=null&&old.stock!==p.stock) d.moves.unshift({id:uid(),product_id:p.id,delta:p.stock-old.stock,reason:'Sửa số tồn',at:now()}); i<0?d.products.push(p):d.products[i]=p; if(cost==null) delete d.costs[p.id]; else d.costs[p.id]=cost; write(d) },
    async saveProducts(ps){ const d=clone(read()); ps.forEach(p=>{ const i=d.products.findIndex(x=>x.id===p.id); if(i>=0) d.products[i]=p }); write(d) },
    async delProduct(id){ const d=clone(read()); d.products=d.products.filter(p=>p.id!==id); delete d.costs[id]; write(d) },
    async upload(blob){ return new Promise((r,j)=>{ const f=new FileReader(); f.onload=()=>r(f.result); f.onerror=j; f.readAsDataURL(blob) }) },
    async adjust(id,delta,reason){ const d=clone(read()), p=d.products.find(x=>x.id===id); if(p.stock==null) p.stock=0; if(p.stock+delta<0) err('Số xuất lớn hơn số đang có.'); move(d,id,delta,reason); write(d) },
    async createOrder(o){ const d=clone(read()), n=norm({...o,id:uid(),code:o.code||code(),events:[{status:o.status,at:now(),note:'Tạo ở trang quản trị'}],created_at:o.created_at||now(),promo_code:''}); if(d.orders.some(x=>x.code===n.code)) err('Mã đơn này đã có.'); if(!off(n.status)) n.items.forEach(i=>move(d,i.product_id,-i.qty,'Đơn '+n.code)); d.orders.unshift(n); write(d) },
    async updateOrder(id,f){ const d=clone(read()), i=d.orders.findIndex(o=>o.id===id); d.orders[i]=norm({...d.orders[i],...f}); write(d) },
    async setStatus(id,st,note){ const d=clone(read()), o=d.orders.find(o=>o.id===id); if(o.status===st) return; if(off(st)!==off(o.status)) o.items.forEach(i=>move(d,i.product_id,off(st)?i.qty:-i.qty,(off(st)?'Trả kho, đơn ':'Mở lại đơn ')+o.code)); o.status=st; if(st==='hoanthanh') o.paid=true; o.events.push({status:st,at:now(),note:note||''}); write(d) },
    async delOrder(id){ const d=clone(read()), o=d.orders.find(o=>o.id===id); if(!off(o.status)) o.items.forEach(i=>move(d,i.product_id,i.qty,'Xóa đơn '+o.code)); d.orders=d.orders.filter(x=>x!==o); write(d) },
    async savePromo(m){ const d=clone(read()), i=d.promos.findIndex(x=>x.id===m.id); if(m.kind==='code'&&d.promos.some(x=>x.code===m.code&&x.id!==m.id)) err('Mã này đã có.'); i<0?d.promos.push({...m,id:uid(),used:0}):d.promos[i]={...d.promos[i],...m}; write(d) },
    async delPromo(id){ const d=clone(read()); d.promos=d.promos.filter(m=>m.id!==id); write(d) },
    async saveExpense(x){ const d=clone(read()); d.expenses.push({...x,id:uid()}); write(d) },
    async delExpense(id){ const d=clone(read()); d.expenses=d.expenses.filter(m=>m.id!==id); write(d) },
    async saveSettings(s){ const d=clone(read()); d.settings=s; write(d) },
    async reset(withSample){ write(withSample?sample():empty()) }
  };

  // ---------- Chế độ supabase ----------
  let sb; const cl = () => sb || (sb=window.supabase.createClient(C.url,C.key));
  const q = async p => { const {data,error}=await p; if(error) err(/fetch|network/i.test(error.message)?'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.':error.message); return data };
  const all = async (t,sel='*',ord='created_at') => { let out=[]; for(let i=0;;i+=1000){ const r=await q(cl().from(t).select(sel).order(ord,{ascending:false}).range(i,i+999)); out=out.concat(r); if(r.length<1000||i>=9000) return out } };
  const oRow = ({items,events,total,id,code,created_at,promo_code,...r}) => r;
  const supa = {
    async shop(){ const [products,promos,s]=await Promise.all([q(cl().from('products').select('*').eq('active',true).order('sort')),q(cl().from('promos').select('*').neq('kind','code')),q(cl().from('settings').select('*').eq('key','public'))]); return {products,promos:promos.filter(m=>live(m)),settings:settings({public:s[0]?.value}).public} },
    checkCode:(c,sub)=>q(cl().rpc('check_code',{c,sub})), placeOrder:o=>q(cl().rpc('place_order',{o})), track:(c,p)=>q(cl().rpc('track_order',{c,p})),
    async session(){ const {data}=await cl().auth.getSession(); if(!data.session) return null; if(!await q(cl().rpc('is_admin'))){ await cl().auth.signOut(); err('Tài khoản này chưa được cấp quyền quản trị.') } return {email:data.session.user.email} },
    async login(email,password){ const {error}=await cl().auth.signInWithPassword({email,password}); if(error) err('Email hoặc mật khẩu chưa đúng.') }, async logout(){ await cl().auth.signOut() },
    async load(){ const [products,cs,promos,orders,expenses,moves,ss]=await Promise.all([q(cl().from('products').select('*').order('sort')),q(cl().from('product_costs').select('*')),q(cl().from('promos').select('*').order('created_at')),all('orders','*,items:order_items(*),events:order_events(*)'),all('expenses','*','date'),q(cl().from('stock_moves').select('*').order('at',{ascending:false}).limit(500)),q(cl().from('settings').select('*'))]);
      orders.forEach(o=>o.events.sort((a,b)=>a.at<b.at?-1:1)); return {products,costs:Object.fromEntries(cs.map(c=>[c.product_id,c.cost])),promos,orders,expenses,moves,settings:settings(Object.fromEntries(ss.map(s=>[s.key,s.value])))} },
    async saveProduct(p,cost){ await q(cl().from('products').upsert(p)); await q(cost==null?cl().from('product_costs').delete().eq('product_id',p.id):cl().from('product_costs').upsert({product_id:p.id,cost})) },
    saveProducts:ps=>q(cl().from('products').upsert(ps)), delProduct:id=>q(cl().from('products').delete().eq('id',id)),
    async upload(blob){ const n=uid()+'.webp'; await q(cl().storage.from('products').upload(n,blob,{contentType:'image/webp'})); return cl().storage.from('products').getPublicUrl(n).data.publicUrl },
    adjust:(pid,delta,reason)=>q(cl().rpc('adjust_stock',{pid,delta,reason})), createOrder:o=>q(cl().rpc('create_order',{o})), updateOrder:(id,f)=>q(cl().from('orders').update(oRow(f)).eq('id',id)),
    setStatus:(oid,st,note)=>q(cl().rpc('set_status',{oid,st,n:note||''})), delOrder:oid=>q(cl().rpc('delete_order',{oid})),
    savePromo:m=>{ const {used,created_at,...r}=m; if(!r.id) delete r.id; return q(cl().from('promos').upsert(r)) }, delPromo:id=>q(cl().from('promos').delete().eq('id',id)),
    saveExpense:x=>q(cl().from('expenses').insert(x)), delExpense:id=>q(cl().from('expenses').delete().eq('id',id)),
    saveSettings:s=>q(cl().from('settings').upsert([{key:'public',value:s.public},{key:'private',value:s.private}]))
  };
  const stat = {async shop(){ return {products:clone(window.GD_SEED),promos:[],settings:clone(DEF.public)} }};
  return {mode,STATUS,CHANNEL,price,phone,live,uid,...(mode==='supabase'?supa:mode==='demo'?demo:stat)};
})();
