/* Chạy test/gps_test.js TRONG TRÌNH DUYỆT khi máy không có Node (máy Truong không cài Node).
   Cách dùng: ở thư mục app chạy `python -m http.server 8765`, mở http://127.0.0.1:8765/ rồi dán vào console / preview_eval:
     fetch('test/chay_trinh_duyet.js').then(r=>r.text()).then(t=>(0,eval)(t)).then(r=>console.log(r.tom,r.sai))
   Trả {thoat, tom «N đạt, M sai», sai: [dòng ✗], dong: [mọi dòng in]}. Phần test DXF thật (mục 18) chỉ chạy được ở đây vì cần cả trang
   (buildDxf, D…); chạy Node thuần thì mục đó in «bỏ qua». Test tạm thay D rồi trả lại — không ghi vào dữ liệu app. */
(async()=>{
  const goc=location.href.replace(/[?#].*$/,'').replace(/[^/]*$/,'');
  const lay=async u=>{const r=await fetch(goc+u,{cache:'no-store'});if(!r.ok)throw new Error(u+': '+r.status);return r.text()};
  const tep={'index.html':await lay('index.html'),'sw.js':await lay('sw.js')},ma=await lay('test/gps_test.js');
  const dong=[];let thoat=null;
  const require=m=>m==='fs'?{readFileSync:p=>{const t=tep[String(p).split('/').pop()];if(t==null)throw new Error('thiếu '+p);return t}}:{join:(...a)=>a.join('/')};
  const process={hrtime:{bigint:()=>BigInt(Math.round(performance.now()*1e6))},exit:c=>{thoat=c}};
  const console_={log:(...a)=>dong.push(a.join(' '))};
  /* bản 69: KHÔNG tải file thật khi chạy test — bấm <a download> mở hộp Save As của Windows che app (10/12, phải bấm Cancel tay).
     Chặn click trên link có download + tắt chia sẻ file; ghi tên file vào taiXuong; trả lại như cũ khi xong */
  const taiXuong=[],click0=HTMLAnchorElement.prototype.click,cs0=navigator.canShare;
  HTMLAnchorElement.prototype.click=function(){if(this.hasAttribute('download')||this.download){taiXuong.push(this.download||'(không tên)');return}return click0.call(this)};
  try{navigator.canShare=()=>false}catch(e){}
  /* gộp 69: app hẹn quét kho qua requestIdleCallback (nhánh sửa) — test chỉ huỷ được setTimeout (clearTimeout(khoT)) nên quét nền chen vào giữa
     test, nạp lại kho thật đè kho thử (mục 40 sai lúc có lúc không). Lúc chạy test tắt requestIdleCallback → app quay về gọi thẳng trong hẹn giờ */
  const ric0=window.requestIdleCallback;try{window.requestIdleCallback=undefined}catch(e){}
  try{
    const cho=new Function('require','process','console','__dirname',ma)(require,process,console_,'/test');
    if(cho&&typeof cho.then==='function')await cho;   /* bản 69: phần test bất đồng bộ (IndexedDB ảnh) — test trả Promise thì chờ xong mới tổng */
  }finally{try{window.requestIdleCallback=ric0}catch(e){}HTMLAnchorElement.prototype.click=click0;try{if(cs0)navigator.canShare=cs0;else delete navigator.canShare}catch(e){}}
  return {thoat,tom:dong[dong.length-1],sai:dong.filter(l=>/^\s*✗/.test(l)),dong,taiXuong};
})()
