// Tiếng Anh: ?lang=en hoặc nút ở đầu trang, máy khách nhớ lựa chọn. Nội dung dịch nằm trong en.js
(()=>{const h=document.documentElement,K='godecor-lang',F=['f-name','f-phone','f-addr','f-note'],$=i=>document.getElementById(i);let l=new URLSearchParams(location.search).get('lang');
try{if(l==='en'||l==='vi')localStorage.setItem(K,l);else l=localStorage.getItem(K)}catch(e){}
if(l==='en'){h.lang='en';h.classList.add('cho');const s=document.createElement('script');s.src='en.js?v=15';s.onload=s.onerror=()=>h.classList.remove('cho');document.head.append(s)}
addEventListener('DOMContentLoaded',()=>{const b=$('tieng'),en=l==='en';b.textContent=en?'Tiếng Việt':'English';b.lang=en?'vi':'en';
try{const o=JSON.parse(sessionStorage.getItem(K)||'{}');sessionStorage.removeItem(K);for(const i in o)$(i).value=o[i]}catch(e){}
b.onclick=()=>{const u=new URL(location);try{localStorage.setItem(K,en?'vi':'en');sessionStorage.setItem(K,JSON.stringify(Object.fromEntries(F.map(i=>[i,$(i).value]))));u.searchParams.delete('lang')}catch(e){u.searchParams.set('lang',en?'vi':'en')}u.href===location.href?location.reload():location.href=u}})})();
// Mở đúng trang ngay từ đầu, khỏi nháy. Phần còn lại ở trang.js
(()=>{const h=location.hash.slice(1),d=document.documentElement;d.classList.add('tr');d.dataset.trang=h==='qua-tet'?'phan-qua':h==='bang-phi'?'chinh-sach':['mau','thu-ban','phan-qua','cach-dung','thong-tin','dat-hang','chinh-sach','bao-mat','dieu-khoan','hoi-dap'].includes(h)?h:'dau-trang'})();
