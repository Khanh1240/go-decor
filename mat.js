// Miếng lót ly 3D, vẽ bằng WebGL. Mặt trước là ảnh thật của mẫu, cạnh và mặt sau là đá dựng mô phỏng.
// MAT(khung, {nut, doi}) trả về {dat, mat, uot, dao}. Máy không có WebGL thì hiện ảnh thường.
window.MAT=(box,o={})=>{
const cv=document.createElement('canvas'),it=matchMedia('(prefers-reduced-motion:reduce)'),R=Math.PI/180;
cv.setAttribute('role','img');cv.setAttribute('aria-label','Miếng lót ly 3D, kéo ngang để xoay');
const gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true});
const thuong=()=>{const i=new Image();i.alt='Mặt trước miếng lót ly';cv.remove();box.append(i);box.classList.add('phang');if(o.nut)o.nut.hidden=true;return i};
if(!gl){const i=thuong();return {dat:u=>i.src=u,ngay:c=>i.src=c.toDataURL(),mat(){},uot(){},dao(){}}}
box.append(cv);
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},pg=gl.createProgram();
gl.attachShader(pg,sh(gl.VERTEX_SHADER,`attribute vec3 p,n;attribute float k;uniform mat3 m;varying vec3 P,N;varying float K;
void main(){P=p;N=m*n;K=k;vec3 v=m*p;gl_Position=vec4(v.xy*3.72,-v.z*.5,4.6-v.z);}`));
gl.attachShader(pg,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec3 P,N;varying float K;uniform sampler2D t;uniform float u;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 q=P+2.;float a=ns(q*9.),b=ns(q*46.),c=ns(q*95.);
vec3 da=vec3(.975,.945,.885)*(.93+.05*a+.05*b);da*=1.-.16*smoothstep(.74,.9,c)*(K>.5?1.:.5);vec3 mau=da;
if(K<.5){vec2 w=P.xy/.98;vec4 x=texture2D(t,vec2(w.x*.5+.5,.5-w.y*.5));mau=da*(1.-x.a)+x.rgb*(.965+.07*b);}
if(K<.5&&u>=0.){float r=length(P.xy)+(a-.5)*.05,v=smoothstep(.5,.56,r)*(1.-smoothstep(.63,.7,r))+.42*(1.-smoothstep(.5,.6,r));float s=smoothstep(0.,.07,u)*(1.-smoothstep(.15,1.,u+(a-.5)*.3));mau*=1.-.5*v*s;}
vec3 n=normalize(N+vec3(a-.5,b-.5,0.)*.07),l=normalize(vec3(-.45,.75,.9));float d=max(dot(n,l),0.),e=max(dot(n,normalize(l+vec3(0,0,1))),0.);
vec3 s=mau*(vec3(.52,.47,.42)+vec3(.62,.6,.57)*d)+.05*pow(e,22.);gl_FragColor=vec4(s,1.);}`));
['p','n','k'].forEach((a,i)=>gl.bindAttribLocation(pg,i,a));gl.linkProgram(pg);gl.useProgram(pg);
const um=gl.getUniformLocation(pg,'m'),uu=gl.getUniformLocation(pg,'u'),buf=gl.createBuffer(),tex=gl.createTexture();let nv=0;
gl.enable(gl.DEPTH_TEST);gl.bindBuffer(gl.ARRAY_BUFFER,buf);[3,3,1].forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,28,[0,12,24][i])});
// Đường viền: tròn, hoặc vuông bo góc. Dày 0,9 trên bề ngang 10.
function khoi(vuong){const C=[],H=.09,B=.022;
  if(vuong)for(let g=0;g<4;g++)for(let j=0;j<=12;j++){const a=(g*90+j*7.5)*R,q=(g*90+45)*R;C.push([Math.sign(Math.cos(q))*.75+.25*Math.cos(a),Math.sign(Math.sin(q))*.75+.25*Math.sin(a),Math.cos(a),Math.sin(a)])}
  else for(let i=0;i<120;i++){const a=i*3*R;C.push([Math.cos(a),Math.sin(a),Math.cos(a),Math.sin(a)])}
  const V=[],v=(c,s,z,nz,k)=>V.push(c[0]*s,c[1]*s,z,...(Math.abs(nz)===1?[0,0,nz]:[c[2]*Math.sqrt(1-nz*nz),c[3]*Math.sqrt(1-nz*nz),nz]),k),T=1-B;
  C.forEach((c,i)=>{const d=C[(i+1)%C.length],o=[0,0,1,0],dai=(s1,z1,n1,s2,z2,n2)=>{for(const [x,s,z,n] of [[c,s1,z1,n1],[c,s2,z2,n2],[d,s2,z2,n2],[c,s1,z1,n1],[d,s2,z2,n2],[d,s1,z1,n1]])v(x,s,z,n,1)};
    v(o,0,H,1,0);v(c,T,H,1,0);v(d,T,H,1,0);dai(T,H,.95,1,H-B,.3);dai(1,H-B,.05,1,B-H,-.05);dai(1,B-H,-.3,T,-H,-.95);v(o,0,-H,-1,2);v(d,T,-H,-1,2);v(c,T,-H,-1,2)});
  nv=V.length/7;gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW)}
function anh(i){const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(i,3,3,506,506);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8)}
const GOC={truoc:[-18,-14],canh:[-79,-12],sau:[-200,-14]};
let y=-18,x=-14,vy=0,vx=0,ty=-18,tx=-14,lo=true,keo=null,cho=null,lan=0,t0=0,raf=0,uot=-1,hen=[],co=false,mau='';
const thoi=()=>{hen.forEach(clearTimeout);hen=[]},chay=()=>{if(!raf&&co){t0=performance.now();raf=requestAnimationFrame(ve)}};
function ve(t){raf=0;const dt=Math.min(.033,Math.max(.001,(t-t0)/1000));t0=t;let dong=false;
  if(!keo){if(lo){if(it.matches){y=ty;x=tx;vy=vx=0}else{vy+=((ty-y)*34-vy*10.5)*dt;vx+=((tx-x)*34-vx*10.5)*dt;y+=vy*dt;x+=vx*dt;if(Math.abs(ty-y)+Math.abs(vy)+Math.abs(tx-x)+Math.abs(vx)>.15)dong=true;else{y=ty;x=tx;vy=vx=0}}}
    else{y+=vy*dt;vy*=Math.exp(-2.6*dt);if(Math.abs(vy)>2)dong=true;else vy=0}}
  if(uot>=0){uot+=dt/5;if(uot>1.2)uot=-1;else dong=true}
  const c=Math.cos(y*R);if(cho&&(c<-.2||it.matches)){khoi(cho.v);anh(cho.i);cho=null}
  const w=Math.round(cv.clientWidth*Math.min(2,devicePixelRatio||1));if(w&&cv.width!==w)cv.width=cv.height=w;gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const s=Math.sin(y*R),a=Math.cos(x*R),b=Math.sin(x*R);gl.uniformMatrix3fv(um,false,[c,b*s,-a*s,0,a,b,s,-b*c,a*c]);gl.uniform1f(uu,uot);gl.drawArrays(gl.TRIANGLES,0,nv);
  box.style.setProperty('--b',(.22+.78*Math.abs(c)).toFixed(3));const m=c>.42?'truoc':c<-.42?'sau':'canh';if(m!==mau){mau=m;o.doi?.(m)}
  if(dong)chay()}
function toi(k,xuoi){const [a,b]=GOC[k];let g=a+360*Math.round((y-a)/360);if(xuoi)while(g>y-5)g-=360;ty=g;tx=b;lo=true;chay()}
cv.onpointerdown=e=>{if(e.button)return;thoi();keo={x:e.clientX,y:e.clientY,t:e.timeStamp};lo=false;vy=0;cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!keo)return;const k=300/cv.clientWidth,d=(e.clientX-keo.x)*k,s=Math.max(8,e.timeStamp-keo.t)/1000;y+=d;vy=.6*vy+.4*d/s;if(e.pointerType==='mouse')x=Math.max(-70,Math.min(70,x+(e.clientY-keo.y)*k));keo={x:e.clientX,y:e.clientY,t:e.timeStamp};chay()};
cv.onpointerup=cv.onpointercancel=e=>{if(!keo)return;if(e.timeStamp-keo.t>80||it.matches)vy=0;vy=Math.max(-900,Math.min(900,vy));keo=null;tx=x;ty=y;chay()};
cv.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(raf);co=false;if(cv.isConnected)thuong().src=api.src||''});
new ResizeObserver(chay).observe(cv);
const api={
  // Đổi hình: lật nguyên vòng, hình mới lên lúc đang quay lưng lại
  async dat(src,v){api.src=src;const n=++lan,i=new Image();if(/^https?:/.test(src))i.crossOrigin='anonymous';i.src=src;try{await i.decode()}catch(e){return}if(n!==lan)return;uot=-1;thoi();if(!co||it.matches||!cv.offsetParent){khoi(v);anh(i);cho=null;co=true;y=ty=-18;x=tx=-14;lo=true;chay()}else{cho={i,v};toi('truoc',true);if(ty>y-200)ty-=360}},
  // Thay hình ngay, không lật. Trang quản trị dùng lúc đang kéo khung
  ngay(c,v){lan++;cho=null;khoi(v);anh(c);if(!co){co=true;lo=true}chay()},
  mat(k){thoi();toi(k)},
  uot(){thoi();if(Math.cos(y*R)<.5)toi('truoc');uot=0;chay()},
  // Tự giới thiệu một vòng: cạnh, mặt sau, rồi về mặt trước
  dao(tre=700){if(it.matches)return;thoi();[['canh',0],['sau',1500],['truoc',3000]].forEach(([k,t])=>hen.push(setTimeout(()=>toi(k,true),tre+t)))}
};
if(o.nut)o.nut.onclick=e=>{const b=e.target.closest('[data-mat]');if(b)api.mat(b.dataset.mat)};
return api};
