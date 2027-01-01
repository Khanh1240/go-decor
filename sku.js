// Nắn ảnh chụp thành mặt miếng lót thẳng, dùng khi thêm SKU ở trang quản trị.
// Khung tròn đứng yên, người dùng kéo, phóng to, xoay ảnh cho mép miếng lót khớp khung. Ảnh chụp xéo thì chuyển sang kéo 4 chấm để nắn lại.
window.NAN=(()=>{
const CO=512,MOC={vuong:[[0,0],[1,0],[1,1],[0,1]],tron:[[.5,0],[1,.5],[.5,1],[0,.5]]},moc=d=>MOC[d==='tron'?'tron':'vuong'];
// Phép chiếu phối cảnh đưa 4 mốc của hình chuẩn (cạnh 1) tới 4 điểm trong ảnh
function chieu(a,b){const M=[];a.forEach(([u,v],i)=>{const [x,y]=b[i];M.push([u,v,1,0,0,0,-u*x,-v*x,x],[0,0,0,u,v,1,-u*y,-v*y,y])});
  for(let i=0;i<8;i++){let k=i;for(let j=i+1;j<8;j++)if(Math.abs(M[j][i])>Math.abs(M[k][i]))k=j;[M[i],M[k]]=[M[k],M[i]];if(Math.abs(M[i][i])<1e-9)return null;for(let j=0;j<8;j++)if(j!==i){const f=M[j][i]/M[i][i];for(let c=i;c<9;c++)M[j][c]-=f*M[i][c]}}
  const h=M.map((r,i)=>r[8]/r[i]);return (u,v)=>{const w=h[6]*u+h[7]*v+1;return [(h[0]*u+h[1]*v+h[2])/w,(h[3]*u+h[4]*v+h[5])/w,w]}}
// Khung hợp lệ: 4 điểm tạo thành hình lồi, không gấp chéo và không quá nhỏ
const loi=p=>p.every((a,i)=>{const b=p[(i+1)%4],c=p[(i+2)%4];return (b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])>400});
function khuon(x,d,n){x.beginPath();if(d==='tron')x.arc(n/2,n/2,n/2-1,0,7);else if(d==='vuong')x.roundRect(1,1,n-2,n-2,n*.125);else x.rect(0,0,n,n)}
function nan(px,p,d,n=CO){const f=chieu(moc(d),p),c=document.createElement('canvas'),x=c.getContext('2d'),o=x.createImageData(n,n),S=px.data,W=px.width,H=px.height,O=o.data;c.width=c.height=n;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){let r=0,g=0,b=0,a=0;
    for(let s=0;s<4;s++){const k=f(.5+((i+.25+.5*(s&1))/n-.5)*.985,.5+((j+.25+.5*(s>>1))/n-.5)*.985),X=Math.max(0,Math.min(W-1.001,k[0]-.5)),Y=Math.max(0,Math.min(H-1.001,k[1]-.5)),x0=X|0,y0=Y|0,u=X-x0,v=Y-y0;
      for(const [q,w] of [[y0*W+x0,(1-u)*(1-v)],[y0*W+x0+1,u*(1-v)],[(y0+1)*W+x0,(1-u)*v],[(y0+1)*W+x0+1,u*v]]){const t=q*4,z=w*S[t+3];r+=S[t]*z;g+=S[t+1]*z;b+=S[t+2]*z;a+=z}}
    const t=(j*n+i)*4;if(a){O[t]=r/a;O[t+1]=g/a;O[t+2]=b/a;O[t+3]=a/4}}
  x.putImageData(o,0,0);x.globalCompositeOperation='destination-in';khuon(x,d,n);x.fill();return c}

// Tự tìm miếng lót tròn trong ảnh vừa chụp để đặt sẵn vào khung. Trả về tâm và bề ngang, không chắc thì null
function tim(cv){const W=cv.width,H=cv.height,k=Math.min(1,180/Math.max(W,H)),w=Math.round(W*k),h=Math.round(H*k),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});c.width=w;c.height=h;x.imageSmoothingQuality='high';x.drawImage(cv,0,0,w,h);const D=x.getImageData(0,0,w,h).data,m=Math.min(w,h),V=[...Array(64)].map((_,i)=>[Math.cos(i*Math.PI/32),Math.sin(i*Math.PI/32)]);
  const diem=(X,Y,r)=>{const L=[];for(const [a,b] of V){const p=Math.round(X+a*(r-2)),q=Math.round(Y+b*(r-2)),u=Math.round(X+a*(r+2)),v=Math.round(Y+b*(r+2));if(u<0||v<0||u>=w||v>=h){L.push(0);continue}const i=(q*w+p)*4,j=(v*w+u)*4;L.push((Math.abs(D[i]-D[j])+Math.abs(D[i+1]-D[j+1])+Math.abs(D[i+2]-D[j+2]))/3)}L.sort((a,b)=>a-b);return (L[16]+L[32]*.5)*(1+.1*r/m)};
  let t=[0,w/2,h/2,m*.4];const thu=(X,Y,r)=>{const s=diem(X,Y,r);if(s>t[0])t=[s,X,Y,r]};
  for(let r=m*.2;r<=m*.5;r+=2)for(let Y=r;Y<=h-r;Y+=3)for(let X=r;X<=w-r;X+=3)thu(X,Y,r);
  const [,a,b,q]=t;for(let r=q-2;r<=q+2;r+=.5)for(let Y=b-2;Y<=b+2;Y+=.5)for(let X=a-2;X<=a+2;X+=.5)thu(X,Y,r);
  return t[0]>14?{x:t[1]/k,y:t[2]/k,s:1.97*t[3]/k}:null}

// Ô canh ảnh. doi() chạy mỗi khi khung thay đổi.
function khung(el,doi){
  el.innerHTML='<div class="nkh" tabindex="0" role="group" aria-label="Ảnh trong khung. Phím mũi tên để dời, dấu cộng trừ để phóng to thu nhỏ"><canvas></canvas><svg viewBox="0 0 100 100" aria-hidden="true"><path class="ng"/><path class="nv"/></svg></div><div class="ntt"><label>Phóng to<input type="range" class="n-p" min="0" max="1000"></label><label>Xoay<input type="range" class="n-x" min="-180" max="180" step="0.5"></label></div><div class="nk" hidden><canvas></canvas><svg aria-hidden="true"><path class="ng"/><path class="nv"/></svg>'+[1,2,3,4].map(i=>`<button type="button" class="nm" aria-label="Điểm ${i}, dùng phím mũi tên để nhích"></button>`).join('')+'<canvas class="nl" width="120" height="120" hidden></canvas></div>';
  const nt=el.firstChild,ntc=nt.firstChild,ntt=el.children[1],tp=ntt.querySelector('.n-p'),tx=ntt.querySelector('.n-x'),k=el.lastChild,cv=k.querySelector('canvas'),x=cv.getContext('2d',{willReadFrequently:true}),svg=k.querySelector('svg'),[ng,nv]=svg.children,nm=[...k.querySelectorAll('.nm')],nl=k.querySelector('.nl');
  let px=null,p=[],d='tron',keo=null,xeo=false,v={x:0,y:0,s:1,g:0};
  // Chế độ khung đứng yên: v là tâm, bề ngang và góc của khung tính trên ảnh. 4 điểm p suy ra từ v.
  const TI=.84,nho=()=>Math.min(cv.width,cv.height)*.12,to=()=>Math.min(cv.width,cv.height)*1.1,
    tuV=()=>{const a=Math.cos(v.g),b=Math.sin(v.g);p=moc(d).map(([m,n])=>{const X=(m-.5)*v.s,Y=(n-.5)*v.s;return [v.x+X*a-Y*b,v.y+X*b+Y*a]})},
    tuP=()=>{const [A,B]=moc(d)===MOC.tron?[p[3],p[1]]:[p[0],p[1]];v={x:p.reduce((t,q)=>t+q[0],0)/4,y:p.reduce((t,q)=>t+q[1],0)/4,s:Math.hypot(B[0]-A[0],B[1]-A[1]),g:Math.atan2(B[1]-A[1],B[0]-A[0])}},
    datV=n=>{v={...v,...n};v.s=Math.max(nho(),Math.min(to(),v.s));const h=v.s*.4;v.x=Math.max(Math.min(h,cv.width/2),Math.min(Math.max(cv.width-h,cv.width/2),v.x));v.y=Math.max(Math.min(h,cv.height/2),Math.min(Math.max(cv.height-h,cv.height/2),v.y));tuV();veT();doi()};
  function veT(){if(!px)return;const n=Math.round((nt.clientWidth||340)*Math.min(2,devicePixelRatio||1)),c=ntc.getContext('2d'),q=n*TI/v.s;ntc.width=ntc.height=n;c.fillStyle='#e9dcc0';c.fillRect(0,0,n,n);c.translate(n/2,n/2);c.rotate(-v.g);c.scale(q,q);c.imageSmoothingQuality='high';c.drawImage(cv,-v.x,-v.y);
    const a=50-TI*50,w=TI*100,r=w*.125,s=d==='tron'?`M${a} 50a${w/2} ${w/2} 0 1 0 ${w} 0a${w/2} ${w/2} 0 1 0 ${-w} 0Z`:d==='vuong'?`M${a+r} ${a}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${w-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${2*r-w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2*r-w}a${r} ${r} 0 0 1 ${r} ${-r}Z`:`M${a} ${a}h${w}v${w}h${-w}Z`,[g1,g2]=nt.lastChild.children;g1.setAttribute('d','M0 0H100V100H0Z'+s);g2.setAttribute('d',s);
    tp.value=1000*Math.log(to()/v.s)/Math.log(to()/nho());tx.value=-Math.round(Math.atan2(Math.sin(v.g),Math.cos(v.g))*360/Math.PI)/2}
  const D2=new Map();let moc2=null;
  // Một ngón để dời, hai ngón để phóng và xoay. Điểm dưới ngón tay luôn đi theo ngón tay.
  const cham=()=>{const L=[...D2.values()],[a,b]=L;return {x:b?(a.x+b.x)/2:a.x,y:b?(a.y+b.y)/2:a.y,l:b?Math.max(20,Math.hypot(b.x-a.x,b.y-a.y)):1,g:b?Math.atan2(b.y-a.y,b.x-a.x):0}},
    dauCham=()=>{moc2=D2.size?{c:cham(),v:{...v}}:null},
    anhO=(X,Y,w)=>{const b=nt.getBoundingClientRect(),q=w.s/(b.width*TI),m=(X-b.left-b.width/2)*q,n=(Y-b.top-b.height/2)*q,a=Math.cos(w.g),e=Math.sin(w.g);return [m*a-n*e,m*e+n*a]},
    phong=(s,X,Y)=>{s=Math.max(nho(),Math.min(to(),s));const A=anhO(X,Y,v),B=anhO(X,Y,{...v,s});datV({s,x:v.x+A[0]-B[0],y:v.y+A[1]-B[1]})};
  nt.onpointerdown=e=>{if(!px||e.button||D2.size>1)return;nt.setPointerCapture(e.pointerId);D2.set(e.pointerId,{x:e.clientX,y:e.clientY});dauCham()};
  nt.onpointermove=e=>{if(!D2.has(e.pointerId)||!moc2)return;D2.set(e.pointerId,{x:e.clientX,y:e.clientY});const c=cham(),o=moc2,w={s:Math.max(nho(),Math.min(to(),o.v.s*o.c.l/c.l)),g:o.v.g-(c.g-o.c.g)},A=anhO(o.c.x,o.c.y,o.v),B=anhO(c.x,c.y,w);datV({...w,x:o.v.x+A[0]-B[0],y:o.v.y+A[1]-B[1]})};
  nt.onpointerup=nt.onpointercancel=e=>{D2.delete(e.pointerId);dauCham()};
  nt.addEventListener('wheel',e=>{if(!px)return;e.preventDefault();phong(v.s*Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.003),e.clientX,e.clientY)},{passive:false});
  nt.onkeydown=e=>{const t=v.s*(e.shiftKey?.03:.004),m={ArrowLeft:[t,0],ArrowRight:[-t,0],ArrowUp:[0,t],ArrowDown:[0,-t]}[e.key],a=Math.cos(v.g),b=Math.sin(v.g);if(m)datV({x:v.x+m[0]*a-m[1]*b,y:v.y+m[0]*b+m[1]*a});else if(e.key==='+'||e.key==='=')datV({s:v.s/1.01});else if(e.key==='-')datV({s:v.s*1.01});else return;e.preventDefault()};
  tp.oninput=()=>{if(px)datV({s:to()*Math.pow(nho()/to(),tp.value/1000)})};tx.oninput=()=>{if(px)datV({g:-tx.value*Math.PI/180})};
  new ResizeObserver(()=>{if(!xeo)veT()}).observe(nt);
  const bay=()=>{nt.hidden=ntt.hidden=xeo;k.hidden=!xeo;if(xeo)ve();else veT()};
  const goc=()=>{const W=cv.width,H=cv.height,r=Math.min(W,H)*.4;p=moc(d).map(([u,v])=>[W/2+(u-.5)*2*r,H/2+(v-.5)*2*r])};
  function ve(){if(!px)return;const W=cv.width,H=cv.height,f=chieu(moc(d),p);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
    const V=[];if(d==='tron')for(let i=0;i<72;i++)V.push([.5+.5*Math.cos(i*Math.PI/36),.5+.5*Math.sin(i*Math.PI/36)]);else if(d==='vuong')[[1,0],[1,1],[0,1],[0,0]].forEach(([a,b],g)=>{for(let j=0;j<=8;j++){const t=(g*90-90+j*11.25)*Math.PI/180;V.push([a+(a?-1:1)*.125+.125*Math.cos(t),b+(b?-1:1)*.125+.125*Math.sin(t)])}});else V.push(...MOC.vuong);
    const s='M'+V.map(([u,v])=>f(u,v).slice(0,2).map(n=>n.toFixed(1)).join(' ')).join('L')+'Z';ng.setAttribute('d',`M0 0H${W}V${H}H0Z`+s);nv.setAttribute('d',s);nm.forEach((b,i)=>{b.style.left=p[i][0]/W*100+'%';b.style.top=p[i][1]/H*100+'%'})}
  const dat=q=>{q=q.map(([a,b])=>[Math.max(0,Math.min(cv.width,a)),Math.max(0,Math.min(cv.height,b))]);if(!loi(q))return;p=q;ve();doi()};
  const tl=()=>cv.width/cv.getBoundingClientRect().width;
  function kinh(i){nl.hidden=i<0;if(i<0)return;const [a,b]=p[i],r=20*tl(),g=nl.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,120,120);g.drawImage(cv,a-r,b-r,2*r,2*r,0,0,120,120);g.strokeStyle='#bf400a';g.lineWidth=2;g.beginPath();g.moveTo(60,44);g.lineTo(60,76);g.moveTo(44,60);g.lineTo(76,60);g.stroke();nl.classList.toggle('ph',a<cv.width/2&&b<cv.height/2)}
  k.onpointerdown=e=>{if(!px||e.button)return;const i=nm.indexOf(e.target);e.preventDefault();if(i>=0)nm[i].focus();keo={i,x:e.clientX,y:e.clientY,p:p.map(a=>[...a])};k.setPointerCapture(e.pointerId);kinh(i)};
  k.onpointermove=e=>{if(!keo)return;const t=tl(),a=(e.clientX-keo.x)*t,b=(e.clientY-keo.y)*t;if(keo.i<0){const q=keo.p,A=Math.max(-Math.min(...q.map(v=>v[0])),Math.min(cv.width-Math.max(...q.map(v=>v[0])),a)),B=Math.max(-Math.min(...q.map(v=>v[1])),Math.min(cv.height-Math.max(...q.map(v=>v[1])),b));dat(q.map(v=>[v[0]+A,v[1]+B]))}else dat(keo.p.map((v,i)=>i===keo.i?[v[0]+a,v[1]+b]:v));kinh(keo.i)};
  k.onpointerup=k.onpointercancel=()=>{keo=null;kinh(-1)};
  k.onkeydown=e=>{const i=nm.indexOf(e.target),v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(i<0||!v)return;e.preventDefault();const t=tl()*(e.shiftKey?10:1);dat(p.map((a,j)=>j===i?[a[0]+v[0]*t,a[1]+v[1]*t]:a))};
  return {
    // anh: ảnh bất kỳ vẽ được lên canvas. q: 4 điểm đặt sẵn, tính theo tỉ lệ 0 đến 1 của ảnh
    mo(anh,w,h,dang,q){const s=Math.min(1,1600/Math.max(w,h));cv.width=Math.round(w*s);cv.height=Math.round(h*s);x.drawImage(anh,0,0,cv.width,cv.height);px=x.getImageData(0,0,cv.width,cv.height);d=dang;xeo=false;goc();if(q)p=q.map(([a,b])=>[a*cv.width,b*cv.height]);tuP();const t=!q&&d==='tron'&&tim(cv);if(t){v={...v,...t};tuV()}bay();doi();return !!t},
    dang(n){if(!px){d=n;return}if(xeo){const f=chieu(moc(d),p);if(f&&moc(n)!==moc(d)){const q=moc(n).map(([a,b])=>f(a,b).slice(0,2));d=n;if(q.every(([a,b])=>a>=0&&b>=0&&a<=cv.width&&b<=cv.height)&&loi(q))p=q;else goc()}d=n;ve();doi()}else{d=n;datV({})}},
    xoay(){if(!px)return;if(xeo){p=[p[3],p[0],p[1],p[2]];ve();doi()}else datV({g:v.g-Math.PI/2})},
    lai(){if(!px)return;goc();tuP();const t=d==='tron'&&tim(cv);if(t){v={...v,...t};tuV()}xeo?ve():veT();doi()},
    // Đổi giữa khung đứng yên và 4 chấm, giữ nguyên chỗ đang canh. Trả về true khi đang ở 4 chấm
    xeo(){if(!px)return xeo;xeo=!xeo;if(xeo)p=p.map(([a,b])=>[Math.max(0,Math.min(cv.width,a)),Math.max(0,Math.min(cv.height,b))]);else{tuP();tuV()}bay();doi();return xeo},
    lay:n=>px?nan(px,p,d,n):null,co:()=>!!px}}
// Ảnh chụp hơi nghiêng thì cạnh đá lộ ra thành vệt hình lưỡi liềm ở một phía, làm hình in trông lệch khỏi miếng tròn.
// mep tìm vòng tròn của mặt in nằm gọn trong khung, bỏ phần cạnh đá. Trả về tâm lệch và bán kính theo cỡ 256, null là không thấy vệt nào.
function mep(c){const N=256,C=127.5,R=126.5,A=180,g=document.createElement('canvas'),x=g.getContext('2d',{willReadFrequently:true});g.width=g.height=N;x.drawImage(c,0,0,N,N);const D=x.getImageData(0,0,N,N).data;
  const px=(X,Y)=>((Y+.5|0)*N+(X+.5|0))*4,V=[...Array(A)].map((_,i)=>[Math.cos(i*Math.PI*2/A),Math.sin(i*Math.PI*2/A)]);
  // Điểm của một vòng thử: chênh màu hai bên mép càng rõ và phần ngoài càng đều màu thì điểm càng cao
  const diem=(dx,dy,r)=>{let n=0,q=0;const m=[0,0,0],L=[];
    for(const [a,b] of V){const X=C+dx+a*r,Y=C+dy+b*r,h=R-Math.hypot(X-C,Y-C);if(h<-1.2)return 0;if(h<2.5)continue;const w=Math.min(3.5,h*.6),u=Math.min(1.6,w),i=px(X-a*2,Y-b*2),j=px(X-a*3.5,Y-b*3.5),o=px(X+a*u,Y+b*u),p=px(X+a*w,Y+b*w);let d=0;for(let k=0;k<3;k++){const v=(D[o+k]+D[p+k])/2;d+=Math.abs((D[i+k]+D[j+k])/2-v);m[k]+=v;q+=v*v}L.push(d/3);n++}
    if(n<25)return 0;L.sort((a,b)=>a-b);return (L[n>>1]*.5+L[n>>2])*Math.min(1,n/70)-Math.sqrt(Math.max(0,(q-(m[0]**2+m[1]**2+m[2]**2)/n)/n/3))*.35};
  let t=null,cao=15;for(let k=1;k<=6;k+=.25)for(let i=0;i<48;i++)for(let e=0;e<=1;e+=.5){const dx=Math.cos(i*Math.PI/24)*k,dy=Math.sin(i*Math.PI/24)*k,r=R-k-e,s=diem(dx,dy,r);if(s>cao){cao=s;t=[dx,dy,r]}}
  return t}
// Cắt lại theo vòng tròn của mặt in, phóng cho đầy khung
function got(c,t,n=c.width){const o=document.createElement('canvas'),x=o.getContext('2d'),r=t[2]-1,f=c.width/256;o.width=o.height=n;x.imageSmoothingQuality='high';x.drawImage(c,(128+t[0]-r)*f,(128+t[1]-r)*f,2*r*f,2*r*f,0,0,n,n);x.globalCompositeOperation='destination-in';khuon(x,'tron',n);x.fill();return o}
return {khung,nan,chieu,mep,got};
})();
