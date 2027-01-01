// Mỗi nút trên menu là một trang riêng: #mau, #thu-ban, #phan-qua... Phần nào thuộc trang nào ghi ở data-p trong index.html.
// Link cũ kiểu #qua-tet vẫn dùng được: mở đúng trang rồi cuộn tới phần đó.
(() => {
const SHOP="Gỗ Decor 'n more",TEN={'dau-trang':'',mau:'Mẫu lót ly','thu-ban':'Thử lên bàn','phan-qua':'Phần quà','cach-dung':'Cách dùng','dat-hang':'Cách đặt hàng','chinh-sach':'Chính sách mua hàng','hoi-dap':'Thắc mắc'},CON={'qua-tet':'phan-qua'};
// Cuối mỗi trang gợi ý hai trang nên xem tiếp
const TIEP={mau:['thu-ban','dat-hang'],'thu-ban':['mau','cach-dung'],'phan-qua':['mau','dat-hang'],'cach-dung':['mau','hoi-dap'],'dat-hang':['mau','chinh-sach'],'chinh-sach':['dat-hang','hoi-dap'],'hoi-dap':['chinh-sach','mau']};
const H=document.documentElement,nav=document.querySelector('header nav'),tiep=document.getElementById('tiep-trang');
const doc=()=>{const h=location.hash.slice(1),con=CON[h];return {trang:con||(h in TEN?h:'dau-trang'),con:con?h:''}};
const cuon=y=>scrollTo({top:y,behavior:'instant'});
function ve(y){const {trang,con}=doc();H.dataset.trang=trang;document.title=TEN[trang]?TEN[trang]+' - '+SHOP:SHOP;
  nav.querySelectorAll('a').forEach(a=>{const on=a.hash==='#'+trang;on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');if(on&&nav.scrollWidth>nav.clientWidth)nav.scrollTo({left:a.offsetLeft-nav.offsetLeft-(nav.clientWidth-a.offsetWidth)/2,behavior:'instant'})});
  tiep.hidden=!TIEP[trang];tiep.querySelector('.in').innerHTML=(TIEP[trang]||[]).map(t=>`<a href="#${t}">${TEN[t]}</a>`).join('');
  cuon(y||0);if(con&&!y)document.getElementById(con).scrollIntoView({behavior:'instant'})}
const dong=()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close());
function di(h){dong();const nha=!h||h==='dau-trang',u=nha?location.pathname+location.search:'#'+h;
  if((nha?'':'#'+h)!==location.hash){history.replaceState({y:scrollY},'');history.pushState(null,'',u)}
  ve();const t=[...document.querySelectorAll('main h1,main h2')].find(x=>x.offsetParent);if(t){t.tabIndex=-1;t.focus({preventScroll:true})}}
history.scrollRestoration='manual';
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();di(a.hash.slice(1))});
addEventListener('popstate',()=>{dong();ve(history.state?.y)});
addEventListener('pagehide',()=>history.replaceState({y:scrollY},''));
// Danh sách mẫu tải xong mới đủ chiều dài để trả khách về chỗ đang xem
const y0=history.state?.y;document.addEventListener('gd-xong',()=>{if(y0&&!scrollY)cuon(y0)},{once:true});
ve();window.TRANG={di};
})();
