// Danh sách xổ của trang quản trị: cùng kiểu với trang bán hàng, gõ vài chữ để lọc rồi chọn, gõ không dấu vẫn ra.
// Mọi thẻ select tự được thay, kể cả select thêm vào sau. Thẻ select vẫn giữ giá trị nên mã cũ đọc .value và nghe change như thường.
(()=>{
const bo=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/\s+/g,' ').trim(),IT=6;
const css=document.createElement('style');css.textContent=`.cs{position:relative;display:block}.cs+select{display:none}.cs input{padding-right:38px;text-overflow:ellipsis;cursor:pointer}.cs svg{position:absolute;right:13px;top:50%;margin-top:-7px;pointer-events:none;transition:transform 200ms cubic-bezier(.23,1,.32,1)}.cs input[aria-expanded=true]+svg{transform:rotate(180deg)}
.csl{position:fixed;z-index:97;overflow:auto;overscroll-behavior:contain;margin:0;padding:6px;list-style:none;border:2px solid var(--ink);border-radius:18px;background:#fff;color:var(--ink);box-shadow:0 14px 30px rgba(90,45,0,.25);font-weight:400;text-align:left}.csl li{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:42px;padding:7px 12px;border-radius:12px;font-size:15px;line-height:1.35;cursor:pointer}.csl li.tro{background:var(--soft)}.csl li[aria-selected=true]{font-weight:700}.csl li svg{flex:none;visibility:hidden}.csl li[aria-selected=true] svg{visibility:visible}.csl li.nh{min-height:0;padding:10px 12px 3px;font-size:13.5px;font-weight:700;color:var(--mut);cursor:default}.csl li.kh{color:var(--mut);cursor:default}@media(prefers-reduced-motion:reduce){.cs svg{transition:none}}`;document.head.append(css);
let so=0,dang=null;
const P=HTMLSelectElement.prototype,gV=Object.getOwnPropertyDescriptor(P,'value'),gI=Object.getOwnPropertyDescriptor(P,'selectedIndex');
function gan(sel){
  if(sel.multiple||sel.cs)return;const id='cs'+(++so),w=document.createElement('span');w.className='cs';
  w.innerHTML=`<input id="${id}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-l" autocomplete="off" autocapitalize="off" spellcheck="false"><svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6l6 6 6-6"/></svg>`;
  const i=w.firstChild;let ul=null,L=[],n=-1,go=false;
  const ten=()=>sel.options[sel.selectedIndex]?.text||'',ve=()=>{if(!go)i.value=ten();i.readOnly=sel.options.length<=IT;i.disabled=sel.disabled};
  sel.cs={ve};sel.before(w);
  const nh=sel.getAttribute('aria-label');if(nh)i.setAttribute('aria-label',nh);
  Object.defineProperty(sel,'value',{configurable:true,get(){return gV.get.call(sel)},set(v){gV.set.call(sel,v);ve()}});
  Object.defineProperty(sel,'selectedIndex',{configurable:true,get(){return gI.get.call(sel)},set(v){gI.set.call(sel,v);ve()}});
  sel.focus=()=>i.focus();sel.addEventListener('change',ve);
  new MutationObserver(ve).observe(sel,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','selected']});
  const tro=k=>{n=k;let c=null;for(const li of ul.children){const t=+li.dataset.k===k&&li.dataset.k!=='';li.classList.toggle('tro',t);if(t)c=li}if(c){i.setAttribute('aria-activedescendant',c.id);if(c.offsetTop<ul.scrollTop)ul.scrollTop=c.offsetTop-6;else if(c.offsetTop+c.offsetHeight>ul.scrollTop+ul.clientHeight)ul.scrollTop=c.offsetTop+c.offsetHeight-ul.clientHeight+6}else i.removeAttribute('aria-activedescendant')};
  // Danh sách nằm ngoài khung cuộn nên không bị cắt. Chỗ dưới chật thì mở lên trên.
  const dat=()=>{if(!ul)return;const r=i.getBoundingClientRect(),vv=window.visualViewport,H=vv?vv.height+vv.offsetTop:innerHeight,duoi=H-r.bottom-14,tren=r.top-14,len=duoi<180&&tren>duoi,cao=Math.max(110,Math.min(300,len?tren:duoi));
    if(r.bottom<0||r.top>H||!i.isConnected)return dong();
    ul.style.maxHeight=cao+'px';ul.style.width='max-content';ul.style.minWidth=r.width+'px';ul.style.maxWidth=Math.max(r.width,Math.min(420,innerWidth-16))+'px';ul.style.left=ul.style.top='0px';
    const o=ul.getBoundingClientRect(),x=Math.max(8,Math.min(r.left,innerWidth-o.width-8)),y=len?r.top-o.height-6:r.bottom+6;ul.style.left=x-o.left+'px';ul.style.top=y-o.top+'px'};
  const dong=()=>{if(!ul)return;ul.remove();ul=null;dang=null;go=false;i.setAttribute('aria-expanded','false');i.removeAttribute('aria-activedescendant');ve()};
  const ke=q=>{const k=bo(q),O=[...sel.options].map((o,x)=>({o,x,t:bo(o.text)})).filter(a=>!a.o.hidden&&!a.o.disabled);
    L=k?O.map(a=>({...a,d:a.t.startsWith(k)?0:a.t.includes(' '+k)?1:a.t.includes(k)?2:k.split(' ').every(z=>a.t.includes(z))?3:9})).filter(a=>a.d<9).sort((a,b)=>a.d-b.d||a.x-b.x):O;
    ul.innerHTML='';let g='';L.forEach((a,j)=>{const nhom=!k&&a.o.parentNode.label||'';if(nhom!==g){g=nhom;if(g){const h=document.createElement('li');h.className='nh';h.dataset.k='';h.setAttribute('role','presentation');h.textContent=g;ul.append(h)}}
      const li=document.createElement('li'),s=document.createElement('span');li.id=`${id}-${j}`;li.dataset.k=j;li.setAttribute('role','option');li.setAttribute('aria-selected',a.x===sel.selectedIndex);s.textContent=a.o.text;li.append(s);li.insertAdjacentHTML('beforeend','<svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9.500l4 4L15 5"/></svg>');ul.append(li)});
    if(!L.length){const li=document.createElement('li');li.className='kh';li.dataset.k='';li.textContent='Không có mục nào khớp.';ul.append(li)}
    dat();ul.scrollTop=0;tro(k?(L.length?0:-1):L.findIndex(a=>a.x===sel.selectedIndex))};
  const mo=q=>{if(i.disabled)return;if(!ul){dang?.dong();ul=document.createElement('ul');ul.className='csl';ul.id=id+'-l';ul.setAttribute('role','listbox');ul.addEventListener('mousedown',e=>e.preventDefault());
      ul.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const li=e.target.closest('[role=option]');if(li)lay(+li.dataset.k)});ul.addEventListener('mousemove',e=>{const li=e.target.closest('[role=option]');if(li&&+li.dataset.k!==n)tro(+li.dataset.k)});
      (i.closest('dialog')||document.body).append(ul);i.setAttribute('aria-expanded','true');dang={dong,dat,ul}}ke(q)};
  const lay=k=>{const a=L[k];if(!a)return;const doi=a.x!==sel.selectedIndex;dong();if(doi){sel.selectedIndex=a.x;for(const t of ['input','change'])sel.dispatchEvent(new Event(t,{bubbles:true}))}};
  // Chữ đang gõ không phải giá trị của trang, nên không cho sự kiện của ô gõ lọt ra ngoài
  i.addEventListener('input',e=>{e.stopPropagation();go=true;mo(i.value)});i.addEventListener('change',e=>e.stopPropagation());
  i.addEventListener('click',()=>{if(ul&&!go)dong();else if(!ul){mo('');if(!i.readOnly)i.select()}});i.addEventListener('blur',dong);
  i.addEventListener('keydown',e=>{if(e.isComposing)return;const k=e.key;
    if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();if(!ul)mo('');else if(L.length)tro((n+(k==='ArrowDown'?1:-1)+L.length)%L.length)}
    else if(k==='Enter'){e.preventDefault();e.stopPropagation();if(ul)lay(n);else mo('')}else if(k===' '&&i.readOnly){e.preventDefault();ul?lay(n):mo('')}
    else if(k==='Escape'&&ul){e.preventDefault();e.stopPropagation();dong()}});
  ve()}
const quet=g=>{if(g.nodeType!==1)return;if(g.matches('select'))gan(g);else g.querySelectorAll('select').forEach(gan)};
quet(document.documentElement);new MutationObserver(M=>{for(const m of M)for(const g of m.addedNodes)quet(g);if(dang&&!dang.ul.isConnected)dang.dong()}).observe(document.documentElement,{childList:true,subtree:true});
addEventListener('scroll',e=>{if(dang&&e.target!==dang.ul)dang.dat()},true);addEventListener('resize',()=>dang?.dat());window.visualViewport?.addEventListener('resize',()=>dang?.dat());
})();
