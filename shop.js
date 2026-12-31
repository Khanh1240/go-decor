// Trang bán hàng
(async () => {
const KHAC=[['Bé Sao Nhỏ','45261114134'],['Shin-chan','50611096948'],['Cún iu Puppy','56463529727'],['Đĩa CD retro','41736464592'],['Hello Kitty','45265773317'],['Miffy','46715910153'],['Tom & Jerry','50813538464'],['Butter Bear','53865753313'],['Câu chuyện đồ chơi','56169614866'],['Maruko và Hanawa','46015768425'],['Xóm nhí nhố','57972514281'],['Lót chuột kê tay','42532419731'],['Bình nước 500ml','57663639293'],['Hàng in lệch, 40.000đ','50464483590']];
const DESK=[['c-tho-hoa','meo-tho'],['c-meo-good','meo-tho'],['c-rung','meo-rung'],['c-puppy','little-puppy'],['c-tao','tao-meo'],['c-toma','to-ma-to'],['c-tim','pastel'],['c-panda','gau-meo'],['c-banh','banh-ngot'],['c-sao','starlight'],['c-cuu','be-cuu'],['c-khuy','khuy-ao'],['c-bunny','bunny'],['c-gach','gach-hoa'],['c-gach2','gach-hoa']];
const $=i=>document.getElementById(i),vnd=n=>n.toLocaleString('vi-VN')+'đ',esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),sp=id=>'https://shopee.vn/product/1820462524/'+encodeURIComponent(id),web=u=>/^https?:\/\//.test(u||'')?u:'';
let shop; try{ shop=await GD.shop() }catch(e){ shop={products:window.GD_SEED,promos:[],settings:{links:{shopee:'https://shopee.vn/tiemgodecor.since2026'}}}; GD.placeOrder=null }
const S=shop.settings,P=shop.products.map(p=>({...p,gia:GD.price(p,shop.promos)})),by=Object.fromEntries(P.map(p=>[p.id,p])),canTrack=!!GD.placeOrder,orderable=canTrack&&!!S.pay?.acc;
const KEY='godecor-chon',LAST='godecor-don'+(GD.mode==='demo'?'-thu':'');let look,cart={},loai='',all=false,desk=0,cut=0,ma='';
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in s)if(by[k]&&s[k]>0)cart[k]=Math.min(99,s[k]|0)}catch(e){}
const sub=()=>Object.keys(cart).reduce((a,i)=>a+cart[i]*by[i].gia,0),het=p=>p.stock===0;

if(GD.mode==='demo')$('demo').hidden=false;
if(S.banner||shop.promos.length){$('bar').hidden=false;$('bar').textContent=S.banner||shop.promos.map(m=>`${m.name}: giảm ${m.value}%`+(m.scope==='all'?'':' '+(window.GD_THEMES[m.scope]||by[m.scope]?.name||'').toLowerCase())).join(' · ')}
if(orderable){$('oh').textContent='Chọn xong, điền địa chỉ là đặt được';$('frm').hidden=false}
if(canTrack){$('tra-don').hidden=false;$('navtra').hidden=false}
if(GD.mode!=='static')$('pnote').textContent='Giá trên web và trên Shopee có thể khác nhau theo từng chương trình.';

function grid(){
  const f=P.filter(p=>p.theme!=='qua'&&(!loai||p.theme===loai)),v=all||loai?f:f.slice(0,12);
  $('grid').innerHTML=v.map(p=>`<article class="card"><div class="pic"><img src="${esc(p.image)}" alt="Lót ly ${esc(p.name)}" loading="lazy" width="543" height="441">${p.gia<p.price?`<span class="tag">-${Math.round(100-p.gia/p.price*100)}%</span>`:''}</div><h3>${esc(p.name)}</h3><span class="pr">${vnd(p.gia)}${p.gia<p.price?`<del>${vnd(p.price)}</del>`:''}</span><div class="row"><button class="btn${cart[p.id]?' on':''}" data-add="${esc(p.id)}" ${het(p)?'disabled':''} aria-label="Chọn ${esc(p.name)}">${het(p)?'Hết hàng':cart[p.id]?'Đã chọn '+cart[p.id]:'Chọn'}</button>${p.shopee_id?`<a href="${sp(p.shopee_id)}" aria-label="Xem ${esc(p.name)} trên Shopee">Shopee</a>`:''}</div></article>`).join('')||'<p>Chưa có mẫu nào ở nhóm này.</p>';
  $('all').parentNode.style.display=v.length<f.length?'':'none';
}
function list(){
  const k=Object.keys(cart),n=k.reduce((a,i)=>a+cart[i],0);
  $('count').textContent=n;$('copy').style.display=n?'':'none';if(orderable)$('frm').hidden=!n;
  $('list').innerHTML=n?k.map(i=>`<div class="li"><img src="${esc(by[i].image)}" alt=""><div><b>${esc(by[i].name)}</b><br>${vnd(by[i].gia)}${by[i].shopee_id?`, <a href="${sp(by[i].shopee_id)}">mua trên Shopee</a>`:''}</div><div class="qty"><button data-dec="${esc(i)}" aria-label="Bớt ${esc(by[i].name)}">−</button><span>${cart[i]}</span><button data-inc="${esc(i)}" aria-label="Thêm ${esc(by[i].name)}">+</button></div></div>`).join('')+`<div class="sum"><span>Tạm tính, chưa gồm phí giao</span><span>${vnd(sub())}</span></div>`:'<h3>Bạn chưa chọn mẫu nào</h3><p style="margin:6px 0 16px">Bấm "Chọn" ở mẫu bạn thích, danh sách sẽ hiện ở đây.</p><a class="btn" href="#mau">Xem các mẫu</a>';
  sums();
}
function sums(){
  if(!orderable)return;const t=sub()-cut,free=S.free_ship_min&&t>=S.free_ship_min,ship=free?0:S.ship_fee;
  $('br').innerHTML=(cut?`<div><span>Mã ${esc(ma)}</span><span>-${vnd(cut)}</span></div>`:'')+`<div><span>Phí giao</span><span>${ship==null?'Shop báo sau':ship?vnd(ship):'Miễn phí'}</span></div>`+(S.free_ship_min&&!free?`<div><span>Mua thêm ${vnd(S.free_ship_min-t)} để được miễn phí giao</span></div>`:'')+`<div class="tt"><span>Tổng cộng</span><span>${vnd(t+(ship||0))}</span></div>`;
}
function set(id,d){
  const max=by[id].stock??99;if(d>0&&(cart[id]||0)>=max){$('msg').textContent=`${by[id].name} chỉ còn ${max} cái.`;return}
  cart[id]=Math.max(0,Math.min(99,(cart[id]||0)+d));if(!cart[id])delete cart[id];try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}
  if(cut){cut=0;ma='';$('ferr').textContent='Giỏ hàng vừa đổi, bạn bấm áp dụng mã lại nhé.'}
  $('msg').textContent='';list();
  document.querySelectorAll('#grid [data-add]').forEach(b=>{if(b.dataset.add!==id)return;b.textContent=cart[id]?'Đã chọn '+cart[id]:'Chọn';b.classList.toggle('on',!!cart[id])})}
const text=()=>'Chào shop, mình muốn đặt:\n'+Object.keys(cart).map(i=>`- ${by[i].name} x ${cart[i]}`).join('\n')+`\nTạm tính: ${vnd(sub())}\nNhờ shop gửi mình các hình còn hàng để chọn nhé.`;

$('chips').innerHTML=[['','Tất cả'],['thu','Thú cưng'],['an','Bánh trái'],['hoa','Họa tiết']].map(([k,t])=>`<button class="chip" data-l="${k}" aria-pressed="${!k}">${t}</button>`).join('');
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;loai=b.dataset.l;for(const c of $('chips').children)c.setAttribute('aria-pressed',c===b);grid()};
$('all').onclick=()=>{all=true;grid()};
$('oth').innerHTML=KHAC.map(([t,i])=>`<li><a href="${sp(i)}">${esc(t)}</a></li>`).join('');
const D=DESK.filter(d=>by[d[1]]);
$('pick').innerHTML=D.map(([im,id],i)=>`<button class="sw" data-i="${i}" aria-pressed="${!i}" aria-label="${esc(by[id].name)}, hình ${i+1}"><img src="img/${im}.webp" alt=""></button>`).join('');
$('pick').onclick=e=>{const b=e.target.closest('button');if(!b)return;desk=+b.dataset.i;for(const c of $('pick').children)c.setAttribute('aria-pressed',c===b);const [im,id]=D[desk];$('cst').src=`img/${im}.webp`;$('cst').alt=`Lót ly ${by[id].name} trên mặt bàn`;$('cname').textContent=`${by[id].name}, 10 × 10 cm. Laptop và ly vẽ theo cùng tỉ lệ.`};
$('tables').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('wood').dataset.t=b.dataset.t;for(const c of $('tables').children)c.setAttribute('aria-pressed',c===b)};
$('put').onclick=()=>{$('put').textContent=$('cup').classList.toggle('on')?'Nhấc ly ra':'Đặt ly lên'};
$('addd').onclick=()=>{if(!D[desk])return;const id=D[desk][1];if(het(by[id])){$('addd').textContent='Hết hàng'}else{set(id,1);$('addd').textContent='Đã thêm'}setTimeout(()=>$('addd').textContent='Chọn mẫu này',1400)};
$('pile').onclick=e=>{const b=e.target.closest('button');if(!b)return;b.querySelector('.wet')?.remove();const w=document.createElement('i');w.className='wet';b.append(w);setTimeout(()=>w.remove(),5000)};
document.querySelectorAll('.tet [data-add]').forEach(b=>{const p=by[b.dataset.add];if(!p)b.remove();else if(het(p)){b.disabled=true;b.textContent='Hết hàng'}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-add],[data-inc],[data-dec]');if(!b)return;const d=b.dataset,id=d.add||d.inc||d.dec;set(id,d.dec?-1:1);
  if(d.add&&b.closest('.tet')){const t=d.t||(d.t=b.textContent);b.textContent='Đã thêm';setTimeout(()=>b.textContent=t,1400)}
  if(!d.add)([...document.querySelectorAll(d.dec?'[data-dec]':'[data-inc]')].find(x=>(x.dataset.dec||x.dataset.inc)===id)||$('list').querySelector('button,a'))?.focus()});
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(text());$('msg').textContent='Đã sao chép. Dán vào khung chat với shop để gửi.'}catch(e){$('msg').style.whiteSpace='pre-line';$('msg').textContent='Trình duyệt chặn sao chép, bạn chép tay giúp shop:\n'+text()}};
$('way').innerHTML=[['shopee','Mua trên Shopee','Xem cả gian hàng'],['zalo','Zalo','Nhắn đặt hàng'],['instagram','Instagram','Nhắn đặt hàng'],['threads','Threads','Nhắn đặt hàng']].map(([k,t,s])=>web(S.links[k])?`<a class="${k==='shopee'?'main':''}" href="${esc(S.links[k])}">${t}<small>${s}</small></a>`:`<div>${t}<small>Chờ link của shop</small></div>`).join('');

if(orderable){
  $('apply').onclick=async()=>{const c=$('f-code').value.trim();$('ferr').textContent='';cut=0;ma='';if(c)try{cut=await GD.checkCode(c,sub());ma=c.toUpperCase()}catch(e){$('ferr').textContent=e.message}sums()};
  $('frm').onsubmit=async e=>{e.preventDefault();$('ferr').textContent='';
    if($('f-code').value.trim()&&$('f-code').value.trim().toUpperCase()!==ma){await $('apply').onclick();if($('ferr').textContent)return}
    $('send').disabled=true;$('send').textContent='Đang gửi đơn';
    const ph=$('f-phone').value;
    try{const r=await GD.placeOrder({name:$('f-name').value,phone:ph,address:$('f-addr').value,note:$('f-note').value,code:ma,items:Object.keys(cart).map(id=>({id,qty:cart[id]}))});
      cart={};cut=0;ma='';try{localStorage.removeItem(KEY)}catch(e){}$('frm').reset();list();grid();
      $('t-code').value=r.code;$('t-phone').value=ph;try{localStorage.setItem(LAST,JSON.stringify({c:r.code,p:ph}))}catch(e){}
      await look();$('tra-don').scrollIntoView();
    }catch(e){$('ferr').textContent=e.message}
    $('send').disabled=false;$('send').textContent='Đặt hàng và chuyển khoản'};
}
if(canTrack){
  const say=t=>{clearInterval(tick);$('res').textContent=t},hm=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');let tick;
  look=async()=>{const c=$('t-code').value,p=$('t-phone').value;say('Đang tìm đơn');let o;try{o=await GD.track(c,p)}catch(x){return say(x.message)}
    if(!o)return say('Không thấy đơn khớp với mã và số điện thoại này. Bạn kiểm tra lại giúp nhé.');
    const T={...GD.STATUS,moi:'Chờ bạn chuyển khoản',chokiem:'Shop đang kiểm tra tiền',xacnhan:'Shop đã nhận tiền',huy:'Đơn đã đóng'},at=s=>{const v=o.events.filter(x=>x.status===s).pop();return v?new Date(v.at).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):''},off=o.status==='huy'||o.status==='hoan',path=off?['moi',o.status]:['moi','chokiem','xacnhan','donggoi','danggiao','hoanthanh'],now=path.indexOf(o.status),claimed=o.events.some(x=>x.status==='chokiem');
    $('res').innerHTML=`<h3>${esc(o.code)}: ${T[o.status]}</h3><p>${o.items.map(i=>esc(i.name)+' x '+i.qty).join(', ')}. Tổng ${vnd(o.total)}.</p>${o.status==='moi'?payBox(o):''}${o.status==='chokiem'?'<p style="margin-top:12px">Shop xem tài khoản rồi xác nhận, bạn không cần làm gì thêm. Giữ mã đơn này để theo dõi.</p>':''}${o.status==='huy'?`<p style="margin-top:12px">${claimed?'Shop chưa thấy tiền của đơn này. Nếu bạn đã chuyển, nhắn shop kèm mã đơn nhé.':'Đơn chưa được báo chuyển khoản trong 30 phút nên đã đóng. Bạn đã chuyển tiền rồi thì bấm nút dưới đây.'}</p>${claimed?'':'<div class="act" style="margin-top:12px"><button class="btn" id="paid">Tôi đã chuyển khoản</button></div><p class="bad" id="perr" role="alert"></p>'}`:''}${o.tracking?`<p>${esc(o.carrier)}, mã vận đơn <b>${esc(o.tracking)}</b> <button class="cp" data-cp="${esc(o.tracking)}">Sao chép</button></p>`:''}<ol class="line" style="--n:${path.length}">${path.map((s,i)=>`<li class="${i<=now?'on':''}">${T[s]}<small>${at(s)}</small></li>`).join('')}</ol>`;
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
  try{const l=JSON.parse(localStorage.getItem(LAST)||'null');if(l){$('t-code').value=l.c;$('t-phone').value=l.p;look()}}catch(e){}
}
grid();list();
})();
