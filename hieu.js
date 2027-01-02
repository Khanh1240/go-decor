// Tên shop, logo và ảnh trên tab của hai trang. Sửa ở trang quản trị, mục Cài đặt, lưu trong settings.public.hieu dạng {web:{ten,logo,icon},qt:{ten,logo,icon}}.
// Ô nào trống thì trang quản trị lấy theo trang bán hàng, trang bán hàng lấy bản có sẵn trong kho này.
window.HIEU=(()=>{
const GOC={ten:"Gỗ Decor 'n more",logo:'img/logo.png',icon:{web:'img/c-meo-good.webp',qt:'img/c-tho-hoa.webp'}},K='godecor-hieu',h=document.documentElement,qt=/admin/.test(location.pathname);
let H=null;try{H=JSON.parse(localStorage.getItem(K))}catch(e){}
const anh=u=>/^(https:\/\/|data:image\/|blob:)/.test(u||'')?u:'',sach=x=>{const r={};for(const t of ['web','qt']){const o=x?.[t]||{};r[t]={ten:String(o.ten||'').trim().slice(0,60),logo:anh(o.logo),icon:anh(o.icon)}}return r};
// Thứ sẽ hiện ra ở một trang, sau khi đã lấp các ô trống
const cua=(t,x=H)=>{x=sach(x);const w=x.web,q=x.qt,ten=w.ten||GOC.ten;return t==='web'?{ten,logo:w.logo||GOC.logo,icon:w.icon||GOC.icon.web}:{ten:q.ten||'Quản trị '+ten,logo:q.logo||w.logo||GOC.logo,icon:q.icon||w.icon||GOC.icon.qt}};
const ten=()=>cua('web').ten;
// Ảnh không tải được thì về bản có sẵn
const gan=(i,u,g)=>{if(i.getAttribute('src')===u)return;i.onerror=()=>{i.onerror=null;i.src=g};i.src=u};
function ve(){const c=cua(qt?'qt':'web'),l=document.querySelector('link[rel=icon]');if(l.getAttribute('href')!==c.icon)l.href=c.icon;
  document.querySelectorAll('[data-hieu=logo]').forEach(i=>{gan(i,c.logo,GOC.logo);i.alt=c.ten});document.querySelectorAll('[data-hieu=ten]').forEach(e=>{e.textContent=ten()});document.querySelectorAll('[data-hieu=ve]').forEach(e=>e.setAttribute('aria-label',ten()+', về đầu trang'));
  if(H)h.classList.remove('cho-hieu')}
// Nhận cài đặt mới từ database, máy này nhớ lại để lần sau mở là đúng ngay
function dat(x){H=sach(x);try{localStorage.setItem(K,JSON.stringify(H))}catch(e){}ve();dispatchEvent(new Event('hieu'))}
// Lần đầu mở web chưa biết logo nào thì tạm giấu logo, khỏi nháy logo cũ. Quá 2,5 giây thì hiện bản có sẵn
h.classList.add('cho-hieu');setTimeout(()=>h.classList.remove('cho-hieu'),2500);
document.title=cua(qt?'qt':'web').ten;ve();
return {cua,ten,ve,dat};
})();
