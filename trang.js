// Menu có 4 tab. Tab nào gồm những mục nào ghi ở TAB, mỗi mục là một trang riêng có link: #mau, #phan-qua, #chinh-sach...
// Phần nào thuộc mục nào ghi ở data-p trong index.html. Link cũ kiểu #qua-tet vẫn mở đúng trang, phần đó còn thì cuộn tới.
(() => {
const TAB=[[['dau-trang','']],[['mau','Lót ly'],['phan-qua','Phần quà'],['thu-ban','Thử lên bàn']],[['cach-dung','Cách dùng'],['thong-tin','Thông tin sản phẩm']],[['hoi-dap','Hỏi đáp'],['dat-hang','Đặt hàng'],['chinh-sach','Chính sách mua hàng'],['bao-mat','Chính sách bảo mật'],['dieu-khoan','Điều khoản sử dụng']]],TEN=Object.fromEntries(TAB.flat()),CON={'qua-tet':'phan-qua','bang-phi':'chinh-sach'};
const H=document.documentElement,dau=document.querySelector('header'),nav=dau.querySelector('nav'),mn=document.getElementById('muc-nho');
const doc=()=>{const h=location.hash.slice(1),con=CON[h];return {trang:con||(h in TEN?h:'dau-trang'),con:con?h:''}};
const cuon=y=>scrollTo({top:y,behavior:'instant'});
const tua=()=>{const t=TEN[doc().trang];document.title=(t?t+' - ':'')+HIEU.ten()};addEventListener('hieu',tua);
function ve(y){const {trang,con}=doc();H.dataset.trang=trang;tua();
  const tab=TAB.find(t=>t.some(m=>m[0]===trang)),on=(a,x)=>x?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
  nav.querySelectorAll('a').forEach(a=>on(a,a.hash==='#'+tab[0][0]));
  mn.hidden=tab.length<2;const key=tab[0][0];if(mn.dataset.tab!==key){mn.dataset.tab=key;mn.firstElementChild.innerHTML=tab.map(([h,t])=>`<a href="#${h}">${t}</a>`).join('')}
  mn.querySelectorAll('a').forEach(a=>{const x=a.hash==='#'+trang,k=a.parentElement;on(a,x);if(x)k.scrollLeft+=a.getBoundingClientRect().left-k.getBoundingClientRect().left-(k.clientWidth-a.offsetWidth)/2});cao();
  cuon(y||0);if(con&&!y)document.getElementById(con)?.scrollIntoView({behavior:'instant'})}
const dong=()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close());
function di(h){dong();const nha=!h||h==='dau-trang',u=nha?location.pathname+location.search:'#'+h;
  if((nha?'':'#'+h)!==location.hash){history.replaceState({y:scrollY},'');history.pushState(null,'',u)}
  ve();const t=[...document.querySelectorAll('main h1,main h2')].find(x=>x.offsetParent);if(t){t.tabIndex=-1;t.focus({preventScroll:true})}}
const cao=()=>{H.style.setProperty('--dau',dau.offsetHeight+'px');H.style.scrollPaddingTop=dau.offsetHeight+mn.offsetHeight+12+'px'};new ResizeObserver(cao).observe(dau);
history.scrollRestoration='manual';
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();di(a.hash.slice(1))});
addEventListener('popstate',()=>{dong();ve(history.state?.y)});
addEventListener('pagehide',()=>history.replaceState({y:scrollY},''));
// Danh sách mẫu tải xong mới đủ chiều dài để trả khách về chỗ đang xem
const y0=history.state?.y;document.addEventListener('gd-xong',()=>{if(y0&&!scrollY)cuon(y0)},{once:true});
HIEU.ve();ve();window.TRANG={di};
})();
