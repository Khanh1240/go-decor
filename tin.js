// Phần chung của khung chat khách và mục Tin nhắn ở trang quản trị: icon, ảnh, ô nhập
window.TIN=(()=>{
const EMO='😊 😄 😂 🥰 😍 😘 😅 😭 😢 😮 😡 🤔 😴 🙏 👍 👎 👌 👏 💪 👋 💛 💕 ✨ 🎉 🎁 🧧 🐱 🐰 🐶 🐼 🍅 🍩 🍰 ☕ 🧋 🌸 🌈 ⭐ 📦 🚚'.split(' ');
const S='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">',NANG=150000;
// Ảnh được thu nhỏ ngay trên máy người gửi. Vẽ lại qua canvas nên vị trí chụp trong file gốc cũng bị bỏ.
async function nen(f){let b;try{b=await createImageBitmap(f)}catch(e){throw Error('Không đọc được ảnh này, bạn thử ảnh JPG hoặc PNG.')}
  for(const [canh,q] of [[1280,.8],[1280,.6],[1000,.55],[720,.5]]){const k=Math.min(1,canh/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(b.width*k));c.height=Math.max(1,Math.round(b.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);
    const ra=t=>new Promise(r=>c.toBlob(r,t,q));let o=await ra('image/webp');if(o?.type!=='image/webp')o=await ra('image/jpeg');if(!o||o.size>NANG)continue;
    const d=await new Promise(r=>{const z=new FileReader();z.onload=()=>r(z.result.split(',')[1]);z.readAsDataURL(o)});return {d,w:c.width,h:c.height,url:URL.createObjectURL(o)}}
  throw Error('Ảnh này quá nặng, bạn chọn ảnh khác giúp nhé.')}
// id ảnh -> địa chỉ trong máy, hoặc '' nếu ảnh không còn
const kho=new Map(),dang=new Set();
const ruot=id=>{const u=kho.get(id);return u?`<img src="${u}" alt="Ảnh trong tin nhắn">`:u===''?'<span>Ảnh này không còn lưu</span>':'<span>Đang tải ảnh</span>'};
const html=m=>m.img?`<a class="anh" data-anh="${m.img}" style="aspect-ratio:${m.iw||1}/${m.ih||1}" target="_blank" rel="noopener" ${kho.get(m.img)?`href="${kho.get(m.img)}"`:''}>${ruot(m.img)}</a>`:'';
let mat;
function tai(goc,lay){mat?.disconnect();mat=new IntersectionObserver(L=>L.forEach(async e=>{const a=e.target,id=a.dataset.anh;if(!e.isIntersecting||kho.has(id)||dang.has(id))return;dang.add(id);
    try{const r=await lay(id);if(r){const s=atob(r.d),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);kho.set(id,URL.createObjectURL(new Blob([u],{type:r.mime==='image/jpeg'?'image/jpeg':'image/webp'})))}else kho.set(id,'')}catch(x){}
    dang.delete(id);if(kho.has(id))for(const n of document.querySelectorAll(`[data-anh="${id}"]`)){n.innerHTML=ruot(id);if(kho.get(id))n.href=kho.get(id)}
    else setTimeout(()=>{if(a.isConnected){mat.unobserve(a);mat.observe(a)}},5000)}),{root:goc,rootMargin:'300px'});
  goc.querySelectorAll('[data-anh]').forEach(a=>kho.has(a.dataset.anh)||mat.observe(a))}
const cu=()=>`<div class="xem" hidden><img alt="Ảnh sắp gửi"><button type="button" class="bo" aria-label="Bỏ ảnh">×</button></div><div class="emo" hidden role="group" aria-label="Chọn icon">${EMO.map(e=>`<button type="button">${e}</button>`).join('')}</div>`;
const nut=()=>`<label class="nt" title="Gửi ảnh">${S}<path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9v.1"/></svg><span>Ảnh</span><input type="file" accept="image/*" aria-label="Gửi ảnh"></label><button type="button" class="nt" data-emo aria-expanded="false" title="Chọn icon">${S}<path d="M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8.500 14c1.500 2.500 5.500 2.500 7 0M9 9.500v.1M15 9.500v.1"/></svg><span>Icon</span></button>`;
// Gắn nút ảnh và icon vào một form đã có cu() và nut()
function gan(f,ta,loi){let im=null;const $=s=>f.querySelector(s),x=$('.xem'),e=$('.emo'),n=$('[data-emo]');
  const bo=()=>{if(im)URL.revokeObjectURL(im.url);im=null;x.hidden=true},nhan=async file=>{loi('');try{const r=await nen(file);bo();im=r;x.querySelector('img').src=r.url;x.hidden=false}catch(z){loi(z.message)}},dong=v=>{e.hidden=v;n.setAttribute('aria-expanded',String(!v))};
  $('[type=file]').onchange=z=>{const t=z.target.files[0];z.target.value='';if(t)nhan(t)};$('.bo').onclick=bo;n.onclick=()=>dong(!e.hidden);
  e.onclick=z=>{const b=z.target.closest('button');if(!b||ta.value.length+b.textContent.length>1000)return;ta.setRangeText(b.textContent,ta.selectionStart,ta.selectionEnd,'end');ta.dispatchEvent(new Event('input',{bubbles:true}))};
  ta.addEventListener('paste',z=>{const t=[...(z.clipboardData?.files||[])].find(a=>a.type.startsWith('image/'));if(t){z.preventDefault();nhan(t)}});
  return {lay:()=>im&&{d:im.d,w:im.w,h:im.h},xong:()=>{bo();dong(true)}}}
return {html,tai,cu,nut,gan};
})();
