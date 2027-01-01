// Dải chữ uốn lượn dưới đầu trang: lặp các câu trong data-chu cho kín dải rồi cho chữ trôi chậm.
// Khách bật giảm chuyển động hoặc dải đang khuất thì chữ đứng yên.
(() => {
document.addEventListener('touchstart',()=>{},{passive:true}); // Safari trên iPhone cần dòng này thì :active mới chạy khi chạm
const t=document.querySelector('.dai textPath');if(!t)return;
const cau=document.querySelector('.dai').dataset.chu.split('|'),NS='http://www.w3.org/2000/svg';
const mot=()=>{for(const c of cau){for(const s of [c,'\u00a0\u00a0•\u00a0\u00a0']){const x=document.createElementNS(NS,'tspan');x.textContent=s;t.append(x)}}};
mot();
document.fonts.load('30px Coiny','Lót ly đá').catch(()=>{}).then(()=>requestAnimationFrame(()=>{
  const k=t.getComputedTextLength();if(!k)return;for(let i=Math.ceil(1700/k);i--;)mot();
  const it=matchMedia('(prefers-reduced-motion:reduce)');let x=0,cu=0,hien=false,id=0;
  const ve=n=>{id=0;if(!hien||it.matches)return;x=(x+Math.min(n-cu,50)*.035)%k;cu=n;t.setAttribute('startOffset',-x);id=requestAnimationFrame(ve)};
  const chay=()=>{if(!id){cu=performance.now();id=requestAnimationFrame(ve)}};
  new IntersectionObserver(([e])=>{hien=e.isIntersecting;if(hien)chay()}).observe(t.closest('.dai'));it.addEventListener('change',chay);
}));
})();
