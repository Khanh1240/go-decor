// Mã 2 bước cho trang quản trị và phần canh số tài khoản nhận tiền.
// Database cũng đòi mã (cap-nhat-7.sql), nên bỏ qua màn hình này cũng không đọc hay sửa được gì.
window.HAI=(()=>{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),gio=d=>new Date(d).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
let may=[],nk=[],loi='';
const co=()=>GD.mode==='supabase',bat=()=>may.length>0,tk=p=>p?.acc?`${GD.BANKS[p.bin]||'Ngân hàng '+p.bin}, số đuôi ${String(p.acc).slice(-4)}, ${p.name}`:'để trống';
async function nap(){if(!co())return;loi='';try{[may,nk]=await Promise.all([GD.ma2May(),GD.doiTk()])}catch(e){loi=e.message}}
// Hộp nhập mã. Trả về true khi mã đúng, false khi bấm thôi.
const o=document.createElement('dialog');o.id='hai';document.body.append(o);
const khung=(t,than,nut)=>{o.innerHTML=`<form method="dialog" novalidate><div class="dh"><h2>${t}</h2><button type="button" class="b" data-h="thoi">Thôi</button></div><div class="db">${than}<label>Mã 6 số<input id="h-ma" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required></label><p class="bad" id="h-loi" role="alert"></p></div><div class="df"><button class="b p" id="h-ok">${nut}</button></div></form>`;if(!o.open)o.showModal();$('h-ma').focus()};
const cho=lam=>new Promise(xong=>{let het=false;const thoi=v=>{if(het)return;het=true;o.onclose=null;if(o.open)o.close();o.innerHTML='';xong(v)};o.onclose=()=>thoi(false);o.querySelector('[data-h=thoi]').onclick=()=>thoi(false);
  o.querySelector('form').onsubmit=async e=>{e.preventDefault();const m=$('h-ma').value.replace(/\D/g,'');if(m.length!==6){$('h-loi').textContent='Mã gồm 6 số trong app xác minh.';return}$('h-ok').disabled=true;$('h-loi').textContent='';try{await lam(m);thoi(true)}catch(x){if(het)return;$('h-loi').textContent=x.message;$('h-ok').disabled=false;$('h-ma').select()}}});
const hoiMa=(t,than)=>{khung(t,than,'Xác nhận');return cho(m=>GD.ma2Nhap(m))};
// Lúc đăng nhập
async function vao(tiep){if(await hoiMa('Nhập mã 2 bước','<p>Mở app xác minh trên điện thoại, lấy mã của Gỗ Decor.</p>'))return tiep();await GD.logout();$('app').hidden=true;$('login').hidden=false;$('l-err').textContent='Bạn chưa nhập mã 2 bước.'}
// Trước khi đổi tài khoản nhận tiền. Chưa bật mã 2 bước thì cho qua, database vẫn ghi nhật ký.
async function doi(cu,moi){const g=p=>[p?.bin||'',p?.acc||'',p?.name||''].join('|');if(!co()||g(cu)===g(moi))return;may=await GD.ma2May();if(!bat())return;
  if(!await hoiMa('Đổi tài khoản nhận tiền',`<p>Từ: <b>${esc(tk(cu))}</b></p><p>Sang: <b>${esc(tk(moi))}</b></p><p>Nếu không phải bạn đang đổi, bấm Thôi rồi đổi mật khẩu ngay.</p>`))throw Error('Chưa đổi tài khoản nhận tiền.')}
async function them(){if(bat()&&!await hoiMa('Thêm máy','<p>Nhập mã ở máy đang dùng trước.</p>'))return false;const f=await GD.ma2Them();
  khung(bat()?'Thêm máy thứ hai':'Bật mã 2 bước',`<p>1. Cài Google Authenticator hoặc app xác minh khác trên điện thoại.</p><p>2. Trong app, chọn quét mã QR rồi quét hình này.</p><img id="h-qr" alt="Mã QR để thêm vào app xác minh" width="190" height="190" style="background:#fff;padding:8px;border-radius:12px;margin:auto"><p>Không quét được thì nhập khóa này vào app. Chép khóa ra giấy, cất kỹ, mất điện thoại thì dùng lại được: <b style="overflow-wrap:anywhere;user-select:all">${esc(f.khoa)}</b></p><p>3. Nhập mã app đang hiện.</p>`,'Bật');$('h-qr').src=f.qr.replace(/^(data:image\/svg\+xml);utf-8,([\s\S]*)$/,(_,t,g)=>t+','+encodeURIComponent(g));
  if(!await cho(m=>GD.ma2Nhap(m,f.id))){await GD.ma2Bo(f.id).catch(()=>{});return false}await nap();return true}
async function bo(id){const cuoi=may.length<2;if(!await hoiMa(cuoi?'Tắt mã 2 bước':'Bỏ một máy',`<p>${cuoi?'Tắt rồi thì ai có mật khẩu là vào được và đổi được số tài khoản.':'Máy này sẽ không dùng để lấy mã được nữa.'}</p>`))return false;await GD.ma2Bo(id);await nap();return true}
const gan=()=>nk.find(x=>Date.now()-new Date(x.at)<7*864e5);
// Đầu trang Tổng quan
const nhac=()=>!co()?'':loi?`<p class="warn">Chưa đọc được phần bảo vệ tài khoản: ${esc(loi)}</p>`:`${bat()?'':'<p class="warn">Chưa bật mã 2 bước. Ai có mật khẩu là đổi được số tài khoản trên mã QR. <button class="lk" data-hai="them">Bật ngay</button></p>'}${gan()?`<p class="warn">Tài khoản nhận tiền đổi lúc ${gio(gan().at)}, giờ là ${esc(tk(gan().moi))}. Không phải bạn đổi thì sửa lại ngay và đổi mật khẩu.</p>`:''}`;
// Trong Cài đặt
const the=()=>!co()?'':`<div class="bx"><h2>Bảo vệ tài khoản</h2>${loi?`<p class="bad">${esc(loi)}</p>`:`<p style="margin-bottom:10px">${bat()?`Mã 2 bước đang bật trên ${may.length} máy. Đăng nhập và đổi tài khoản nhận tiền đều phải nhập mã.`:'Chưa bật mã 2 bước. Bật rồi thì lấy được mật khẩu cũng không vào được trang này.'}</p><div class="rw"><button type="button" class="b ${bat()?'':'p'}" data-hai="them">${bat()?'Thêm máy dự phòng':'Bật mã 2 bước'}</button>${may.map(m=>`<button type="button" class="b d" data-hai="bo" data-id="${esc(m.id)}">${may.length>1?'Bỏ máy thêm ngày '+gio(m.created_at):'Tắt mã 2 bước'}</button>`).join('')}</div>${nk.length?`<h3 style="margin:16px 0 6px">Các lần đổi tài khoản nhận tiền</h3>${nk.map(x=>`<p class="mut">${gio(x.at)}: ${esc(tk(x.cu))} đổi thành ${esc(tk(x.moi))}. Người đổi: ${esc(x.ai)}</p>`).join('')}`:''}`}</div>`;
document.addEventListener('click',async e=>{const b=e.target.closest('[data-hai]');if(!b)return;e.preventDefault();b.disabled=true;try{const k=b.dataset.hai;if(await(k==='them'?them():bo(b.dataset.id)))dispatchEvent(new Event('hai'))}catch(x){alert(x.message)}b.disabled=false});
return {nap,vao,doi,nhac,the};
})();
