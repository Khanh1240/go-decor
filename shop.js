// Trang bán hàng
(async () => {
const KHAC=[['Bé Sao Nhỏ','45261114134'],['Shin-chan','50611096948'],['Cún iu Puppy','56463529727'],['Đĩa CD retro','41736464592'],['Hello Kitty','45265773317'],['Miffy','46715910153'],['Tom & Jerry','50813538464'],['Butter Bear','53865753313'],['Câu chuyện đồ chơi','56169614866'],['Maruko và Hanawa','46015768425'],['Xóm nhí nhố','57972514281'],['Lót chuột kê tay','42532419731'],['Bình nước 500ml','57663639293'],['Hàng in lệch, 40.000đ','50464483590']];
const $=i=>document.getElementById(i),vnd=n=>n.toLocaleString('vi-VN')+'đ',esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),sp=id=>/^https:\/\//.test(id)?esc(id):'https://shopee.vn/product/1820462524/'+encodeURIComponent(id),web=u=>/^https?:\/\//.test(u||'')?u:'';
let shop; try{ shop=await GD.shop() }catch(e){ shop={products:window.GD_SEED,promos:[],settings:{links:{shopee:'https://shopee.vn/tiemgodecor.since2026'}}}; GD.placeOrder=null }
const S=shop.settings,P=shop.products.map(p=>({...p,gia:GD.price(p,shop.promos)})),by=Object.fromEntries(P.map(p=>[p.id,p])),canTrack=!!GD.placeOrder,orderable=canTrack&&!!S.pay?.acc&&S.ship_fee!=null;
const KEY='godecor-chon',LAST='godecor-don'+(GD.mode==='demo'?'-thu':'');let look,cart={},loai='',dang='',xep=0,all=false,desk=0,cut=0,ma='';
// Giỏ hàng ghi theo "mã mẫu|tên hình". Mẫu có nhiều hình thì luôn có tên hình, khách không chọn được thì là GIUP.
// SKU thêm từ trang quản trị đứng chung với hình có sẵn trong data.js, trùng tên thì lấy SKU.
const I={...window.GD_INFO},DT={tron:'Tròn',vuong:'Vuông',khac:'Cắt theo hình'};
const ghep=()=>{for(const p of P){const K=p.skus||[],c=window.GD_INFO?.[p.id];if(!K.length)continue;const A=K.filter(k=>k.active);A.forEach(k=>{(window.GD_TEN=window.GD_TEN||[]).push([k.name,k.name_en]);window.GD_EN?.them(k.name,k.name_en)});
  I[p.id]={dang:c?.dang||DT[A[0]?.shape]||'',hinh:[...(c?.hinh||[]).filter(h=>!K.some(k=>k.name===h.ten)),...A.map(k=>({ten:k.name,src:k.image,v:k.shape==='vuong',phang:k.shape==='khac',ma:k.code,stock:k.stock,gia:GD.priceSku(p,k,shop.promos)}))]}}};ghep();
const GIUP='Shop chọn giúp',ma1=k=>k.split('|')[0],hinh1=k=>k.split('|').slice(1).join('|'),khoa=(id,t='')=>id+'|'+t,hinh=id=>I[id]?.hinh||[],hk=k=>hinh(ma1(k)).find(h=>h.ten===hinh1(k)),giaK=k=>hk(k)?.gia??by[ma1(k)].gia;
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in s){const id=ma1(k),t=hinh1(k);if(!by[id]||!(s[k]>0))continue;const q=khoa(id,!hinh(id).length?'':hinh(id).some(h=>h.ten===t)?t:GIUP);cart[q]=Math.min(99,(cart[q]||0)+(s[k]|0))}}catch(e){}
const sub=()=>Object.keys(cart).reduce((a,k)=>a+cart[k]*giaK(k),0),
// Kho: hình có số riêng thì tính theo hình, còn lại tính chung kho của mẫu
rieng=k=>hk(k)?.stock!=null,con=k=>rieng(k)?hk(k).stock:by[ma1(k)].stock,chung=id=>Object.keys(cart).reduce((a,k)=>a+(ma1(k)===id&&!rieng(k)?cart[k]:0),0),dung=k=>rieng(k)?cart[k]||0:chung(ma1(k)),tenK=k=>by[ma1(k)].name+(rieng(k)?', '+hinh1(k):''),
het=p=>{const H=hinh(p.id);return H.length?H.every(h=>(h.stock??p.stock)===0):p.stock===0},giup=p=>p.stock!==0&&!hinh(p.id).some(h=>h.stock!=null),dem=id=>Object.keys(cart).reduce((a,k)=>a+(!id||ma1(k)===id?cart[k]:0),0);
// Hình nhỏ của một mẫu, cắt từ ảnh bộ
const hh=(id,h)=>{if(h.src)return `<span class="hh${h.v||h.phang?' v':''}" style="background:url('${esc(h.src)}') center/cover"></span>`;const x1=Math.max(0,h.cx-h.r),y1=Math.max(0,h.cy-h.r),d=Math.min(Math.min(470,h.cx+h.r)-x1,Math.min(384,h.cy+h.r)-y1),g=(c,a,w)=>Math.max(0,Math.min(100,(a>0&&c+h.r<=w?c-d/2:a>0?w-d:0)/(w-d)*100)).toFixed(1)+'%';return `<span class="hh${I[id].dang.startsWith('Tròn')?'':' v'}" style="background-image:url(img/${id}.webp);background-size:${(47000/d).toFixed(1)}% auto;background-position:${g(h.cx,x1,470)} ${g(h.cy,y1,384)}"></span>`};
const CAT=Object.entries(I).flatMap(([id,i])=>by[id]&&by[id].theme!=='qua'?i.hinh.filter(h=>h.cat||h.src&&!h.phang).map(h=>({id,ten:h.ten,src:h.src||`img/${h.cat}.webp?v=2`,v:h.src?h.v:i.dang==='Vuông'})):[]);

const gias=p=>{const L=hinh(p.id).map(h=>h.gia??p.gia);return L.length?[Math.min(...L),Math.max(...L)]:[p.gia,p.gia]};
const LY=P.filter(p=>p.theme!=='qua'),gia=LY.flatMap(gias),phi=S.ship_fee,muc=GD.shipRows(S),mucT=muc.map(([t,f],i)=>(i?t.toLowerCase():t)+': '+vnd(f)).join('; ');
$('fgia').textContent='Từ '+vnd(Math.min(...gia));
if(canTrack){document.querySelectorAll('[data-web]').forEach(e=>e.hidden=false);if(phi)$('fship').innerHTML=`<b>Giao ${muc.length>1?'từ ':''}${vnd(phi)}</b>${muc.length>1?'Tính theo số phần, gửi':'Gửi'} từ TP. Hồ Chí Minh`}
if(web(S.links.shopee)){$('fsp').href=S.links.shopee;$('fsp').hidden=false}
if(GD.mode==='demo')$('demo').hidden=false;
if(S.banner||shop.promos.length){$('bar').hidden=false;$('bar').textContent=S.banner||shop.promos.map(m=>`${m.name}: giảm ${m.value}%`+(m.scope==='all'?'':' '+(window.GD_THEMES[m.scope]||by[m.scope]?.name||'').toLowerCase())).join(' · ')}
if(!orderable){$('off').hidden=false;$('off').textContent=(canTrack?'Web tạm chưa nhận đơn vì shop đang cài đặt tài khoản nhận tiền hoặc phí giao.':'Web đang không kết nối được để nhận đơn, bạn thử tải lại trang.')+' Các mẫu bạn chọn vẫn được giữ trên máy này.'}
if(canTrack){$('navtra').hidden=false}
if(GD.mode!=='static')$('pnote').textContent='Giá trên web và trên Shopee có thể khác nhau theo từng chương trình.';

const nhan=p=>het(p)?'Hết hàng':dem(p.id)?'Đã chọn '+dem(p.id):hinh(p.id).length?'Chọn hình':'Chọn';
const the=p=>{const H=hinh(p.id),n=dem(p.id);return `<article class="card"><button class="see" data-see="${esc(p.id)}"><span class="pic" style="display:block"><img src="${esc(p.image)}" alt="Lót ly ${esc(p.name)}" loading="lazy" width="543" height="441">${p.gia<p.price?`<span class="tag">-${Math.round(100-p.gia/p.price*100)}%</span>`:''}</span><h3>${esc(p.name)}</h3>${H.length?`<span class="ds">${H.slice(0,4).map(h=>hh(p.id,h)).join('')}${H.length>4?'+'+(H.length-4):''}</span>`:''}</button><span class="pr">${gias(p)[0]<gias(p)[1]?'Từ '+vnd(gias(p)[0]):vnd(gias(p)[0])}${p.gia<p.price&&gias(p)[0]===gias(p)[1]&&gias(p)[0]===p.gia?`<del>${vnd(p.price)}</del>`:''}</span><div class="row"><button class="btn${n?' on':''}" data-add="${esc(p.id)}" ${het(p)?'disabled':''} aria-label="Chọn ${esc(p.name)}">${nhan(p)}</button>${p.shopee_id?`<a href="${sp(p.shopee_id)}" aria-label="Xem ${esc(p.name)} trên Shopee">Shopee</a>`:''}</div></article>`};
function grid(){
  $('nb').innerHTML=P.filter(p=>p.theme!=='qua'&&!het(p)).slice(0,4).map(the).join('');
  const f=P.filter(p=>p.theme!=='qua'&&(!loai||p.theme===loai)&&(!dang||(I[p.id]?.dang||'').startsWith(dang))),v=all||loai||dang?f:f.slice(0,12);if(xep){f.sort((a,b)=>(gias(a)[0]-gias(b)[0])*xep);if(v!==f)v.splice(0,12,...f.slice(0,12))}
  $('dem').textContent=f.length+' mẫu';
  $('grid').innerHTML=v.map(the).join('')||'<p>Chưa có mẫu nào ở nhóm này.</p>';
  $('all').parentNode.style.display=v.length<f.length?'':'none';
}
function list(){
  const k=Object.keys(cart),n=dem();
  $('count').textContent=n;$('thanh').hidden=!n;$('gf').hidden=!n||!orderable;if(!n&&buoc===2)toi(1);
  $('tht').textContent=vnd(sub()-cut);$('thn').textContent=n+' món, chưa gồm phí giao';
  $('tom').textContent=n?`Đơn đang có ${n} món, tạm tính ${vnd(sub())}.`:'Đơn đang trống. Mở một mẫu rồi chọn hình bạn thích là bắt đầu được.';$('mogio').hidden=!n;
  $('list').innerHTML=n?k.map(i=>{const p=by[ma1(i)],t=hinh1(i),h=hinh(p.id).find(h=>h.ten===t),a=esc(p.name+(t?', '+t:''));return `<div class="li">${h?hh(p.id,h):`<img src="${esc(p.image)}" alt="">`}<div><b>${esc(p.name)}</b><p>${t?`${esc(t)}, <button class="lc" data-doi="${esc(i)}" aria-label="Đổi hình ${a}">đổi hình</button><br>`:''}${vnd(giaK(i))}</p></div><div class="qty"><button data-dec="${esc(i)}" aria-label="Bớt ${a}">−</button><span>${cart[i]}</span><button data-inc="${esc(i)}" aria-label="Thêm ${a}">+</button></div></div>`}).join(''):'<h3>Đơn đang trống</h3><p style="margin:6px 0 16px">Mở một mẫu, chọn hình bạn thích rồi bấm "Thêm vào đơn".</p><a class="btn" href="#mau" data-dong>Xem các mẫu</a>';
  sums();
}
// Tính một chỗ, dùng cho cả phần hiện tiền lẫn số tiền gửi lên máy chủ để so lại
function tinh(){const t=sub()-cut,free=!!S.free_ship_min&&t>=S.free_ship_min,ship=free?0:GD.ship(S,dem());return {t,free,ship,tong:t+(ship||0)}}
function sums(){
  if(!orderable)return;const {t,free,ship,tong}=tinh(),n=dem();
  $('br').innerHTML=`<div><span>Tiền hàng</span><span>${vnd(sub())}</span></div>`+(cut?`<div><span>Mã ${esc(ma)}</span><span>-${vnd(cut)}</span></div>`:'')+`<div><span>Phí giao${GD.shipRows(S).length>1&&!free?`, ${n} phần`:''}</span><span>${ship?vnd(ship):'Miễn phí'}</span></div>`+(S.free_ship_min&&!free?`<div><span>Mua thêm ${vnd(S.free_ship_min-t)} để được miễn phí giao</span></div>`:'')+`<div class="tt"><span>Tổng cộng</span><span>${vnd(tong)}</span></div>`;
  $('tt2').textContent=Object.keys(cart).map(k=>by[ma1(k)].name+(hinh1(k)?' ('+hinh1(k)+')':'')+' x '+cart[k]).join(', ');
}
function luu(){try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}}
function set(k,d){
  const p=by[ma1(k)],max=con(k)??99,co=dung(k);$('msg').textContent='';if(d>0&&co+d>max){const t=!max?tenK(k)+' đã hết hàng.':`${tenK(k)} chỉ còn ${max} cái${co?', bạn đã chọn '+co:''}.`;$('msg').textContent=t;return t}
  cart[k]=Math.max(0,Math.min(99,(cart[k]||0)+d));if(!cart[k])delete cart[k];luu();
  if(cut){cut=0;ma='';$('ferr').textContent='Đơn vừa đổi, bạn bấm áp dụng mã giảm giá lại nhé.'}
  list();nut();if(d>0&&$('count').animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)$('count').animate([{transform:'translateY(-7px)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.23,1,.32,1)'})}
function nut(){document.querySelectorAll('.grid [data-add]').forEach(b=>{const p=by[b.dataset.add];b.textContent=nhan(p);b.disabled=het(p);b.classList.toggle('on',!!dem(p.id))})}

// Khung đặt hàng: bước 1 xem lại mẫu, bước 2 điền nơi giao, bước 3 là hộp có mã QR
const gio=$('gio');let buoc=1;
function toi(b){buoc=b;$('g1').hidden=b!==1;$('frm').hidden=b!==2;$('gl').hidden=b!==2;$('tiep').hidden=b!==1;$('send').hidden=b!==2;$('ferr').textContent='';[...$('buoc').children].forEach((l,i)=>{l.classList.toggle('on',i<b);l.toggleAttribute('aria-current',i===b-1)});$('gt').textContent=b===1?'Đơn của bạn':'Giao tới đâu?';$('gb').scrollTop=0}
const moGio=()=>{if(dlg.open)dlg.close();toi(1);if(!gio.open)gio.showModal();$('gt').focus()};
document.addEventListener('click',e=>{if(e.target.closest('[data-gio]'))moGio()});
gio.addEventListener('click',e=>{const d=e.target.closest('[data-doi]');if(d)return see(ma1(d.dataset.doi),hinh1(d.dataset.doi),d.dataset.doi);if(e.target===gio&&e.clientY&&(b=>e.clientX<b.left||e.clientY<b.top)(gio.getBoundingClientRect())||e.target.closest('.x,[data-dong],#csl'))gio.close()});
$('tiep').onclick=()=>{toi(2);$('f-name').focus()};$('gl').onclick=$('sua').onclick=()=>{toi(1);$('gt').focus()};

$('chips').innerHTML=[['','Tất cả'],['thu','Thú cưng'],['an','Bánh trái'],['hoa','Họa tiết']].map(([k,t])=>`<button class="chip" data-l="${k}" aria-pressed="${!k}">${t}</button>`).join('');
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;loai=b.dataset.l;for(const c of $('chips').children)c.setAttribute('aria-pressed',c===b);grid()};
$('dang').onchange=e=>{dang=e.target.value;grid()};$('xep').onchange=e=>{xep=+e.target.value;grid()};
$('all').onclick=()=>{all=true;grid()};
// Mẫu đã bán trên web thì bỏ khỏi danh sách xem trên Shopee
for(let i=KHAC.length;i--;)if(P.some(p=>p.shopee_id===KHAC[i][1]))KHAC.splice(i,1);
$('oth').innerHTML=KHAC.map(([t,i])=>`<li><a href="${sp(i)}">${esc(t)}</a></li>`).join('');
const D=CAT;
$('pick').innerHTML=D.slice(0,24).map((d,i)=>`<button class="sw" data-i="${i}" aria-pressed="${!i}" aria-label="${esc(by[d.id].name)}, ${esc(d.ten)}"><img src="${d.src}" alt=""></button>`).join('');
const len=i=>{desk=i;[...$('pick').children].forEach((c,j)=>c.setAttribute('aria-pressed',j===i));const d=D[i];$('cst').src=d.src;$('cst').alt=`Lót ly ${by[d.id].name}, ${d.ten}, trên mặt bàn`;$('cname').textContent=`${by[d.id].name}, hình ${d.ten}, 10 × 10 cm. Laptop và ly vẽ theo cùng tỉ lệ.`};
$('pick').onclick=e=>{const b=e.target.closest('button');if(b)len(+b.dataset.i)};if(D.length)len(0);else $('thu-ban').hidden=true;
$('tables').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('wood').dataset.t=b.dataset.t;for(const c of $('tables').children)c.setAttribute('aria-pressed',c===b)};
$('put').onclick=()=>{$('put').textContent=$('cup').classList.toggle('on')?'Nhấc ly ra':'Đặt ly lên'};
$('addd').onclick=()=>{const d=D[desk];$('addd').textContent=set(khoa(d.id,d.ten),1)?'Hết hàng':'Đã thêm';setTimeout(()=>$('addd').textContent='Chọn hình này',1400)};
// Miếng lót xoay ở đầu trang
// Mẫu chủ shop chọn trong Cài đặt đứng trước, ô trống hoặc mẫu hết hàng thì lấy mẫu còn hàng khác cho đủ 5
const DAU=[...(S.dau||[]),'meo-tho|Thỏ cài hoa','meo-tho|Mèo Good','little-puppy|Cún đốm','to-ma-to|Chùm cà chua','gau-meo|Gấu trúc',...P.flatMap(p=>CAT.filter(d=>d.id===p.id&&con(khoa(d.id,d.ten))!==0).slice(0,1).map(d=>khoa(d.id,d.ten)))].filter((k,i,L)=>k&&L.indexOf(k)===i).map(k=>CAT.find(d=>khoa(d.id,d.ten)===k)).filter(d=>d&&con(khoa(d.id,d.ten))!==0).slice(0,5),tam=el=>m=>el.querySelectorAll('[data-mat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mat===m));
if(DAU.length){const M=MAT($('xoay'),{nut:$('mats'),doi:tam($('mats'))}),di=i=>{[...$('doi').children].forEach((c,j)=>c.setAttribute('aria-pressed',j===i));return M.dat(DAU[i].src,DAU[i].v)};
  $('doi').innerHTML=DAU.map((d,i)=>`<button data-i="${i}" aria-label="${esc(by[d.id].name)}, ${esc(d.ten)}"><img src="${d.src}" alt="" width="60" height="60"></button>`).join('');
  $('doi').onclick=e=>{const b=e.target.closest('button');if(b)di(+b.dataset.i)};$('uot').addEventListener('click',()=>M.uot());
  di(0).then(()=>{const q=new IntersectionObserver(([x])=>{if(x.isIntersecting){q.disconnect();M.dao()}},{threshold:.6});q.observe($('xoay'))})}else document.querySelector('.san').hidden=true;
document.querySelectorAll('[data-gia]').forEach(e=>{const p=by[e.dataset.gia];if(p)e.textContent=', '+vnd(p.gia)});
document.querySelectorAll('.tet [data-add]').forEach(b=>{const p=by[b.dataset.add];if(!p)b.remove();else if(het(p)){b.disabled=true;b.textContent='Hết hàng'}});
// Xem chi tiết một mẫu
const dlg=$('dlg'),keo=c=>Math.max(-35,Math.min(35,(50-c)*1.7)).toFixed(1);let M2,K2;
const tab=m=>$('dtab').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.mat||'')===m));
// ten: hình chọn sẵn. cu: dòng trong đơn đang đổi hình, khi đó nút bấm sẽ thay hình cho dòng ấy.
function see(id,ten,cu){const p=by[id],H=hinh(id),co=H.length>0;let chon=ten||'',n=cu?cart[cu]:1,ba=false;
  dlg.innerHTML=`<button class="x" aria-label="Đóng"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M3 3l12 12M15 3L3 15"/></svg></button><div class="dt"><div class="dx"><div class="dz"><img id="danh" src="${esc(p.image)}" alt="Lót ly ${esc(p.name)}"></div><div id="d3" hidden></div><div class="mats" id="dtab" role="group" aria-label="Xem từng mặt"><button data-v="anh">Ảnh chụp</button><button data-mat="truoc">Mặt trước</button><button data-mat="canh">Cạnh</button><button data-mat="sau">Mặt sau</button></div></div><div><h2 id="dten">${esc(p.name)}</h2><p class="pr"><span id="dgia"></span> một ${p.theme==='qua'?'phần':'miếng'}</p>${co?`<h3 id="dh">Chọn hình</h3><div class="dq" id="dq" role="group" aria-labelledby="dh">${H.map(h=>`<button data-h="${esc(h.ten)}" ${(h.stock??p.stock)===0?'disabled':''}>${hh(id,h)}<span>${esc(h.ten)}</span>${(h.stock??p.stock)===0?'<small>Hết hàng</small>':''}</button>`).join('')}${giup(p)?`<button class="giup" data-h="${GIUP}">Hình nào cũng được, shop chọn giúp</button>`:''}</div>`:''}<div class="dm">${cu?'':`<div class="qty"><button id="dt-" aria-label="Bớt số lượng">−</button><span id="dn" role="status">1</span><button id="dt+" aria-label="Thêm số lượng">+</button></div>`}<button class="btn" id="dthem" ${het(p)?'disabled':''}></button></div><p id="dcon" style="margin-top:10px;font-size:15px"></p><p id="dbao" role="status" style="margin-top:10px;font-weight:500"></p>${p.theme!=='qua'?`<dl><div><dt>Chất liệu</dt><dd>Đá diatomite</dd></div>${I[id]?`<div><dt>Hình dáng</dt><dd>${I[id].dang}</dd></div>`:''}<div><dt>Cỡ</dt><dd>10 × 10 cm, dày 0,9 cm</dd></div>${p.stock>0&&p.stock<=5?`<div><dt>Còn lại</dt><dd>${p.stock} miếng</dd></div>`:''}</dl>`:''}<p class="phu"><button class="lc" id="dthu" style="padding:8px 14px 8px 0">Thử lên bàn</button>${p.shopee_id?`<a href="${sp(p.shopee_id)}">Xem trên Shopee</a>`:''}</p></div></div>`;
  const ve=()=>{const h=H.find(h=>h.ten===chon),c=CAT.find(d=>d.id===id&&(h?d.ten===h.ten:true));if(!c)ba=false;
    $('dtab').hidden=!c;$('dthu').hidden=!c;$('dthu').onclick=()=>{dlg.close();if(gio.open)gio.close();len(D.indexOf(c));TRANG.di('thu-ban')};
    dlg.querySelectorAll('[data-h]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.h===chon));tab(ba?M2?.nay||'truoc':'');
    $('danh').parentNode.hidden=ba;$('d3').hidden=!ba;$('danh').src=h?.src||p.image;$('danh').style.cssText=h?.src?'object-fit:contain;padding:6%':h&&p.image===`img/${id}.webp`?`transform:translate(${keo(h.cx/4.7)}%,${keo(h.cy/3.84)}%) scale(1.7)`:'';
    const g=h?.gia??p.gia,[g1,g2]=gias(p);$('dgia').textContent=!chon&&g1<g2?'Từ '+vnd(g1):vnd(chon?g:g1);$('dcon').textContent=h?.stock>0&&h.stock<=5?`Hình này còn ${h.stock} miếng.`:'';
    if(!cu)$('dn').textContent=n;$('dthem').textContent=het(p)?'Hết hàng':cu?'Đổi sang hình này':`Thêm vào đơn, ${vnd((chon?g:g1)*n)}`;
    if(ba){if(!K2){K2=document.createElement('div');K2.innerHTML='<div class="xoay"></div><p class="phu" style="text-align:center;margin:0 auto;padding:0 16px 8px;font-size:14px">Kéo ngang để xoay. Vân đá, cạnh và mặt sau dựng theo ảnh chụp miếng thật.</p>';M2=MAT(K2.firstChild,{doi:m=>{M2&&(M2.nay=m);if(!$('d3')?.hidden)tab(m)}})}
      if(!K2.isConnected||K2.parentNode!==$('d3'))$('d3').append(K2);if(M2.dang!==c.src){M2.dang=c.src;return M2.dat(c.src,c.v)}}};
  const bao=t=>{$('dbao').className='';$('dbao').textContent=t},sai=t=>{bao(t);$('dbao').className='bad'};
  if(co)$('dq').onclick=e=>{const b=e.target.closest('[data-h]');if(b){chon=b.dataset.h;n=Math.max(1,Math.min(n,con(khoa(id,chon))??99));bao('');ve()}};
  $('dtab').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const m=b.dataset.mat;ba=!!m;const q=ve();if(m){await q;M2.mat(m)}};
  if(!cu){$('dt-').onclick=()=>{n=Math.max(1,n-1);ve()};$('dt+').onclick=()=>{n=Math.min(con(khoa(id,chon))??99,99,n+1);ve()}}
  $('dthem').onclick=()=>{if(co&&!chon){sai('Bạn chọn một hình ở trên trước nhé.');$('dq').querySelector('button:not(:disabled)')?.focus();return}
    if(cu){const k=khoa(id,chon);if(k!==cu){const m=cart[cu],mx=con(k);if(mx!=null&&dung(k)+m>mx&&!(!rieng(k)&&!rieng(cu))){sai(`${tenK(k)} chỉ còn ${mx} cái.`);return}delete cart[cu];cart[k]=Math.min(99,(cart[k]||0)+m);luu();list()}dlg.close();return}
    const t=set(khoa(id,chon),n);if(t)return sai(t);bao(`Đã thêm ${n}${chon&&chon!==GIUP?' miếng '+chon:co?' miếng, shop chọn hình':''}. `);$('dbao').insertAdjacentHTML('beforeend','<button class="lc" data-gio>Xem đơn và đặt</button>');n=1;ve()};
  ve();dlg.showModal();dlg.scrollTop=0}
for(const g of ['grid','nb'])$(g).addEventListener('click',e=>{const b=e.target.closest('[data-see]');if(b)see(b.dataset.see)});
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('.x'))dlg.close()});

// Phần quà ghép sẵn, giá cộng từ giá đang bán
const QUA=[['Tết cho nhóm bạn','Bốn miếng Mèo Thỏ bốn hình khác nhau và một set 10 bao lì xì. Mỗi người một miếng, còn bao để lì xì.',[['meo-tho','Mèo Good'],['meo-tho','Thỏ cài hoa'],['meo-tho','Mèo giơ tay'],['meo-tho','Thỏ giơ tay'],['li-xi']],['c-meo-good','c-tho-hoa','c-meo-manh','c-tho-manh']],['Cho người nuôi mèo','Một miếng mèo đen trắng, một miếng mèo trong quả táo, mỗi miếng một hộp buộc nơ.',[['meo-rung','Mèo đen trắng'],['tao-meo','Táo thắt nơ'],['hop-qua'],['hop-qua']]],['Cho người hảo ngọt','Một miếng bánh, một miếng cà chua, mỗi miếng một hộp buộc nơ.',[['banh-ngot','Croissant'],['to-ma-to','Chùm cà chua'],['hop-qua'],['hop-qua']]]].filter(q=>q[2].every(([i])=>by[i])).map(([t,m,k])=>{const o={};k.forEach(([i,h])=>o[i]=(o[i]||0)+1);return {t,m,k,o}});
if(!QUA.length)$('phan-qua').hidden=true;
$('gift').innerHTML=QUA.map(({t,m,k,o},n)=>{const off=k.some(([i,h])=>con(khoa(i,h))===0)||Object.keys(o).some(i=>by[i].stock!=null&&by[i].stock<o[i]&&!hinh(i).some(h=>h.stock!=null));return `<article><div class="gp">${k.filter(([i,h])=>h||i==='hop-qua').map(([i,h])=>h?hh(i,hinh(i).find(x=>x.ten===h)):`<img src="img/${i}.webp" alt="" loading="lazy" class="v">`).join('')}</div><div><h3>${t}</h3><p>${m}</p><ul>${Object.keys(o).map(i=>`<li><span>${esc(by[i].name)} x ${o[i]}</span><span>${vnd(by[i].gia*o[i])}</span></li>`).join('')}<li><span>Cả phần</span><span>${vnd(k.reduce((a,[i,h])=>a+giaK(khoa(i,h)),0))}</span></li></ul><button class="btn" data-q="${n}" ${off?'disabled':''}>${off?'Đang thiếu món':'Chọn cả phần'}</button></div></article>`}).join('');
$('gift').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const q=QUA[b.dataset.q],can={},du=q.k.every(([i,h])=>{const k=khoa(i,h),g=rieng(k)?k:i;can[g]=(can[g]||0)+1;return con(k)==null||dung(k)+can[g]<=con(k)});if(du)q.k.forEach(([i,h])=>set(khoa(i,h||(hinh(i).length?GIUP:'')),1));b.textContent=du?'Đã thêm':'Không đủ hàng';setTimeout(()=>b.textContent='Chọn cả phần',1400)};

// Các loại hộp quà, lấy theo SKU đang bán
const HQ=by['hop-qua']?hinh('hop-qua'):[];if(HQ.length){$('hop').hidden=false;$('hopl').innerHTML=HQ.map(h=>{const k=khoa('hop-qua',h.ten),x=con(k)===0;return `<li><button data-hop="${esc(h.ten)}" ${x?'disabled':''}>${hh('hop-qua',h)}<b>${esc(h.ten)}</b><span>${x?'Hết hàng':vnd(giaK(k))}</span></button></li>`}).join('');$('hopl').onclick=e=>{const b=e.target.closest('[data-hop]');if(b)see('hop-qua',b.dataset.hop)}}

const lo=Math.min(...gia),hi=Math.max(...gia);
const FQ=[
['Sản phẩm',[
['Giá ghi trên web là giá một miếng hay cả bộ?',`Giá một miếng. Hiện các mẫu từ ${vnd(lo)} đến ${vnd(hi)}.`],
['Mỗi mẫu có nhiều hình, chọn hình thế nào?',canTrack?'Bấm "Chọn hình" ở mẫu bạn thích rồi bấm vào hình muốn lấy. Hình nào cũng được thì để shop chọn giúp. Trong đơn vẫn đổi hình được, trước khi bấm đặt.':'Bấm vào mẫu để xem các hình, rồi nhắn shop hình bạn muốn lấy.'],
['Đá diatomite có phải đá tảo bùn không?','Phải, là một loại. Trên Shopee shop ghi là đá tảo bùn hoặc đất tảo bùn.'],
['Hình xoay trên web có giống hàng thật không?','Mặt trước là ảnh thật của mẫu. Vân đá, cạnh và mặt sau dựng theo ảnh chụp miếng thật, vị trí từng đường vân trên miếng bạn nhận sẽ khác. Vết nước là mô phỏng. Màu có thể lệch chút tùy màn hình.'],
['Mua một miếng được không?','Được. Shop bán từng miếng, phí giao vẫn tính như bảng phí ở trang Chính sách.'],
['Một hộp quà đựng được mấy miếng?','Một miếng. Tặng hai miếng thì bạn chọn hai hộp.'],
['Mẫu mình thích hết hàng thì sao?','Nhắn shop hỏi đặt trước. Hàng order cọc 50%, phần còn lại trả sau khi shop gửi mã vận đơn.'],
['Mua trên web và mua trên Shopee khác nhau chỗ nào?','Giá và số hàng ở hai nơi tính riêng. Mua trên web thì chuyển khoản trước cho shop, mua trên Shopee thì theo quy định của Shopee.'],
]],
['Đặt và trả tiền',canTrack?[
['Có cần tạo tài khoản không?','Không. Bạn chỉ điền tên, số điện thoại và địa chỉ giao.'],
['Chọn mẫu rồi thoát web có mất không?','Không mất, miễn là bạn mở lại bằng đúng máy và trình duyệt đó. Chọn mẫu chưa phải là giữ hàng, đặt đơn rồi shop mới giữ.'],
['Có được trả tiền khi nhận hàng không?','Không. Đơn đặt trên web chuyển khoản trước toàn bộ.'],
['Quá 30 phút chưa kịp chuyển khoản thì sao?','Đơn tự đóng, bạn đặt lại đơn mới. Nếu tiền đã chuyển rồi, bấm "Tra đơn" ở đầu trang rồi bấm "Tôi đã chuyển khoản" để shop kiểm tra.'],
['Đặt rồi có hủy được không?','Đơn đã đặt trên web không hủy được, bạn xem lại mẫu và địa chỉ trước khi bấm đặt. Shop không nhận hoàn trả khi bạn đổi ý sau khi đơn đã được xác nhận.'],
['Tôi không nhớ mã đơn thì tra bằng cách nào?','Mở lại web bằng đúng máy và trình duyệt đã đặt rồi bấm "Tra đơn", đơn gần nhất đã điền sẵn.']
]:[]],
['Giao hàng',[
...(phi?[['Phí giao hàng bao nhiêu?',muc.length>1?`Giao qua SPX, tính theo số phần trong đơn. ${mucT}. Mỗi miếng lót ly, hộp quà hay set bao lì xì là một phần.`:`${vnd(phi)} một đơn, giao qua SPX.`]]:[]),
['Muốn nhận trong ngày thì làm sao?','Shop nhận đơn nội thành TP. Hồ Chí Minh trong ngày. Bạn nhắn shop để đặt, hai bên gọi xe qua app hoặc bạn qua lấy.'],
['Gửi thẳng cho người khác làm quà được không?','Được. Bạn điền tên, số điện thoại, địa chỉ của người nhận. Đơn đã trả trước nên người nhận không phải trả tiền.'],
['Điền sai địa chỉ thì sửa thế nào?','Nhắn shop ngay kèm mã đơn để shop xem đơn đã gửi đi chưa.'],
]],
['Sau khi nhận',[
['Lót ly bị bẩn hoặc hút nước chậm thì làm sao?','Mài nhẹ chỗ bẩn bằng giấy nhám mịn. Hút chậm thì để ở chỗ thoáng cho khô hẳn, miếng lót sẽ hút lại như cũ.'],
['Hàng tới bị vỡ hoặc lỗi thì làm gì?','Quay video từ lúc hàng còn nguyên seal tới khi mở xong rồi nhắn shop ngay khi nhận hàng để được hướng dẫn gửi video. Shop nhận đổi trả khi sản phẩm lỗi từ phía shop hoặc hư hại do vận chuyển.']
]]].filter(x=>x[1].length);
$('faq').innerHTML=FQ.flatMap(([n,L])=>L.map(x=>[...x,n])).map(([a,b,n])=>`<details data-n="${n}"><summary>${a}<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M9 2v14M2 9h14"/></svg></summary><p>${b}</p></details>`).join('');
$('faq').firstElementChild.open=true;
if(phi)$('cs-ship').textContent=mucT;
const bo=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
let fn='';const locHoi=$('tim').oninput=()=>{const q=bo($('tim').value).split(/\s+/).filter(Boolean);let n=0;for(const d of $('faq').children){const c=bo(d.textContent),ok=(!fn||d.dataset.n===fn)&&q.every(x=>c.includes(x));d.hidden=!ok;if(ok)n++;if(q.length)d.open=ok&&n===1}$('tim0').textContent=n?'':'Chưa có câu trả lời cho ý này, bạn thử từ khác hoặc nhắn shop.'};
$('fnhom').innerHTML=['Tất cả',...FQ.map(x=>x[0])].map((n,i)=>`<button class="chip" data-fn="${i?n:''}" aria-pressed="${!i}">${n}</button>`).join('');
$('fnhom').onclick=e=>{const b=e.target.closest('button');if(!b)return;fn=b.dataset.fn;for(const c of $('fnhom').children)c.setAttribute('aria-pressed',c===b);locHoi()};
// Phần thông tin thêm ở các trang, số liệu lấy theo hàng đang bán
$('sohinh').textContent=LY.reduce((a,p)=>a+hinh(p.id).filter(h=>(h.stock??p.stock)!==0).length,0)+' hình còn hàng, thuộc '+LY.filter(p=>!het(p)).length+' mẫu.';
if(!by['in-lech']||het(by['in-lech']))$('lech').hidden=true;
$('dgs').innerHTML=['Tròn','Vuông','Lục giác','Cắt theo hình'].map(d=>{const L=LY.filter(p=>(I[p.id]?.dang||'').startsWith(d)&&p.id!=='in-lech');return L.length?`<button data-dg="${d}"><img src="${esc((L.find(p=>!het(p))||L[0]).image)}" alt="" loading="lazy"><b>${d}</b><span>${L.length} mẫu</span></button>`:''}).join('');
$('dgs').onclick=e=>{const b=e.target.closest('[data-dg]');if(!b)return;loai='';[...$('chips').children].forEach((c,i)=>c.setAttribute('aria-pressed',!i));$('dang').value=dang=b.dataset.dg;grid();TRANG.di('mau')};
$('ngl').innerHTML=[['Người nuôi mèo',['meo-cung','meo-rung','tao-meo','meo-tho']],['Người nuôi chó',['little-puppy','cun-vang','cun-iu']],['Người mê đồ ngọt',['banh-ngot','donut','cherry']],['Người thích hoa văn',['gach-hoa','khuy-ao','pastel','starlight']]].map(([t,L])=>[t,L.filter(i=>by[i]&&!het(by[i]))]).filter(x=>x[1].length).map(([t,L])=>`<div><h3>${t}</h3><div class="chips">${L.map(i=>`<button class="chip" data-mo="${i}">${esc(by[i].name)}</button>`).join('')}</div></div>`).join('');
document.addEventListener('click',e=>{const b=e.target.closest('[data-mo]');if(b&&by[b.dataset.mo])see(b.dataset.mo)});
if(phi){$('bang-phi').hidden=false;$('bphi').innerHTML=[['Một miếng lót, một hộp quà',2],['Bốn miếng lót, một set bao lì xì',5],['Mười miếng lót, một hộp quà',11],['Hai mươi miếng lót',20]].map(([t,n])=>`<tr><th scope="row">${t}</th><td>${n}</td><td>${vnd(GD.ship(S,n))}</td></tr>`).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-add],[data-inc],[data-dec]');if(!b)return;const d=b.dataset;
  if(d.add){if(hinh(d.add).length)return see(d.add);const t=set(khoa(d.add),1);if(b.closest('.tet')){const c=d.t||(d.t=b.textContent);b.textContent=t?'Không đủ hàng':'Đã thêm';setTimeout(()=>b.textContent=c,1400)}else if(t)b.textContent='Chỉ còn '+by[d.add].stock;return}
  const k=d.inc||d.dec;set(k,d.dec?-1:1);([...document.querySelectorAll(d.dec?'[data-dec]':'[data-inc]')].find(x=>(x.dataset.dec||x.dataset.inc)===k)||$('gt')).focus()});
$('cach').innerHTML='Mua trên Shopee thì bấm vào từng sản phẩm. Cần hỏi thêm thì <button class="lc" data-chat>nhắn shop</button>.';
$('way').innerHTML=[['shopee','Mua trên Shopee','Xem cả gian hàng'],['zalo','Zalo','Nhắn shop'],['instagram','Instagram','Nhắn shop'],['threads','Threads','Nhắn shop']].map(([k,t,s])=>web(S.links[k])?`<a class="${k==='shopee'?'main':''}" href="${esc(S.links[k])}">${t}<small>${s}</small></a>`:'').join('');

if(orderable){
  const E={name:'f-name',phone:'f-phone',tinh:'f-tinh',phuong:'f-phuong',addr:'f-addr',code:'f-code'},loi=(k,t)=>{$('e-'+k).textContent=t;$(E[k]).setAttribute('aria-invalid',!!t);if(t&&k==='code')$('f-code').closest('details').open=true};
  const dc=DC.gan($('f-dc'),'f',k=>{loi(k,KT[k]());if(k==='tinh')loi('phuong','');else if(dc.phuong&&!$('f-addr').value)$('f-addr').focus();try{sessionStorage.setItem(DCK,JSON.stringify([dc.tinh,dc.phuong]))}catch(e){}}),DCK='godecor-dc'; // đổi tiếng Việt, English thì trang tải lại, giữ tỉnh và phường đã chọn
  try{dc.dat(...JSON.parse(sessionStorage.getItem(DCK)||'[]'))}catch(e){}
  const KT={name:()=>$('f-name').value.trim()?'':'Bạn điền tên người nhận nhé.',
    phone:()=>{const p=GD.phone($('f-phone').value);return !$('f-phone').value.trim()?'Bạn điền số điện thoại để shop và người giao gọi được.':!p||/^0(\d)\1{8}$/.test(p)?'Số điện thoại cần đủ 10 số, ví dụ 0901234567.':''},
    tinh:()=>dc.tinh?'':$('f-tinh').value.trim()?'Bạn chọn một tên trong danh sách tỉnh thành nhé.':'Bạn chọn tỉnh thành nhé.',
    phuong:()=>dc.phuong||!dc.tinh?'':$('f-phuong').value.trim()?'Bạn chọn một tên trong danh sách phường, xã nhé.':'Bạn chọn phường, xã nhé.',
    addr:()=>{const a=$('f-addr').value.trim();return !a?'Bạn điền số nhà, tên đường nhé.':a.length<3?'Địa chỉ còn thiếu, bạn ghi rõ số nhà, tên đường.':''}};
  for(const k in KT){const i=$(E[k]);i.oninput=()=>{if($('e-'+k).textContent)loi(k,KT[k]())};i.onblur=()=>{if(i.value.trim())loi(k,KT[k]())}}
  $('f-code').oninput=()=>loi('code','');
  const apma=async()=>{const c=$('f-code').value.trim();cut=0;ma='';loi('code','');if(c)try{cut=await GD.checkCode(c,sub());ma=c.toUpperCase();$('ferr').textContent=''}catch(e){loi('code',e.message)}list();return !$('e-code').textContent};
  $('apply').onclick=apma;
  // Lấy lại giá, phí giao và tồn kho ngay trước khi gửi đơn
  const moi=async()=>{$('msg').textContent='';const s=await GD.shop(),q=new Map(s.products.map(p=>[p.id,p]));Object.assign(S,s.settings);for(const p of P){const x=q.get(p.id);if(x)Object.assign(p,{skus:[]},x,{gia:GD.price(x,s.promos)});else{p.stock=0;for(const k in cart)if(ma1(k)===p.id){delete cart[k];$('msg').textContent=p.name+' vừa ngừng bán nên đã bỏ khỏi đơn.'}}}shop.promos=s.promos;ghep();for(const k in cart){const p=by[ma1(k)],t=hinh1(k);if(t&&t!==GIUP&&!hk(k)){delete cart[k];$('msg').textContent=`${p.name}, ${t} vừa ngừng bán nên đã bỏ khỏi đơn.`}}luu()};
  const ve1=t=>{toi(1);list();grid();$('msg').textContent=t;$('gt').focus()};
  let lanGui='',maGui='';
  $('frm').onsubmit=async e=>{e.preventDefault();if($('send').disabled)return;$('ferr').textContent='';
    const sai=Object.keys(KT).filter(k=>{const t=KT[k]();loi(k,t);return t});if(sai.length){$(E[sai[0]]).focus();return}
    $('send').disabled=true;$('send').textContent='Đang gửi đơn';
    try{
      if($('f-code').value.trim().toUpperCase()!==ma&&!await apma()){$('f-code').focus();throw 0}
      const truoc=tinh().tong,ph=$('f-phone').value;await moi();
      const tk=Object.keys(cart).find(k=>con(k)!=null&&dung(k)>con(k)),thieu=tk&&{name:tenK(tk),stock:con(tk)};if(thieu||$('msg').textContent){ve1(thieu?(thieu.stock?`${thieu.name} chỉ còn ${thieu.stock} cái, bạn bớt lại giúp shop.`:`${thieu.name} vừa hết hàng, bạn bỏ ra rồi đặt tiếp nhé.`):$('msg').textContent);throw 0}
      if(cut&&!await apma())throw 0;
      const tong=tinh().tong;if(tong!==truoc){list();grid();throw Error(`Giá hoặc phí giao vừa đổi, tổng mới là ${vnd(tong)}. Bạn xem lại rồi bấm đặt lần nữa nhé.`)}
      const o={name:$('f-name').value,phone:ph,address:DC.gop($('f-addr').value,dc.phuong,dc.tinh),note:$('f-note').value,code:ma,tong,items:Object.keys(cart).map(k=>({id:ma1(k),qty:cart[k],variant:hinh1(k)}))},j=JSON.stringify(o);
      if(j!==lanGui){lanGui=j;maGui=crypto.randomUUID?.()||''} // mạng rớt rồi bấm lại thì vẫn là đơn đó
      const r=await GD.placeOrder({...o,khoa:maGui});
      lanGui='';cart={};cut=0;ma='';luu();$('frm').reset();dc.xoa();try{sessionStorage.removeItem(DCK)}catch(e){}Object.keys(E).forEach(k=>$(E[k]).removeAttribute('aria-invalid'));list();grid();gio.close();
      $('t-code').value=r.code;$('t-phone').value=ph;try{localStorage.setItem(LAST,JSON.stringify({c:r.code,p:ph}))}catch(e){}
      xong(true);tra(false);await look();td.scrollTop=0;
    }catch(e){if(e){const m=e.message,k=/tên/.test(m)?'name':/Số điện thoại/.test(m)?'phone':/Địa chỉ/.test(m)?'addr':'';if(/chỉ còn|ngừng bán/.test(m)){await moi().catch(()=>{});ve1(m)}else if(k){loi(k,m);$(E[k]).focus()}else $('ferr').textContent=m}}
    $('send').disabled=false;$('send').textContent='Đặt hàng và lấy mã QR'};
}
// Hộp tra đơn. Đóng rồi mở lại thì đơn đang xem vẫn còn.
const xong=b=>{$('tra-don').classList.toggle('moi',b);$('th').textContent=b?'Đặt hàng thành công':'Đơn của bạn tới đâu rồi?'};
const td=$('tra-don'),tra=(f=true)=>{if(!td.open)td.showModal();if(f)$($('t-code').value?'t-phone':'t-code').focus()};
document.addEventListener('click',e=>{if(e.target.closest('[data-tra]')){xong(false);tra(!$('t-code').value);if($('t-code').value&&$('t-phone').value)look()}});
td.addEventListener('click',e=>{if(e.target===td&&e.clientY&&(b=>e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)(td.getBoundingClientRect())||e.target.closest('.x'))td.close()});
if(canTrack){
  const say=t=>{clearInterval(tick);$('res').textContent=t},hm=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');let tick;
  look=async()=>{const c=$('t-code').value,p=$('t-phone').value;say('Đang tìm đơn');let o;try{o=await GD.track(c,p)}catch(x){return say(x.message)}
    if(!o)return say('Không thấy đơn khớp với mã và số điện thoại này. Bạn kiểm tra lại giúp nhé.');
    const T={...GD.STATUS,moi:'Chờ bạn chuyển khoản',chokiem:'Shop đang kiểm tra tiền',xacnhan:'Shop đã nhận tiền',huy:'Đơn đã đóng'},at=s=>{const v=o.events.filter(x=>x.status===s).pop();return v?new Date(v.at).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):''},off=o.status==='huy'||o.status==='hoan',path=off?['moi',o.status]:['moi','chokiem','xacnhan','donggoi','danggiao','hoanthanh'],now=path.indexOf(o.status),claimed=o.events.some(x=>x.status==='chokiem');
    $('res').innerHTML=`<h3>${esc(o.code)}: ${T[o.status]}</h3><p>${o.items.map(i=>esc(i.name+(i.variant?' ('+i.variant+')':''))+' x '+i.qty).join(', ')}. Tổng ${vnd(o.total)}.</p>${o.status==='moi'?payBox(o):''}${o.status==='chokiem'?'<p style="margin-top:12px">Shop xem tài khoản rồi xác nhận, bạn không cần làm gì thêm. Giữ mã đơn này để theo dõi.</p>':''}${o.status==='huy'?`<p style="margin-top:12px">${claimed?'Shop chưa thấy tiền của đơn này. Nếu bạn đã chuyển, <button class="lc" data-chat>nhắn shop</button> kèm mã đơn nhé.':'Đơn chưa được báo chuyển khoản trong 30 phút nên đã đóng. Bạn đã chuyển tiền rồi thì bấm nút dưới đây.'}</p>${claimed?'':'<div class="act" style="margin-top:12px"><button class="btn" id="paid">Tôi đã chuyển khoản</button></div><p class="bad" id="perr" role="alert"></p>'}`:''}${o.tracking?`<p>${esc(o.carrier)}, mã vận đơn <b>${esc(o.tracking)}</b> <button class="cp" data-cp="${esc(o.tracking)}">Sao chép</button></p>`:''}<ol class="line" style="--n:${path.length}">${path.map((s,i)=>`<li class="${i<=now?'on':''}">${T[s]}<small>${at(s)}</small></li>`).join('')}</ol>`;
    if($('paid'))$('paid').onclick=async()=>{$('paid').disabled=true;try{await GD.claim(c,p);await look()}catch(e){$('perr').textContent=e.message;$('paid').disabled=false}};
    if(o.status==='moi'&&o.left!=null){const end=Date.now()+o.left*1000,f=()=>{const n=Math.max(0,Math.round((end-Date.now())/1000));if($('cd'))$('cd').textContent=hm(n);if(!n){clearInterval(tick);setTimeout(look,1500)}};f();tick=setInterval(f,1000)}
    if($('qr'))qr(o).catch(()=>{$('qr').textContent='Không tạo được mã QR, bạn chuyển theo thông tin bên cạnh nhé.'});
  };
  const row=(t,v,c)=>`<div><dt>${t}</dt><dd>${esc(v)} ${c?`<button class="cp" data-cp="${esc(c)}">Sao chép</button>`:''}</dd></div>`;
  const payBox=o=>{const b=S.pay||{};return `<div class="pb"><div class="qr" id="qr"></div><div><p><b>Còn <span id="cd" class="cd2"></span> để chuyển khoản.</b> Quét mã bằng app ngân hàng, số tiền và nội dung đã điền sẵn. Đang mở web trên điện thoại thì lưu ảnh QR rồi chọn ảnh trong app ngân hàng.</p>${GD.mode==='demo'?'<p class="bad">Bản xem thử, đừng chuyển tiền thật.</p>':''}<dl>${row('Ngân hàng',GD.BANKS[b.bin]||'')}${row('Số tài khoản',b.acc,b.acc)}${row('Chủ tài khoản',b.name)}${row('Số tiền',vnd(o.total),String(o.total))}${row('Nội dung',o.code,o.code)}</dl><div class="act"><button class="btn" id="paid">Tôi đã chuyển khoản</button><button class="cp" id="save">Lưu ảnh QR</button></div><p class="bad" id="perr" role="alert"></p></div></div>`};
  async function qr(o){if(!window.qrcode)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/qrcode.js';s.onload=ok;s.onerror=no;document.head.append(s)});
    const q=qrcode(0,'M');q.addData(GD.vietqr(S.pay,o.total,o.code));q.make();$('qr').innerHTML=q.createSvgTag({cellSize:4,margin:16,scalable:true});$('qr').firstElementChild.setAttribute('aria-label','Mã QR chuyển khoản '+vnd(o.total));
    $('save').onclick=()=>{const n=q.getModuleCount(),k=12,c=document.createElement('canvas');c.width=c.height=(n+8)*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.width);x.fillStyle='#000';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))x.fillRect((j+4)*k,(i+4)*k,k,k);c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=o.code+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})}}
  $('res').addEventListener('click',async e=>{const b=e.target.closest('[data-cp]');if(!b)return;try{await navigator.clipboard.writeText(b.dataset.cp);b.textContent='Đã sao chép'}catch(x){b.textContent=b.dataset.cp}setTimeout(()=>b.textContent='Sao chép',1600)});
  $('trk').onsubmit=e=>{e.preventDefault();look()};
  // Khách lỡ tải lại trang thì đơn gần nhất vẫn hiện lại
  try{const l=JSON.parse(localStorage.getItem(LAST)||'null');if(l){$('t-code').value=l.c;$('t-phone').value=l.p;look().then(()=>{if($('qr')){xong(true);tra(false)}})}}catch(e){}
}
// Ô tìm kiếm: gõ có dấu hay không dấu đều được, tìm theo tên mẫu, tên từng hình, nhóm và mã SKU
const hop=$('tim-hang'),DICH=t=>document.documentElement.lang==='en'&&window.GD_EN?' '+GD_EN(t):'';
const KHO=()=>P.flatMap(p=>{const c=bo([p.name,DICH(p.name),window.GD_THEMES[p.theme],I[p.id]?.dang].join(' ')),H=hinh(p.id);return [{p,t:p.name,m:c,n:bo(p.name+DICH(p.name))},...H.map(h=>({p,h,t:h.ten,m:c+' '+bo([h.ten,DICH(h.ten),h.ma].join(' ')),n:bo(h.ten+DICH(h.ten))}))]});
function tim(){const q=bo($('th-o').value).split(/\s+/).filter(Boolean);$('th-goi').hidden=!!q.length;if(!q.length){$('th-kq').innerHTML='';$('th-n').textContent='';return}
  // Chữ nằm trong tên hình xếp trước, rồi tới tên mẫu, rồi tới nhóm
  const dau=(s,x)=>(' '+s).includes(' '+x),L=KHO().filter(k=>q.every(x=>dau(k.m,x))).map(k=>[q.every(x=>dau(k.n,x))?0:1,k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),N=KHAC.filter(([t])=>q.every(x=>dau(bo(t+DICH(t)),x)));
  $('th-n').textContent=L.length?`Tìm thấy ${L.length} kết quả`:N.length?'Mẫu này chưa bán trên web, bạn xem trên Shopee.':'Chưa thấy mẫu nào khớp. Bạn thử từ ngắn hơn, ví dụ "mèo" hoặc "bánh".';
  $('th-kq').innerHTML=L.slice(0,60).map(({p,h,t})=>{const k=khoa(p.id,h?h.ten:''),x=h?con(k)===0:het(p);return `<button data-tk="${esc(k)}">${h?hh(p.id,h):`<img src="${esc(p.image)}" alt="" loading="lazy">`}<span><b>${esc(t)}</b><small>${h?esc(p.name):hinh(p.id).length?'Cả mẫu, '+hinh(p.id).length+' hình':'Cả mẫu'}</small></span><span class="tg2">${x?'Hết hàng':vnd(h?giaK(k):gias(p)[0])}</span></button>`}).join('')+N.map(([t,i])=>`<a href="${sp(i)}"><span><b>${esc(t)}</b><small>Xem trên Shopee</small></span></a>`).join('')}
document.addEventListener('click',e=>{if(e.target.closest('[data-tim]')){hop.showModal();$('th-o').select();tim()}});
$('th-o').oninput=tim;$('th-f').onsubmit=e=>{e.preventDefault();$('th-kq').querySelector('button')?.focus()};
hop.addEventListener('click',e=>{const g=e.target.closest('[data-goi]'),b=e.target.closest('[data-tk]');if(g){$('th-o').value=g.textContent;tim();$('th-o').focus()}else if(b){const k=b.dataset.tk;hop.close();see(ma1(k),hinh1(k)&&con(k)!==0?hinh1(k):'')}else if(e.target===hop||e.target.closest('.x'))hop.close()});
grid();list();document.dispatchEvent(new Event('gd-xong'));
})();
