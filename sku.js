// Nắn ảnh chụp thành mặt miếng lót thẳng, dùng khi thêm SKU ở trang quản trị.
// Người dùng kéo 4 điểm vào mép miếng lót trong ảnh, chụp hơi nghiêng vẫn nắn lại được.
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

// Ô kéo khung. doi() chạy mỗi khi khung thay đổi.
function khung(el,doi){
  el.innerHTML='<div class="nk"><canvas></canvas><svg aria-hidden="true"><path class="ng"/><path class="nv"/></svg>'+[1,2,3,4].map(i=>`<button type="button" class="nm" aria-label="Điểm ${i}, dùng phím mũi tên để nhích"></button>`).join('')+'<canvas class="nl" width="120" height="120" hidden></canvas></div>';
  const k=el.firstChild,cv=k.querySelector('canvas'),x=cv.getContext('2d',{willReadFrequently:true}),svg=k.querySelector('svg'),[ng,nv]=svg.children,nm=[...k.querySelectorAll('.nm')],nl=k.querySelector('.nl');
  let px=null,p=[],d='tron',cu=null,keo=null;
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
    mo(anh,w,h,dang,q){const s=Math.min(1,1600/Math.max(w,h));cv.width=Math.round(w*s);cv.height=Math.round(h*s);x.drawImage(anh,0,0,cv.width,cv.height);px=x.getImageData(0,0,cv.width,cv.height);d=dang;goc();if(q)p=q.map(([a,b])=>[a*cv.width,b*cv.height]);ve();doi()},
    dang(v){const f=px&&chieu(moc(d),p);if(f&&moc(v)!==moc(d)){const q=moc(v).map(([a,b])=>f(a,b).slice(0,2));d=v;if(q.every(([a,b])=>a>=0&&b>=0&&a<=cv.width&&b<=cv.height)&&loi(q))p=q;else goc()}d=v;ve();if(px)doi()},
    xoay(){if(px){p=[p[3],p[0],p[1],p[2]];ve();doi()}},lai(){if(px){goc();ve();doi()}},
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
