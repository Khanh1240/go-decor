// Khung chat của khách. Mã cuộc chat chỉ nằm trong trình duyệt này, mất mã thì không ai mở lại được từ phía khách.
(() => {
const $=i=>document.getElementById(i),KEY='godecor-chat'+(GD.mode==='demo'?'-thu':''),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
if(!GD.chatSend){document.querySelectorAll('[data-chat]:not(#nhan)').forEach(b=>b.replaceWith(b.textContent));return}
let K={};const doc=()=>{try{K=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}},luu=()=>{try{localStorage.setItem(KEY,JSON.stringify(K))}catch(e){}};doc();
let M=[],moc=0,timer,ban=false; // moc: lần cuối có tin mới, dùng để hỏi thưa dần
const mo=()=>!$('chat').hidden,cuoi=()=>M.length?M[M.length-1].id:0;
const gio=d=>new Date(d).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}),link=s=>esc(s).replace(/https:\/\/[^\s<>&]+(?:&#38;[^\s<>&]+)*/g,u=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
function ve(cuon){const b=$('cb'),day=b.scrollHeight-b.scrollTop-b.clientHeight<60;
  b.innerHTML=`<p>${M.length?'':'Bạn cần hỏi mẫu, đặt hàng order hay giao trong ngày thì nhắn ở đây, gửi kèm ảnh cũng được. '}Câu trả lời của shop hiện trong khung này. Để xem lại, bạn mở web bằng đúng máy và trình duyệt đang dùng.</p>`+M.map(m=>`<div class="tn ${m.who==='khach'?'toi':''}">${TIN.html(m)}${m.who==='shop'?link(m.body):esc(m.body)}<small>${m.who==='shop'?m.auto?'Trả lời tự động, ':'Shop, ':''}${gio(m.at)}</small></div>`).join('');
  $('ci').hidden=!!K.t;if(cuon||day)b.scrollTop=b.scrollHeight;if(mo())TIN.tai(b,i=>GD.chatImg(K.t,i))}
function cham(){const n=mo()?0:M.filter(m=>m.who==='shop'&&m.id>(K.xem||0)).length;$('nhan').querySelector('i').hidden=!n;$('nhan').setAttribute('aria-label',n?`Nhắn shop, có ${n} tin mới`:'Nhắn shop')}
function nhan(r){const co=new Set(M.map(m=>m.id)),moi=r.msgs.filter(m=>!co.has(m.id));if(moi.length){M=[...M,...moi].sort((a,b)=>a.id-b.id);moc=Date.now()}if(mo()&&cuoi()>(K.xem||0)){K.xem=cuoi();luu()}if(moi.length)ve();cham()}
function het(){K={};luu();M=[];ve();cham()}
async function hoi(){if(!K.t||ban)return;ban=true;const t=K.t;try{const r=await GD.chatPoll(t,cuoi());if(K.t===t)if(r)nhan(r);else{het();if(mo())$('cerr').textContent='Cuộc chat trước đã đóng. Bạn nhắn tin mới để bắt đầu lại nhé.'}}catch(e){}ban=false}
// Đang mở: 5 giây một lần, im 2 phút thì 20 giây. Đang đóng: 1 phút. Tab bị ẩn: không hỏi.
function hen(){clearTimeout(timer);if(!K.t||document.hidden)return;timer=setTimeout(async()=>{await hoi();hen()},mo()?(Date.now()-moc<12e4?5000:20000):60000)}
function bat(){document.querySelectorAll('dialog[open]').forEach(d=>d.close());$('chat').hidden=false;$('nhan').hidden=true;$('nhan').setAttribute('aria-expanded','true');moc=Date.now();$('cerr').textContent='';ve(true);nhan({msgs:[]});$(K.t?'c-body':'c-name').focus();hoi().then(hen)}
function tat(){$('chat').hidden=true;$('nhan').hidden=false;$('nhan').setAttribute('aria-expanded','false');$('nhan').focus();cham();hen()}
document.addEventListener('click',e=>{if(e.target.closest('[data-chat]'))bat()});
$('cx').onclick=tat;$('chat').addEventListener('keydown',e=>{if(e.key==='Escape')tat()});
$('ccu').innerHTML=TIN.cu();$('cnut').insertAdjacentHTML('afterbegin',TIN.nut());const o=TIN.gan($('cf'),$('c-body'),t=>$('cerr').textContent=t);
const cao=()=>{const t=$('c-body');t.style.height='auto';t.style.height=Math.min(130,t.scrollHeight+4)+'px'};$('c-body').oninput=cao;
$('c-body').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!matchMedia('(pointer:coarse)').matches){e.preventDefault();$('cf').requestSubmit()}};
$('cf').onsubmit=async e=>{e.preventDefault();if($('cgui').disabled)return;$('cerr').textContent='';$('cgui').disabled=true;$('cgui').textContent='Đang gửi';const b=$('c-body').value,im=o.lay();
  try{const r=await GD.chatSend({token:K.t,name:$('c-name').value,phone:$('c-phone').value,body:b,since:cuoi(),im});
    if(!r){het();$('cerr').textContent='Cuộc chat trước đã đóng. Bạn điền tên rồi gửi lại nhé.'}
    else{K.t=r.token;luu();if($('c-body').value===b)$('c-body').value='';cao();o.xong();nhan(r);ve(true)}
  }catch(x){$('cerr').textContent=x.message}
  $('cgui').disabled=false;$('cgui').textContent='Gửi';$(K.t?'c-body':'c-name').focus();hen()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);else hoi().then(hen)});
addEventListener('storage',e=>{if(e.key!==KEY)return;const t=K.t;doc();if(K.t!==t){M=[];ve()}hoi().then(hen)});
$('nhan').hidden=false;ve();hoi().then(hen);
})();
