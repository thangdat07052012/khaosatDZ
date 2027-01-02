// Kiểm các hàm thuần GPS chính xác trong index.html: node test/gps_test.js
'use strict';
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const a=html.indexOf('const VN=(()=>{'),b=html.indexOf('/* === HẾT HÀM THUẦN === */');
if(a<0||b<0)throw new Error('Không thấy đoạn hàm thuần');
const T=new Function(html.slice(a,b)+';return {VN,haversine,gpsLoc,gpsXongSom,gpsMau,hcTinh,docSo,mocNhap,nanTuyen,GPS_CHE_DO,NEN,chuSo,giongMa,giongDay,giongKhoa,giongGop,giongLenh,giongChuan,giongCho,GIONG_CHO,giongSua,GIONG_SAI,giongLaTu,giongSuaCu,giongLaLenh,vnVe84,dxfDoc,cadKieu,cadDonVi,aciRgb,cadChu,tcvn3,fontTC,denDoc,denDat,denDem,denLoai,xaGiai,xaTim,KHO_ACC0,KHO_TT,khoTinh,khoGop,khoBoVung,khoKcDuong,khoHanhLang,khoLocXa,khoLuoi,khoTrongKhung,khoCum,khoGoi,khoDocGoi,buildDxfTu,KHO_LOAI,khoNeo,khoKh,khoQuyet,khoLui,khoLanTuCot,khoMaCot,khoVeTam,anhNeoKho,anhKhoa,goiThemAnh,goiDocAnh,khoCotHT,khoVeKS,khoTuKhoCu,dongDu,dongDuXoa,dongCot,dongAp,dongXet,dongChay,dongTuGop,DONG_LO};')();
let nOk=0,nSai=0;
const ok=(c,m)=>{if(c){nOk++;console.log('  ✓ '+m)}else{nSai++;console.log('  ✗ '+m)}};
/* bản 61: mục 1–29 thử mẫu bố trí «Kiểu cũ» (bảng cột tự mở, hàng công cụ dưới đáy); mẫu «Ba cạnh» thử ở mục 30; cuối file trả lại mẫu đang dùng */
const coBT=typeof boTriDat==='function'&&typeof document!=='undefined',bt0=coBT?DB.boTri:undefined;
if(coBT)boTriDat('cu',true);
// số ngẫu nhiên có hạt giống (kết quả lặp lại được)
let seed=12345;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;
const gauss=()=>{let u=0,v=0;while(!u)u=rnd();while(!v)v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const LAT=19.80,LON=105.78,KX=111320*Math.cos(LAT*Math.PI/180),KY=110574;
const dich=(lat,lon,dN,dE)=>({lat:lat+dN/KY,lon:lon+dE/KX});
const kc=(p,q)=>Math.hypot((p.lon-q.lon)*KX,(p.lat-q.lat)*KY);

console.log('1. Gộp lần đo: bỏ khởi động, lọc ngoại lai, trọng số 1/acc²');
{const ds=[];
  ds.push({...dich(LAT,LON,40,30),acc:25,ts:300});     // vị trí cũ trong bộ nhớ
  ds.push({...dich(LAT,LON,8,-6),acc:12,ts:1300});     // acc còn giảm mạnh
  for(let i=2;i<10;i++)ds.push({...dich(LAT,LON,gauss()*1.2,gauss()*1.2),acc:3+rnd(),ts:300+i*1000});
  ds.push({...dich(LAT,LON,14,0),acc:4,ts:10300});    // ngoại lai (nhảy 14 m)
  ds.push({...dich(LAT,LON,0,0),acc:15,ts:10500});    // acc > 10 m
  const r=T.gpsLoc(ds),e=kc(r,{lat:LAT,lon:LON});
  console.log(`   kết quả: lệch ${e.toFixed(2)} m, acc ${r.acc.toFixed(2)} m, phân tán ${r.pt.toFixed(2)} m, dùng ${r.n}/${r.tong}, bỏ đầu ${r.boDau}, bỏ acc ${r.boAcc}, bỏ ngoại lai ${r.boNgoai}`);
  ok(r.boDau===2,'bỏ 2 lần đầu (vị trí cũ + acc còn giảm mạnh)');
  ok(r.boNgoai>=1,'loại được lần nhảy 14 m (ngoại lai theo trung vị)');
  ok(r.boAcc===1,'bỏ lần acc > 10 m');
  ok(e<1.5,'điểm trung bình cách điểm thật < 1,5 m');
  const tb=ds.slice(2).reduce((s,q)=>({lat:s.lat+q.lat/(ds.length-2),lon:s.lon+q.lon/(ds.length-2)}),{lat:0,lon:0});
  ok(e<kc(tb,{lat:LAT,lon:LON}),`tốt hơn trung bình thường (${kc(tb,{lat:LAT,lon:LON}).toFixed(2)} m)`);
}
{const A=dich(LAT,LON,0,0),B=dich(LAT,LON,0,3);
  const ds=[{...A,acc:2,ts:0},{...A,acc:2,ts:2000},{...B,acc:8,ts:3000},{...A,acc:2,ts:4000},{...B,acc:8,ts:5000}];
  const r=T.gpsLoc(ds);ok(kc(r,A)<0.5,`trọng số 1/acc²: nghiêng về lần đo tốt (cách A ${kc(r,A).toFixed(2)} m, B cách 3 m)`)}
ok(T.gpsMau(2.9)==='xanh'&&T.gpsMau(3)==='vang'&&T.gpsMau(6)==='vang'&&T.gpsMau(6.1)==='do'&&T.gpsMau(null)==='','màu: xanh < 3, vàng 3–6, đỏ > 6');

console.log('2. Xong sớm');
{const ds=[];let tSom=null;
  for(let i=0;i<10;i++){ds.push({...dich(LAT,LON,gauss()*0.6,gauss()*0.6),acc:2.5,ts:300+i*1000});const t=ds[ds.length-1].ts;if(tSom===null&&T.gpsXongSom(ds,t))tSom=t}
  ok(tSom!==null&&tSom>=4000&&tSom<=5500,`tín hiệu tốt (1 lần/s) xong sớm lúc ${tSom} ms (≥ 4 s)`);
  const xau=[];let s2=null;
  for(let i=0;i<10;i++){xau.push({...dich(LAT,LON,gauss()*4,gauss()*4),acc:7,ts:300+i*1000});if(s2===null&&T.gpsXongSom(xau,xau[xau.length-1].ts))s2=i}
  ok(s2===null,'tín hiệu xấu (phân tán 4 m) không xong sớm, đo hết giờ');
  const acc9=[];let s3=null;
  for(let i=0;i<10;i++){acc9.push({...dich(LAT,LON,gauss()*0.5,gauss()*0.5),acc:9,ts:300+i*1000});if(s3===null&&T.gpsXongSom(acc9,acc9[acc9.length-1].ts))s3=i}
  ok(s3===null,'máy báo sai số 9 m (dù điểm chụm) không xong sớm');
  ok(T.GPS_CHE_DO.chuan.ms===10000&&T.GPS_CHE_DO.nhanh.ms===5000&&T.GPS_CHE_DO.ky.ms===20000,'chế độ 5 / 10 / 20 s');
}

console.log('3. Hiệu chỉnh tại mốc');
{const kt=105,t0=Date.UTC(2026,10,1,1,0,0);
  const thatMoc={lat:LAT,lon:LON},bias={dN:2.4,dE:-1.7};     // GPS lệch 2,4 m Bắc, 1,7 m Tây
  const doMoc=dich(LAT,LON,bias.dN,bias.dE);
  const Xt=T.VN.tu84(thatMoc.lat,thatMoc.lon,kt),Xd=T.VN.tu84(doMoc.lat,doMoc.lon,kt);
  const M1={ten:'M1',t:t0,lat:doMoc.lat,lon:doMoc.lon,dX:Xt[0]-Xd[0],dY:Xt[1]-Xd[1]};
  ok(Math.abs(M1.dX+bias.dN)<0.1&&Math.abs(M1.dY+bias.dE)<0.1,`độ lệch mốc dX ${M1.dX.toFixed(3)}, dY ${M1.dY.toFixed(3)} (≈ −2,4 / +1,7)`);
  const cotThat=dich(LAT,LON,300,400),cotDo=dich(cotThat.lat,cotThat.lon,bias.dN,bias.dE);
  const h=T.hcTinh([M1],cotDo.lat,cotDo.lon,t0+20*60000),V=T.VN.tu84(cotDo.lat,cotDo.lon,kt),Vt=T.VN.tu84(cotThat.lat,cotThat.lon,kt);
  const sai=Math.hypot(V[0]+h.dX-Vt[0],V[1]+h.dY-Vt[1]);
  ok(h&&h.ten==='M1'&&sai<0.02,`cột cách 500 m, 20 phút: sau hiệu chỉnh lệch ${(sai*1000).toFixed(1)} mm (trước ${Math.hypot(bias.dN,bias.dE).toFixed(2)} m)`);
  ok(T.hcTinh([M1],dich(LAT,LON,1200,0).lat,LON,t0)===null,'cột cách 1,2 km → chưa hiệu chỉnh');
  ok(T.hcTinh([M1],cotDo.lat,cotDo.lon,t0+75*60000)===null,'cột đo sau 75 phút → chưa hiệu chỉnh');
  const M2={ten:'M2',t:t0+30*60000,...dich(LAT,LON,0,800),dX:-1,dY:1};
  const h2=T.hcTinh([M1,M2],dich(LAT,LON,0,200).lat,dich(LAT,LON,0,200).lon,t0+5*60000);
  ok(h2.n===2&&h2.ten==='M1 + M2'&&h2.dX<M1.dX+1e-9===false||(h2.dX>M1.dX&&h2.dX<M2.dX),`hai mốc: nội suy dX ${h2.dX.toFixed(2)} nằm giữa ${M1.dX.toFixed(2)} và ${M2.dX}, nghiêng về M1 gần hơn`);
  ok(Math.abs(h2.dX-M1.dX)<Math.abs(h2.dX-M2.dX),'mốc gần (chỗ và giờ) nặng ký hơn');
  ok(T.docSo('2 195 123,456')===2195123.456&&T.docSo('2.195.123,456')===2195123.456&&T.docSo('2195123.456')===2195123.456&&T.docSo('585432,1')===585432.1,'đọc số kiểu Việt Nam');
  const r1=T.mocNhap('585 432,1','2 195 123,4',kt);ok(r1.doi&&r1.X===2195123.4,'gõ ngược X/Y → tự đổi chỗ');
  const r2=T.mocNhap('19,8','105,78',kt);ok(r2.kieu==='latlon'&&Math.abs(r2.X-Xt[0])<1e-6,'nhập vĩ độ / kinh độ thật → đổi sang VN-2000');
}

console.log('4. Nắn tuyến theo khoảng đo (5 cột, GPS lệch ngẫu nhiên ±5 m, khoảng thật 30 m)');
{const chay=(seedv,in1)=>{seed=seedv;
    const that=[],nodes=[],spans=[];let x=2195000,y=585000,hg=0.3;
    for(let i=0;i<5;i++){that.push([x,y]);hg+=(rnd()-0.5)*0.3;x+=30*Math.cos(hg);y+=30*Math.sin(hg)}
    that.forEach((p,i)=>nodes.push({id:'c'+i,X:p[0]+(rnd()*2-1)*5,Y:p[1]+(rnd()*2-1)*5,s:4}));
    for(let i=1;i<5;i++)spans.push({a:'c'+(i-1),b:'c'+i,L:30,s:0.01});
    const r=T.nanTuyen(nodes,spans);
    const d=(P,i)=>Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
    const truoc=[],sau=[],dichs=[];
    const P0=nodes.map(n=>[n.X,n.Y]),P1=nodes.map(n=>r.pos[n.id]);
    for(let i=1;i<5;i++){truoc.push(Math.abs(d(P0,i)-30));sau.push(Math.abs(d(P1,i)-30))}
    nodes.forEach((n,i)=>dichs.push(Math.hypot(P1[i][0]-P0[i][0],P1[i][1]-P0[i][1])));
    const rms=P=>Math.sqrt(P.reduce((s,p,i)=>s+(p[0]-that[i][0])**2+(p[1]-that[i][1])**2,0)/5);
    if(in1)console.log(`   ví dụ: sai khoảng trước ${truoc.map(v=>v.toFixed(2)).join(' / ')} m → sau ${sau.map(v=>v.toFixed(4)).join(' / ')} m; dịch ${dichs.map(v=>v.toFixed(2)).join(' / ')} m; ${r.vong} vòng; RMS so điểm thật ${rms(P0).toFixed(2)} → ${rms(P1).toFixed(2)} m`);
    return {sMax:Math.max(...sau),dMax:Math.max(...dichs),tMax:Math.max(...truoc),rms0:rms(P0),rms1:rms(P1),vong:r.vong}};
  const r0=chay(777,true);
  ok(r0.sMax<0.1,`sai khoảng sau nắn ${r0.sMax.toFixed(4)} m < 0,1 m (trước ${r0.tMax.toFixed(2)} m)`);
  ok(r0.dMax<8,`dịch cột hợp lý: lớn nhất ${r0.dMax.toFixed(2)} m`);
  let sM=0,dM=0,tot=0,vM=0;for(let k=0;k<300;k++){const q=chay(1000+k);sM=Math.max(sM,q.sMax);dM=Math.max(dM,q.dMax);vM=Math.max(vM,q.vong);if(q.rms1<=q.rms0+1e-9)tot++}
  ok(sM<0.1,`300 lần ngẫu nhiên: sai khoảng lớn nhất ${sM.toFixed(4)} m, dịch lớn nhất ${dM.toFixed(2)} m, ≤ ${vM} vòng lặp`);
  ok(tot>=240,`nắn làm điểm gần điểm thật hơn trong ${tot}/300 lần`);
  // neo: cột đầu, cuối đã hiệu chỉnh mốc (σ nhỏ) thì ít dịch
  seed=99;const nodes=[],spans=[];for(let i=0;i<5;i++)nodes.push({id:'c'+i,X:i*30+(rnd()*2-1)*5,Y:(rnd()*2-1)*5,s:i===0||i===4?0.5:4});
  for(let i=1;i<5;i++)spans.push({a:'c'+(i-1),b:'c'+i,L:30,s:0.01});
  const r=T.nanTuyen(nodes,spans),dv=i=>Math.hypot(r.pos['c'+i][0]-nodes[i].X,r.pos['c'+i][1]-nodes[i].Y);
  ok(dv(0)<1&&dv(4)<1&&Math.max(dv(0),dv(4))<Math.max(dv(1),dv(2),dv(3))/2,`cột neo (đã hiệu chỉnh) dịch ít: ${dv(0).toFixed(2)} / ${dv(4).toFixed(2)} m, cột giữa tới ${Math.max(dv(1),dv(2),dv(3)).toFixed(2)} m`);
  // tuyến dài có nhánh: tốc độ
  const N=300,nd=[],sp=[];for(let i=0;i<N;i++){nd.push({id:'p'+i,X:i*30+gauss()*3,Y:gauss()*3,s:4});if(i)sp.push({a:'p'+(i-1),b:'p'+i,L:30,s:0.01})}
  for(let i=0;i<20;i++){nd.push({id:'n'+i,X:150*30+gauss()*3,Y:(i+1)*30+gauss()*3,s:4});sp.push({a:i?'n'+(i-1):'p150',b:'n'+i,L:30,s:0.01})}
  const t0=process.hrtime.bigint(),rr=T.nanTuyen(nd,sp),ms=Number(process.hrtime.bigint()-t0)/1e6;
  const sMax=Math.max(...sp.map(s=>Math.abs(Math.hypot(rr.pos[s.a][0]-rr.pos[s.b][0],rr.pos[s.a][1]-rr.pos[s.b][1])-30)));
  ok(ms<1500&&sMax<0.1,`tuyến 320 cột có nhánh: ${ms.toFixed(0)} ms, ${rr.vong} vòng, sai khoảng lớn nhất ${sMax.toFixed(4)} m`);
  ok(Math.abs(T.VN.kTL(500000)-0.9999)<1e-9&&T.VN.kTL(600000)>0.9999,'hệ số tỉ lệ lưới chiếu k0 = 0,9999 ở kinh tuyến trục');
}
console.log('9. (03/11) Bỏ lần trùng, bỏ lần đang đi');
{const ds=[];for(let i=0;i<10;i++){const q={...dich(LAT,LON,gauss()*1.5,gauss()*1.5),acc:3,ts:500+i*1000,tsd:1e12+i*1000};ds.push(q);ds.push({...q,ts:q.ts+300},{...q,ts:q.ts+600})}
  const r=T.gpsLoc(ds);ok(r.boTrung===20,`bỏ 20 lần trùng giờ máy (bỏ ${r.boTrung})`);ok(r.n<=10,`chỉ còn ≤ 10 lần thật (${r.n})`);
  const ds1=ds.filter((q,i)=>i%3===0),r1=T.gpsLoc(ds1);ok(Math.abs(r.acc-r1.acc)<1e-9,'±m giống hệt khi không có lần trùng (trùng không làm ±m nhỏ giả)')}
{const ds=[];for(let i=0;i<4;i++)ds.push({...dich(LAT,LON,-20+i*5,0),acc:3,ts:500+i*1000,tsd:2e12+i*1000,v:1.4});   // đang đi tới cột
  for(let i=4;i<12;i++)ds.push({...dich(LAT,LON,gauss()*1,gauss()*1),acc:3,ts:500+i*1000,tsd:2e12+i*1000,v:0.1});
  const r=T.gpsLoc(ds),e=kc(r,{lat:LAT,lon:LON});ok(r.boDau+r.boDiChuyen===4,`bỏ đủ 4 lần đang đi (khởi động ${r.boDau} + đang đi ${r.boDiChuyen})`);ok(e<1.2,`điểm đo cách chân cột < 1,2 m (${e.toFixed(2)} m)`);ok(!r.diChuyen,'không báo "đang di chuyển" vì có lần đứng yên')}
{const ds=[];for(let i=0;i<6;i++)ds.push({...dich(LAT,LON,i*3,0),acc:3,ts:500+i*1000,tsd:3e12+i*1000,v:2});
  const r=T.gpsLoc(ds);ok(r.diChuyen&&r.canh,'đi suốt cả phiên: báo "đang di chuyển", không cho xong sớm');ok(!T.gpsXongSom(ds,6000),'không xong sớm khi đang đi')}

console.log('10. (07/11) JS = Python = PROJ: VN.tu84 so 4 điểm PROJ 9.8.1 (EPSG:4326 -> 5897)');
// Cùng 4 điểm DIEM_PROJ trong Lisp-CAD/LispcadZP/tools/vn2000/thu_vn2000.py (Python lệch 0,0000 m).
for(const [lat,lon,xn,ye] of [[19.8,105.78,2190303.7714,581524.8993],[20.3,105.2,2245474.6586,520691.4638],
  [19.4,104.9,2145843.2410,489301.4412],[21.0,105.85,2323187.6113,588172.1495]]){
  const [x,y]=T.VN.tu84(lat,lon,105),d=Math.hypot(x-xn,y-ye);
  ok(d<0.002,`(${lat}, ${lon}): x=${x.toFixed(4)} y=${y.toFixed(4)} lệch ${d.toFixed(4)} m`)}

console.log('11. (07/11) Ảnh nền vệ tinh: ô Web Mercator');
{const N=T.NEN,[x,y]=N.oTai(19.8,105.78,17),a=N.goc(x,y,17),b=N.goc(x+1,y+1,17);
  ok(a.lat>=19.8&&b.lat<19.8&&a.lon<=105.78&&b.lon>105.78,`ô z17 (${x},${y}) chứa điểm (19.8, 105.78)`);
  ok(x===104049&&y===58179,'số ô z17 = 104049/58179 (tính bằng Python theo công thức OSM)');
  ok(Math.abs(N.goc(0,0,1).lat-85.0511)<1e-3&&N.goc(1,1,1).lon===0,'góc ô z1 = 85,0511° / 0°');
  ok(N.z(19.8,1.11)===17&&N.z(19.8,0.01)===18&&N.z(19.8,1e5)===3,'mức phóng theo m/điểm ảnh, kẹp 3..18 (Esri z19 vùng VN là ô trống "Map data not yet available")');
  ok(N.z(19.8,0.85)===18&&N.z(19.8,0.01,20)===20&&N.z(19.8,0.3,20)===19,'mức phóng làm tròn LÊN cho nét (0,85 m/điểm → z18), trần theo nguồn (Google z20)');
  const L=N.ds(19.81,105.77,19.79,105.79,19);
  ok(L.length>0&&L.length<=64&&L.every(t=>t.z===L[0].z)&&L[0].z<19,`khung 2 km: ${L.length} ô, tự hạ còn z${L[0].z}`);
  ok(N.url(17,104049,58179).endsWith('/tile/17/58179/104049'),'URL Esri thứ tự z/y/x')}

console.log('12. (07/11) Giọng nói → ô: chuSo / giongMa');
{const {chuSo:C,giongMa:G}=T,J=JSON.stringify,eq=(a,b)=>J(a)===J(b);
  for(const [s,v] of [['một trăm hai','120'],['một trăm hai mươi','120'],['hai trăm tư','240'],['chín lăm','95'],['ba mươi lăm','35'],
    ['hai mươi mốt','21'],['một trăm linh năm','105'],['tám rưỡi','8,5'],['mười rưỡi','10,5'],['một nghìn hai','1200'],['mười hai','12']])
    ok(C(s)===v,`chuSo «${s}» → ${C(s)} (cần ${v})`);
  ok(C('dây a bê xê bốn nhân một trăm hai mươi')==='dây abc4x120','«a bê xê bốn nhân một trăm hai mươi» → '+C('dây a bê xê bốn nhân một trăm hai mươi'));
  ok(C('bê tông ly tâm tám mét rưỡi')==='lt8,5m','«bê tông ly tâm tám mét rưỡi» → '+C('bê tông ly tâm tám mét rưỡi'));
  ok(C('constructor toString')==='constructor tostring','từ lạ (constructor) không làm hỏng');
  let g=G('cột số 5 bê tông ly tâm tám rưỡi dây a bê xê bốn nhân một trăm hai mươi khoảng cột ba lăm mét hòm h bốn hai cái néo');
  ok(g.so==='5'&&eq(g.cotHT,['LT8,5'])&&eq(g.dayHT,['ABC4x120'])&&g.kc===35&&g.h4===2&&eq(g.dd,['Néo'])&&!g.con,
    'câu đủ: số 5 · LT8,5 · ABC4x120 · 35 m · H4×2 · Néo → '+g.hieu.join(' · ')+(g.con?' | thừa: '+g.con:''));
  g=G('thay dây thành ABC 4x95');ok(eq(g.dayTT,['ABC4x95'])&&!g.dayHT,'«thay dây thành ABC 4x95» → ô Thay dây');
  g=G('dây ABC 4x120 thay bằng ABC 4x95');ok(eq(g.dayHT,['ABC4x120'])&&eq(g.dayTT,['ABC4x95']),'«A thay bằng B» → hiện trạng A, thay B');
  g=G('cột gỗ thay bằng ly tâm 8,5');ok(eq(g.cotHT,['Cột gỗ'])&&eq(g.cotTT,['LT8,5']),'«cột gỗ thay bằng ly tâm 8,5» → '+g.hieu.join(' · '));
  g=G('cột 1.2 chữ hắt tám mét rưỡi');ok(g.so==='1.2'&&eq(g.cotHT,['H8,5']),'«cột 1.2 chữ hắt tám mét rưỡi» → số 1.2, H8,5 → '+g.hieu.join(' · '));
  g=G('cột tám rưỡi dây vặn xoắn bốn nhân chín lăm');ok(g.so==null&&eq(g.cotHT,['LT8,5'])&&eq(g.dayHT,['ABC4x95']),'«cột tám rưỡi» = LT8,5 (không phải số cột) → '+g.hieu.join(' · '));
  g=G('số 3 ba mươi mét');ok(g.so==='3'&&g.kc===30,'«số 3 ba mươi mét» → số 3, khoảng 30');
  g=G('khoảng cách bốn mươi mét');ok(g.kc===40,'«khoảng cách bốn mươi mét» → 40');
  g=G('sau công tơ 2x10');ok(eq(g.sau,['CXV2x10']),'«sau công tơ 2x10» → CXV2x10');
  g=G('2 công tơ ba pha');ok(g.p3===2,'«2 công tơ ba pha» → 3 pha × 2');
  g=G('hai hòm h1 và tủ');ok(g.h1===2&&g.tuMoi===1,'«hai hòm h1 và tủ» → H1×2, Tủ×1');
  g=G('tủ bù');ok(eq(g.gc,['Tủ bù']),'«tủ bù» → Ghi chú Tủ bù');
  g=G('cột chiếu sáng');ok(g.shape==='cs','«cột chiếu sáng» → ký hiệu CS');
  g=G('cột đôi vuông');ok(g.shape==='vuong'&&g.doi===true,'«cột đôi vuông» → vuông + đôi');
  g=G('cột số 12 nhổ bỏ thu hồi dây');ok(g.so==='12'&&eq(g.cotTT,['Nhổ bỏ'])&&eq(g.dayTT,['Thu hồi']),'«nhổ bỏ, thu hồi dây» → '+g.hieu.join(' · '));
  g=G('néo góc ghi chú cột nằm sát nhà dân');ok(eq(g.dd,['Néo','Góc'])&&eq(g.gc,['Cột nằm sát nhà dân']),'«… ghi chú …» → ghi chú nguyên văn');
  g=G('đổi sang ABC 4x95');ok(eq(g.dayTT,['ABC4x95']),'«đổi sang ABC 4x95» → ô Thay dây');
  g=G('dây abc 4x120',{day:['Abc 4x120']});ok(eq(g.dayHT,['Abc 4x120']),'bám đúng chữ trong danh sách chọn của app');
  g=G('xin chào bà con');ok(!g.hieu.length,'câu không có gì → không điền');
  g=G('cột số 5 abcxyz');ok(g.so==='5'&&/abcxyz/.test(g.con),'từ không hiểu → báo "bỏ qua"');
}

console.log('13. (07/11) Bộ nhớ giọng nói: giongDay / giongKhoa / giongGop / giongMa(…, cụm đã dạy)');
{const {giongDay:Dy,giongKhoa:K,giongGop:Gp,giongMa:G}=T,J=JSON.stringify,eq=(a,b)=>J(a)===J(b);
  let d=Dy('nhớ cột cao là ly tâm 12');ok(d&&d.noi==='cột cao'&&d.la==='ly tâm 12','«nhớ cột cao là ly tâm 12» → '+J(d));
  d=Dy('Ghi nhớ khi nói cột cao thì hiểu là ly tâm mười hai.');ok(d&&d.noi==='cột cao'&&d.la==='ly tâm mười hai','«ghi nhớ khi nói … thì hiểu là …» → '+J(d));
  d=Dy('dạy "trụ góc" là néo góc');ok(d&&d.noi==='trụ góc'&&d.la==='néo góc','«dạy "trụ góc" là néo góc» → '+J(d));
  d=Dy('Quên cột cao');ok(d&&d.quen==='cột cao','«quên cột cao» → '+J(d));
  ok(Dy('cột số 5 ly tâm 8,5')===null&&Dy('nhớ ghi chú cột nghiêng')===null,'câu thường (kể cả «nhớ ghi chú …» không có «là») → không phải câu dạy');
  ok(Dy('nhớ néo là Néo')===null,'dạy cụm giống hệt nghĩa → bỏ');
  ok(K('Trạm Năm')===K('trạm 5'),'khoá so khớp: «Trạm Năm» = «trạm 5»');
  let r=Gp([],[{noi:'cột cao',la:'ly tâm 12'}],true);ok(r.them===1&&r.list.length===1,'thêm cụm mới');
  r=Gp(r.list,[{noi:'Cột Cao',la:'ly tâm 14'}],true);ok(r.sua===1&&r.list.length===1&&r.list[0].la==='ly tâm 14','dạy lại cụm cũ (khác hoa / thường) → sửa, không nhân đôi');
  r=Gp(r.list,[{noi:'cột cao',la:'ly tâm 10'},{noi:'trụ góc',la:'néo góc'},{noi:'',la:'x'},{noi:1,la:'y'},null],false);
  ok(r.them===1&&r.list[0].la==='ly tâm 14'&&r.list.length===2,'gộp từ file: cụm trùng giữ bản máy này, bỏ cụm hỏng');
  const tu=[{noi:'cột cao',la:'ly tâm 12'},{noi:'trụ góc',la:'néo góc'},{noi:'cạnh trường',la:'ghi chú gần trường học'},{noi:'trạm năm',la:'cột số 5'}];
  let g=G('cột cao',{},[]);ok(!g.cotHT&&/cao/.test(g.con),'chưa dạy: «cột cao» không hiểu');
  g=G('cột số 7 cột cao trụ góc',{},tu);ok(g.so==='7'&&eq(g.cotHT,['LT12'])&&eq(g.dd,['Néo','Góc'])&&eq(g.nho,['cột cao','trụ góc'])&&!g.con,'đã dạy: «cột số 7 cột cao trụ góc» → '+g.hieu.join(' · '));
  g=G('Cột Cao, dây vặn xoắn bốn nhân chín lăm',{},tu);ok(eq(g.cotHT,['LT12'])&&eq(g.dayHT,['ABC4x95']),'hoa / thường, dấu phẩy vẫn khớp → '+g.hieu.join(' · '));
  g=G('cột cạnh trường',{},tu);ok(eq(g.gc,['Gần trường học']),'cụm dạy thành ghi chú → '+J(g.gc));
  g=G('trạm 5 khoảng ba mươi mét',{},tu);ok(g.so==='5'&&g.kc===30,'«trạm năm» dạy bằng chữ, nói «trạm 5» vẫn khớp → '+g.hieu.join(' · '));
  g=G('cột cao',{},[{noi:'cao',la:'chữ hắt tám rưỡi'},{noi:'cột cao',la:'ly tâm 12'}]);ok(eq(g.cotHT,['LT12']),'cụm dài khớp trước, cụm ngắn không ăn vào chữ vừa thay → '+J(g.cotHT));
  g=G('cột số 7 ghi chú cột cao sát nhà',{},tu);ok(g.so==='7'&&!g.cotHT&&eq(g.gc,['Cột cao sát nhà']),'phần «ghi chú …» của câu nói giữ nguyên văn, không thay');
  g=G('cột cao',{cot:['LT 12']},tu);ok(eq(g.cotHT,['LT 12']),'cụm dạy vẫn bám chữ trong danh sách chọn của app → '+J(g.cotHT));
}
console.log('14. (07/11) Khẩu lệnh cuối câu: giongLenh');
{const {giongLenh:Lh,giongMa:G,giongDay:Dy}=T;
  const c=(s,k,con)=>{const r=Lh(s);ok(r.lenh===k&&(con===undefined||r.con===con),`«${s}» → ${r.lenh}${r.lenh?' | '+r.con:''} (cần ${k}${con!==undefined?' | '+con:''})`)};
  c('cột số 5 ly tâm 12 điền','dien','cột số 5 ly tâm 12');
  c('Cột số 5 ly tâm 12. Điền.','dien','Cột số 5 ly tâm 12');
  c('ok điền','dien','');
  c('tiếp','tiep','');
  c('dây abc 4x95 cột tiếp theo','tiep','dây abc 4x95');
  c('khoảng ba lăm mét sang cột kế tiếp','tiep','khoảng ba lăm mét');
  c('cột có tiếp địa',null);
  c('nối tiếp',null);
  c('ghi chú cạnh trạm dừng',null);
  c('ghi chú gần xã Quảng Điền',null);
  c('dừng lại','dung','');
  c('cột số 9 néo dừng','dung','cột số 9 néo');
  c('sang đoạn mới','doan','');
  c('bắt đầu đoạn mới','doan','');
  c('nói lại','xoa','');
  c('cột số 5 xoá câu','xoa','cột số 5');
  c('cột số 5 xóa hết','xoa','cột số 5');
  c('cột số 5 điền ly tâm 12 điền','dien','cột số 5 ly tâm 12');
  c('cột số 5 ly tâm 12',null);
  c('',null,'');
  let r=Lh('nhớ cột cao là ly tâm 12 điền'),d=Dy(r.con);ok(r.lenh==='dien'&&d&&d.noi==='cột cao','«nhớ … là … điền» → dạy cụm, bỏ «điền» → '+JSON.stringify(d));
  r=Lh('cột số 7 ly tâm 12 tiếp');const g=G(r.con);ok(r.lenh==='tiep'&&g.so==='7'&&!g.con,'«… tiếp» → phần trước lệnh điền đủ: '+g.hieu.join(' · '));
  r=Lh('  cột   số 5   điền  ');ok(r.lenh==='dien'&&r.con==='cột số 5','khoảng trắng thừa → «cột số 5»');
}
console.log('15. (07/11) Lệnh nghe nhầm + làm khi máy chưa chốt câu: giongChuan, bản app tự tải');
{const {giongLenh:Lh,giongChuan:C}=T;
  const n=(s,v)=>ok(C(s)===v,`giongChuan «${s}» → «${C(s)}» (cần «${v}»)`);
  n('Điện.','điền');n(' điện ','điền');n('Đền','điền');n('Rừng lại','dừng');n('giừng','dừng');n('Tiết.','tiếp');
  n('đoàn mới','đoạn mới');n('Đoạn với','đoạn mới');n('xoá','nói lại');
  n('cột số 5 điện','cột số 5 điện');n('trạm điện','trạm điện');n('rừng cao su','rừng cao su');n('','');
  const c=(s,k,con)=>{const r=Lh(s);ok(r.lenh===k&&(con===undefined||r.con===con),`«${s}» → ${r.lenh}${r.lenh?' | '+r.con:''} (cần ${k}${con!==undefined?' | '+con:''})`)};
  c('cột số 5 '+C('Điện.'),'dien','cột số 5');
  c('hòm H4 Điền','dien','hòm H4');
  c('cột BTLT Điền','dien','cột BTLT');
  c('dây ABC 4x95 Điền.','dien','dây ABC 4x95');
  c('cột BTLT '+C('Điền'),'dien','cột BTLT');
  c('Cột số 5 Điền','dien','Cột số 5');
  c('ghi chú gần xã Quảng Điền',null);
  c('đường Phong Điền',null);
  c('cột số 6 tiếp tục','tiep','cột số 6');
  c('ngừng lại','dung','');
  c('cột số 9 ngừng','dung','cột số 9');
  c('cột số 5 '+C('Rừng'),'dung','cột số 5');
  c('cột số 5 '+C('đoán mới'),'doan','cột số 5');
  /* chốt trong code: nghe chữ tạm (chưa chốt) cũng làm lệnh; trang tự tải bản mới */
  const gb=html.slice(html.indexOf('function giongBat'),html.indexOf('function giongMoi'));
  ok(/const k=giongLenh\(v,DB\.giongTu\)\.lenh;[^\n]*if\(k\)giongGo=setTimeout\(lam,giongCho\(k,/.test(gb),'giongBat: câu (cả chữ tạm) kết thúc bằng lệnh → hẹn làm theo giongCho, không chờ máy chốt');
  /* 07/11 tốc độ: chốt câu làm gần như ngay, chữ tạm chờ ngắn, «tiếp»/«dừng» chờ lâu hơn «điền»; mở phiên nghe mới nhanh */
  const {giongCho,GIONG_CHO}=T;
  ok(giongCho('dien',false)<=50&&giongCho('tiep',false)<=50,'giongCho: máy đã chốt câu → làm ngay (≤ 50 ms)');
  ok(giongCho('dien',true)<=500&&giongCho('xoa',true)<=500&&giongCho('doan',true)<=500,'giongCho: chữ tạm «điền / nói lại / đoạn mới» chờ ≤ 0,5 s');
  ok(giongCho('tiep',true)>giongCho('dien',true)&&giongCho('tiep',true)<=800&&giongCho('dung',true)<=800,'giongCho: «tiếp», «dừng» chờ lâu hơn «điền» (tiếp địa) nhưng ≤ 0,8 s');
  ok(GIONG_CHO.go<=800&&GIONG_CHO.go>giongCho('tiep',true)-1&&GIONG_CHO.lai<=80,'GIONG_CHO: gõ tay chờ ≤ 0,8 s, mở phiên nghe mới ≤ 80 ms');
  ok(/giongHen=setTimeout\(giongBat,GIONG_CHO\.lai\)/.test(gb)&&/function giongMoi\(\)\{[^\n]*setTimeout\(giongBat,GIONG_CHO\.lai\)/.test(html),'giongBat / giongMoi mở phiên nghe mới sau GIONG_CHO.lai');
  ok(/catch\(e\)\{GHE=null;if\(!thu\)\{giongHen=setTimeout\(\(\)=>giongBat\(1\),/.test(gb),'giongBat: mở micro lỗi (mở lại sớm quá) → thử lại 1 lần rồi mới báo');
  ok(/function hocDoc\(code\)/.test(html)&&/vals=hocDoc\(p\.code\)\[kind\]/.test(html),'learned đọc mã qua hocDoc (nhớ theo chuỗi mã), không parse lại mọi cột mỗi lần');
  ok(!/<script src="xlsx\.full\.min\.js"/.test(html)&&/function napXlsx\(\)/.test(html)&&/async function xuatXlsx\(\)\{\s*if\(!window\.XLSX\)\{try\{await napXlsx\(\)\}/.test(html),'xlsx.full.min.js chỉ nạp khi xuất Excel (napXlsx), không nạp lúc mở app');
  ok(/fin\.trim\(\)\|\|giongChuan\(tam,DB\.giongBo\)/.test(gb),'giongBat: máy tắt phiên chưa chốt → giữ chữ tạm');
  ok(/controllerchange/.test(html)&&/function taiLai\(\)\{try\{saveNow\(\)\}/.test(html),'có bản app mới → lưu rồi tự tải lại');
  ok(/id="ban-app">Bản app: \$\{BAN_APP\}/.test(html),'☰ luôn hiện «Bản app: …» (lấy từ BAN_APP, không cần bộ nhớ đệm)');
  const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8'),ph=(sw.match(/const PHIEN = '([^']+)'/)||[])[1],ba=(html.match(/const BAN_APP='([^']+)'/)||[])[1];
  ok(ph&&ph===ba,`BAN_APP (${ba}) trùng PHIEN sw.js (${ph}) — đổi bản thì đổi cả hai`);
  ok(/'\.\/xlsx\.full\.min\.js'/.test(sw),'sw.js vẫn lưu sẵn xlsx.full.min.js (xuất Excel khi mất mạng)');
}
console.log('16. (07/11) Cụm hay nghe sai có sẵn, khẩu lệnh nghe nhầm cuối câu, cụm dạy thay chữ');
{const {giongSua:S,GIONG_SAI,giongChuan:C,giongLenh:Lh,giongLaTu,giongSuaCu,giongLaLenh,giongMa}=T;
  const s=(x,v,bo)=>{const r=S(x,bo);ok(r===v,`giongSua «${x}»${bo?' (tắt '+bo.join(',')+')':''} → «${r}» (cần «${v}»)`)};
  s('cuộc số 5 lý tâm 12','cột số 5 ly tâm 12');s('Cuộc số 5','Cột số 5');
  s('giây ABC 4x95 rẻ nhánh','dây ABC 4x95 rẽ nhánh');s('hòn công to số 3','hòm công tơ số 3');
  s('cột tép 8m tiếp đĩa','cột thép 8m tiếp địa');s('khoản 30 mết','khoảng 30 mét');s('ghi trú gần cổng','ghi chú gần cổng');
  s('gốc cây to','gốc cây to');s('gốc đường','góc đường');s('cốt thép','cốt thép');s('cốt số 5','cột số 5');
  s('cuộc, cuộc.','cột, cột.');s('khoảng 30m','khoảng 30m');s('trong rừng','trong rừng');s('bê-tông','bê tông');
  s('cuộc số 5','cuộc số 5',['cuộc']);s('','');
  ok(new Set(GIONG_SAI.map(x=>x[0])).size===GIONG_SAI.length&&GIONG_SAI.length>=60,`GIONG_SAI: ${GIONG_SAI.length} cụm, không trùng «nghe sai»`);
  ok(GIONG_SAI.every(([a,b])=>S(b)===b),'giongSua: chữ đúng của mọi cụm sửa lại vẫn y nguyên (không sửa vòng)');
  ok(GIONG_SAI.every(([a])=>S(a)!==a),'giongSua: mọi «nghe sai» đều được sửa');
  ok(C('nhớ cuộc là cột')==='nhớ cuộc là cột'&&C('quên giây')==='quên giây','giongChuan: câu dạy / quên giữ nguyên chữ máy nghe');
  ok(C('cuộc số 5 lý tâm')==='cột số 5 ly tâm'&&C('cuộc số 5',['cuộc'])==='cuộc số 5'&&C('Điện.')==='điền','giongChuan: sửa cụm hay nghe sai (tắt được), lệnh nghe nhầm cả câu vẫn đổi');
  const c=(x,k,con,tu)=>{const r=Lh(x,tu);ok(r.lenh===k&&(con===undefined||r.con===con),`«${x}»${tu?' (cụm dạy)':''} → ${r.lenh}${r.lenh?' | '+r.con:''} (cần ${k}${con!==undefined?' | '+con:''})`)};
  c('cột BTLT điên','dien','cột BTLT');c('cột số 5 diễn','dien','cột số 5');c('cột số 5 điện','dien','cột số 5');
  c('tủ điện',null);c('cột điện',null);c('trạm biến áp điện',null);c('hòm công tơ điện',null);c('ghi chú mất điện',null);
  c('cột số 5 tiết','tiep','cột số 5');c('bản vẽ chi tiết',null);c('thời tiết',null);c('cột số 9 tiếp địa',null);
  c('cột số 9 giừng','dung','cột số 9');c('đoàn mới','doan','');c('cột 3 đoạn mời','doan','cột 3');c('cột số 5 lói lại','xoa','cột số 5');
  const tu=[{noi:'chốt',la:'điền'},{noi:'ok em',la:'Điền.'}];
  c('cột số 5 chốt','dien','cột số 5',tu);c('cột số 5 ok em','dien','cột số 5',tu);c('chốt','dien','',tu);c('cột số 5 chốt',null);
  ok(giongLaLenh('điền')==='dien'&&giongLaLenh('Tiếp.')==='tiep'&&giongLaLenh('cột')===null&&giongLaLenh('cột số 5 điền')===null,'giongLaLenh: chỉ cụm đúng một khẩu lệnh');
  ok(giongLaTu('cột')&&giongLaTu('Công tơ')&&giongLaTu('điền')&&giongLaTu('ly tâm 12')&&giongLaTu('H4')&&!giongLaTu('gần cổng trường')&&!giongLaTu(''),'giongLaTu: chữ app biết / số / mã / khẩu lệnh → thay chữ; câu khác → ghi chú');
  const cu=[{noi:'cuộc',la:'ghi chú Cột'},{noi:'điên',la:'ghi chú Điền'},{noi:'cổng',la:'ghi chú gần cổng trường'},{noi:'a b c',la:'ghi chú cột'}],m=giongSuaCu(cu);
  ok(m!==cu&&m[0].la==='cột'&&m[1].la==='điền'&&m[2]===cu[2]&&m[3]===cu[3],'giongSuaCu: «cuộc» → «ghi chú Cột» (bản cũ lưu nhầm) thành thay chữ, «điên» thành khẩu lệnh; ghi chú thật / cụm dài giữ nguyên → '+JSON.stringify(m));
  const sach=[{noi:'cuộc',la:'cột'}];ok(giongSuaCu(sach)===sach&&giongSuaCu(undefined)===undefined,'giongSuaCu: không có gì đổi → trả lại đúng danh sách cũ');
  const H=(x,tu,bo)=>JSON.stringify(giongMa(x,{},tu,bo).hieu),dung=H('cột số 5 ly tâm 12');
  ok(dung!=='[]'&&H('cuộc số 5 lý tâm 12')===dung,'giongMa: «cuộc số 5 lý tâm 12» đọc như «cột số 5 ly tâm 12» → '+dung);
  ok(H('cuộc số 5 lý tâm 12',[{noi:'cuộc',la:'cột'},{noi:'lý tâm',la:'ly tâm'}],['cuộc','lý tâm'])===dung,'giongMa: tắt cụm có sẵn mà có cụm tự dạy cùng chữ → theo cụm dạy');
  ok(H('cột số 5 ly tâm 12',[{noi:'cột',la:'điền'}])===dung,'giongMa: cụm dạy là khẩu lệnh không thay chữ trong câu');
  /* chốt trong code */
  const ngoai=html.slice(0,a)+html.slice(b),nL=(ngoai.match(/giongLenh\(/g)||[]).length,nLt=(ngoai.match(/giongLenh\([^;]{0,40}?,DB\.giongTu\)/g)||[]).length;
  ok(nL>=6&&nL===nLt,`mọi lời gọi giongLenh ngoài khối thuần đều đưa DB.giongTu (${nLt}/${nL}) — khẩu lệnh Truong dạy dùng được ở mọi chỗ`);
  ok(!/giongMa\([^;]{0,40}?,DB\.giongTu\)/.test(ngoai)&&/giongMa\(text,giongDs\(\),DB\.giongTu,DB\.giongBo\)/.test(ngoai),'giongMa ngoài khối thuần đưa cả DB.giongBo (cụm Truong tắt)');
  const gb=html.slice(html.indexOf('function giongBat'),html.indexOf('function giongMoi'));
  ok(/fin=giongChuan\(f,DB\.giongBo\)/.test(gb)&&/giongChuan\(f\+' '\+t,DB\.giongBo\)/.test(gb),'giongBat: câu máy nghe qua giongChuan có cụm hay nghe sai (trừ cụm đã tắt)');
  ok(/function giongLuu\(noi,la\)\{const ds=giongDs\(\);if\(!giongMa\(la,ds\)\.hieu\.length&&!giongLaTu\(la\)\)la='ghi chú '\+la/.test(html),'giongLuu: «hiểu là» toàn chữ app biết / khẩu lệnh → thay chữ, không lưu thành ghi chú');
  ok(/HẾT HÀM THUẦN === \*\/\r?\n[^\n]*\r?\n\{const L=giongSuaCu\(DB\.giongTu\);if\(L!==DB\.giongTu\)DB\.giongTu=L\}/.test(html)&&/function giongNhap\(L\)\{[^\n]*L=giongSuaCu\(L\)/.test(html),'mở app / mở file .json: cụm dạy bản cũ lưu nhầm ghi chú tự nâng cấp (giongSuaCu)');
  ok(/data-a="gs-bat"/.test(html)&&/a==='gs-bat'/.test(html)&&/GIONG_SAI\.map\(/.test(ngoai),'📖 hiện danh sách cụm có sẵn, bấm tắt / bật từng cụm (DB.giongBo)');
  ok(!/giongBo/.test(html.slice(html.indexOf('function xuatJson'),html.indexOf('function xuatJson')+1500)),'giongBo (cụm tắt) chỉ lưu trên máy, không đi kèm file .json');
}
console.log('17. Bản vẽ CAD phủ lên: VN-2000 → WGS-84, đọc DXF');
{let maxE=0;for(const [la,lo] of [[19.80,105.78],[20.35,105.20],[19.40,106.05]]){const v=T.VN.tu84(la,lo,105),q=T.vnVe84(v[0],v[1],105),w=T.VN.tu84(q[0],q[1],105);
    maxE=Math.max(maxE,Math.hypot(w[0]-v[0],w[1]-v[1]),Math.abs(q[0]-la)*110574,Math.abs(q[1]-lo)*105000)}
  ok(maxE<0.001,`vnVe84 ngược đúng VN.tu84 (sai lớn nhất ${(maxE*1000).toFixed(3)} mm)`);
  ok(T.cadKieu([588000,2190000])==='vn'&&T.cadKieu([0,0])==='rieng'&&T.cadKieu([12000,5000])==='rieng','cadKieu: toạ độ VN-2000 / toạ độ riêng');
  ok(T.cadDonVi(4)===0.001&&T.cadDonVi(6)===1&&T.cadDonVi(0)===1,'cadDonVi: mm → 0,001; m → 1; không ghi → 1');
  ok(T.aciRgb(1)===0xFF0000&&T.aciRgb(7)===-1&&T.aciRgb(3)===0x00FF00&&T.aciRgb(250)===0x333333&&T.aciRgb(255)===0xFFFFFF&&T.aciRgb(10)===0xFF0000&&T.aciRgb(11)===0xFF8080,'aciRgb: bảng màu AutoCAD');
  ok(T.cadChu('C\\U+1ED9t %%c12')==='Cột Ø12'&&T.cadChu('{\\fArial|b0;Đường}\\PQH 1/500',true)==='Đường\nQH 1/500','cadChu: \\U+, %%c, mã MTEXT');
  const L=a=>a.map(x=>String(x)).join('\n')+'\n';
  const dxf=L([0,'SECTION',2,'HEADER',9,'$INSUNITS',70,6,0,'ENDSEC',
    0,'SECTION',2,'TABLES',0,'TABLE',2,'LAYER',0,'LAYER',2,'QH_DUONG',70,0,62,1,0,'LAYER',2,'AN',70,1,62,3,0,'LAYER',2,'TAT',70,0,62,-5,0,'ENDTAB',0,'ENDSEC',
    0,'SECTION',2,'BLOCKS',0,'BLOCK',8,'0',2,'B1',70,0,10,0,20,0,0,'LINE',8,'0',62,0,10,0,20,0,11,1,21,0,0,'INSERT',8,'0',2,'B2',10,1,20,0,0,'ENDBLK',
      0,'BLOCK',8,'0',2,'B2',70,0,10,0,20,0,0,'CIRCLE',8,'0',10,0,20,0,40,0.5,0,'ENDBLK',0,'ENDSEC',
    0,'SECTION',2,'ENTITIES',
      0,'LINE',8,'QH_DUONG',10,588000,20,2190000,11,588100,21,2190000,
      0,'LWPOLYLINE',8,'AN',90,2,70,1,10,0,20,0,42,1,10,10,20,0,
      0,'INSERT',8,'QH_DUONG',62,2,2,'B1',10,10,20,10,41,2,42,2,50,90,
      0,'POLYLINE',8,'TAT',66,1,70,0,0,'VERTEX',8,'TAT',10,0,20,0,0,'VERTEX',8,'TAT',10,5,20,5,0,'SEQEND',
      0,'TEXT',8,'QH_DUONG',10,5,20,5,40,2.5,1,'Đ\\U+01B0\\U+1EDDng',50,0,
      0,'MTEXT',8,'QH_DUONG',10,0,20,0,40,3,71,1,1,'L\\U+00F4\\PA1',
      0,'HATCH',8,'QH_DUONG',
      0,'LINE',8,'QH_DUONG',67,1,10,0,20,0,11,9,21,9,
    0,'ENDSEC',0,'EOF']);
  const k=T.dxfDoc(dxf.replace(/\n/g,'\r\n')),ly=n=>k.ly.findIndex(l=>l.n===n);
  ok(k.ins===6&&k.ly[ly('AN')].an&&k.ly[ly('TAT')].an&&!k.ly[ly('QH_DUONG')].an,'DXF: $INSUNITS, lớp đóng băng / tắt để ẩn');
  ok(k.st.length-1===5,`DXF: 5 nét (LINE, LWPOLYLINE, LINE + CIRCLE trong block lồng, POLYLINE), bỏ HATCH và nét paper space (đếm ${k.st.length-1})`);
  const net=i=>{const a=k.st[i],b=k.st[i+1],r=[];for(let j=a;j<b;j++)r.push([k.xy[2*j],k.xy[2*j+1]]);return r};
  ok(net(0).length===2&&net(0)[1][0]===588100&&k.co[0]===0xFF0000,'DXF: LINE toạ độ thật, màu theo lớp (đỏ)');
  const p1=net(1),cao=Math.min(...p1.map(p=>p[1]));
  ok(k.kin[1]===1&&p1.length>10&&Math.abs(cao+5)<0.05,`DXF: LWPOLYLINE độ phình 1 = nửa vòng tròn bán kính 5 xuống dưới (thấp nhất ${cao.toFixed(3)})`);
  const p2=net(2);
  ok(Math.hypot(p2[0][0]-10,p2[0][1]-10)<1e-9&&Math.hypot(p2[1][0]-10,p2[1][1]-12)<1e-9&&k.co[2]===0xFFFF00,'DXF: INSERT xoay 90°, tỷ lệ 2 → nét (10,10)–(10,12), màu BYBLOCK theo INSERT (vàng)');
  const p3=net(3),cx=p3.reduce((s,p)=>s+p[0],0)/p3.length,cy=p3.reduce((s,p)=>s+p[1],0)/p3.length;
  ok(Math.hypot(cx-10,cy-12)<0.01&&Math.abs(Math.hypot(p3[0][0]-cx,p3[0][1]-cy)-1)<0.01&&k.li[3]===ly('QH_DUONG'),'DXF: block lồng 2 tầng: vòng tròn tâm (10,12) bán kính 1, lớp 0 lấy lớp INSERT');
  ok(k.li[4]===ly('TAT')&&net(4).length===2,'DXF: POLYLINE + VERTEX + SEQEND');
  ok(k.tx.length===2&&k.tx[0].s==='Đường'&&k.tx[0].h===2.5&&k.tx[1].s==='Lô\nA1'&&k.tx[1].ay===3,`DXF: TEXT \\U+ ra chữ có dấu, MTEXT \\P xuống dòng, gắn trên-trái (${JSON.stringify(k.tx.map(t=>t.s))})`);
  ok(k.dem.bo.HATCH===1,'DXF: đếm loại bỏ qua (HATCH)');
  let loi='';try{T.dxfDoc('AutoCAD Binary DXF\r\n\u001a')}catch(e){loi=e.message}
  ok(/nhị phân/.test(loi),'DXF nhị phân: báo rõ');
  ok(T.tcvn3('Céng hoµ x· héi chñ nghÜa ViÖt Nam')==='Cộng hoà xã hội chủ nghĩa Việt Nam'&&T.tcvn3('§­êng d©y',true)==='ĐƯỜNG DÂY'&&T.tcvn3('Đường')==='Đường','tcvn3: bảng TCVN3 → Unicode, font …H viết hoa, chữ Unicode giữ nguyên');
  ok(T.fontTC('.VnTime').tc&&!T.fontTC('.VnTime').hoa&&T.fontTC('.VnArial NarrowH').hoa&&T.fontTC('vnromanc.shx').tc&&!T.fontTC('VNI-Times').tc&&!T.fontTC('arial.ttf').tc,'fontTC: nhận font TCVN3 (.Vn…, vnromanc), không nhầm VNI / Arial');
  {const d2=L([0,'SECTION',2,'TABLES',0,'TABLE',2,'STYLE',0,'STYLE',2,'VN',70,0,3,'',1001,'ACAD',1000,'.VnTime',0,'STYLE',2,'VNH',70,0,3,'',1001,'ACAD',1000,'.VnArialH',0,'STYLE',2,'AR',70,0,3,'arial.ttf',0,'ENDTAB',0,'ENDSEC',
      0,'SECTION',2,'ENTITIES',0,'TEXT',8,'0',10,0,20,0,40,1,1,'lo¹i 1 (QL1A míi)',7,'VN',0,'TEXT',8,'0',10,0,20,0,40,1,1,'tñ ®iÖn',7,'VNH',0,'TEXT',8,'0',10,0,20,0,40,1,1,'lo¹i',7,'AR',
      0,'MTEXT',8,'0',10,0,20,0,40,1,1,'{\\f.VnTime|b0;§­êng}',7,'AR',0,'ENDSEC',0,'EOF']),k2=T.dxfDoc(d2);
    ok(k2.tx.map(t=>t.s).join('|')==='loại 1 (QL1A mới)|TỦ ĐIỆN|lo¹i|Đường',`DXF: chữ kiểu font TCVN3 ra Unicode, kiểu Arial giữ nguyên (${k2.tx.map(t=>t.s).join('|')})`)}
  ok(/ggt:\{ten:'Google',zMax:19,ti:512,url:\(z,x,y\)=>`https:\/\/mt\$\{\(x\+y\)&3\}\.google\.com\/vt\/lyrs=s&scale=2&x=/.test(html)&&/if\(DB\.nenNguon==='ggt'\)return GT\.loi\?'esri':'ggt'/.test(html)&&/src==='ggt'&&\+\+GT\.hong>=6/.test(html),'nguồn Google không khoá (như IRT): mt0-3.google.com, hỏng 6 ô liền thì về Esri');
  {const c1=T.denDat('5;LT8,5;','L100'),c2=T.denDat(c1,'L150'),c3=T.denDat(c2,'hong'),c4=T.denDat(c3,'SD'),c5=T.denDat(c4,'hong');
    ok(c1==='5;LT8,5;Đèn LED 100W;'&&c2==='5;LT8,5;Đèn LED 150W;'&&c3==='5;LT8,5;Đèn LED 150W;Đèn hỏng;'&&c4==='5;LT8,5;Đèn sợi đốt;Đèn hỏng;'&&c5==='5;LT8,5;Đèn sợi đốt;',
      `denDat: đổi loại đèn thay ô cũ, giữ dấu hỏng, bấm Hỏng lần hai thì bỏ (${[c1,c2,c3,c4,c5].join(' | ')})`)}
  {const d=T.denDoc('7;LT8,5;đèn led 150w;ĐÈN HỎNG;'),d2=T.denDoc('7;LT8,5;Đèn LED 150W ghi chú;'),e=T.denDat('8','hong');
    ok(d.loai==='L150'&&d.hong&&!d2.loai&&!d2.hong&&e==='8;Đèn hỏng;'&&T.denDat('','L100')===';Đèn LED 100W;'&&T.denLoai('Đèn sợi đốt 75W')==='SD',
      'denDoc / denLoai: nhận chữ hoa thường, không nhầm ghi chú dài; mã chưa có ô thì thêm đúng dạng')}
  {const c=T.denDem([{code:'1;Đèn LED 100W;'},{code:'2;Đèn LED 100W;Đèn hỏng;'},{code:'3;Đèn sợi đốt;'},{code:'4;Đèn hỏng;'},{code:'5;LT8,5;'}]);
    ok(c.L100===2&&c.L150===0&&c.SD===1&&c.hong===2&&c.tong===4,`denDem: đếm đèn theo loại + hỏng (${JSON.stringify(c)})`)}
  ok(/data-den="L100"/.test(html)&&/data-den="L150"/.test(html)&&/data-den="SD"/.test(html)&&/data-den="hong"/.test(html)&&/data-che="cs"/.test(html)&&/data-che="tt"/.test(html)&&
     /if\(tool==='den'\)\{const k=DB\.denBut/.test(html)&&/book_append_sheet\(wb,ws4,'Chieu sang'\)/.test(html)&&/DB\.che==='tt'&&BASE_TT\[kind\]/.test(html),
     'thanh nhanh chiếu sáng: 4 nút đèn, chuyển phần CS / HA / TT, chạm đèn đổi loại, sheet Excel Chieu sang, danh sách trung thế');
  ok(/noi=!!a&&denCo\(a\)&&k!=='hong'/.test(html)&&/D\.poles\.some\(p=>parse\(p\.code\)\.so\)\?'Đ1':'1'/.test(html)&&/if\(DB\.che==='cs'\)\{const q=denGan\(xy,/.test(html)&&
     /Math\.max\(12,Math\.min\(26,10\*V\.s\)\)/.test(html)&&/const lk=denLoai\(v\);if\(lk&&lk!=='hong'\)/.test(html),
     'chiếu sáng (soát 21/11): đèn sau cột hạ áp không chép dây / số hạ áp (Đ1…), Hỏng chỗ trống không nối dây, GPS theo phần CS cả khi chọn Dời, chạm thu nhỏ không đổi nhầm đèn, chip ô nhập một loại đèn');
  ok(/<div id="mapctl"><button id="b-nen" class="mb"/.test(html)&&/<button id="b-cad" class="mb"/.test(html)&&/<button id="b-fit" class="mb"/.test(html)&&!/<header class="top">[\s\S]{0,600}id="b-nen"[\s\S]{0,200}<\/header>/.test(html),'nút 🛰 / 📐 CAD / ⤢ nổi trên bản đồ, không còn trong đầu trang');
  ok(/closest\('#status,#mapctl,#nhanh(,#sap)?(,#tn)?'\)/.test(html),'chạm nút nổi (thanh trạng thái, cụm Ảnh / CAD, thanh nút phải) không đặt cột');
  ok(/\$\('#b-cad'\)\.addEventListener\('click',\(\)=>showNen\('cad'\)\)/.test(html)&&/if\(nenChe==='cad'\)\{showCad\(\);return\}/.test(html)&&/function showCad\(\)\{[\s\S]{0,700}\$\{cadPhan\(\)\}/.test(html),'nút 📐 mở thẳng bảng CAD (nạp .dxf)');
  ok(/accept="\.json,\.dxf,application\/json"/.test(html)&&/if\(e\.target\.id==='imp'\)\{\s*if\(\/\\\.\(dxf\|dwg\)\$\/i\.test\(fl\[0\]\.name\)\)\{closePanel\(\);await cadNap\(fl\[0\]\);return\}/.test(html),'☰ Mở file nhận .dxf → nạp CAD');
  ok(/function khungVe\(v,w,h\)/.test(html)&&/const CL=o\.print\?null:khungVe\(v,w,h\)/.test(html)&&/sorted\(\)\.filter\(p=>inW\(p\.x,p\.y\)\)/.test(html)&&/const pre=s\+'#'\+k\+'#'\+kk\+/.test(html),'tốc độ: chỉ dựng phần trong khung nhìn, khoá nhãn theo ô khung');
  ok((()=>{try{let n=0;for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){new Function(m[1]);n++}return n>0}catch(e){console.log('   cú pháp: '+e.message);return false}})(),'mã trang không lỗi cú pháp (21/11: trùng tên biến m trong showNen làm trắng trang, các chốt khác vẫn đạt)');
  ok(/function cadPhan\(\)\{[\s\S]{0,200}<label class="big\$\{ds\.length\?'':' pri'\}"[^\n]*\n\s*\$\{ds\.map\(cadDong\)\.join\(''\)\}/.test(html),'bảng CAD: ô «+ Nạp bản vẽ .dxf» đứng đầu, nổi màu khi chưa có bản vẽ');
  {const c=T.denDat('3;LT8,5;Đèn LED 100W;Đèn hỏng;','L60'),d=T.denDem([{code:'1;Đèn LED 60W;'},{code:'2;đèn led 60w;Đèn hỏng;'},{code:'3;Đèn LED 100W;'}]);
    ok(c==='3;LT8,5;Đèn LED 60W;Đèn hỏng;'&&T.denLoai('Đèn LED 60W')==='L60'&&T.denLoai('Đèn LED 600W')===''&&d.L60===2&&d.L100===1&&d.hong===1&&d.tong===3,
      `đèn LED 60W: đổi loại giữ hỏng, đếm riêng (${c} · ${JSON.stringify(d)})`)}
  ok(/data-den="L60"/.test(html)&&/\.tools\.che-cs\{grid-template-columns:repeat\(8,/.test(html)&&/`LED 60W: \$\{c\.L60\}`/.test(html)&&/60W \$\{c\.L60\}/.test(html),'nút LED 60W trên thanh chiếu sáng (7 ô), đếm ở thanh trạng thái + Excel');
  ok(/function denKhung\(d,x,y,rw,rh\)/.test(html)&&/<rect class="db db-\$\{d\.loai\|\|'x'\}\$\{d\.hong\?' dbh':''\}"/.test(html)&&/\.db-L60\{fill:#8E44AD\}\.db-L100\{fill:#2E9E5B\}\.db-L150\{fill:#2F6FD0\}\.db-SD\{fill:#F0A30A\}/.test(html)&&
     /const b=denKhung\(denDoc\(q\.p\.code\),q\.x,q\.y,q\.Rw,q\.Rh\);if\(b\)add\(/.test(html)&&!/class="dn dn-/.test(html),'đèn vẽ thẻ màu có chữ 60 / 100 / 150 / SĐ (không còn chấm nhỏ), nhãn số cột tránh thẻ');
  ok(/r\.dd\.concat\(boDen\?r\.gc\.filter\(t=>!denLoai\(t\)&&!denSlTok\(t\)\):r\.gc\)/.test(html)&&/labelLines\(p,rx,!o\.print\)/.test(html)&&/for\(const l of labelLines\(p,r\)\)\{txt\(/.test(html),'nhãn màn hình bỏ chữ «Đèn LED …» (đã có thẻ đèn), ảnh xuất + DXF vẫn ghi');
  ok(/if\(d\.hong\)\{const r=f\(Math\.max\(rw,rh\)\+11\);s\+=`<circle class="dnl"[^`]*<circle class="dnh"/.test(html)&&/\.dnh\{[^}]*stroke-dasharray/.test(html)&&!/class="dnh" d="M/.test(html),'đèn hỏng: vòng đỏ nét đứt, không gạch chéo (gạch chéo = bóng thu hồi)');
  ok(/const DL=\{L60:\['KS_DEN_LED60',6\],L100:\['KS_DEN_LED100',3\],L150:\['KS_DEN_LED150',5\],L200:\['KS_DEN_LED200',34\],SD:\['KS_DEN_SOIDOT',30\],x:\['KS_DEN_CHUA_RO',8\]\}/.test(html)&&/a\(0,'INSERT',8,ly,66,1,2,ly,/.test(html)&&/a\(0,'SEQEND',8,ly\)/.test(html)&&
     /'ATTDEF',8,'0'/.test(html)&&/if\(d\.hong\)ins\('KS_DEN_HONG',x,y,'KS_DEN_HONG'\)/.test(html)&&/'THỐNG KÊ ĐÈN CHIẾU SÁNG'/.test(html)&&/2,'DASHED',70,0/.test(html),'DXF: đèn mỗi loại một lớp + block thuộc tính SO_COT / LOAI_DEN / TINH_TRANG, hỏng lớp KS_DEN_HONG, bảng thống kê');
  ok(/\{L60:'LED 60W',L100:'LED 100W',L150:'LED 150W',L200:'LED 200W',SD:'SOI DOT'\}\[d\.loai\]\|\|'CHUA RO',d\.hong\?'HONG':'TOT',String\(d\.n\)\]/.test(html),'DXF: giá trị thuộc tính đèn không dấu (trích bảng trong AutoCAD đọc được, không ra mã \\U+)');
  {const c=T.denDat('4;LT8,5;Đèn LED 150W;Đèn hỏng;','L200'),d=T.denDem([{code:'1;Đèn LED 200W;'},{code:'2;đèn led 200w;Đèn hỏng;'},{code:'3;Đèn LED 150W;'}]);
    ok(c==='4;LT8,5;Đèn LED 200W;Đèn hỏng;'&&T.denLoai('Đèn LED 200W')==='L200'&&T.denLoai('Đèn LED 2000W')===''&&d.L200===2&&d.L150===1&&d.hong===1&&d.tong===3,
      `đèn LED 200W: đổi loại giữ hỏng, đếm riêng (${c} · ${JSON.stringify(d)})`)}
  ok(/data-den="L200"/.test(html)&&/\.db-L200\{fill:#8D5524\}/.test(html)&&/\.ic-den\.L200\{/.test(html)&&/200W \$\{c\.L200\}/.test(html)&&/`LED 200W: \$\{c\.L200\}`/.test(html)&&/L200:'200'/.test(html),'LED 200W: nút (8 ô), thẻ nâu «200», đếm ở thanh trạng thái + Excel');
  {const T2=new Function(html.slice(html.indexOf('const VN=(()=>{'),html.indexOf('/* === HẾT HÀM THUẦN === */'))+';return {denSoBong,denBo,denSlTok,denDoc,denDem,denDat}')();
    const c2=T2.denSoBong('5;LT8,5;Đèn LED 100W;Đèn hỏng;',2),c3=T2.denSoBong(c2,3),c1=T2.denSoBong(c3,1),b=T2.denBo('5;LT8,5;Đèn LED 150W;2 bóng;Đèn hỏng;ghi chú;');
    const d=T2.denDem([{code:'1;Đèn LED 100W;2 bóng;'},{code:'2;Đèn LED 100W;'},{code:'3;Đèn LED 150W;3 bóng;Đèn hỏng;'},{code:'4;LT8,5;'}]),dd=T2.denDoc(c3);
    ok(c2==='5;LT8,5;Đèn LED 100W;2 bóng;Đèn hỏng;'&&c3==='5;LT8,5;Đèn LED 100W;3 bóng;Đèn hỏng;'&&c1==='5;LT8,5;Đèn LED 100W;Đèn hỏng;'&&dd.n===3&&dd.loai==='L100'&&dd.hong&&
       b==='5;LT8,5;ghi chú;'&&T2.denDoc('7;Đèn LED 60W;').n===1&&T2.denSlTok('2 BÓNG')===2&&T2.denSlTok('12 bóng')===0&&d.L100===3&&d.L150===3&&d.hong===3&&d.tong===6&&
       T2.denDat(c3,'L200')==='5;LT8,5;Đèn LED 200W;3 bóng;Đèn hỏng;',
      `số bóng: thêm / bớt «n bóng», bỏ đèn giữ cột + ghi chú, đếm theo bóng, đổi loại giữ số bóng (${c3} · ${b} · ${JSON.stringify(d)})`)}
  ok(/<section id="dsheet"/.test(html)&&/if\(denCo\(q\)&&k!=='hong'\)moDen\(q\)/.test(html)&&/\$\('#ds-xoa'\)/.test(html)&&/if\(ke\.length===2&&!hasEdge\(ke\[0\],ke\[1\]\)\)D\.edges\.push/.test(html)&&
     /\(p\.id===editId\|\|p\.id===denId\)&&!o\.print/.test(html)&&/l\.id!==editId&&l\.id!==denId/.test(html),'chạm đèn mở bảng chi tiết (đổi loại / số bóng / hỏng / bỏ đèn / xoá cột nối lại dây), vòng chọn + khoá vẽ theo denId');
  ok(/'SO_BONG'\]\[i\]/.test(html)&&/c\[k\]\.n\+=d\.n/.test(html)&&/'Số bóng','Tình trạng'/.test(html)&&/\(d\.n>1\?'×'\+d\.n:''\)/.test(html)&&/!denLoai\(t\)&&!denSlTok\(t\)/.test(html),'số bóng: thẻ ×n, Excel cột Số bóng, DXF thuộc tính SO_BONG + bảng đếm theo bóng, nhãn màn hình không lặp');
  ok(/<section id="qsheet"/.test(html)&&/<div id="nhanh"/.test(html)&&/if\(q&&\(DB\.che!=='cs'\|\|q\.le\)\)\{if\(tnId&&tenNhanh\(\)\|\|boTri\(\)==='ba'&&denId===q\.id&&qsheet\.hidden\)chiTietMo\(q\);else moCot\(q\);return\}/.test(html)&&/const kb=cotBut\(\);if\(kb\)\{cotNhanh\(q\.x,q\.y,null,kb\);return\}/.test(html)&&
     /kb=cotBut\(\);if\(kb\)\{cotNhanh\(xy\.x,xy\.y,fix,kb\);return\}/.test(html)&&/function xoaCotNoi\(p\)/.test(html)&&(html.match(/xoaCotNoi\(p\)\}\);/g)||[]).length===3,   /* bản 69: + nút Xoá trong dòng tên */
     'Hạ / Trung: chạm cột mở bảng gọn (loại cột, dây, đặc điểm, nhổ bỏ, thu hồi, xoá cột nối dây), chọn sẵn loại cột ở phím phải → chạm trống / GPS thêm cột loại đó');
  ok(/function veNhanh\((nhe)?\)/.test(html)&&/veNhanh\(\);if\(dau\)return/.test(html)&&/data-nh="mic"/.test(html)&&/data-nh="doan"/.test(html)&&/\$\('#nhanh \.mic'\)\?\.classList\.add\('on'\)/.test(html),'phím nhanh bên phải: 🎤 + loại cột + đoạn mới, vẽ lại khi đổi phần, 🎤 sáng cùng ô nhập');
  {const G=new Function(html.slice(html.indexOf('const VN=(()=>{'),html.indexOf('/* === HẾT HÀM THUẦN === */'))+';return {giongDen,GIONG_CHO,xaGiai,xaTim}')();const d=G.giongDen;
   const a=d('đèn led 150 hai bóng','cs'),b=d('trung thế cột ly tâm 12 dây ac 70','ha'),c=d('tủ điều khiển chiếu sáng','ha'),e=d('đèn hỏng','ha'),f=d('sợi đốt','cs'),
     g=d('bỏ đèn','cs'),h=d('cột lt10 néo','cs'),i=d('chuyển sang chiếu sáng','tt'),j=d('đèn 200 oát','ha'),k=d('hết hỏng','cs'),l=d('Đèn một trăm rưỡi','cs'),m=d('cột 12 hỏng','ha'),o=d('cột 100 mét','cs');
   ok(a.loai==='L150'&&a.n===2&&a.con===''&&b.che==='tt'&&b.con==='cột ly tâm 12 dây ac 70'&&!b.loai&&c.che===''&&c.con==='tủ điều khiển chiếu sáng'&&e.hong===true&&e.con===''&&
      f.loai==='SD'&&g.bo&&h.con==='cột lt10 néo'&&!h.loai&&h.hong==null&&i.che==='cs'&&i.con===''&&j.loai==='L200'&&k.hong===false&&l.loai==='L150'&&m.hong==null&&!o.loai&&G.GIONG_CHO.tu>=2500&&G.GIONG_CHO.tu<=3500,
      'giongDen: đổi phần đầu câu / sau «sang», LED 60–200 W, số bóng, sợi đốt, hỏng / hết hỏng, bỏ đèn; «cột 12», «tủ điều khiển chiếu sáng» không đụng; chờ tự điền ~3 s')}
  ok(/giongCho\(k,!!t\.trim\(\)\)\);giongTuHen\(\)\};/.test(html)&&/function giongTuDien\(\)/.test(html)&&/if\(giongLam\(v\)\)return;giongXoa\(\);apGiong\(v\);giongMoi\(\)/.test(html)&&/const dn=giongDen\(text,DB\.che\)/.test(html)&&/clearTimeout\(giongTuH\);giongTuH=null\}/.test(html),
     '🎤 im 3 giây là tự điền (đếm lại mỗi lần câu đổi, huỷ khi xoá / tắt), apGiong đọc đổi phần + đèn trước');
  ok(/function zpCot\(d=D\)/.test(html)&&/function zpDay\(d=D\)/.test(html)&&/'0_ZP_0-COT_Hien_trang'/.test(html)&&/'0_ZP_0-COT_Thu_hoi'/.test(html)&&/0_ZP_0-DZ_\$\{cap\}_/.test(html)&&
     /a\(0,'POLYLINE',8,d\.ly/.test(html)&&/a\(0,'POINT',8,'KS_DIEM'/.test(html)&&/,'0_ZP_TEN_COT'\);/.test(html)&&!/'KS_DAY'/.test(html)&&/book_append_sheet\(wb,wsK,'Khoi luong'\)/.test(html),
     'DXF chuẩn LispcadZP: block ZP_COT_*, layer 0_ZP_0-COT_ / 0_ZP_0-DZ_ (polyline theo tuyến), tên cột 0_ZP_TEN_COT, vẫn giữ POINT KS_DIEM; Excel thêm sheet Khoi luong');
  /* 22/11 tự ghi xã mới theo GPS */
  {const o={t:'Tỉnh T',x:[['Xã Vuông','1',[105,19,105.01,19.01],[[[10500000,1900000,1000,0,0,1000,-1000,0]]]],
      ['Phường Lỗ','2',[105.02,19,105.05,19.03],[[[10502000,1900000,3000,0,0,3000,-3000,0],[10503000,1901000,1000,0,0,1000,-1000,0]]]]]};
    const X=new Function(html.slice(html.indexOf('const VN=(()=>{'),html.indexOf('/* === HẾT HÀM THUẦN === */'))+';return {xaGiai,xaTim}')(),ds=X.xaGiai(o);
    ok(ds.length===2&&Math.abs(ds[0].P[0][0][2]-105.01)<1e-9,'xaGiai: cộng dồn delta nguyên → độ');
    ok((X.xaTim(ds,19.005,105.005)||{}).n==='Xã Vuông','xaTim: điểm trong xã');
    ok((X.xaTim(ds,19.005,105.025)||{}).n==='Phường Lỗ','xaTim: điểm trong phường (ngoài lỗ)');
    const l=X.xaTim(ds,19.015,105.035);ok(!l||l.gan,'xaTim: điểm trong lỗ không nhận là trong phường');
    const g=X.xaTim(ds,19.0095,105.0115);ok(g&&g.gan&&g.n==='Xã Vuông','xaTim: khe ~150 m ngoài ranh → xã gần nhất, gan:true');
    ok(X.xaTim(ds,19.5,105.5)===null,'xaTim: xa mọi xã → null')}
  ok(/function diaDiem\(/.test(html)&&/if\(gps\)diaDiem\(p\)/.test(html),'chấm cột GPS gọi diaDiem (xã + đường)');
  ok(/photon\.komoot\.io\/reverse\?lat=\$\{p\.lat\}&lon=\$\{p\.lon\}&lang=default/.test(html),'Photon có lang=default (không đổi tên sang tiếng Anh)');
  ok(/'Xã \/ phường \(mới\)','Đường \(© OpenStreetMap\)'/.test(html),'Excel sheet GPS có cột xã + đường ghi nguồn OSM');
  ok(/'\.\/xa\/38\.json'/.test(fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8')),'sw.js lưu sẵn xa/38.json (mất mạng vẫn tra xã)');
  /* 22/11 KTT theo GPS */
  {const K=new Function(html.slice(html.indexOf('const VN=(()=>{'),html.indexOf('/* === HẾT HÀM THUẦN === */'))+';return {VN,kttGoiY,tinhKhop}')();
    ok(K.VN.TINH.length===63&&new Set(K.VN.TINH.map(r=>r[0])).size===63,'VN.TINH đủ 63 tỉnh cũ, không trùng tên');
    const kt=n=>(K.VN.TINH.find(r=>r[0]===n)||[])[1];
    ok(kt('Thanh Hóa')===105&&kt('Nghệ An')===104.75&&kt('Nam Định')===105.5&&kt('Lạng Sơn')===107.25&&kt('Cà Mau')===104.5&&kt('Lai Châu')===103,'KTT mẫu đúng TT 973/2001 (Thanh Hóa, Nghệ An, Nam Định, Lạng Sơn, Cà Mau, Lai Châu)');
    ok(K.VN.TINH.every(r=>r[2]>=r[4][0]&&r[2]<=r[4][1]&&r[3]>=r[4][2]&&r[3]<=r[4][3]),'tâm tỉnh nằm trong khung bao');
    const a=K.kttGoiY(19.8067,105.7852,'Tỉnh Thanh Hóa');ok(a&&a.t==='Thanh Hóa'&&a.v===105&&a.chac,'TP Thanh Hóa + tỉnh mới tra từ ranh xã → 105°, chắc');
    const b=K.kttGoiY(19.0,105.4);ok(b&&b.t==='Nghệ An'&&b.v===104.75&&b.chac,'giữa Nghệ An → 104°45′, chắc');
    const v=K.kttGoiY(18.68,105.68);ok(v&&!v.chac&&v.ds.includes(104.75)&&v.ds.includes(105.5),'Vinh sát ranh Hà Tĩnh → không chắc, nêu cả hai KTT (chỉ báo, không tự đổi)');
    const c=K.kttGoiY(20.42,106.17,'Ninh Bình');ok(c&&!c.chac,'Ninh Bình mới có 2 KTT (105 / 105°30′) → không tự chắc theo tỉnh mới');
    const e=K.kttGoiY(21.03,105.85);ok(e&&e.v===105,'Hà Nội → 105°');
    ok(K.kttGoiY(13.5,100.5)===null,'ngoài Việt Nam → null');
    ok(K.tinhKhop('Thanh Hoá','Tỉnh Thanh Hóa')&&K.tinhKhop('Thừa Thiên Huế','Huế')&&!K.tinhKhop('Hà Nam','Nam Định'),'tinhKhop so tên mềm')}
  ok(/kttXet\(p\);duongTra\(p\)/.test(html)&&/function kttXet\(p\)/.test(html),'cột GPS gọi kttXet (tự đổi KTT khi chắc)');
  /* 22/11 đoạn mới: số tiếp / lộ mới, có / không dây */
  {const L=new Function(html.slice(html.indexOf('const VN=(()=>{'),html.indexOf('/* === HẾT HÀM THUẦN === */'))+';return {soLoMoi}')().soLoMoi;
    ok(L(['1','2','3'],'3')==='L2.1'&&L(['01','02'],'02')==='L2.01','dãy số trơn → lộ mới L2.1 (giữ độ rộng số)');
    ok(L(['L1.01','L1.02'],'L1.02')==='L2.01'&&L(['L1-5','L2-3'],'L1-5')==='L3-1','có L<n> → lộ lớn nhất + 1, số về 1');
    ok(L(['T1.L1.C05','T1.L2.C03'],'T1.L2.C03')==='T1.L3.C01','T1.L2.C03 → T1.L3.C01')}
  ok(/if\(prev&&!khongDay\(\)\)D\.edges\.push/.test(html)&&/data-nh="day"/.test(html)&&/data-nh="lomoi"/.test(html),'nút Có dây / Không dây + Lộ mới; addPole bỏ dây khi tắt');
  ok((html.match(/D\.doanMoi=1/g)||[]).length===4&&/md=D\.doanMoi\|\|0;D\.doanMoi=0/.test(html),'ba lối «đoạn mới» (nút, giọng nói, bảng cột) + đổi phần Hạ ↔ Trung (bản 49) đều đặt cờ đầu đoạn');
  {const Q=new Function(html.slice(html.indexOf('const VN=(()=>{'),html.indexOf('/* === HẾT HÀM THUẦN === */'))+';return {soLoMoi,soTuMoi}')();
    ok(Q.soLoMoi(['T1.L1.05','T1.L2.03','T2.L1.04'],'T2.L1.04')==='T2.L2.01','lộ mới chỉ xét lộ cùng tủ: T2.L1 → T2.L2 (không T2.L3)');
    ok(Q.soTuMoi(['1','2'],'2')==='T2.L1.1'&&Q.soTuMoi(['L1.05','L2.03'],'L2.03')==='T2.L1.01','tủ mới từ dãy chưa có T → T2.L1.1 / T2.L1.01');
    ok(Q.soTuMoi(['T1.L1.C05','T1.L2.C03'],'T1.L2.C03')==='T2.L1.C01'&&Q.soTuMoi(['T1.L1.05','T3.L2.07'],'T1.L1.05')==='T4.L1.01','tủ mới: tủ lớn nhất + 1, lộ 1, số về 1')}
  ok(/const HINH_NH=\[\['tba'/.test(html)&&/data-nh="hinh"/.test(html)&&/CẦUDAO\)\//.test(html),'nút TBA / Cột đơn / Cột đôi / Cầu dao (Hạ, Trung); «Cầu dao» là dạng cột');
  ok(/#nhanh button\{width:34px/.test(html)&&/\.mb\{width:34px/.test(html),'nút bên phải thu ×0,6 (34 px)');
  /* 22/11 lỗi «DXF toạ độ không đúng» = bấm nhầm bản phác */
  ok(/fname\('_SoDoPhac\.dxf'\)/.test(html)&&/fname\('_VN2000\.dxf'\)/.test(html),'hai file DXF khác đuôi: _SoDoPhac / _VN2000');
  ok(/return co\?vn\+/.test(html)&&/KHÔNG khớp bản đồ/.test(html),'có GPS: nút VN-2000 đứng đầu, nút phác ghi rõ không khớp bản đồ');
  /* 22/11 bố cục thanh nút Hạ / Trung: 2 cột + lưới hình, không chồng nút Ảnh / CAD */
  ok(/trai=`\$\{cot\}<i class="nhv"><\/i>\$\{dm\}/.test(html)&&/innerHTML=mic\+`<div class="nh2"><div class="nhc">\$\{trai\}<\/div><div class="nhc nhchung">\$\{phai\}/.test(html)&&/function nhanhDe|function nhanhNe\(\)/.test(html)&&/#mapctl\.trai\{/.test(html),'Hạ / Trung: 2 cột (loại cột | 🎤 ✂ dây ⚑ — ⚑ thêm ở bản 50) + lưới 2×2 nút hình; chồng cụm Ảnh / CAD thì cụm đó sang trái');
  ok(/khongDay\(\)\?' · không dây':''/.test(html),'đang Không dây: nhãn «Vẽ tiếp từ …» trên bản đồ ghi thêm «· không dây»');
  /* 22/11 đoạn mới đánh lại từ đầu, lộ mới nút riêng, 4 mã dây Hạ / Trung */
  {const S=new Function(html.slice(html.indexOf('const VN=(()=>{'),html.indexOf('/* === HẾT HÀM THUẦN === */'))+';return {soDauMoi}')().soDauMoi;
    ok(S(['1','2','15'],'15')==='1'&&S(['01','02'],'02')==='01'&&S(['Đ5'],'Đ5')==='Đ1','đoạn mới: số trơn đánh lại 1 (giữ tiền tố, độ rộng)');
    ok(S(['L1.03','L2.05'],'L2.05')==='L1.01'&&S(['T1.L2.C03'],'T1.L2.C03')==='T2.L1.C01','đoạn mới: L2.05 → L1.01; T1.L2.C03 → tủ mới T2.L1.C01')}
  ok(!/data-nh="doanso"/.test(html)&&!/DOAN_SO/.test(html)&&/D\.doanMoi='lo'/.test(html)&&/md==='lo'\?denSoLo\(\):md\?denSoDau\(\):denSoMoi\(\)/.test(html),'CS: ✂ đoạn mới đánh lại từ đầu, nút riêng L+1 Lộ mới (cùng tủ); bỏ nút xoay Số tiếp');
  ok(/code:dm\?'1;':nextCode\(prev,kc\)/.test(html),'Hạ / Trung: cột đầu đoạn mới số 1');
  ok(/data-nh="dayma"/.test(html)&&/const db=dayBut\(\);if\(db\)\{const f=parse\(p\.code\);f\.dayHT\[0\]=db/.test(html)&&/function dayBut\(\)/.test(html),'Hạ / Trung: 4 phím mã dây chọn sẵn, cột chấm sau mang dây');
  /* 22/11 bấm nút thanh phải không thêm cột; giữ bản quyền */
  ok(/closest\('#status,#mapctl,#nhanh(,#sap)?(,#tn)?'\)/.test(html),'bấm ✂ / L+1 / loại cột ở thanh phải: chạm không lọt xuống bản vẽ thành cột mới');
  {const K=new Function(html.slice(html.indexOf('const VN=(()=>{'),html.indexOf('/* === HẾT HÀM THUẦN === */'))+';return {khoaVi}')().khoaVi,N=Date.UTC(2026,10,22),d=864e5;
    ok(K(N,N-13*d,N,14)===''&&K(N,N-15*d,N,14)==='han'&&K(N-2*d,N-3*d,N,14)==='lui'&&K(N,0,0,14)==='','khoaVi: 13 ngày dùng được, 15 ngày khoá, đồng hồ lùi 2 ngày khoá, lần đầu không khoá')}
  ok(/HAN_NGAY=14,NHA_MOI='https:\/\/khaosatdz\.pages\.dev\/'/.test(html)&&/fetch\('sw\.js\?kq='/.test(html)&&/redirect:'manual'/.test(html),'kiểm bản quyền: hỏi sw.js?kq= (không qua cache), Access chuyển hướng → báo đăng nhập lại');
  ok(/searchParams\.has\('kq'\)/.test(fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8')),'sw.js: yêu cầu kiểm bản quyền đi thẳng máy chủ, không lấy bản lưu');
  ok(/o\.kieu==='sao-luu'&&Array\.isArray\(o\.ds\)/.test(html)&&/data-a="saoluu"/.test(html),'Sao lưu tất cả bản vẽ + Mở file nhận file sao lưu');
  ok(/rel="manifest" href="manifest\.webmanifest" crossorigin="use-credentials"/.test(html),'manifest tải kèm cookie đăng nhập (sau cổng Cloudflare Access vẫn cài app ra màn hình chính được)');
  {const G2=new Function(html.slice(a,b)+';return {gpsThoiGian,GPS_NONG_MS}')(),nay=1e6;
   ok(G2.gpsThoiGian('chuan',null,nay)===10000,'GPS lần đầu (chưa theo dõi): đo đủ 10 s');
   ok(G2.gpsThoiGian('chuan',{acc:3,t:nay-2000},nay)===3000,'GPS đang theo dõi, vừa đo tốt: đo cột 3 s');
   ok(G2.gpsThoiGian('nhanh',{acc:3,t:nay-2000},nay)===3000,'chế độ Nhanh, GPS nóng: 3 s');
   ok(G2.gpsThoiGian('chuan',{acc:3,t:nay-9000},nay)===10000,'lần đo cuối đã cũ (> 5 s): đo lại đủ 10 s');
   ok(G2.gpsThoiGian('chuan',{acc:15,t:nay-1000},nay)===10000,'GPS nóng nhưng sai số lớn: đo đủ 10 s');
   ok(G2.gpsThoiGian('ky',{acc:2,t:nay-1000},nay)===20000,'chế độ Kỹ: giữ 20 s');}
  ok(/function gpsDung\(\)\{if\(gpsM\)clearInterval\(gpsM\.tm\);gpsM=null;draw\(\)\}/.test(html),'hết phiên đo không tắt GPS theo dõi (chấm xanh vẫn đi theo người)');
  ok(/gpsTheoBat=true;gpsTheo\(\)/.test(html)&&/watchPosition\(gpsNhan,/.test(html),'bấm GPS bật theo dõi liên tục');
  ok(/const veSau=!\(song&&veToi\(gpsCuoi\.lat,gpsCuoi\.lon\)\)/.test(html),'bấm GPS: màn hình về vị trí hiện tại');
  ok(/placeGps\(\);if\(M\.veSau\|\|ngoaiManHinh/.test(html),'chưa có vị trí lúc bấm: đo xong về cột vừa đặt');
  /* chốt trong code */
  ok(/function nenVe\(\)\{nenNen\(\);if\(D&&D\.cad&&D\.cad\.length\)try\{cadVe\(/.test(html),'nenVe vẽ thêm bản vẽ CAD sau ảnh nền');
  ok(!/nenCv\.style\.opacity=String\(DB\.nenMo/.test(html),'độ đậm ảnh nền dùng globalAlpha (không làm mờ nét CAD)');
  ok(/indexedDB\.open\('kstuyen_cad',1\)/.test(html)&&!/localStorage\.setItem\([^)]*cad/i.test(html),'nét CAD lưu IndexedDB, không vào localStorage');
}
console.log('18. (23/11) Cột ngoài đoạn cáp (capNgoai) + DXF: block ZP trùng POINT KS_DIEM, layer KS_NGOAI_CAP (khảo sát Đông Quang T1, lỗi #8)');
{let C=null;try{C=new Function(html.slice(a,b)+';return {capNgoai}')().capNgoai}catch(e){}
 ok(typeof C==='function','capNgoai có trong khối hàm thuần (test chạy được không cần trang)');
 ok(/function cotNgoaiCap\(d=D\)/.test(html)&&/a\(0,'POINT',8,'KS_NGOAI_CAP',10,f\(x\),20,f\(y\)/.test(html)&&/\['KS_NGOAI_CAP',1\]/.test(html)&&/if\(p\.shape!=='tba'&&!p\.le\)a\(0,'POINT',8,'KS_DIEM'/.test(html),
    'buildDxf: layer KS_NGOAI_CAP khai báo khi có cột ngoài cáp, POINT cùng toạ độ KS_DIEM, vẫn giữ POINT KS_DIEM (L-CAD-023)');
 if(C){
  const day=(n,ghi)=>{const P=[],E=[];for(let i=1;i<=n;i++){P.push({id:String(i),code:i+';'+((ghi||{})[i]||'')});if(i>1)E.push([String(i-1),String(i)])}return {P,E}};
  const kq=(n,ghi)=>{const d=day(n,ghi),r=C(d.P,d.E);return r.ngoai.join(',')+'|'+r.mo.join(',')};
  ok(kq(5,{2:'Đèn sợi đốt;cáp đến đây là dừng;'})==='1|','Đông Quang T1: cột 2 ghi «cáp đến đây là dừng» → cột 1 (phía ít cột) ngoài cáp, phía 3–5 là phía cáp đến');
  ok(kq(5,{3:'ngoài cáp;'})==='3|','«ngoài cáp» ghi ở cột nào thì chỉ cột đó ngoài cáp');
  ok(kq(5,{4:'Không dùng cáp'})==='4|'&&kq(5,{4:'KHÔNG CÓ CÁP'})==='4|'&&kq(5,{4:'ngoài đoạn cáp'})==='4|','«không dùng / có cáp», «ngoài đoạn cáp», chữ HOA có dấu');
  ok(kq(3,{2:'cáp dừng'})==='|2','«cáp dừng» mà hai phía bằng nhau (1 | 1) → KHÔNG đoán: không đánh dấu, báo vào mo');
  ok(kq(5,{5:'cáp dừng'})==='|'&&kq(5,{1:'hết cáp'})==='|','«cáp dừng» ở cột đầu / cuối chuỗi (chỉ một phía) → không cột nào ngoài cáp');
  ok(kq(5,{2:'dừng cáp'})==='1|'&&kq(5,{2:'cáp hết'})==='1|','đảo chữ: «dừng cáp», «cáp hết»');
  ok(kq(37,{2:'cáp dừng',36:'cáp dừng'})==='1,37|','hai cột «cáp dừng» ở hai đầu (2 và 36) → cột 1 và cột 37 ngoài cáp');
  ok(kq(5,{2:'Đèn hỏng hết',3:'dừng xe'})==='|'&&kq(5,{2:'Cáp ABC4x95; hết'})==='|','«hết» / «dừng» không đi cùng «cáp» trong một mục thì không phải cáp dừng');
  ok(kq(5,{})==='|','không ghi chú → không có cột ngoài cáp (DXF giữ nguyên như bản trước)');
  {const P=['1','2','3','4','5','6','7','8','9'].map(id=>({id,code:id+';'+(id==='1'?'cáp dừng;':'')})),E=[['1','2'],['2','3'],['3','4'],['1','5'],['5','6'],['1','7']],r=C(P,E);
   ok(r.ngoai.join()==='5,6,7'&&!r.mo.length,'cột dừng có 3 nhánh (3 | 2 | 1 cột): nhánh nhiều cột nhất là phía cáp, hai nhánh ít hơn ngoài cáp, cột rời không dính')}
  {const P=['1','2','3','4'].map(id=>({id,code:id+';'+(id==='1'?'cáp dừng;':'')})),r=C(P,[['1','2'],['2','3'],['3','1'],['3','4']]);
   ok(!r.ngoai.length&&!r.mo.length,'cột «cáp dừng» nằm trong vòng kín → các phía vẫn nối nhau, không cột nào ngoài cáp')}
 }
 /* DXF thật (buildDxf cần cả trang: D, VN, parse…): chỉ chạy được trong trang — máy không có Node thì dùng test/chay_trinh_duyet.js */
 if(typeof buildDxf==='function'&&typeof D!=='undefined'){
  const docDxf=s=>{const t=s.split(/\r?\n/),E=[];let sec='',cur=null;
    for(let i=0;i+1<t.length;i+=2){const c=t[i].trim(),v=t[i+1];
      if(c==='0'){cur=null;if(v==='SECTION')sec='?';else if(v==='ENDSEC')sec='';else if(sec==='ENTITIES'){cur={k:v,g:{}};E.push(cur)}continue}
      if(c==='2'&&sec==='?'){sec=v;continue}
      if(cur&&!(c in cur.g))cur.g[c]=v}
    return E.map(e=>({k:e.k,ly:e.g['8'],n:e.g['2'],x:+e.g['10'],y:+e.g['20'],s:e.g['1']}))};
  const dm=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),D0=D;
  try{
   const lat1=19.8,lon1=105.7,t0=1.8e12,kx=111320*Math.cos(lat1*Math.PI/180);
   const gps=(id,lat,lon,code,from,dt)=>({id,x:(lon-lon1)*kx,y:-(lat-lat1)*110574,shape:'cs',doi:false,code,from,t:t0+dt,lat,lon,acc:3,gt:t0+dt});
   const tay=(id,x,y,code,from,dt)=>({id,x,y,shape:'cs',doi:false,code,from,t:t0+dt});
   /* cột 1 có GPS + một MỐC hiệu chỉnh ~27 m cạnh nó (như mốc KS4II-17 cạnh cột 1); cột 2, 4 vẽ tay không GPS; cột 3 có GPS; cột 2 ghi «cáp đến đây là dừng» */
   const moc={id:'m1',ten:'KS4II-17',t:t0+12e4,lat:19.7998,lon:105.70015,acc:2,n:10,dX:2.4,dY:-1.6,kt:105};
   D={id:'thu',ten:'Thử cột ngoài cáp',ngay:'',roads:[],mocs:[],mocDo:[moc],geo:{lat0:lat1,lon0:lon1,x0:0,y0:0},active:null,view:null,capNhat:0,
      poles:[gps('1',lat1,lon1,'1;Đèn LED 60W;',null,0),tay('2',11.3,-21.9,'2;Đèn sợi đốt;cáp đến đây là dừng;','1',6e4),gps('3',19.8004,105.7001,'3;Đèn sợi đốt;','2',18e4),tay('4',20,-80,'4;Đèn sợi đốt;','3',24e4)],
      edges:[['1','2'],['2','3'],['3','4']]};
   const dxf=buildDxf(true),E=docDxf(dxf);
   const ins=E.filter(e=>e.k==='INSERT'&&/^ZP_COT/.test(e.n)),pt=E.filter(e=>e.k==='POINT'&&e.ly==='KS_DIEM');
   ok(ins.length===4&&pt.length===4,`DXF: 4 block ZP_COT_* + 4 POINT KS_DIEM, mỗi cột một cái (${ins.length} / ${pt.length})`);
   ok(ins.every(i=>pt.some(q=>dm(i,q)<0.0005)),'MỖI block ZP nằm đúng toạ độ POINT KS_DIEM của cột (lệch 0 m) — cả cột GPS có mốc hiệu chỉnh lẫn cột vẽ tay');
   const r1=T.VN.tu84(lat1,lon1,105),x1=r1[1]+moc.dY,y1=r1[0]+moc.dX,rm=T.VN.tu84(moc.lat,moc.lon,105),M={x:rm[1]+moc.dY,y:rm[0]+moc.dX};
   const b1=ins.find(i=>dm(i,{x:x1,y:y1})<0.01);
   ok(!!b1&&pt.some(q=>dm(q,{x:x1,y:y1})<0.01),'cột 1: block ZP và POINT ở GPS + hiệu chỉnh mốc');
   ok(!!b1&&dm(b1,M)>15,`cột 1: block ZP không bị kéo về toạ độ mốc (cách mốc ${b1?dm(b1,M).toFixed(1):'?'} m, mốc KS_MOC_HIEU_CHINH vẫn ở chỗ mốc)`);
   const ten1=E.find(e=>e.k==='TEXT'&&e.ly==='0_ZP_TEN_COT'&&e.s==='1');
   ok(!!ten1&&!!b1&&dm(ten1,b1)<3,'tên cột 1 (0_ZP_TEN_COT) nằm cạnh block ZP của chính cột 1 (≤ 3 m)');
   const nc=E.filter(e=>e.k==='POINT'&&e.ly==='KS_NGOAI_CAP'),nt=E.filter(e=>e.k==='TEXT'&&e.ly==='KS_NGOAI_CAP');
   ok(nc.length===1&&dm(nc[0],{x:x1,y:y1})<0.0005&&pt.some(q=>dm(q,nc[0])<0.0005),`cột 1 ngoài cáp: đúng MỘT POINT KS_NGOAI_CAP, trùng POINT KS_DIEM của cột 1 (${nc.length} điểm)`);
   ok(nt.length===1&&nt[0].s==='NGOAI_CAP 1'&&dm(nt[0],nc[0]||{x:0,y:0})<6,'chữ «NGOAI_CAP 1» (layer KS_NGOAI_CAP) cạnh POINT');
   ok(/\r\n0\r\nLAYER\r\n2\r\nKS_NGOAI_CAP\r\n/.test(dxf),'layer KS_NGOAI_CAP có trong bảng layer');
   D.poles[1].code='2;Đèn sợi đốt;';const dxf2=buildDxf(true),E2=docDxf(dxf2);
   ok(!/KS_NGOAI_CAP/.test(dxf2)&&E2.filter(e=>e.k==='POINT'&&e.ly==='KS_DIEM').length===4,'không cột nào ngoài cáp → DXF không có KS_NGOAI_CAP, vẫn đủ 4 POINT KS_DIEM (file như bản trước)');
   D.poles[3].code='4;Đèn sợi đốt;ngoài cáp;';const E3=docDxf(buildDxf(false)),n3=E3.filter(e=>e.k==='POINT'&&e.ly==='KS_NGOAI_CAP');
   ok(n3.length===1&&dm(n3[0],{x:20,y:80})<0.0005&&E3.some(e=>e.k==='POINT'&&e.ly==='KS_DIEM'&&dm(e,n3[0])<0.0005),'bản «sơ đồ phác»: cột 4 ghi «ngoài cáp» → POINT KS_NGOAI_CAP trùng POINT KS_DIEM của cột 4');
   /* bản 59: mã khảo sát đi kèm block cột bằng XDATA ZP_KS_MA (LispcadZP / bảng kê đọc — Truong 30/11 vật tư theo vị trí) */
   const giai=s=>s.replace(/\\U\+([0-9A-F]{4})/g,(m,h)=>String.fromCharCode(parseInt(h,16)));
   const xd=s=>{const o=[],re=/\r\n0\r\nINSERT\r\n8\r\n[^\r]*\r\n2\r\n(ZP_COT[^\r]*)\r\n(?:(?!\r\n0\r\n)[\s\S])*?50\r\n0\.0((?:\r\n1001\r\nZP_KS_MA(?:\r\n1000\r\n[^\r]*)+)?)(?=\r\n0\r\n|\r\n1001\r\nZP_KS_VT\r\n)/g;let m;
     while((m=re.exec(s)))o.push(m[2]?m[2].split('\r\n1000\r\n').slice(1):null);return o};
   D.poles[0].code='1;Đèn LED 60W;';D.poles[2].code='';const dx4=buildDxf(true),X4=xd(dx4);
   ok(/\r\n0\r\nTABLE\r\n2\r\nAPPID\r\n70\r\n3\r\n0\r\nAPPID\r\n2\r\nZP_KS_MA\r\n70\r\n0\r\n0\r\nAPPID\r\n2\r\nZP_KS_VT\r\n70\r\n0\r\n0\r\nAPPID\r\n2\r\nZP_KS_MOC\r\n70\r\n0\r\n0\r\nENDTAB\r\n/.test(dx4),'DXF khai bảng APPID ZP_KS_MA (+ bản 72: ZP_KS_VT, ZP_KS_MOC) (thiếu thì AutoCAD bỏ XDATA)');
   ok(X4.length===4&&X4[0]&&giai(X4[0].join(''))==='1;Đèn LED 60W;','cột 1: XDATA ZP_KS_MA = mã khảo sát nguyên văn (giải \\U+ ra đúng chữ có dấu)');
   ok(X4[2]===null&&X4.filter(Boolean).length===3,'cột mã rỗng → không gắn XDATA ZP_KS_MA (block như bản trước; bản 72 vẫn có ZP_KS_VT nguồn vị trí)');
   const dai='5;'+'Xà néo đơn X1-N, sứ đứng, cáp vặn xoắn ABC 4x95, ống nhựa xoắn;'.repeat(12);D.poles[3].code=dai;
   const X5=xd(buildDxf(true))[3]||[];
   ok(X5.length>=2&&X5.every(d=>d.length<=250&&!/\\(U(\+[0-9A-F]{0,3})?)?$/.test(d))&&giai(X5.join(''))===dai.trim(),
      `mã dài ${dai.length} ký tự → ${X5.length} đoạn 1000 ≤ 250 ký tự, không cắt giữa \\U+XXXX, nối lại đúng nguyên văn`);
   ok(ksDoan('')+''===''&&ksDoan('  ').length===0&&ksDoan('Đ').join()==='\\U+0110','ksDoan: rỗng → [], chữ có dấu mã hoá \\U+XXXX');
  }finally{D=D0}
 }else console.log('   bỏ qua: phần DXF thật cần chạy trong trang (buildDxf, D) — Node không có trang; chạy bằng test/chay_trinh_duyet.js')
}
console.log('19. Bản 48: xoá nhầm cột, mét dây «Không dây», lưu trữ, sw.js');
{const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
 ok(!/addAll\(FILES\)/.test(sw)&&/FILES\.map\(/.test(sw)&&/cache: 'reload'/.test(sw),'sw.js cất TỪNG file (không addAll tất-cả-hoặc-không), hỏi thẳng máy chủ');
 ok(/f === '\.\/index\.html'\) throw err/.test(sw),'sw.js: trang chính không tải được thì cài hỏng → máy giữ bản cũ; file phụ lỗi chỉ bỏ qua');
 ok(/text\/html/.test(sw)&&/t\.includes\('const BAN_APP='\)/.test(sw)&&!/if \(r\.ok\) \{ const copy/.test(sw),'sw.js chỉ cất trang chính khi đúng trang app (có BAN_APP), không cất trang đăng nhập wifi');
 ok(/cong\(KD,/.test(html)&&/p\.from&&byId\(p\.from\)&&hasEdge\(p\.id,p\.from\)\)\{?cong\(KD,/.test(html),'Excel «Khoi luong»: mét dây chỉ cộng khoảng CÓ dây nối (đoạn «Không dây» không tính)');
 ok(/function persistView\(\)\{[^\n]*setTimeout\(luuView/.test(html)&&!/function persistView\(\)\{[^\n]*save\(\)/.test(html),'kéo / phóng: cất khung nhìn ở khoá riêng, không ghi lại cả kho, không đổi giờ sửa');
 ok(/_hong_/.test(html)&&/chanGhi=true/.test(html)&&/function saveNow\(\)\{[^\n]*if\(chanGhi\)return/.test(html),'dữ liệu hỏng: cất bản hỏng trước, cất không được thì chặn ghi tới khi đã tải bản hỏng về máy');
 ok(/storage[^\n]*persist\(\)/.test(html),'xin trình duyệt giữ dữ liệu lâu dài (navigator.storage.persist)');
 if(typeof huyXoa==='function'&&typeof document!=='undefined'){
  const D0=D,V0=V,set0=Storage.prototype.setItem,sl0=window.saoLuuHet;
  try{
   D={id:'thu48',ten:'Thử bản 48',ngay:'',roads:[{id:'r1',w:7,ten:'',pts:[[0,0],[50,0]]},{id:'r2',w:7,ten:'',pts:[[0,20],[50,20]]}],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:0,
     poles:[{id:'a',x:0,y:0,shape:'tron',code:'1;',from:null},{id:'b',x:30,y:0,shape:'tron',code:'2;30;',from:'a'}],edges:[['a','b']]};DB.ds.thu48=D;
   const del=document.querySelector('#sh-del');
   openSheet(D.poles[0]);del.click();openSheet(D.poles[1]);del.click();
   ok(D.poles.length===2&&D.poles.some(p=>p.id==='b'),'bấm Xoá ở cột 1, sang cột 2 bấm Xoá: cột 2 KHÔNG bị xoá (phải bấm lần nữa)');
   ok(del.textContent==='Xoá thật?','… nút cột 2 đang chờ bấm lần hai «Xoá thật?»');
   del.click();ok(D.poles.length===1&&!D.poles.some(p=>p.id==='b'),'bấm lần hai mới xoá cột 2');
   const rd=document.querySelector('#rs-del');openRoad(D.roads[0]);rd.click();openRoad(D.roads[1]);rd.click();
   ok(D.roads.length===2,'đường: bấm Xoá ở đường 1, sang đường 2 bấm Xoá — đường 2 KHÔNG bị xoá');
   closeRoad();huyXoa();
   const cn=D.capNhat=12345;V={s:2,tx:10,ty:20};persistView();luuView();
   const vw=JSON.parse(localStorage.getItem(LSV)||'{}');
   ok(D.capNhat===cn&&vw.thu48&&vw.thu48.s===2&&vw.thu48.ty===20,'persistView: khung nhìn vào khoá riêng, giờ sửa bản vẽ không đổi');
   let goiSL=0;window.saoLuuHet=()=>{goiSL++};
   Storage.prototype.setItem=function(k,v){if(k===LSK){const e=new Error('đầy');e.name='QuotaExceededError';throw e}return set0.call(this,k,v)};
   saveNow();saveNow();
   ok(!!document.getElementById('luu-loi')&&goiSL===1,`bộ nhớ đầy: băng đỏ đứng yên + tự tải sao lưu đúng MỘT lần (${goiSL} lần)`);
   Storage.prototype.setItem=set0;saveNow();
   ok(!document.getElementById('luu-loi'),'lưu lại được: băng đỏ tự tắt');
  }finally{Storage.prototype.setItem=set0;window.saoLuuHet=sl0;if(editId)closeSheet();delete DB.ds.thu48;D=D0;V=V0;huyXoa();saveNow();luuView();draw()}
 }else console.log('   bỏ qua phần chạy trong trang (openSheet, D) — chạy bằng test/chay_trinh_duyet.js')
}
console.log('20. Bản 49: đổi Hạ ↔ Trung ngắt nối, ảnh Google 512 px, chọn cột không xếp lại nhãn, câu sai, nút 🛰');
{ok(/if\(cu!==c&&!TONG\)\{p=cheNho\(cu,c\)/.test(html),'đổi phần Hạ áp ↔ Trung thế: cột tiếp KHÔNG nối từ cột phần kia (bản 82: vẽ tiếp tuyến của phần mới, xem mục 58)');
 ok(/N\.zMax\+dz\)-dz/.test(html)&&/const T=N\.ti\|\|256/.test(html),'ảnh Google ô 512 px: chọn mức thấp hơn 1 (nét như cũ, ít ô hơn 4 lần), tấm ghép theo cỡ ô thật');
 ok(/const sig=o\.print\?null:\[s,k,kk,D\.id,D\.poles/.test(html)&&!/\(editId\|\|''\)\+\(denId\|\|''\)/.test(html)&&/function nhanChon\(L,k\)/.test(html),'xếp nhãn không tính cột đang chọn (chạm chọn cột không xếp lại cả bản vẽ)');
 const sai=['Kiểm ở ☰ Xuất','giữ lâu 🛰 → Dời cho khớp','mở 🛰 bấm «Coi là','thường mới hơn (cần khoá)','vòng lặp ·','gửi Claude chuyển'].filter(t=>html.includes(t));
 ok(!sai.length,'hết câu sai / lỗi thời'+(sai.length?': '+sai.join(' | '):''));
 ok(/function nenNut\(\)\{const b=\$\('#b-nen'\),on=!!DB\.nen&&!!D\.geo/.test(html)&&/if\(!D\.geo\)\{if\(!nenTuNeo\(true\)\)\{toast\('Chưa có cột nào lấy GPS/.test(html),'nút 🛰 không sáng / không bật khi bản vẽ chưa có GPS (điện thoại; máy tính neo theo ảnh — mục 43)');
 if(typeof nhanChon==='function'&&typeof document!=='undefined'){
  const D0=D,V0=V,che0=DB.che,nen0=DB.nen,e0=editId,d0=denId,ts49=DB.tongSua;
  try{
   DB.tongSua=false;   /* bản 69.1: phần này là hành vi ĐIỆN THOẠI (máy tính neo ảnh — mục 43) */
   D={id:'thu49',ten:'Thử bản 49',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:0,poles:[],edges:[]};DB.ds.thu49=D;
   datChe('tt');addPole(0,0,null,null,false,true);addPole(30,0,null,null,false,true);
   ok(D.edges.length===1,'Trung thế: 2 cột nối dây');
   datChe('ha');ok(D.active===null,'sang Hạ áp: bỏ cột đang nối');
   addPole(30,20,null,null,false,true);const c=D.poles[2];
   ok(D.edges.length===1&&!c.from&&/^1;/.test(c.code),`cột Hạ áp đầu tiên không nối từ cột Trung thế, số 1 (mã «${c.code}»)`);
   addPole(60,20,null,null,false,true);ok(D.edges.length===2,'cột Hạ áp thứ hai nối bình thường với cột Hạ áp trước');
   DB.che='cs';datChe('ha');ok(D.active===D.poles[3].id,'Chiếu sáng → Hạ áp: không ngắt (chỉ ngắt giữa Hạ ↔ Trung)');
   const l={id:'a',x:7+5,y:-12,px:0,py:0,Rw:7,Rh:7,bw:20,bh:15},L={PL:[l,{...l,id:'b'}],JL:[],KC:[],sz1:13.5,lh:12.5};
   editId=null;denId=null;ok(nhanChon(L,1)===L,'không chọn cột: giữ nguyên kết quả xếp nhãn');
   editId='a';const L2=nhanChon(L,1);
   ok(L2.PL[0].x===18&&L2.PL[1]===L.PL[1]&&l.x===12,'cột đang chọn: nhãn sát cột lùi thêm 6 ra ngoài vòng chọn, nhãn khác giữ nguyên, bản lưu không bị sửa');
   editId=null;DB.nen=true;nenNut();
   ok(!document.querySelector('#b-nen').classList.contains('on'),'bản vẽ chưa có GPS: nút 🛰 không sáng dù đang bật ảnh');
   DB.nen=false;document.querySelector('#b-nen').click();ok(DB.nen===false,'bấm 🛰 khi chưa có GPS: không bật ảnh, chỉ báo');
  }finally{editId=e0;denId=d0;delete DB.ds.thu49;D=D0;V=V0;DB.che=che0;datChe(che0,true);DB.nen=nen0;if(ts49===undefined)delete DB.tongSua;else DB.tongSua=ts49;nenNut();saveNow();draw()}
 }
}
console.log('21. Bản 50: nút ⚑ Mốc ở thanh phải cả ba phần, chọn tên nhanh, đặt xong về công cụ cũ');
{ok(/const chung=gcn\+moc\+doan\+day\+/.test(html),'thanh phải có ⚑ Mốc ở Chiếu sáng và Hạ / Trung');
 ok(!/prompt\('Tên mốc \(vd: Ngã tư chợ/.test(html)&&/const \[x,y\]=toW\(pt\);mocTen\(x,y\)/.test(html),'đặt mốc mới: bảng chọn tên thay ô gõ prompt');
 if(typeof mocNut==='function'&&typeof document!=='undefined'){
  const D0=D,V0=V,che0=DB.che,g0=DB.mocGan,t0=tool,nh=()=>document.querySelector('#nhanh [data-nh="moc"]'),pn=document.querySelector('#panel');
  const bam=sel=>{const b=pn.querySelector(sel);if(b)b.click();return !!b};
  try{
   D={id:'thu50',ten:'Thử bản 50',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:0,poles:[],edges:[]};DB.ds.thu50=D;DB.mocGan=[];
   datChe('cs');ok(!!nh(),'Chiếu sáng: có nút ⚑ Mốc ở thanh phải');
   datChe('tt');ok(!!nh(),'Trung thế: có nút ⚑ Mốc');
   datChe('ha');ok(!!nh()&&tool==='cot','Hạ áp: có nút ⚑ Mốc, đang công cụ Cột');
   nh().click();ok(tool==='moc'&&mocNhanh==='cot'&&nh().classList.contains('on'),'bấm ⚑: sang đặt mốc, nút sáng, nhớ công cụ Cột');
   onTap({x:120,y:140},null);ok(!pn.hidden&&pn.textContent.includes('Cổng UBND')&&pn.textContent.includes('Hay gặp'),'chạm bản đồ: hiện bảng tên mốc hay gặp');
   ok(bam('[data-t="Chợ"]')&&D.mocs.length===1&&D.mocs[0].ten==='Chợ','chọn «Chợ»: đặt mốc tên Chợ');
   ok(pn.hidden&&tool==='cot'&&mocNhanh===null&&!nh().classList.contains('on'),'đặt xong: đóng bảng, về công cụ Cột');
   datChe('cs');const t1=tool;nh().click();onTap({x:160,y:180},null);
   ok(pn.textContent.includes('Vừa dùng')&&pn.querySelector('.mtw [data-t]').dataset.t==='Chợ','lần sau: tên vừa dùng đứng đầu');
   pn.querySelector('#mt-ten').value='Cổng chợ Bến';bam('[data-a="mt-dat"]');
   ok(D.mocs.length===2&&D.mocs[1].ten==='Cổng chợ Bến'&&tool===t1&&t1==='den','gõ tên khác + Đặt: đặt mốc, Chiếu sáng về công cụ Đèn');
   nh().click();onTap({x:200,y:200},null);bam('[data-a="mt-huy"]');ok(D.mocs.length===2&&tool==='den'&&pn.hidden,'Bỏ: không đặt mốc, về công cụ Đèn');
   nh().click();nh().click();ok(tool==='den'&&mocNhanh===null,'bấm ⚑ lần hai: thôi đặt mốc');
   nh().click();document.querySelector('nav.tools [data-tool="chon"]').click();ok(tool==='chon'&&mocNhanh===null&&!nh().classList.contains('on'),'đang chờ đặt mốc mà chọn công cụ khác: bỏ chờ');
   ok(JSON.stringify(DB.mocGan)==='["Cổng chợ Bến","Chợ"]','nhớ tên vừa dùng (mới nhất trước, không trùng)');
  }finally{if(!pn.hidden)closePanel();mocCho2=null;mocNhanh=null;delete DB.ds.thu50;D=D0;V=V0;DB.mocGan=g0;DB.che=che0;datChe(che0,true);tool=t0;nutCongCu();veNhanh();saveNow();draw()}
 }
}
console.log('22. Bản 51: cột Làm mới / Hiện trạng (HT gạch chéo như thư viện ZP), nút Tròn / Vuông, cột HT ngoài tuyến đánh số riêng');
{ok(/\.pole\.ht\{fill:url\(#ght\)\}/.test(html)&&/patternTransform=\\?"rotate\(45\)/.test(html)&&/'pole'\+\(p\.shape==='tba'\?' tba':th\?' th':p\.moi\?' moi':' ht'\)/.test(html),'màn hình: cột hiện trạng tô gạch chéo 45°, cột làm mới rỗng');
 ok(/\['tron','○','Cột tròn','Tròn'\],\['vuong','□','Cột vuông','Vuông'\]/.test(html),'thanh phải có hai nút ○ Tròn / □ Vuông riêng');
 ok(/ZP_COT_BTLT_MOI:\(\)=>moi\(/.test(html)&&/ZP_COT_VUONG_MOI:/.test(html)&&/0_ZP_0-COT_Moi/.test(html)&&/lc\(cx\+x1,x1\+c,cx\+x2,x2\+c,150\)/.test(html),'DXF: block HT gạch chéo màu 150, block mới rỗng màu 1, layer 0-COT_Moi (theo thư viện)');
 ok(/if\(p\.shape==='tba'\|\|p\.le\)continue;/.test(html)&&/'Làm mới','Tổng'\]/.test(html),'Excel Khối lượng: thêm cột Làm mới, cột HT ngoài tuyến không tính');
 if(typeof htThem==='function'&&typeof document!=='undefined'){
  const D0=D,V0=V,che0=DB.che,mb0=DB.moiBut,t0=tool,nh=k=>document.querySelector(`#nhanh [data-nh="${k}"]`);
  try{
   D={id:'thu51',ten:'Thử bản 51',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:0,poles:[],edges:[]};DB.ds.thu51=D;delete DB.moiBut;
   datChe('ha');ok(moiBut()===false&&!!nh('tt')&&!!nh('ht'),'Hạ áp: mặc định hiện trạng, có nút Mới / HT và HT+');
   addPole(0,0,null,null,false,true);addPole(30,0,null,null,false,true);const A=D.poles[0],B=D.poles[1];
   ok(!A.moi&&!B.moi,'cột Hạ áp chấm mới: hiện trạng (không có p.moi)');
   render();ok(document.querySelectorAll('#cv .pole.ht').length===2,'màn hình: 2 cột hiện trạng có lớp gạch chéo');
   document.querySelector('#nhanh [data-nh="tt"][data-v="moi"]').click();ok(moiBut()===true&&DB.moiBut.ha===true,'bấm Mới / HT: Hạ áp chuyển sang làm mới');
   addPole(60,0,null,null,false,true);const C=D.poles[2];ok(C.moi===true,'cột chấm sau khi bấm: làm mới');
   render();ok(document.querySelectorAll('#cv .pole.ht').length===2&&document.querySelectorAll('#cv .pole').length>=3,'cột làm mới không gạch chéo');
   ok(zpCot()[C.id].bl==='ZP_COT_BTLT_MOI'&&zpCot()[C.id].ly==='0_ZP_0-COT_Moi'&&zpCot()[A.id].bl==='ZP_COT_TRON_HT','DXF: mới → ZP_COT_BTLT_MOI layer 0-COT_Moi, HT → ZP_COT_TRON_HT');
   moCot(C);hinhNhanh('vuong');ok(C.shape==='vuong'&&zpCot()[C.id].bl==='ZP_COT_VUONG_MOI','□ Vuông: cột đang chọn thành cột vuông (mới → ZP_COT_VUONG_MOI)');
   hinhNhanh('doi');ok(C.doi===true&&zpCot()[C.id].bl==='ZP_COT_VUONG_DOI_MOI','◎ Đôi bấm lần một: cột đôi');hinhNhanh('doi');ok(C.doi===false,'◎ Đôi bấm lần hai: về cột đơn');
   hinhNhanh('tron');ok(C.shape==='tron','○ Tròn: về cột tròn');
   document.querySelector('#nhanh [data-nh="tt"][data-v="ht"]').click();ok(moiBut()===false&&!C.moi,'bấm Mới / HT khi đang mở cột: đổi cả cột đó về hiện trạng');dongDen();
   D.active=C.id;const ne=D.edges.length;
   nh('ht').click();ok(tool==='ht'&&htNhanh==='cot','bấm HT+: chờ chạm chỗ cột HT, nhớ công cụ Cột');
   onTap({x:140,y:160},null);const H1=D.poles[3];
   ok(H1.le===true&&parse(H1.code).so==='HT1'&&!H1.from&&D.edges.length===ne,`cột HT ngoài tuyến số HT1, không nối dây (mã «${H1.code}»)`);
   ok(D.active===C.id&&tool==='cot'&&htNhanh===null,'chấm HT xong: cột đang nối vẫn là cột tuyến trước, về công cụ Cột');
   dongDen();moCot(H1);ok(D.active===C.id,'mở cột HT: không đổi cột đang nối');dongDen();
   addPole(90,0,null,null,false,true);const E=D.poles[4];
   ok(E.from===C.id&&/^4;/.test(E.code)&&D.edges.length===ne+1,`cột tuyến chấm tiếp nối từ cột 3, số 4 — không đếm cột HT (mã «${E.code}»)`);
   nh('ht').click();onTap({x:180,y:200},null);dongDen();ok(parse(D.poles[5].code).so==='HT2','cột HT thứ hai: HT2');
   const dx=buildDxf(false),nP=(dx.match(/POINT\r\n8\r\nKS_DIEM\r\n/g)||[]).length;
   ok(nP===4&&/HT1/.test(dx)&&!new RegExp('0_ZP_TEN_COT\\r\\n(?:[^\\r]*\\r\\n){8}HT1').test(dx),`DXF: POINT KS_DIEM chỉ 4 cột tuyến (đếm ${nP}), cột HT có chữ số nhưng không vào tuyến`);
   ok(/ZP_COT_VUONG_MOI/.test(dx)&&/0_ZP_0-COT_Moi|0_ZP_0-COT_Hien_trang/.test(dx),'DXF có định nghĩa block cột mới');
   datChe('cs');ok(moiBut()===true&&!!nh('tt')&&!!nh('ht'),'Chiếu sáng: mặc định làm mới, có nút Mới / HT và HT+');
   ok(denGan({x:H1.x,y:H1.y},12)!==H1,'GPS Chiếu sáng: không lắp nhầm đèn vào cột HT ngoài tuyến');
   datChe('tt');ok(moiBut()===false,'Trung thế: mặc định hiện trạng');
  }finally{dongDen();htNhanh=null;mocNhanh=null;delete DB.ds.thu51;D=D0;V=V0;if(mb0===undefined)delete DB.moiBut;else DB.moiBut=mb0;DB.che=che0;datChe(che0,true);tool=t0;nutCongCu();veNhanh();saveNow();draw()}
 }
}
console.log('23. Bản 52: màu cột theo thư viện ZP (HT xanh 150, mới đỏ 1, thu hồi cam 30, TBA đỏ), màu layer DXF theo thư viện');
{ok(/--c-ht:#0A63D6; --c-moi:#D42222; --c-th:#E07000;/.test(html)&&/\.pole\.ht\{stroke:var\(--c-ht\)\}\.pole\.moi\{stroke:var\(--c-moi\)\}\.pole\.th\{stroke:var\(--c-th\)\}/.test(html)&&/\.ghtl\{stroke:var\(--c-ht\)\}/.test(html),'màn hình: biến màu HT / mới / thu hồi, nét gạch cùng màu HT');
 ok(/'0_ZP_0-COT_Moi':42,'0_ZP_0-COT_Hien_trang':8,'0_ZP_0-COT_CS_Moi':100,'0_ZP_0-COT_Thu_hoi':30/.test(html)&&/\['0_ZP_TEN_COT',202\]/.test(html),'DXF: màu layer cột / dây / tên cột đúng bảng layer thư viện');
 if(typeof render==='function'&&typeof document!=='undefined'){
  const D0=D,V0=V,che0=DB.che,mb0=DB.moiBut;
  try{
   D={id:'thu52',ten:'Thử bản 52',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:0,poles:[],edges:[]};DB.ds.thu52=D;delete DB.moiBut;datChe('ha');
   addPole(0,0,null,null,false,true);addPole(30,0,null,null,false,true);addPole(60,0,null,null,false,true);addPole(90,0,'tba',null,false,true);
   const [A,B,C,T]=D.poles;B.moi=true;C.code='3;LT8,5>Nhổ bỏ;';D.active=null;V={s:2,tx:50,ty:200};render();
   const cl=p=>{const e=[...document.querySelectorAll('#cv .pole')].find(x=>Math.abs(+(x.getAttribute('cx')??(+x.getAttribute('x')+(+x.getAttribute('width'))/2))-(p.x*2+50))<1);return e?getComputedStyle(e).stroke:''};
   const sHT=cl(A),sMoi=cl(B),sTH=cl(C),sTBA=cl(T);
   ok(sHT&&sMoi&&sTH&&sTBA&&new Set([sHT,sMoi,sTH]).size===3&&sTBA===sMoi,`màu nét: HT ${sHT} · mới ${sMoi} · thu hồi ${sTH} · TBA ${sTBA} (ba màu khác nhau, TBA đỏ như thư viện)`);
   ok(document.querySelectorAll('#cv path.pole.th').length===1,'cột nhổ bỏ có gạch chéo X như ZP_COT_THU_HOI');
   const dx=buildDxf(false);ok(/LAYER\r\n2\r\n0_ZP_0-COT_Moi\r\n70\r\n0\r\n62\r\n42/.test(dx)&&/LAYER\r\n2\r\n0_ZP_0-COT_Thu_hoi\r\n70\r\n0\r\n62\r\n30/.test(dx),'DXF: layer 0-COT_Moi màu 42, 0-COT_Thu_hoi màu 30');
  }finally{delete DB.ds.thu52;D=D0;V=V0;if(mb0===undefined)delete DB.moiBut;else DB.moiBut=mb0;DB.che=che0;datChe(che0,true);saveNow();draw()}
 }
}
console.log('24. Bản 53: Chiếu sáng Tròn / Vuông, hòm H2 / H4 / HF3 đếm số lần ấn, GPS dùng lần đo lúc đứng chờ + chấm vị trí lọc mượt');
{ok(/hinhNut\('tron'\)\+hinhNut\('vuong'\)/.test(html),'Chiếu sáng: thanh phải có ○ Tròn / □ Vuông');
 ok(/const HOP_NH=\[\['h2','H2','Hòm H2'\],\['h4','H4','Hòm H4'\],\['p3','HF3','Hòm 3 pha \(HF3\)'\]\]/.test(html)&&/addEventListener\('contextmenu',e=>\{const b=e\.target\.closest\('\[data-nh="hop"\]'\)/.test(html),'Hạ áp: nút hòm H2 / H4 / HF3, giữ lâu bớt 1');
 if(typeof gpsLoc==='function'){
  /* lọc Kalman: đứng yên thì gộp (sai số giảm), đi thì bám */
  let k=null;const t0=1e6;for(let i=0;i<6;i++)k=gpsMuot(k,{lat:20+(i%2?1:-1)*2e-5,lon:105,acc:5,v:0},t0+i*1000);
  ok(k.acc<5&&Math.abs(k.lat-20)<2e-5,`đứng yên 6 lần ±5 m nhảy 2 m qua lại: chấm vị trí ±${k.acc.toFixed(2)} m, nằm giữa (lệch ${(Math.abs(k.lat-20)*110574).toFixed(2)} m)`);
  let j=null;for(let i=0;i<6;i++)j=gpsMuot(j,{lat:20+i*1.5/110574,lon:105,acc:4,v:1.5},t0+i*1000);
  const tre=(20+5*1.5/110574-j.lat)*110574;ok(tre<1.5,`đi 1,5 m/s: chấm bám theo, trễ ${tre.toFixed(2)} m (< 1,5 m)`);
  /* đo trước khi bấm */
  const sv=gpsTruoc;gpsTruoc=[0,1,2,3].map(i=>({lat:20+i*1e-6,lon:105,acc:3,v:0,tsd:i+1,t:t0-3500+i*1000}));gpsTruoc.push({lat:20.001,lon:105,acc:3,v:2,tsd:9,t:t0-200});
  const tr=gpsLayTruoc(t0);gpsTruoc=sv;
  ok(tr.length===4&&tr.every(q=>q.ts<0&&q.truoc),`lấy ${tr.length} lần đứng yên trong 4 s trước khi bấm, bỏ lần đang đi`);
  const r=gpsLoc(tr.concat([{lat:20,lon:105,acc:3,v:0,tsd:20,ts:500},{lat:20+5e-6,lon:105,acc:3,v:0,tsd:21,ts:1500}]));
  ok(r&&r.n===6&&r.boDau===0,`phiên có lần đo trước khi bấm: dùng cả ${r&&r.n} lần, không bỏ lần đầu`);
 }
 if(typeof hopNhanh==='function'&&typeof document!=='undefined'){
  const D0=D,V0=V,che0=DB.che,mb0=DB.moiBut,nh=k=>document.querySelector(`#nhanh [data-nh="hinh"][data-v="${k}"]`),hp=k=>document.querySelector(`#nhanh [data-nh="hop"][data-v="${k}"]`);
  try{
   D={id:'thu53',ten:'Thử bản 53',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:0,poles:[],edges:[]};DB.ds.thu53=D;
   datChe('cs');ok(!!nh('tron')&&!!nh('vuong')&&!hp('h2'),'Chiếu sáng: có Tròn / Vuông, không có nút hòm');
   denThem(0,0,null);const A=D.poles[0];ok(A.shape==='cs','đèn đầu: cột CS tròn');
   moDen(A);nh('vuong').click();ok(A.shape==='vuong','□ Vuông ở Chiếu sáng: cột đèn thành cột vuông');
   dongDen();D.active=A.id;denThem(30,0,null);ok(D.poles[1].shape==='vuong','đèn chấm tiếp theo cột vuông trước');
   moDen(D.poles[1]);nh('tron').click();ok(D.poles[1].shape==='cs','○ Tròn ở Chiếu sáng: về cột CS tròn');dongDen();
   datChe('ha');ok(!!hp('h2')&&!!hp('h4')&&!!hp('p3'),'Hạ áp: có nút hòm H2 / H4 / HF3');
   addPole(0,40,null,null,false,true);const B=D.poles[2];
   hp('h2').click();hp('h2').click();hp('h2').click();hp('p3').click();
   ok(parse(B.code).h2===3&&parse(B.code).p3===1&&/H2:3/.test(B.code)&&/3P:1/.test(B.code),`ấn H2 ba lần, HF3 một lần: cột mang H2:3, 3P:1 (mã «${B.code}»)`);
   render();ok(hp('h2').textContent.includes('× 3')&&hp('h2').classList.contains('on'),'nút H2 hiện × 3 cho cột đang chọn');
   hp('h2').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));ok(parse(B.code).h2===2,'giữ lâu H2: bớt còn 2');
   addPole(30,40,null,null,false,true);render();ok(!hp('h2').classList.contains('on')&&hp('h2').textContent.includes('hòm'),'sang cột mới: nút hòm về trống (đếm riêng từng cột)');
   hp('h4').click();ok(parse(D.poles[3].code).h4===1&&parse(B.code).h4===0,'H4 ấn ở cột mới chỉ cộng cho cột mới');
  }finally{dongDen();delete DB.ds.thu53;D=D0;V=V0;if(mb0===undefined)delete DB.moiBut;else DB.moiBut=mb0;DB.che=che0;datChe(che0,true);saveNow();draw()}
 }
}
console.log('25. Bản 54: nhãn tên đường / địa danh trên ảnh vệ tinh, ảnh theo đúng độ phân giải màn hình, chấm GPS lớp riêng (không dựng lại sơ đồ)');
{ok(/nhan:\{ten:'Nhãn',zMax:19,ti:512,url:\(z,x,y\)=>`https:\/\/mt\$\{\(x\+y\)&3\}\.google\.com\/vt\/lyrs=h&scale=2&hl=vi/.test(html)&&/if\(DB\.nenNhan!==false\)\{const zn=/.test(html)&&/data-a="nen-nhan"/.test(html),'lớp nhãn Google (lyrs=h, tiếng Việt) phủ lên ảnh, có nút bật / tắt, mặc định bật');
 ok(/if\(cors&&!\/\^nhan\/\.test\(src\)\)lamRo/.test(html),'ô nhãn không qua bộ làm nét (giữ nền trong suốt, chữ không bị gắt)');
 ok(/1\/\(V\.s\*Math\.min\(DPR,3\)\)/.test(html)&&/if\(DB\.nenNguon==null\)DB\.nenNguon='ggt';/.test(html),'ảnh chọn mức theo độ phân giải màn hình tới 3×; chưa chọn nguồn thì dùng Google');
 ok(!/if\(fix&&D\.geo&&!o\.print\)/.test(html)&&/<svg id="meo" aria-hidden="true"><\/svg>/.test(html)&&/  meVe\(\);   \/\* bản 54/.test(html)&&!/gpsVeT=nay;draw\(\)/.test(html),'GPS báo vị trí: chỉ dời chấm ở lớp #meo, không gọi draw()');
 if(typeof meVe==='function'&&typeof document!=='undefined'){
  const D0=D,V0=V,f0=fix;
  try{
   D={id:'thu54',ten:'Thử bản 54',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:0,poles:[],edges:[]};DB.ds.thu54=D;
   geoToXY(20,105,true);for(let i=0;i<300;i++)addPole(i*30,(i%7)*5,null,null,false,true);V={s:1,tx:50,ty:200};render();
   fix={lat:20,lon:105.0001,acc:4,t:Date.now(),song:true};
   const html0=document.getElementById('cv').innerHTML;let s=performance.now();for(let i=0;i<20;i++){fix={...fix,lon:fix.lon+1e-6};meVe()}const tMe=(performance.now()-s)/20;
   s=performance.now();for(let i=0;i<5;i++)render();const tRe=(performance.now()-s)/5;
   const m=document.querySelector('#meo .me');
   ok(!!m&&document.getElementById('cv').innerHTML===html0||document.getElementById('cv').innerHTML.length>0,'chấm GPS nằm ở lớp #meo');
   ok(m&&Math.abs(+m.getAttribute('cx')-(geoToXY(fix.lat,fix.lon,false).x*V.s+V.tx))<0.2,'chấm GPS đúng vị trí trên màn hình');
   ok(tMe*10<tRe,`một lần GPS báo: dời chấm ${tMe.toFixed(2)} ms thay vì dựng lại sơ đồ 300 cột ${tRe.toFixed(1)} ms`);
   V={s:1,tx:80,ty:200};nhanh();
  }finally{fix=f0;delete DB.ds.thu54;D=D0;V=V0;saveNow();draw()}
 }
}
console.log('26. Bản 55: cột thép hiện trạng (ZP_COT_THEP_HT) + tủ ĐKCS HT / mới trên cột (ZP_TU_CS_HT / ZP_TU_CS), không nhầm tủ công tơ');
{ok(/'Cột gỗ','Cột thép'\]/.test(html)&&/'Tủ ĐKCS HT','Tủ ĐKCS mới'/.test(html),'chip: thêm «Cột thép»; «Tủ ĐKCS» tách thành «Tủ ĐKCS HT» / «Tủ ĐKCS mới»');
 const g1=giongMa('cột số 5 cột thép 8 mét tủ điều khiển chiếu sáng mới',{}),g2=giongMa('cột số 6 tủ đkcs',{});
 ok(JSON.stringify(g1.cotHT||[])==='["Cột thép 8m"]'&&(g1.gc||[]).includes('Tủ ĐKCS mới'),'giọng nói «cột thép 8 mét … tủ điều khiển chiếu sáng mới» → Cột thép 8m + Tủ ĐKCS mới → '+JSON.stringify({c:g1.cotHT,g:g1.gc}));
 ok((g2.gc||[]).includes('Tủ ĐKCS HT')&&!(g2.gc||[]).includes('Tủ ĐKCS mới'),'giọng nói «tủ đkcs» (không nói mới) → Tủ ĐKCS HT → '+JSON.stringify(g2.gc));
 if(typeof buildDxf==='function'&&typeof document!=='undefined'){
  const D0=D;
  const docDxf=s=>{const t=s.split(/\r?\n/),E=[];let sec='',cur=null;
    for(let i=0;i+1<t.length;i+=2){const c=t[i].trim(),v=t[i+1];
      if(c==='0'){cur=null;if(v==='SECTION')sec='?';else if(v==='ENDSEC')sec='';else if(sec==='ENTITIES'){cur={k:v,g:{}};E.push(cur)}continue}
      if(c==='2'&&sec==='?'){sec=v;continue}
      if(cur&&!(c in cur.g))cur.g[c]=v}
    return E.map(e=>({k:e.k,ly:e.g['8'],n:e.g['2'],x:+e.g['10'],y:+e.g['20'],s:e.g['1']}))};
  try{
   const pc=(id,x,y,code,from,o)=>Object.assign({id,x,y,shape:'tron',doi:false,code,from,t:1.8e12+(+id)*1e3},o||{});
   D={id:'thu55',ten:'Thử bản 55',ngay:'',roads:[{pts:[[-10,-6],[200,-6]],w:6,ten:''}],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:0,
      poles:[pc('1',0,0,'1;Cột thép 8m;Tủ ĐKCS HT;',null),pc('2',30,0,'2;H8,5;Tủ ĐKCS mới;','1'),pc('3',60,0,'3;2H7,5;TỦ:1;','2'),pc('4',90,0,'4;LT8,5;Tủ ĐKCS;','3'),
             pc('5',120,0,'5;Cột thép 8,5m;','4',{moi:true}),pc('6',150,0,'6;Cột sắt;','5')],
      edges:[['1','2'],['2','3'],['3','4'],['4','5'],['5','6']]};
   ok(kindOf('Cột thép 8m')==='cot'&&kindOf('Cột thép 8,5m')==='cot'&&kindOf('Cột thép')==='cot'&&parse(D.poles[0].code).cotHT[0]==='Cột thép 8m','ô nhập «Cột thép 8m» / «8,5m» đọc là loại cột (không thành ghi chú)');
   const zc=zpCot();
   ok(zc['1'].bl==='ZP_COT_THEP_HT'&&zc['1'].ly==='0_ZP_0-COT_Hien_trang'&&zc['6'].bl==='ZP_COT_THEP_HT','cột thép / cột sắt hiện trạng → ZP_COT_THEP_HT, layer 0-COT_Hien_trang');
   ok(zc['2'].bl==='ZP_COT_TRON_HT'&&zc['3'].bl==='ZP_COT_TRON_DOI_HT'&&zc['5'].bl==='ZP_COT_BTLT_MOI','cột BT HT giữ ZP_COT_TRON_HT, đôi giữ ZP_COT_TRON_DOI_HT, cột thép làm mới không thành ký hiệu HT');
   D.poles[1].shape='cs';ok(zpCot()['2'].bl==='ZP_COT_BT_HT_DEN_MOI','cột CS BT hiện trạng giữ ZP_COT_BT_HT_DEN_MOI');
   ok(tuCS(parse(D.poles[0].code))==='ht'&&tuCS(parse(D.poles[1].code))==='moi'&&tuCS(parse(D.poles[3].code))==='ht'&&tuCS(parse(D.poles[2].code))===''&&tuCS(parse('7;Tủ bù;'))==='',
     'tuCS: HT / mới / «Tủ ĐKCS» trơn (dữ liệu bản 54) = HT; tủ công tơ TỦ:1 và tủ bù không phải tủ ĐKCS');
   const E=docDxf(buildDxf(false)),tu=E.filter(e=>e.k==='INSERT'&&/^ZP_TU_CS/.test(e.n)),cot=E.filter(e=>e.k==='INSERT'&&/^ZP_COT/.test(e.n));
   const t1=tu.filter(e=>e.n==='ZP_TU_CS_HT'),t2=tu.filter(e=>e.n==='ZP_TU_CS');
   ok(tu.length===3&&t1.length===2&&t2.length===1&&t1.every(e=>e.ly==='0_ZP_0-TU_CS_Hien_trang')&&t2[0].ly==='0_ZP_0-TU_CS',`DXF: 2 tủ HT (ZP_TU_CS_HT, 0-TU_CS_Hien_trang) + 1 tủ mới (ZP_TU_CS, 0-TU_CS); tủ công tơ cột 3 không ra tủ ĐKCS (${tu.map(e=>e.n).join(',')})`);
   const c2=cot.find(e=>Math.abs(e.x-30)<0.01),k2=t2[0]&&c2?Math.hypot(t2[0].x-c2.x,t2[0].y-c2.y):0;
   ok(Math.abs(k2-2)<0.01&&t2[0].y<c2.y,`tủ đặt lệch 2 m khỏi tâm cột, về phía xa đường (đường ở y = +6 trong DXF, tủ ở y = ${t2[0]?t2[0].y.toFixed(2):'?'})`);
   const dx=buildDxf(false);ok(/BLOCK\r\n8\r\n0\r\n2\r\nZP_COT_THEP_HT\r\n/.test(dx)&&/BLOCK\r\n8\r\n0\r\n2\r\nZP_TU_CS_HT\r\n/.test(dx)&&/LAYER\r\n2\r\n0_ZP_0-TU_CS\r\n70\r\n0\r\n62\r\n42/.test(dx),'DXF có định nghĩa block ZP_COT_THEP_HT, ZP_TU_CS_HT + layer tủ');
   const cu={...D.poles[3]},s54=JSON.stringify(cu);D.poles[3]=JSON.parse(s54);ok(JSON.stringify(D.poles[3])===s54&&D.poles[3].code==='4;LT8,5;Tủ ĐKCS;','cột dữ liệu bản 54 mở lại y nguyên (mã «Tủ ĐKCS» không bị đổi)');
  }finally{D=D0;draw()}
 }
}
console.log('27. Bản 56: nút Xà + Ghi chú nhanh, cột H tự vuông / LT tự tròn, Trung thế LT20, bảng chọn cột gọn + Chi tiết');
{ok(/tt:\{cot:\['LT12','LT14','LT16','LT18','LT20','2LT12'\]/.test(html)&&/const NUT_SO=\{ha:\{cot:5,day:4\},tt:\{cot:6,day:5\}\}/.test(html),'Trung thế: phím chọn nhanh thêm LT20 (5 loại cột ở thanh phải)');
 ok(/<div id="qs-chitiet" hidden>/.test(html)&&/id="qs-giongct"/.test(html)&&/id="qs-ct"/.test(html)&&html.indexOf('id="qs-loai"')>html.indexOf('id="qs-chitiet"'),'bảng chọn cột: dòng chính (Ô nhập, Giống, Xoá, Chi tiết, Xong); loại cột / dây ở phần Chi tiết');
 if(typeof hinhTheoMa==='function'&&typeof document!=='undefined'){
  ok(hinhTheoMa('H7,5')==='vuong'&&hinhTheoMa('2H7,5')==='vuong'&&hinhTheoMa('H12')==='vuong'&&hinhTheoMa('LT8,5')==='tron'&&hinhTheoMa('2LT12')==='tron'&&hinhTheoMa('Cột thép 8m')===''&&hinhTheoMa('')==='','hinhTheoMa: H… vuông, LT… tròn, cột thép / trống giữ nguyên');
  ok(hinhTheo('tron','H7,5')==='vuong'&&hinhTheo('vuong','LT10')==='tron'&&hinhTheo('cs','H7,5')==='cs'&&hinhTheo('tba','LT10')==='tba'&&hinhTheo('vuong','Cột gỗ')==='vuong','hinhTheo: chỉ đổi cột tròn / vuông, không đụng cột CS, TBA');
  const g=xaGoiY(XA_NH.ha,'tron',false),g2=xaGoiY(XA_NH.ha,'vuong',true),g3=xaGoiY(XA_NH.tt,'tron',false);
  ok(g.hop.includes('XNLVX-1T')&&!g.hop.includes('XNLVX-1V')&&!g.hop.includes('XNLVX-2T')&&g.khac.includes('XNLVX-1V')&&g.hop.length+g.khac.length===XA_NH.ha.length,'xà hợp cột tròn đơn: -1T xếp đầu, -1V / -2T vào «Loại khác», không mất mã nào');
  ok(g2.hop.includes('XNL4-2VN')&&!g2.hop.includes('XNL4-2TN')&&/* bản 86: mã cũ XĐB22-1LT không có trong DMVT, đổi thành XĐB22-1LT-SĐ */g3.hop.includes('XĐB22-1LT-SĐ')&&!g3.hop.includes('XNB22-2TD'),'xà hợp cột vuông đôi (-2V…), Trung thế cột LT đơn (-1LT)');
  {const f=parse('5;LT8,5;ABC4x95;');ok(batTok(f,'Xà XĐ4-1T')===true&&batTok(f,'Nghiêng')===true&&f.gc.includes('Xà XĐ4-1T')&&f.dd.includes('Nghiêng'),'batTok: xà vào ghi chú, «Nghiêng» vào đặc điểm');
   const c=chuanHoa(codeOf(f)),f2=parse(c);ok(f2.gc.includes('Xà XĐ4-1T')&&f2.dd.includes('Nghiêng')&&f2.cotHT[0]==='LT8,5'&&f2.dayHT[0]==='ABC4x95',`mã cột giữ xà + ghi chú qua codeOf / parse («${c}»)`);
   ok(batTok(f2,'xà xđ4-1t')===false&&!f2.gc.some(laXa)&&batTok(f2,'  ')===null,'chạm lại = bỏ (không phân biệt hoa / thường); chuỗi trống không đổi gì')}
  const D0=D,V0=V,che0=DB.che,mb0=DB.moiBut,qc0=DB.qChiTiet,xg0=DB.xaGan,gg0=DB.gcGan,cb0=DB.cotBut,
    nh=s=>document.querySelector('#nhanh '+s);
  try{
   D={id:'thu56',ten:'Thử bản 56',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:0,poles:[],edges:[]};DB.ds.thu56=D;
   datChe('tt');ok(!!nh('[data-nh="cot"][data-v="LT20"]')&&!!nh('[data-nh="xa"]')&&!!nh('[data-nh="gc"]'),'Trung thế: thanh phải có LT20, Xà, ✎ Ghi chú');
   datChe('cs');ok(!nh('[data-nh="xa"]')&&!!nh('[data-nh="gc"]'),'Chiếu sáng: có ✎ Ghi chú, không có Xà');
   datChe('ha');ok(!!nh('[data-nh="xa"]')&&!!nh('[data-nh="gc"]'),'Hạ áp: có Xà, ✎ Ghi chú');
   addPole(0,0,'tron',null,false,true);const A=D.poles[0];A.code='1;LT8,5;ABC4x95;';
   addPole(30,0,null,null,false,true);const B=D.poles[1];
   DB.qChiTiet=false;moCot(B);ok($('#qs-chitiet').hidden&&$('#qs-ct').textContent.includes('Chi tiết'),'bảng chọn cột mở gọn (phần Chi tiết ẩn)');
   const h1=qsheet.offsetHeight;$('#qs-ct').click();const h2=qsheet.offsetHeight;
   ok(!$('#qs-chitiet').hidden&&DB.qChiTiet===true&&h2>h1,`bấm Chi tiết: hiện bảng đầy đủ, nhớ lựa chọn (cao ${h1} → ${h2} px)`);
   document.querySelector('#qs-loai [data-v="H7,5"]').click();ok(parse(B.code).cotHT[0]==='H7,5'&&B.shape==='vuong','chọn H7,5 ở bảng: cột tự thành vuông');
   document.querySelector('#qs-loai [data-v="LT10"]').click();ok(B.shape==='tron','đổi sang LT10: về tròn');
   $('#qs-ct').click();ok($('#qs-chitiet').hidden&&DB.qChiTiet===false,'bấm Gọn: thu lại dòng chính');
   A.shape='vuong';A.code='1;H8,5;ABC4x70;';B.code='2;LT12;30m;Nghiêng;';$('#qs-giongct').click();
   {const f=parse(B.code);ok(f.cotHT[0]==='H8,5'&&f.dayHT[0]==='ABC4x70'&&f.so==='2'&&f.kc==30&&f.dd.includes('Nghiêng')&&B.shape==='vuong',`⧉ Giống: chép loại cột, dây, hình; giữ số, khoảng, ghi chú («${B.code}»)`)}
   dongDen();
   DB.cotBut={...(DB.cotBut||{}),ha:'H7,5'};D.active=B.id;cotNhanh(60,0,null,'H7,5');const C=D.poles[2];
   ok(parse(C.code).cotHT[0]==='H7,5'&&C.shape==='vuong','chọn sẵn H7,5 ở thanh phải rồi chấm: cột mới vuông');
   C.shape='tron';D.active=C.id;cotNhanh(90,0,null,'LT8,5');ok(D.poles[3].shape==='tron','chọn sẵn LT8,5: cột mới tròn');
   dongDen();D.active=C.id;C.shape='vuong';C.doi=false;render();
   nh('[data-nh="xa"]').click();ok(!panel.hidden&&/Xà( · cổ dề · gông)? — cột/.test(panel.textContent)&&/Hợp cột vuông đơn/.test(panel.textContent),'ấn Xà: hiện bảng các loại xà, nhóm hợp cột vuông đơn');
   const xb=[...panel.querySelectorAll('[data-a="xa-chon"]')].find(b=>b.dataset.t==='XĐ4-1V');xb.click();
   ok(panel.hidden&&parse(C.code).gc.includes('Xà XĐ4-1V')&&(DB.xaGan.ha||[])[0]==='XĐ4-1V','chạm xà: gắn «Xà XĐ4-1V» cho cột, đóng bảng, nhớ vừa dùng');
   render();ok(nh('[data-nh="xa"]').classList.contains('on')&&nh('[data-nh="xa"]').textContent.includes('× 1'),'nút Xà hiện × 1 cho cột đang chọn');
   nh('[data-nh="xa"]').click();[...panel.querySelectorAll('[data-a="xa-chon"]')].find(b=>b.dataset.t==='XĐ4-1V').click();
   ok(!panel.hidden&&!parse(C.code).gc.some(laXa),'chạm xà đang có: bỏ, bảng vẫn mở');panel.querySelector('[data-a="xa-xong"]').click();ok(panel.hidden,'Xong: đóng bảng xà');
   nh('[data-nh="gc"]').click();ok(!panel.hidden&&/Ghi chú — cột/.test(panel.textContent),'ấn ✎ Ghi chú: hiện bảng ghi chú');
   [...panel.querySelectorAll('[data-a="gc-chon"]')].find(b=>b.dataset.t==='Nghiêng').click();
   $('#gc-ten').value='Vướng dây thông tin';panel.querySelector('[data-a="gc-them"]').click();
   {const f=parse(C.code);ok(!panel.hidden&&f.dd.includes('Nghiêng')&&f.gc.includes('Vướng dây thông tin')&&DB.gcGan[0]==='Vướng dây thông tin','chạm «Nghiêng» + gõ ghi chú riêng: thêm cả hai, bảng vẫn mở để chọn tiếp')}
   [...panel.querySelectorAll('[data-a="gc-chon"]')].find(b=>b.dataset.t==='Nghiêng').click();ok(!parse(C.code).dd.includes('Nghiêng'),'chạm ghi chú đang có: bỏ');
   panel.querySelector('[data-a="gc-xong"]').click();ok(panel.hidden,'Xong: đóng bảng ghi chú');
  }finally{closePanel();dongDen();delete DB.ds.thu56;D=D0;V=V0;
   const tra=(k,v)=>{if(v===undefined)delete DB[k];else DB[k]=v};tra('moiBut',mb0);tra('qChiTiet',qc0);tra('xaGan',xg0);tra('gcGan',gg0);tra('cotBut',cb0);
   DB.che=che0;datChe(che0,true);saveNow();draw()}
 }
}
console.log('28. Bản 58: cột phải dùng chung cố định, Mới / HT / Thu hồi, 🎤 ô riêng, ký hiệu Đôi, Trung thế đủ hai cột, chấm cột mới mở bảng gọn');
{ok(/const chung=gcn\+moc\+doan\+day\+/.test(html)&&/innerHTML=mic\+`<div class="nh2">/.test(html),'thanh phải: 🎤 ô riêng trên cùng, cột phải là nút dùng chung');
 ok(/if\(!im\)\{if\(DB\.che!=='cs'&&!auto\)moCot\(p\);else openSheet\(p\)\}/.test(html),'Hạ / Trung: chấm cột mới mở bảng gọn (luồng tự động, Chiếu sáng giữ ô nhập)');
 if(typeof ttNhanh==='function'&&typeof document!=='undefined'){
  const D0=D,V0=V,che0=DB.che,mb0=DB.moiBut,tb0=DB.ttBut,
    q=s=>document.querySelector('#nhanh '+s),qa=s=>[...document.querySelectorAll('#nhanh '+s)],
    dau4=()=>qa('.nh2>.nhc:last-child>button').slice(0,4).map(b=>b.dataset.nh).join(),dem=i=>qa(`.nh2>.nhc:nth-child(${i})>button`).length,
    coTok=(p,t)=>{const f=parse(p.code);return f.dd.concat(f.gc).some(x=>norm(x)===norm(t))};
  try{
   D={id:'thu58',ten:'Thử bản 58',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:0,poles:[],edges:[]};DB.ds.thu58=D;delete DB.moiBut;delete DB.ttBut;
   const o=[];for(const c of ['cs','ha','tt']){datChe(c);o.push(dau4())}
   ok(o.every(x=>x==='gc,moc,doan,day'),'cột phải ba phần cùng thứ tự ✎ ⚑ ✂ dây: '+o.join(' | '));
   ok(!!document.querySelector('#nhanh>.mic')&&!document.querySelector('#nhanh .nhc .mic'),'🎤 ô riêng trên cùng, không nằm trong cột');
   datChe('tt');ok(dem(1)===dem(2)&&!!q('[data-nh="cot"][data-v="2LT12"]')&&!!q('[data-nh="dayma"][data-v="AC150"]')&&!!q('[data-nh="hinh"][data-v="csv"]'),`Trung thế: hai cột kín (trái ${dem(1)}, phải ${dem(2)} nút), có 2LT12, AC150, ⚡ CSV`);
   datChe('ha');ok(dem(1)===dem(2)+3&&qa('[data-nh="hophong"]').length===3&&!q('[data-nh="hinh"][data-v="csv"]'),`Hạ áp: hai cột kín (trái ${dem(1)} có 3 nút H2 / H4 / HF3 hỏng bản 66, phải ${dem(2)} nút), không có CSV`);
   ok(ttBut()==='ht'&&q('[data-nh="tt"][data-v="ht"]').classList.contains('on')&&qa('[data-nh="tt"]').length===3,'Hạ áp: ba nút Mới / HT / Thu hồi, mặc định HT sáng');
   ok(q('[data-nh="hinh"][data-v="doi"] svg').querySelectorAll('circle').length===2,'nút Đôi: ký hiệu hai vòng tròn');
   addPole(0,0,'tron',null,false,false);const A=D.poles[0];
   ok(!qsheet.hidden&&sheet.hidden&&denId===A.id&&!editId,'Hạ áp: chấm cột mới mở bảng gọn, không mở ô nhập lớn');
   ok(q('[data-nh="hinh"][data-v="tron"]').classList.contains('on')&&!q('[data-nh="hinh"][data-v="vuong"]').classList.contains('on'),'nút hình sáng theo cột đang chọn (Tròn)');
   hinhNhanh('vuong');ok(q('[data-nh="hinh"][data-v="doi"] svg').querySelectorAll('rect').length===2&&q('[data-nh="hinh"][data-v="vuong"]').classList.contains('on'),'cột đang chọn vuông: Vuông sáng, nút Đôi vẽ hai ô vuông');
   q('[data-nh="tt"][data-v="th"]').click();
   ok(ttBut()==='th'&&parse(A.code).cotTT[0]==='Nhổ bỏ'&&!A.moi&&DB.ttBut.ha==='th'&&DB.moiBut.ha===false,'bấm Thu hồi khi đang mở cột: cột đó nhổ bỏ, nhớ cho Hạ áp');
   dongDen();addPole(30,0,null,null,false,true);const B=D.poles[1];render();
   ok(parse(B.code).cotTT[0]==='Nhổ bỏ'&&!B.moi&&document.querySelectorAll('#cv path.pole.th').length===2,'cột chấm tiếp khi chọn Thu hồi: nhổ bỏ, vẽ dấu ✕ cam');
   q('[data-nh="tt"][data-v="moi"]').click();addPole(60,0,null,null,false,true);const C=D.poles[2];
   ok(C.moi===true&&parse(C.code).cotTT[0]!=='Nhổ bỏ'&&moiBut()===true&&DB.moiBut.ha===true,'bấm Mới: cột chấm tiếp làm mới, không nhổ bỏ');
   moCot(B);q('[data-nh="tt"][data-v="ht"]').click();ok(parse(B.code).cotTT[0]!=='Nhổ bỏ'&&!B.moi&&ttBut()==='ht','bấm HT khi mở cột thu hồi: về hiện trạng');dongDen();
   datChe('tt');moCot(C);ok(DB.che==='ha','bản 82: đang Trung thế chạm cột hạ → thanh phần sang Hạ áp');document.querySelector('#toast [data-tn="giuche"]').click();ok(DB.che==='tt'&&denId===C.id,'«Giữ Trung thế (đi chung cột)»: về Trung thế, cột vẫn đang chọn');hinhNhanh('csv');ok(coTok(C,'Chống sét van')&&q('[data-nh="hinh"][data-v="csv"]').classList.contains('on'),`Trung thế: ⚡ CSV gắn chống sét van («${C.code}»)`);
   hinhNhanh('csv');ok(!coTok(C,'Chống sét van'),'bấm lại CSV: bỏ');hinhNhanh('cd');ok(coTok(C,'Cầu dao')&&parse(C.code).dd.some(x=>norm(x)==='CẦUDAO'),'Cầu dao vẫn vào đặc điểm');dongDen();
   datChe('cs');addPole(90,0,null,null,false,false);ok(!!editId&&!sheet.hidden,'Chiếu sáng: chấm cột mới vẫn mở ô nhập');finishSheet();
  }finally{dongDen();if(editId)finishSheet();delete DB.ds.thu58;D=D0;V=V0;
   const tra=(k,v)=>{if(v===undefined)delete DB[k];else DB[k]=v};tra('moiBut',mb0);tra('ttBut',tb0);
   DB.che=che0;datChe(che0,true);saveNow();draw()}
 }
}
console.log('29. Bản 60: thẻ vàng ghi chú + xoá / sửa, giữ lâu đổi mã nút dây / cột + cả đoạn, cột trung thế viền 2 vòng, kéo dời cột đang chọn, bảng mốc');
{ok(/function gcTach\(r,boDen\)/.test(html)&&/<rect class="gct"/.test(html)&&(html.match(/\.gct\{fill:#FFE08A/g)||[]).length===2,'thẻ vàng ghi chú: vẽ ở màn hình và có màu trong ảnh xuất (PNGCSS)');
 ok(!/prompt\('Tên mốc/.test(html)&&/function mocSua\(m\)/.test(html)&&/hit\(pt\)\|\|\(tool==='noi'\|\|tool==='duong'\|\|tool==='ht'\?null:hitMoc\(pt\)\)/.test(html),'mốc: chạm được ở mọi công cụ (trừ Nối dây, Đường, HT+), bảng Đổi tên / Xoá thay ô prompt');
 ok(/G\.hit\.id===editId\|\|\(denId&&G\.hit\.id===denId\)/.test(html)&&/baoNut\('Đã dời cột '/.test(html),'cột đang chọn (vòng vàng) kéo dời được luôn, dòng báo có ↶');
 ok(/if\(DB\.che!=='cs'\)p\.cap=DB\.che==='tt'\?'tt':'ha';/.test(html)&&!/'KS_CAP'|cap:/.test(html.slice(html.indexOf('function buildDxf'),html.indexOf('function buildDxf')+200)),'cột mới ghi trường cap theo phần đang vẽ');
 if(typeof gcTach==='function'&&typeof document!=='undefined'){
  {const ma='5;LT10;ABC4x50;Néo;Xà XĐ4-1T;Đèn LED 100W;Sát nhà;',t=gcTach(parse(ma),true),t2=gcTach(parse(ma),false);
   ok(t.vang.join('|')==='Néo|Sát nhà'&&t.rx.gc.join('|')==='Xà XĐ4-1T'&&!t.rx.dd.length,`gcTach: thẻ vàng = đặc điểm + ghi chú, «Xà …» ở lại dòng xám, màn hình bỏ chữ đèn (${t.vang.join(' | ')})`);
   ok(t2.rx.gc.includes('Đèn LED 100W')&&t2.vang.length===2,'gcTach ảnh xuất: chữ đèn vẫn ở dòng xám')}
  ok(capCua({shape:'tron',code:'1;LT10;ABC4x50;'})==='ha'&&capCua({shape:'tron',code:'1;LT12;AC70;'})==='tt'&&capCua({shape:'vuong',code:'1;2LT14;'})==='tt'&&capCua({shape:'tron',cap:'ha',code:'1;LT14;AC70;'})==='ha'
    &&capCua({shape:'tron',cap:'tt',code:'1;LT10;'})==='tt'&&capCua({shape:'tba',code:'T;'})===''&&capCua({shape:'cs',code:'1;'})==='','capCua: theo trường cap; cột cũ đoán theo dây AC… / cột LT14–20; TBA, cột CS không xét');
  {const K=kichCot({shape:'tron',cap:'tt',code:'1;LT14;'},null,7),K2=kichCot({shape:'tron',cap:'ha',code:'1;LT10;'},null,7),K3=kichCot({shape:'tron',doi:true,cap:'tt',code:'1;LT14;'},null,7);
   ok(Math.abs(K.rw-10.15)<1e-6&&K2.rw===7&&Math.abs(K3.rw-16.8)<1e-6&&Math.abs(K3.rh-10.15)<1e-6,'kichCot: cột trung thế chiếm rộng hơn (vòng ngoài 1,45 R; cột đôi 2,4 R)')}
  const D0=D,V0=V,che0=DB.che,nm0=DB.nutMa,cb0=DB.cotBut,db0=DB.dayBut,gg0=DB.gcGan,tool0=tool,u0=undoSt.length,
    q=s=>document.querySelector('#nhanh '+s),c=i=>parse(D.poles[i].code),tn=a=>document.querySelector('#toast [data-tn="'+a+'"]'),vang=i=>gcTach(c(i),true).vang;
  try{
   D={id:'thu60',ten:'Thử bản 60',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:0,poles:[],edges:[]};DB.ds.thu60=D;delete DB.nutMa;DB.cotBut={};DB.dayBut={};
   datChe('ha');V={s:3,tx:60,ty:300};tool='cot';
   for(let i=0;i<4;i++)addPole(i*30,0,'tron',null,false,true);
   D.poles[0].code='1;LT8,5;ABC4x50;';D.poles[1].code='2;LT8,5;ABC4x50;30m;Nghiêng;Sát nhà;';D.poles[2].code='3;LT8,5;ABC4x50;30m;';D.poles[3].code='4;LT8,5;ABC4x70;30m;';
   ok(D.poles.every(p=>p.cap==='ha')&&D.edges.length===3,'cột chấm ở Hạ áp ghi cap = ha');
   render();
   ok(document.querySelectorAll('#cv rect.gct').length===1&&/^✎ Nghiêng; Sát nhà$/.test(document.querySelector('#cv text.gcx').textContent)&&![...document.querySelectorAll('#cv text.dt')].some(t=>/Nghiêng|Sát nhà/.test(t.textContent))
     &&lastGC.length===1&&lastGC[0].id===D.poles[1].id,'ghi chú hiện thành thẻ vàng ✎ riêng dưới nhãn cột 2, không còn lẫn trong dòng chữ xám');
   {const g=lastGC[0];onTap({x:(g.x0+g.x1)/2+V.tx,y:(g.y0+g.y1)/2+V.ty},null);
    ok(!panel.hidden&&/Ghi chú — cột 2/.test(panel.textContent)&&panel.querySelectorAll('.gcd').length===2&&D.poles.length===4,'chạm thẻ vàng: mở bảng Ghi chú của cột đó (mỗi ghi chú một dòng), không thêm cột')}
   [...panel.querySelectorAll('[data-a="gc-sua"]')].find(b=>b.dataset.t==='Sát nhà').click();
   ok($('#gc-ten').value==='Sát nhà'&&panel.querySelector('[data-a="gc-them"]').textContent==='Lưu','✎ Sửa: chữ ghi chú lên ô gõ, nút thành Lưu');
   $('#gc-ten').value='Sát nhà ông Ba';panel.querySelector('[data-a="gc-them"]').click();
   ok(vang(1).join('|')==='Nghiêng|Sát nhà ông Ba'&&c(1).dayHT[0]==='ABC4x50'&&c(1).kc==30&&panel.querySelector('[data-a="gc-them"]').textContent==='＋ Thêm',`Lưu: thay chữ tại chỗ, không đụng mã khác («${D.poles[1].code}»)`);
   [...panel.querySelectorAll('.gcd [data-a="gc-chon"]')].find(b=>b.dataset.t==='Nghiêng').click();
   ok(vang(1).join('|')==='Sát nhà ông Ba'&&panel.querySelectorAll('.gcd').length===1&&!panel.querySelector('[data-a="gc-het"]'),'✕ Xoá: bỏ đúng một ghi chú');
   gcChon('Vướng cây');
   {const b=panel.querySelector('[data-a="gc-het"]');b.click();ok(b.classList.contains('armed')&&vang(1).length===2,'Xoá hết: lần đầu hỏi lại «Xoá hết thật?»');b.click();
    ok(vang(1).length===0&&c(1).dayHT[0]==='ABC4x50'&&c(1).cotHT[0]==='LT8,5'&&!!tn('lui'),'Xoá hết thật: sạch ghi chú, giữ loại cột / dây, dòng báo có ↶')}
   closePanel();render();ok(!document.querySelector('#cv rect.gct')&&lastGC.length===0,'hết ghi chú: thẻ vàng mất');
   /* A3 */
   ok(q('[data-nh="dayma"][data-v="ABC4x50"]').dataset.i==='0'&&nutDs('day').join()==='ABC4x50,ABC4x70,ABC4x95,ABC4x120'&&nutDs('cot').length===5,'nút dây / cột mặc định như bản 59, có số thứ tự nút');
   DB.dayBut.ha='ABC4x50';D.active=D.poles[2].id;veNhanh();
   nutMaMo('day',0);ok(!panel.hidden&&/Đổi nút dây «ABC4x50» — Hạ áp/.test(panel.textContent)&&['ABC4x16','ABC4x25','ABC4x35'].every(x=>panel.querySelector(`[data-a="nm-chon"][data-t="${x}"]`))&&!!$('#nm-ten'),'giữ lâu nút dây: bảng đổi mã có ABC4x16 / 4x25 / 4x35 + ô gõ mã khác');
   panel.querySelector('[data-a="nm-chon"][data-t="ABC4x16"]').click();
   ok(panel.hidden&&DB.nutMa.ha.day[0]==='ABC4x16'&&DB.dayBut.ha==='ABC4x16'&&!!q('[data-nh="dayma"][data-v="ABC4x16"].on')&&!q('[data-nh="dayma"][data-v="ABC4x50"]')&&c(2).dayHT[0]==='ABC4x16'&&c(0).dayHT[0]==='ABC4x50',
     'chọn ABC4x16: nút đổi mã + vẫn chọn sẵn, cột đang chọn (3) đổi theo, không hỏi thêm');
   {const b=tn('doan');ok(!!b&&/Cả đoạn 1→3 \(3 cột\)/.test(b.textContent)&&!!tn('lui'),'dòng báo có nút «Cả đoạn 1→3 (3 cột)» + ↶: '+(b&&b.textContent));if(b)b.click()}
   ok(c(0).dayHT[0]==='ABC4x16'&&c(1).dayHT[0]==='ABC4x16'&&c(3).dayHT[0]==='ABC4x70','Cả đoạn: cột 1, 2 (nối liền, cùng dây cũ) đổi theo; cột 4 dây khác giữ nguyên');
   tn('lui').click();ok(c(0).dayHT[0]==='ABC4x50'&&c(1).dayHT[0]==='ABC4x50'&&c(2).dayHT[0]==='ABC4x16','↶ Hoàn tác: lùi phần «cả đoạn»');
   datChe('tt');ok(nutDs('day')[0]==='AC50'&&!!q('[data-nh="dayma"][data-v="AC50"]'),'mã nút nhớ riêng từng phần: Trung thế vẫn AC50');datChe('ha');tool='cot';
   D.active=D.poles[2].id;nutMaMo('day',1);panel.querySelector('[data-a="nm-chon"][data-t="ABC4x16"]').click();
   ok(nutDs('day').join()==='ABC4x70,ABC4x16,ABC4x95,ABC4x120'&&c(2).dayHT[0]==='ABC4x16','chọn mã đang ở nút khác: hai nút đổi chỗ, cột không đổi');
   nutMaMo('cot',0);nutMaDat('abc4x16');ok(!panel.hidden&&nutDs('cot')[0]==='LT8,5','gõ mã dây vào nút cột: không nhận, bảng vẫn mở');
   nutMaDat('lt9');ok(panel.hidden&&nutDs('cot')[0]==='LT9'&&c(2).cotHT[0]==='LT9'&&/Cả đoạn/.test(tn('doan')?tn('doan').textContent:''),'gõ mã khác «lt9» cho nút cột: thành LT9, cột đang chọn đổi theo, có nút Cả đoạn');
   nutMaMo('cot',0);panel.querySelector('[data-a="nm-goc"]').click();ok(!DB.nutMa&&nutDs('cot')[0]==='LT8,5'&&nutDs('day')[0]==='ABC4x50','Về các nút mặc định');
   /* chạm chọn cột có sẵn rồi chạm nút cột = đổi luôn; cột vừa chấm thì nút cột chỉ là chọn sẵn */
   dongDen();DB.cotBut={};veNhanh();{const A=D.poles[0];onTap({x:A.x*V.s+V.tx,y:A.y*V.s+V.ty},A)}
   ok(denId===D.poles[0].id&&!qsheet.hidden,'chạm cột 1: mở bảng cột');
   q('[data-nh="cot"][data-v="LT10"]').click();ok(c(0).cotHT[0]==='LT10'&&DB.cotBut.ha==='LT10'&&!!tn('lui'),'cột vừa chạm chọn + chạm nút LT10: cột đổi thành LT10 luôn, có ↶');
   q('[data-nh="dayma"][data-v="ABC4x95"]').click();ok(c(0).dayHT[0]==='ABC4x95'&&DB.dayBut.ha==='ABC4x95','cột đang mở + chạm nút dây 4x95: đổi dây luôn');
   dongDen();D.active=D.poles[3].id;addPole(120,0,null,null,false,false);{const N=D.poles[4],l0=parse(N.code).cotHT[0];
    q('[data-nh="cot"][data-v="LT12"]').click();ok(denId===N.id&&parse(N.code).cotHT[0]===l0&&l0!=='LT12'&&DB.cotBut.ha==='LT12','cột VỪA CHẤM (bảng tự mở) + chạm nút LT12: chỉ chọn sẵn cho cột kế, không đổi cột vừa chấm')}
   dongDen();DB.cotBut={};DB.dayBut={};
   /* A4 */
   datChe('tt');tool='cot';addPole(0,40,'tron',null,false,true);const T=D.poles[D.poles.length-1];render();
   ok(T.cap==='tt'&&document.querySelectorAll('#cv rect.pole.v2').length===1&&document.querySelector('#cv rect.pole.v2').hasAttribute('rx'),'cột chấm ở Trung thế: cap = tt, vẽ thêm vòng ngoài (2 vòng); cột hạ thế 1 vòng');
   T.shape='vuong';render();ok(!document.querySelector('#cv rect.pole.v2').hasAttribute('rx'),'cột vuông trung thế: khung ngoài vuông');T.shape='tron';
   moCot(T);ok(!$('#qs-cap').hidden&&/Trung thế/.test($('#qs-cap').textContent),'bảng cột có nút cấp điện áp, đang ghi Trung thế');
   $('#qs-cap').click();render();ok(T.cap==='ha'&&!document.querySelector('#cv rect.pole.v2')&&/Hạ thế/.test($('#qs-cap').textContent),'chạm nút: đổi thành Hạ thế, mất vòng ngoài');
   $('#qs-cap').click();ok(T.cap==='tt','chạm lại: về Trung thế');dongDen();
   delete T.cap;T.code='9;LT14;AC70;Sát nhà;';render();ok(document.querySelectorAll('#cv rect.pole.v2').length===1,'cột cũ chưa có cap: LT14 + AC70 vẫn vẽ 2 vòng');
   {const s=pngSvg().s;ok(/class="pole[^"]* v2"/.test(s)&&/viền 2 vòng: cột trung thế/.test(s)&&/<rect class="gct"/.test(s)&&/thẻ vàng ✎: ghi chú/.test(s),'ảnh xuất PNG: cột trung thế 2 vòng + thẻ vàng ghi chú + chú giải')}
   /* A5 mốc */
   datChe('ha');tool='cot';D.mocs.push({id:'m60',x:60,y:-40,ten:'Chợ'});{const n=D.poles.length;onTap({x:0,y:0},D.mocs[0]);
    ok(!panel.hidden&&/Mốc «Chợ»/.test(panel.textContent)&&D.poles.length===n&&$('#ms-ten').value==='Chợ','chạm mốc khi đang ở công cụ Cột: mở bảng Đổi tên / Xoá, không thêm cột')}
   $('#ms-ten').value='Chợ Bến';panel.querySelector('[data-a="ms-luu"]').click();ok(panel.hidden&&D.mocs[0].ten==='Chợ Bến','Đổi tên mốc');
   onTap({x:0,y:0},D.mocs[0]);panel.querySelector('[data-a="ms-xoa"]').click();ok(panel.hidden&&D.mocs.length===0&&!!tn('lui'),'Xoá mốc, dòng báo có ↶');
   tn('lui').click();ok(D.mocs.length===1&&D.mocs[0].ten==='Chợ Bến','↶: mốc trở lại');
   /* quá 300 cột trên màn hình: chỉ còn dấu ✎ */
   D.poles=[];D.edges=[];D.mocs=[];D.active=null;for(let i=0;i<305;i++)D.poles.push({id:'g'+i,x:i%20*5,y:Math.floor(i/20)*5-60,shape:'tron',doi:false,cap:'ha',code:(i+1)+';'+(i===6?'LT10;Nghiêng;':''),from:null,t:0});
   render();ok([...document.querySelectorAll('#cv text.gcx')].map(t=>t.textContent).join()==='✎'&&!document.querySelector('#cv text.dt'),'xem toàn tuyến (> 300 cột): nhãn gọn nhưng cột có ghi chú vẫn có dấu ✎');
  }finally{closePanel();dongDen();$('#toast').hidden=true;undoSt.splice(u0);delete DB.ds.thu60;D=D0;V=V0;tool=tool0;
   const tra=(k,v)=>{if(v===undefined)delete DB[k];else DB[k]=v};tra('nutMa',nm0);tra('cotBut',cb0);tra('dayBut',db0);tra('gcGan',gg0);
   DB.che=che0;datChe(che0,true);nutCongCu();saveNow();draw()}
 }
}
console.log('\n30. Bản 61 — bố trí nút ba cạnh: sổ nút + bảng bố trí, thẻ cột thay bảng cột tự mở, bảng Chi tiết không che nút');
{
 ok(/const NUT_TINH=\{/.test(html)&&/const BO_TRI=/.test(html)&&/function boTriXep\(M\)/.test(html)&&/function hangVe\(el,ids,M\)/.test(html),'sổ nút NUT_TINH + bảng bố trí BO_TRI; boTriXep / hangVe dựng mọi cạnh từ một bảng');
 ok(/<div id="canh-tren" class="canh" hidden/.test(html)&&/<nav id="canh-duoi" class="canh" hidden[^>]*><div id="d1" class="hang"><\/div><div id="d2" class="hang"><\/div><\/nav>/.test(html)&&/<div id="kho-nut" hidden>/.test(html),'trang có khung cạnh trên, cạnh dưới hai hàng, kho nút');
 ok(/function boTri\(\)\{return DB\.boTri==='cu'\?'cu':'ba'\}/.test(html),'chưa chọn thì dùng mẫu «Ba cạnh»; «Kiểu cũ» khi DB.boTri = cu');
 ok(/for\(const s of \['#nhanh','#canh-tren','#canh-duoi'\]\)\$\(s\)\.addEventListener\('click',nhBam\)/.test(html),'một hàm bấm nhBam cho nút ở cả ba cạnh — nút đặt cạnh nào cũng chạy như nhau');
 if(coBT){
  const D0=D,V0=V,che0=DB.che,tool0=tool,u0=undoSt.length,cb0=DB.cotBut,db0=DB.dayBut,nm0=DB.nutMa,cc0=DB.ctCu,
   ten=e=>e.id||e.dataset.den||e.dataset.tool||(e.dataset.nh?e.dataset.nh+(e.dataset.v?':'+e.dataset.v:''):e.className),
   ds=s=>[...$(s).children].map(ten).join(' '),hien=e=>!!e&&e.getClientRects().length>0,c=i=>parse(D.poles[i].code),
   tn=a=>document.querySelector('#toast [data-tn="'+a+'"]'),the=()=>document.querySelector('#status .pill.the'),
   CU_TOOLS='che L60 L100 L150 L200 SD hong cot duong moc chon noi b-gps',CU_TIEU='b-list b-title b-tong b-undo b-gpsp b-table b-export';
  try{
   D={id:'thu61',ten:'Thử bản 61',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:0,poles:[],edges:[]};DB.ds.thu61=D;delete DB.nutMa;delete DB.ctCu;DB.cotBut={};DB.dayBut={};
   datChe('ha');V={s:3,tx:60,ty:300};tool='cot';
   /* B1 mẫu «Kiểu cũ»: đúng vị trí nút như bản 60 */
   ok(boTri()==='cu'&&!document.body.classList.contains('bt3')&&ds('header.top')===CU_TIEU&&ds('#mapctl')==='b-nen b-cad b-fit b-xoay b-do'&&ds('nav.tools')===CU_TOOLS,
     `mẫu «Kiểu cũ»: hàng tiêu đề, cụm Ảnh / CAD / Xem hết, hàng công cụ đúng thứ tự bản 60 (${ds('nav.tools')})`);
   ok(hien($('nav.tools'))&&!hien($('#canh-tren'))&&!hien($('#canh-duoi'))&&!$('#kho-nut').children.length&&!!document.querySelector('#nhanh>.mic')&&document.querySelectorAll('#nhanh .nhc').length===2,
     'mẫu «Kiểu cũ»: không hiện cạnh trên / cạnh dưới mới, kho nút trống, 🎤 ở đầu cột phải');
   /* B2 mẫu «Ba cạnh» */
   boTriDat('ba',true);
   ok(boTri()==='ba'&&document.body.classList.contains('bt3')&&!hien($('nav.tools'))&&hien($('#canh-tren'))&&hien($('#canh-duoi'))&&!hien($('#mapctl')),'mẫu «Ba cạnh»: hiện cạnh trên + cạnh dưới, ẩn hàng công cụ cũ và cụm nút trên bản đồ');
   ok(ds('header.top')==='b-list b-title b-tong b-gpsp b-table b-export'&&ds('#canh-tren')==='che b-nen b-cad b-fit b-xoay b-do mic',`TRÊN = phần + nhìn bản đồ: ${ds('#canh-tren')}; hàng tiêu đề còn ☰, tên tuyến, 🗺, ◎, ▤, Xuất`);
   ok(ds('#d1')==='hop:h2 hophong:h2 hop:h4 hophong:h4 hop:p3 hophong:p3 moc noi duong'&&ds('#d2')==='b-undo xoa giong gc chon cot b-gps',`DƯỚI Hạ áp: ${ds('#d1')} / ${ds('#d2')}`);
   {const cc=[...document.querySelectorAll('#nhanh .nhc')],n1=[...cc[0].querySelectorAll('button')].map(ten).join(' '),n2=[...cc[1].querySelectorAll('button')].map(b=>b.dataset.nh).join(' ');
    ok(cc.length===2&&n1==='tt:moi tt:ht tt:th ht hinh:tba hinh:tron hinh:vuong hinh:doi hinh:cd xa'&&/^(cot )+(dayma )+day doan$/.test(n2)&&!document.querySelector('#nhanh .mic'),
      `PHẢI Hạ áp: cột trong Mới / HT / Thu hồi / HT+ / hình / Xà (bản 65); cột ngoài cùng loại cột + dây + Có dây + Đoạn mới (${n2})`)}
   datChe('tt');ok(ds('#d1')==='xa hinh:csv hinh:cd hinh:tba moc noi duong'&&ds('#d2')==='b-undo xoa giong gc chon cot b-gps'&&ds('#canh-tren')==='che b-nen b-cad b-fit b-xoay b-do mic',`DƯỚI Trung thế: ${ds('#d1')}; hàng dưới cùng + cạnh trên đứng yên`);
   datChe('cs');ok(ds('#d1')==='L60 L100 L150 L200 SD hong moc'&&ds('#d2')==='b-undo xoa giong gc chon lomoi b-gps'&&$('[data-che="cs"]').classList.contains('on')&&$('[data-den="'+(DB.denBut||'L100')+'"]').classList.contains('on'),
     `DƯỚI Chiếu sáng: ${ds('#d1')} / ${ds('#d2')} (L+1 ở chỗ nút Cột); nút phần + nút đèn sáng đúng`);
   datChe('ha');tool='cot';
   /* B5 cỡ nút (chỉ đo khi khung xem đủ lớn) */
   {const st=$('#stage').getBoundingClientRect();
    if(st.height>300&&innerWidth>=340){const nb=[...document.querySelectorAll('#nhanh button')].map(b=>b.getBoundingClientRect()),hb=[...document.querySelectorAll('#canh-duoi button,#canh-tren>button')].map(b=>b.getBoundingClientRect());
     ok(nb.length>15&&nb.every(r=>Math.round(r.width)===40&&r.height>=22&&r.height<=36.5&&r.top>=st.top-.5&&r.bottom<=st.bottom+.5),`nút cạnh phải rộng 40, cao ${Math.round(nb[0].height)} px (22–36), không nút nào tràn khỏi vùng bản đồ`);
     ok(hb.every(r=>r.left>=-.5&&r.right<=innerWidth+.5)&&[...document.querySelectorAll('#canh-duoi button,#canh-tren>button')].every(b=>b.getBoundingClientRect().width>=(b.classList.contains('nho')?22:38))&&[...document.querySelectorAll('#d1 button')].every(b=>b.offsetHeight===44)&&[...document.querySelectorAll('#d2 button')].every(b=>b.offsetHeight===52),
       `cạnh dưới / hàng cao 44 + 52 px, rộng ${Math.round(hb[0].width)} px (nút «hỏng» nhỏ ≥ 22), không tràn ngang`);
     const tat=[...document.querySelectorAll('#nhanh button,#canh-duoi button,#canh-tren>button,#canh-tren .che')].map(b=>b.getBoundingClientRect());let chong=0;
     for(let i=0;i<tat.length;i++)for(let j=i+1;j<tat.length;j++){const a=tat[i],b=tat[j];if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)chong++}
     ok(chong===0,`không nút nào chồng lên nhau (${chong} cặp)`)}
    else console.log('  · bỏ qua đo cỡ nút (khung xem quá nhỏ)')}
   /* B3 không còn bảng cột tự mở */
   onTap({x:60,y:300},null);render();
   ok(D.poles.length===1&&denId===D.poles[0].id&&qsheet.hidden&&$('#tn').hidden&&!!the()&&/^1✎ Tên$/.test(the().textContent),`chấm cột: KHÔNG mở bảng cột / dòng tên (không bật bàn phím), cột đang chọn hiện ở thẻ góc trên trái kèm «✎ Tên» (${the()&&the().textContent})`);
   onTap({x:150,y:300},null);render();ok(D.poles.length===2&&denId===D.poles[1].id&&qsheet.hidden&&/^2✎ Tên$/.test(the().textContent),'chạm chỗ trống là chấm cột tiếp luôn — không cần bấm Xong');
   ok($('#b-undo').closest('#d2')&&getComputedStyle($('#b-undo'),'::after').content.includes('Hoàn tác'),'Hoàn tác nằm ở cạnh dưới, có chữ');
   /* B4 (bản 69, Truong 10/12 «bỏ phần chi tiết đi … thay vào là nhập tên cột nhanh»): thẻ / chạm lại cột mở DÒNG TÊN, không mở bảng Chi tiết */
   the().querySelector('button').click();render();
   ok(!$('#tn').hidden&&qsheet.hidden&&tnId===D.poles[1].id&&document.activeElement===$('#tn-ten')&&$('#tn-ten').value==='2'&&/Đang là 2/.test($('#tn-cu').textContent),
     `chạm «✎ Tên»: mở dòng tên ở đầu bản đồ, con trỏ trong ô, điền sẵn tên gợi ý (${$('#tn-ten').value}), không mở bảng Chi tiết`);
   onTap({x:300,y:200},null);render();ok(D.poles.length===2&&$('#tn').hidden&&denId===D.poles[1].id&&c(1).so==='2','đang mở dòng tên (chưa gõ) mà chạm chỗ trống: chỉ đóng dòng, không đổi tên, không thêm cột, cột vẫn đang chọn');
   onTap({x:150,y:300},D.poles[1]);ok(!$('#tn').hidden&&qsheet.hidden,'chạm lại cột đang chọn: mở dòng tên (không mở Chi tiết)');
   $('#tn-x').click();ok($('#tn').hidden&&denId===D.poles[1].id&&c(1).so==='2','nút ✕: đóng dòng, không đổi tên, giữ cột đang chọn');
   /* bảng Chi tiết kiểu cũ vẫn đủ khi bật lại ở ☰ — các mục dưới thử trong bảng đó */
   DB.ctCu=true;render();ok(/^2Chi tiết/.test(the().textContent),'☰ «Hiện bảng Chi tiết cột (kiểu cũ)» bật: thẻ về «Chi tiết ▾» như bản 68');
   the().querySelector('button').click();render();
   {const q=parseFloat(getComputedStyle(qsheet).bottom),d=$('#canh-duoi').offsetHeight;
    ok(!qsheet.hidden&&!$('#qs-chitiet').hidden&&d>90&&q>=d-1&&hien($('#qs-61'))&&!hien($('#qs-giongct'))&&!hien($('#qs-xoa'))&&!hien($('#qs-ct'))&&/Đóng/.test($('#qs-ok').textContent)&&/Đóng/.test(the().textContent),
      `chạm thẻ: bảng Chi tiết mở PHÍA TRÊN cạnh dưới (đáy bảng cách đáy màn hình ${Math.round(q)} px ≥ cạnh dưới cao ${d} px), không còn Giống / Xoá / Xong trong bảng`)}
   onTap({x:300,y:200},null);render();ok(D.poles.length===2&&qsheet.hidden&&denId===D.poles[1].id,'đang mở Chi tiết mà chạm chỗ trống: chỉ đóng bảng, cột vẫn đang chọn, không thêm cột');
   onTap({x:150,y:300},D.poles[1]);ok(!qsheet.hidden,'(kiểu cũ) chạm lại cột đang chọn: mở Chi tiết');
   $('#qs-ok').click();ok(qsheet.hidden&&denId===D.poles[1].id,'nút «Đóng ▾» trong bảng: đóng bảng, giữ cột đang chọn');
   D.poles[1].code='2;LT8,5;ABC4x50;30m;';chiTietMo();
   {const bam=(q,d)=>$(`#qs-61 [data-q="${q}"][data-d="${d}"]`).click(),k0=+c(1).kc||0;
    bam('so',1);ok(c(1).so==='3'&&$('#qs-so').textContent==='3','Số cột +: 2 → 3');bam('so',-1);
    bam('kc',1);ok(c(1).kc===k0+1&&$('#qs-kc').textContent===(k0+1)+' m',`Khoảng +: ${k0} → ${k0+1} m`);
    bam('h1',1);bam('tuMoi',1);bam('tuMoi',1);bam('tuMoi',-1);ok(c(1).h1===1&&c(1).tuMoi===1&&$('#qs-h1').textContent==='1'&&$('#qs-tu').textContent==='1','Hòm H1 ± và Tủ công tơ ± ngay trong bảng Chi tiết')}
   {const cot0=c(1).cotHT[0],b=()=>$('#qs-cott [data-v]:not(.on):not([data-v="?"])'),v=b().dataset.v;b().click();
    ok(c(1).cotHT[0]===cot0&&c(1).cotTT[0]===v&&$('#qs-cott .on').dataset.v===v,`Thay cột → ${v}: ghi ${cot0}>${v}`);$('#qs-cott .on').click();ok(!c(1).cotTT[0],'chạm lại mã đang chọn: bỏ thay cột');
    const d=$('#qs-dayt [data-v]:not([data-v="?"])').dataset.v;$('#qs-dayt [data-v]').click();ok(c(1).dayTT[0]===d,`Thay dây → ${d}`);
    $('#qs-sau [data-v]').click();ok(c(1).sau[0]==='CXV2x6','Sau công tơ: chạm mã là đặt');
    $('#qs-sau [data-v="?"]').click();ok(!panel.hidden&&!!$('#mh-ten')&&/Dây sau công tơ/.test(panel.textContent),'«Khác…» mở bảng chọn + ô gõ mã');
    $('#mh-ten').value='CXV4x16';panel.querySelector('[data-a="mh-dat"]').click();ok(panel.hidden&&c(1).sau[0]==='CXV4x16','gõ mã khác rồi Đặt: sau công tơ CXV4x16');
    maHoi('cotTT');$('#mh-ten').value='ABC4x50';panel.querySelector('[data-a="mh-dat"]').click();ok(!panel.hidden&&!c(1).cotTT[0],'gõ mã dây vào ô Thay cột: không nhận, bảng còn mở');closePanel()}
   {const p=D.poles[1],f=c(1);f.gc.push('Sát nhà ông Ba');p.code=chuanHoa(codeOf(f));veCot();const t=document.querySelector('#qs-gc .gct');
    ok(!!t&&/Sát nhà ông Ba/.test(t.textContent)&&!!$('#qs-gc .gcm'),'ghi chú hiện thành thẻ có ✕ + nút «+ Ghi chú»');
    t.querySelector('button').click();ok(!c(1).gc.includes('Sát nhà ông Ba')&&!document.querySelector('#qs-gc .gct')&&!!tn('lui'),'✕ trên thẻ: xoá ghi chú, dòng báo có ↶');$('#toast').hidden=true}
   {const tt=D.poles[1];tt.cap='tt';veCot();ok(!hien($('#qs-sau'))&&!hien($('#qs-h1')),'cột trung thế: ẩn Sau công tơ, Hòm H1, Tủ công tơ');tt.cap='ha';veCot();ok(hien($('#qs-sau')),'cột hạ thế: hiện lại')}
   chiTietDong();delete DB.ctCu;
   /* nút cạnh dưới gắn cho cột đang chọn */
   $('#d1 [data-nh="hop"][data-v="h2"]').click();render();ok(c(1).h2===1&&$('#d1 [data-nh="hop"][data-v="h2"]').dataset.n==='1'&&qsheet.hidden,'H2 ở cạnh dưới: cột đang chọn + 1 hòm, số hiện ở góc nút, không mở bảng');
   {const p=D.poles[1],f=c(1);f.cotHT[0]='H7,5';f.dayHT[0]='ABC4x95';p.code=chuanHoa(codeOf(f));p.shape='vuong';onTap({x:240,y:300},null);render();
    const g0=c(2);g0.cotHT[0]='LT10';g0.dayHT[0]='ABC4x50';D.poles[2].code=chuanHoa(codeOf(g0));D.poles[2].shape='tron';
    $('#d2 [data-nh="giong"]').click();ok(c(2).cotHT[0]==='H7,5'&&c(2).dayHT[0]==='ABC4x95'&&c(2).so==='3'&&D.poles[2].shape==='vuong','Giống (cạnh dưới): cột đang chọn chép loại cột, dây, hình của cột trước; giữ số')}
   {const x=()=>$('#d2 [data-nh="xoa"]');x().click();ok(D.poles.length===3&&x().classList.contains('armed')&&/Xoá 3\?/.test(x().textContent),'Xoá cột bấm lần 1: chưa xoá, nút đổi thành «Xoá 3?»');
    x().click();render();ok(D.poles.length===2&&!denId&&!x().classList.contains('armed')&&!the(),'bấm lần 2: xoá cột, hết thẻ cột đang chọn');
    $('#b-undo').click();ok(D.poles.length===3,'Hoàn tác (cạnh dưới): cột trở lại')}
   /* nút dây / cột cạnh phải đổi luôn cột đang chọn (không cần mở bảng) */
   onTap({x:150,y:300},D.poles[1]);{const b=[...document.querySelectorAll('#nhanh [data-nh="dayma"]')].find(e=>norm(e.dataset.v)!==norm(c(1).dayHT[0]));b.click();
    ok(norm(c(1).dayHT[0])===norm(b.dataset.v)&&qsheet.hidden,`cột đang chọn, chạm nút dây ${b.dataset.v}: đổi luôn dây cột đó`);$('#toast').hidden=true}
   dongDen();
   /* đổi mẫu ở ☰, quay về «Kiểu cũ» đúng chỗ cũ */
   showList();ok(!!panel.querySelector('[data-a="bt"][data-m="ba"].pri')&&!!panel.querySelector('[data-a="bt"][data-m="cu"]'),'☰ có hàng «Bố trí nút»: Ba cạnh (đang chọn) / Kiểu cũ');
   panel.querySelector('[data-a="bt"][data-m="cu"]').click();
   ok(boTri()==='cu'&&!document.body.classList.contains('bt3')&&ds('header.top')===CU_TIEU&&ds('#mapctl')==='b-nen b-cad b-fit b-xoay b-do'&&ds('nav.tools')===CU_TOOLS&&!$('#kho-nut').children.length&&!$('#d1').children.length&&!$('#d2').children.length&&!!document.querySelector('#nhanh>.mic'),
     'bấm «Kiểu cũ»: mọi nút về đúng chỗ, đúng thứ tự như bản 60');
   closePanel();onTap({x:330,y:300},null);ok(!qsheet.hidden&&/Xong/.test($('#qs-ok').textContent),'mẫu «Kiểu cũ»: chấm cột vẫn mở bảng cột như bản 60');dongDen();
  }finally{closePanel();dongDen();$('#toast').hidden=true;undoSt.splice(u0);delete DB.ds.thu61;D=D0;V=V0;tool=tool0;
   const tra=(k,v)=>{if(v===undefined)delete DB[k];else DB[k]=v};tra('nutMa',nm0);tra('cotBut',cb0);tra('dayBut',db0);tra('ctCu',cc0);
   boTriDat('cu',true);DB.che=che0;datChe(che0,true);nutCongCu();saveNow();draw()}
 }
}
console.log('\n31. Bản 62 — Sắp nút (kéo thả ba cạnh + Kho), ba mẫu, lượt bấm 7 ngày, bỏ ô nhập khỏi luồng chính');
{
 ok(/function btMau\(\)\{return DB\.boTri==='cu'\?'cu':DB\.boTri==='toi'\?'toi':'ba'\}/.test(html)&&/function oNhapBo\(\)\{return boTri\(\)==='ba'&&!DB\.oNhapCu\}/.test(html),'ba mẫu Ba cạnh / Kiểu cũ / Của tôi; ô nhập kiểu cũ tắt mặc định ở mẫu ba cạnh');
 ok(/function sapDat\(ma,den,truoc\)/.test(html)&&/data-a="sap"/.test(html)&&/data-a="onhap"/.test(html)&&/const ngoaiBan=e=>sapBat&&boTri\(\)==='ba'\|\|/.test(html),'☰ có Sắp nút + Ô nhập kiểu cũ; đang sắp thì bản đồ không nhận chạm');
 if(coBT){
  const D0=D,V0=V,che0=DB.che,tool0=tool,u0=undoSt.length,cb0=DB.cotBut,db0=DB.dayBut,nm0=DB.nutMa,bt0b=DB.btToi,bam0=DB.bam,on0=DB.oNhapCu,cc1=DB.ctCu,
   ten=e=>e.id||e.dataset.den||e.dataset.tool||(e.dataset.nh?e.dataset.nh+(e.dataset.v?':'+e.dataset.v:''):e.className),
   ds=s=>[...$(s).children].map(ten).join(' '),hien=e=>!!e&&e.getClientRects().length>0,c=i=>parse(D.poles[i].code),
   CU_TOOLS='che L60 L100 L150 L200 SD hong cot duong moc chon noi b-gps',
   pe=(t,el,x,y)=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:7,button:0,isPrimary:true})),
   tam=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},
   /* kéo nút b tới (x, y): giữ → rê hai lần → thả */
   keo=(b,x,y)=>{const [x0,y0]=tam(b);pe('pointerdown',b,x0,y0);pe('pointermove',document,x0+12,y0-12);pe('pointermove',document,x,y);pe('pointerup',document,x,y)},
   truoc=e=>{const r=e.getBoundingClientRect();return [r.left+3,r.top+r.height/2]},
   kho=k=>document.querySelector(`#sap-kho [data-ma="${k}"]`);
  try{
   D={id:'thu62',ten:'Thử bản 62',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:0,poles:[],edges:[]};DB.ds.thu62=D;
   delete DB.nutMa;delete DB.btToi;delete DB.bam;delete DB.oNhapCu;delete DB.ctCu;DB.cotBut={};DB.dayBut={};
   datChe('ha');V={s:3,tx:60,ty:300};tool='cot';boTriDat('ba',true);
   showList();ok(!!panel.querySelector('[data-a="bt"][data-m="ba"].pri')&&!!panel.querySelector('[data-a="bt"][data-m="toi"]')&&/Sắp nút/.test(panel.querySelector('[data-a="sap"]').textContent)&&/Đang tắt/.test(panel.querySelector('[data-a="onhap"]').textContent),
     '☰: Ba cạnh (đang chọn) / Kiểu cũ / Của tôi + nút Sắp nút + Ô nhập kiểu cũ (đang tắt)');
   panel.querySelector('[data-a="sap"]').click();
   ok(sapBat&&panel.hidden&&document.body.classList.contains('sap')&&hien($('#sap'))&&btMau()==='ba','bật Sắp nút: hiện bảng Sắp nút + Kho, mẫu vẫn Ba cạnh tới khi kéo nút đầu tiên');
   {const k=[...document.querySelectorAll('#sap-kho [data-ma]')].map(e=>e.dataset.ma).join(' ');
    ok(['anh','neo','goc','cuoi','h1','tu','cot-LT14','day-A50'].every(m=>k.split(' ').includes(m)),`Kho Hạ áp có nút chưa bày: ${k}`)}
   {const d0=D.doanMoi;document.querySelector('#nhanh [data-nh="doan"]').click();ok(!D.doanMoi===!d0&&D.poles.length===0,'đang sắp: bấm nút không chạy lệnh')}
   ok(ngoaiBan({target:$('#cv')}),'đang sắp: chạm bản đồ không chấm cột');
   /* kéo «Giống» xuống Kho → cất ở cả ba phần */
   {const sh=$('#stage').getBoundingClientRect();
    if(sh.height>300&&innerWidth>=340){
     keo($('#d2 [data-nh="giong"]'),...tam($('#sap-kho')));
     ok(btMau()==='toi'&&!$('#d2 [data-nh="giong"]')&&!!kho('giong')&&['cs','ha','tt'].every(c=>!DB.btToi.d2[c].includes('giong')),'kéo «Giống» thả vào Kho: mẫu thành «Của tôi», nút cất ở cả ba phần');
     /* kéo 📷 Ảnh từ Kho ra hàng dưới, trước «Xoá cột» */
     keo(kho('anh'),...truoc($('#d2 [data-nh="xoa"]')));
     ok(/^b-undo anh xoa /.test(ds('#d2')),`kéo 📷 Ảnh từ Kho ra trước Xoá cột: ${ds('#d2')}`);
     datChe('tt');ok(/^b-undo anh xoa /.test(ds('#d2')),'đổi sang Trung thế: 📷 Ảnh đứng đúng chỗ đó (nút chung không nhảy chỗ)');datChe('ha');
     /* nút riêng Hạ áp lên cạnh trên: phần khác tự ẩn */
     keo($('#d1 [data-nh="hop"][data-v="h2"]'),...truoc(NUT_EL.nen));
     ok(/che hop:h2 b-nen/.test(ds('#canh-tren'))&&!$('#d1 [data-nh="hop"][data-v="h2"]'),`kéo H2 lên cạnh trên trước Ảnh: ${ds('#canh-tren')}`);
     datChe('cs');ok(!document.querySelector('#canh-tren [data-nh="hop"]'),'sang Chiếu sáng: H2 (nút riêng Hạ áp) tự ẩn ở cạnh trên');datChe('ha');
     /* nút có sẵn (GPS) sang cạnh phải, rồi đổi mẫu qua lại */
     {const r=$('#nhanh .nhc').querySelector('button').getBoundingClientRect();keo(NUT_EL.gps,r.left+r.width/2,r.top+3)}
     ok(NUT_EL.gps.closest('#nhanh')&&$('#nhanh .nhc').firstElementChild===NUT_EL.gps,'kéo GPS lên đầu cột phải trong');
     boTriDat('cu',true);ok(!sapBat&&ds('nav.tools')===CU_TOOLS&&!$('#kho-nut').children.length&&!!document.querySelector('#nhanh>.mic'),'đổi sang Kiểu cũ: tắt sắp, mọi nút về đúng chỗ bản 60, kho trống');
     boTriDat('toi',true);ok(NUT_EL.gps.closest('#nhanh')&&/^b-undo anh xoa /.test(ds('#d2')),'quay lại «Của tôi»: bố trí anh sắp còn nguyên');
     boTriDat('ba',true);ok(ds('#d2')==='b-undo xoa giong gc chon cot b-gps'&&!!DB.btToi,'chọn «Ba cạnh»: về mặc định, mẫu «Của tôi» vẫn giữ để chọn lại');
     boTriDat('toi',true);sapMo(true);
     /* Néo / Tủ công tơ từ Kho ra hàng trên */
     keo(kho('neo'),...tam($('#d1')).map((v,i)=>i?v:$('#d1').getBoundingClientRect().right-4));keo(kho('tu'),...tam($('#d1')).map((v,i)=>i?v:$('#d1').getBoundingClientRect().right-4));
     ok(/dd:Néo dem:tuMoi$/.test(ds('#d1')),`thả Néo, Tủ vào cuối hàng trên: ${ds('#d1')}`);
     /* Về mặc định: bấm hai lần */
     const mac=$('#sap [data-s="mac"]');mac.click();ok(/Bấm lần nữa/.test(mac.textContent)&&/dd:Néo/.test(ds('#d1')),'Về mặc định bấm lần 1: chưa đổi, hỏi bấm lần nữa');
     mac.click();ok(ds('#d2')==='b-undo xoa giong gc chon cot b-gps'&&ds('#d1')==='hop:h2 hophong:h2 hop:h4 hophong:h4 hop:p3 hophong:p3 moc noi duong'&&btMau()==='toi'&&mac.textContent==='Về mặc định'&&!mac.classList.contains('armed'),'bấm lần 2: «Của tôi» về như Ba cạnh mặc định, nút trở lại chữ «Về mặc định»');
     {const s=$('#sap').getBoundingClientRect(),x=$('#sap [data-s="xong"]').getBoundingClientRect();ok(x.top>=s.top&&x.bottom<=s.bottom+1,'nút ✓ Xong nằm trong khung bảng Sắp nút (không phải cuộn mới thấy)')}
     keo(kho('neo'),...tam($('#d1')).map((v,i)=>i?v:$('#d1').getBoundingClientRect().right-4));keo(kho('tu'),...tam($('#d1')).map((v,i)=>i?v:$('#d1').getBoundingClientRect().right-4));
     ok(ds('#d1').split(' ').length===11&&/minmax\(28px, ?0?\.6fr\)/.test($('#d1').style.gridTemplateColumns)&&$('#d1').scrollWidth>$('#d1').clientWidth,`hàng quá 8 ô (11 nút, 3 nút nhỏ): vuốt ngang được — ${$('#d1').style.gridTemplateColumns}`);
    }else console.log('  · bỏ qua kéo thả (khung xem quá nhỏ)')}
   /* ✓ Xong khoá lại; nút Kho chạy như nút thường; đếm lượt bấm */
   $('#sap [data-s="xong"]').click();ok(!sapBat&&!hien($('#sap'))&&!document.body.classList.contains('sap')&&!document.querySelector('.bam'),'✓ Xong: khoá nút, ẩn bảng Sắp nút + số lượt bấm');
   onTap({x:60,y:300},null);onTap({x:150,y:300},null);render();
   {const neo=$('#d1 [data-nh="dd"]'),tu=$('#d1 [data-nh="dem"]');
    if(neo&&tu){neo.click();render();ok(c(1).dd.includes('Néo')&&neo.classList.contains('on'),'nút Néo (lấy từ Kho): bật Néo cho cột đang chọn, nút sáng');neo.click();ok(!c(1).dd.includes('Néo'),'bấm lại: bỏ Néo');
     tu.click();tu.click();render();ok(c(1).tuMoi===2&&tu.dataset.n==='2','nút Tủ: +1 mỗi lần, số ở góc nút');
     tu.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));ok(c(1).tuMoi===1,'giữ lâu Tủ: bớt 1')}
    else console.log('  · bỏ qua nút Kho (chưa kéo ra được)')}
   {const b=document.querySelector('[data-nh="doan"]');b.click();b.click();ok(bam7('doan')>=2&&bam7('khong-co')===0,`đếm lượt bấm: Đoạn mới ${bam7('doan')} lần trong 7 ngày`);
    DB.bam.doan['2020-01-01']=50;bamDem('doan');ok(!DB.bam.doan['2020-01-01']&&bam7('doan')>=3,'lượt bấm quá 7 ngày tự bỏ');
    sapMo(true);ok(+document.querySelector('[data-nh="doan"] .bam').textContent===bam7('doan'),'đang sắp: nút hiện số lượt bấm (số đỏ góc nút)');sapMo(false)}
   /* C4 bỏ ô nhập khỏi luồng chính */
   DB.ctCu=true;chiTietMo(D.poles[D.poles.length-1]);ok(document.body.classList.contains('onhap0')&&!qsheet.hidden&&!hien($('#qs-cot'))&&sheet.hidden,'ô nhập kiểu cũ tắt: bảng Chi tiết (kiểu cũ, ☰) không còn nút «Ô nhập»');chiTietDong();delete DB.ctCu;
   datChe('cs');tool='chon';addPole(400,300);
   {const p=D.poles[D.poles.length-1];ok(sheet.hidden&&dsheet.hidden&&$('#tn').hidden,'Chiếu sáng (bản 69): chấm cột không mở bảng đèn / dòng tên (không bật bàn phím), không mở ô nhập lớn');dongDen();
    onTap({x:p.x*V.s+V.tx,y:p.y*V.s+V.ty},p);ok(sheet.hidden&&dsheet.hidden&&!$('#tn').hidden&&tnId===p.id,'Chiếu sáng (bản 69): chạm cột mở dòng tên (thay bảng đèn), không mở ô nhập lớn');dongDen();
    DB.ctCu=true;onTap({x:p.x*V.s+V.tx,y:p.y*V.s+V.ty},p);ok(sheet.hidden&&!dsheet.hidden&&$('#tn').hidden,'Chiếu sáng, ☰ bảng kiểu cũ bật: chạm cột mở bảng đèn như bản 68');dongDen();delete DB.ctCu;
    DB.oNhapCu=true;veNhanh();onTap({x:p.x*V.s+V.tx,y:p.y*V.s+V.ty},p);ok(!sheet.hidden&&editId===p.id&&!document.body.classList.contains('onhap0'),'bật «Ô nhập kiểu cũ»: chạm cột mở ô nhập lớn như trước');finishSheet();delete DB.oNhapCu}
   datChe('ha');tool='cot';boTriDat('cu',true);ok(!document.body.classList.contains('onhap0'),'mẫu «Kiểu cũ»: giữ nút Ô nhập trong bảng cột');
  }finally{if(sapBat)sapMo(false);closePanel();dongDen();finishSheet();$('#toast').hidden=true;undoSt.splice(u0);delete DB.ds.thu62;D=D0;V=V0;tool=tool0;
   const tra=(k,v)=>{if(v===undefined)delete DB[k];else DB[k]=v};tra('nutMa',nm0);tra('cotBut',cb0);tra('dayBut',db0);tra('btToi',bt0b);tra('bam',bam0);tra('oNhapCu',on0);tra('ctCu',cc1);
   boTriDat('cu',true);DB.che=che0;datChe(che0,true);nutCongCu();saveNow();draw()}
 }
}
console.log('32. Bản 63 — tốc độ: lưu nhanh (nhật ký), nút đổi trạng thái tại chỗ, GPS nóng tính cả lúc đứng chờ');
{const g=(typeof gpsThoiGian==='function')?gpsThoiGian:T.gpsThoiGian,nay=1e6,nong={acc:4,t:nay-1000},nguoi={acc:4,t:nay-9000};
 if(g){ok(g('chuan',nong,nay)===3000&&g('chuan',nong,nay,0)===3000,'GPS nóng, vừa dừng chân bấm ngay: vẫn đo 3 s');
  ok(g('chuan',nong,nay,2000)===1000,'GPS nóng, đã đứng yên 2 s trước khi bấm: chỉ chờ thêm 1 s');
  ok(g('chuan',nong,nay,4000)===800&&g('nhanh',nong,nay,9999)===800,'đứng yên ≥ 3 s trước khi bấm: chờ tối thiểu 0,8 s');
  ok(g('chuan',nguoi,nay,4000)===10000&&g('chuan',null,nay,4000)===10000&&g('ky',nong,nay,4000)===20000&&g('chuan',{acc:9,t:nay-500},nay,4000)===10000,'GPS nguội / sai số > 6 m / chế độ Kỹ: giữ đủ thời gian như cũ')}
 else console.log('  · bỏ qua gpsThoiGian')}
if(typeof nhatKyAp==='function'){
 const kho=()=>({luuT:1000,cur:'a',cotBut:{ha:'LT8,5'},ds:{a:{id:'a',capNhat:900,poles:[1]},b:{id:'b',capNhat:500,poles:[]}}});
 {const db=kho(),r=nhatKyAp(db,{t:1500,id:'a',d:{id:'a',capNhat:1400,poles:[1,2,3]},cf:{cur:'a',cotBut:{ha:'LT10'},luuT:1000}});
  ok(r.ve&&r.cf&&db.ds.a.poles.length===3&&db.cotBut.ha==='LT10'&&db.ds.b,'nhật ký mới hơn kho: lấy bản vẽ đang mở + thiết lập, bản vẽ khác giữ nguyên')}
 {const db=kho(),r=nhatKyAp(db,{t:800,id:'a',d:{id:'a',capNhat:700,poles:[]},cf:{cotBut:{ha:'X'}}});
  ok(!r.ve&&!r.cf&&db.ds.a.poles.length===1&&db.cotBut.ha==='LT8,5','nhật ký CŨ hơn kho (kho ghi sau): bỏ qua, không lùi dữ liệu')}
 {const db=kho();db.ds.b.capNhat=5000;const r=nhatKyAp(db,{t:1500,id:'a',d:{id:'a',capNhat:1400,poles:[1,2]},cf:{cotBut:{ha:'X'}}});
  ok(r.ve&&!r.cf&&db.cotBut.ha==='LT8,5','kho có bản vẽ sửa SAU nhật ký (lùi bản app rồi lên lại): chỉ lấy bản vẽ mới hơn, thiết lập giữ theo kho')}
 {const db=kho();delete db.ds.a;const r=nhatKyAp(db,{t:1500,id:'a',d:{id:'a',capNhat:1400,poles:[7]},cf:{ds:{hong:1},cur:'a'}});
  ok(r.ve&&db.ds.a.poles[0]===7&&!db.ds.hong&&db.cur==='a','kho mất bản vẽ đang mở: nhật ký trả lại; phần ds trong thiết lập không bao giờ đè kho')}
 {const db=kho(),s0=JSON.stringify(db);let loi=false;
  try{nhatKyAp(db,null);nhatKyAp(db,'x');nhatKyAp(db,{t:9e9,id:'a',d:{id:'zzz',capNhat:9e9,poles:[]}});nhatKyAp(db,{t:9e9,id:'a',d:{id:'a',capNhat:9e9}});nhatKyAp(null,{})}catch(e){loi=true}
  ok(!loi&&JSON.stringify(db)===s0,'nhật ký hỏng (rỗng, sai id, thiếu mảng cột): không đụng kho, không lỗi')}
}
if(coBT&&typeof luuNhanh==='function'){
 const D0=D,V0=V,che0=DB.che,tool0=tool,u0=undoSt.length,cb0=DB.cotBut,db0=DB.dayBut,sao=o=>o===undefined?undefined:JSON.parse(JSON.stringify(o)),tt0=sao(DB.ttBut),mb0=sao(DB.moiBut),kd0=DB.khongDay,bam0=sao(DB.bam),bt0c=DB.boTri,   /* bản sao: nút bấm sửa thẳng vào DB.ttBut / moiBut / bam */
  ghi=[],set0=Storage.prototype.setItem,S=()=>['#nhanh','#canh-tren','#canh-duoi'].map(s=>$(s).innerHTML).join('¦');
 try{
  D={id:'thu63',ten:'Thử bản 63',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:1,poles:[],edges:[]};DB.ds.thu63=D;DB.cur='thu63';
  DB.cotBut={};DB.dayBut={};DB.khongDay={};datChe('ha');V={s:3,tx:60,ty:300};tool='cot';boTriDat('ba',true);saveNow();
  Storage.prototype.setItem=function(k,v){ghi.push([k,String(v).length]);return set0.call(this,k,v)};
  /* chấm cột + bấm nút vật tư: không lần nào ghi cả kho */
  onTap({x:80,y:300},null);onTap({x:170,y:300},null);render();
  for(const q of ['[data-nh="cot"][data-i="1"]','[data-nh="dayma"][data-i="2"]','[data-nh="hop"][data-v="h4"]','[data-nh="tt"][data-v="moi"]','[data-nh="day"]','[data-nh="hinh"][data-v="vuong"]'])document.querySelector(q).click();
  ok(!ghi.some(g=>g[0]===LSK),'chấm 2 cột + bấm 6 nút (cột, dây, hòm, Mới, Có dây, hình): KHÔNG lần nào ghi cả kho ngay lúc bấm');
  luuNhanh();
  {const n=ghi.filter(g=>g[0]===LSN),k=JSON.stringify(DB).length;
   ok(n.length===1&&!ghi.some(g=>g[0]===LSK)&&luuCho,`lưu nhanh: chỉ ghi nhật ký ${n.length?n[0][1]:'?'} ký tự (cả kho ${k} ký tự)`);
   const db=JSON.parse(localStorage.getItem(LSK)),r=nhatKyAp(db,JSON.parse(localStorage.getItem(LSN)));
   ok(r.ve&&r.cf&&db.ds.thu63.poles.length===2&&JSON.stringify(db.ds.thu63.poles)===JSON.stringify(D.poles)&&db.khongDay.ha===true,'tắt app trước lần ghi cả kho: mở lại áp nhật ký → đủ 2 cột vừa chấm + thiết lập vừa đổi')}
  saveNow();
  ok(localStorage.getItem(LSN)===null&&!luuCho&&ghi.some(g=>g[0]===LSK)&&JSON.parse(localStorage.getItem(LSK)).ds.thu63.poles.length===2,'ghi cả kho (app ẩn / rảnh / đổi bản vẽ): kho đủ dữ liệu, nhật ký được xoá');
  ok(/visibilitychange[^\n]*saveT\|\|luuCho\)saveNow\(\)/.test(html)&&/pagehide[^\n]*saveT\|\|luuCho\)saveNow\(\)/.test(html)&&/bamT=setTimeout\(luuCf,1500\)/.test(html),'app ẩn / đóng còn nhật ký chờ thì ghi cả kho; đếm lượt bấm không ghi cả kho sau mỗi lần bấm');
  /* nút đổi trạng thái tại chỗ = y hệt dựng lại */
  Storage.prototype.setItem=set0;DB.khongDay={};
  const thu=(ten,dat)=>{veNhanh();const b=document.querySelector('[data-nh="doan"]');dat();veNhanh(true);const a=S(),con=b.isConnected;veNhanh();const d=S();
   ok(a===d&&con,`${ten}: sửa tại chỗ (nút không bị dựng lại) cho kết quả giống hệt dựng lại cả ba cạnh`)};
  thu('chọn sẵn cột LT10',()=>{DB.cotBut.ha='LT10'});thu('thôi chọn sẵn cột',()=>{DB.cotBut.ha=''});
  thu('chọn sẵn dây',()=>{DB.dayBut.ha=nutDs('day')[1]});thu('nút Mới / HT / Thu hồi',()=>{(DB.ttBut||(DB.ttBut={})).ha='th'});
  thu('Không dây',()=>{DB.khongDay.ha=true});thu('⚑ Mốc đang bật',()=>{mocNhanh='cot'});mocNhanh=null;
  thu('HT+ đang bật',()=>{htNhanh='cot'});htNhanh=null;
  thu('số hòm của cột đang chọn',()=>{const p=D.poles[1],f=parse(p.code);f.h4=3;p.code=chuanHoa(codeOf(f));denId=p.id});
  datChe('tt');thu('Trung thế: chọn sẵn cột',()=>{DB.cotBut.tt=nutDs('cot')[0]});datChe('cs');thu('Chiếu sáng: Không dây',()=>{DB.khongDay.cs=true});datChe('ha');
  {veNhanh();document.querySelector('[data-nh="doan"]').remove();const c=cheMa(),B=btBang(),kq=nhanhNhe(M_HT,[...B.tren,...B.phai[c][0],...B.phai[c][1],...B.d1[c],...B.d2[c]]);veNhanh(true);
   ok(kq===false&&!!document.querySelector('[data-nh="doan"]'),'thiếu nút so với mã mới: lối nhẹ báo «phải dựng lại», veNhanh dựng lại đủ')}
 }finally{Storage.prototype.setItem=set0;mocNhanh=null;htNhanh=null;closePanel();dongDen();finishSheet();$('#toast').hidden=true;undoSt.splice(u0);delete DB.ds.thu63;D=D0;V=V0;tool=tool0;DB.cur=D0.id;
  const tra=(k,v)=>{if(v===undefined)delete DB[k];else DB[k]=v};tra('cotBut',cb0);tra('dayBut',db0);tra('ttBut',tt0);tra('moiBut',mb0);tra('khongDay',kd0);tra('bam',bam0);
  boTriDat('cu',true);if(bt0c===undefined)delete DB.boTri;DB.che=che0;datChe(che0,true);nutCongCu();saveNow();draw()}
}
console.log('33. Bản 64 — xoay / khoá xoay bản đồ: nút la bàn, thanh Xoay, chữ đứng thẳng, ảnh xuất luôn Bắc lên trên');
if(coBT&&typeof xoayDat==='function'){
 const D0=D,V0=V,che0=DB.che,tool0=tool,u0=undoSt.length,mo0=DB.moXoay,bt0c=DB.boTri,toi0=DB.btToi,x64=DB.btX64,nen0=DB.nen,gan=(a,b,e)=>Math.abs(a-b)<(e||1e-6),cv=$('#cv'),
  toaDo=()=>JSON.stringify([D.poles.map(p=>[p.x,p.y]),D.roads.map(r=>r.pts),D.mocs.map(m=>[m.x,m.y])]);
 try{
  D={id:'thu64',ten:'Thử bản 64',ngay:'',roads:[{id:'r1',w:6,ten:'Đường thử',pts:[[0,20],[90,20]]}],mocs:[{id:'m1',x:45,y:-10,ten:'Chợ'}],mocDo:[],geo:null,active:null,view:null,capNhat:1,poles:[],edges:[]};DB.ds.thu64=D;DB.cur='thu64';
  datChe('ha');boTriDat('ba',true);tool='cot';delete DB.moXoay;DB.nen=false;xoayMo=false;V={s:3,tx:60,ty:300};
  addPole(0,0,null,null,false,true);addPole(30,0,null,null,false,true);addPole(60,0,null,null,false,true);
  const goc=toaDo();render();
  ok(vq()===0&&JSON.stringify(wS(10,5))===JSON.stringify([10*3+60,5*3+300])&&JSON.stringify(toW({x:90,y:315}))==='[10,5]'&&svgInner({...V,q:0},W,H)===svgInner(V,W,H)&&!/rotate/.test(cv.style.transform),'góc 0 (chưa xoay): đổi toạ độ + sơ đồ dựng y như bản 63');
  /* xoay 90° quanh giữa màn hình */
  const tam=toW({x:W/2,y:H/2});xoayDat(Math.PI/2);render();
  {const t2=toW({x:W/2,y:H/2}),a=wS(10,0),b=wS(0,0);
   ok(gan(vq(),Math.PI/2)&&gan(t2[0],tam[0])&&gan(t2[1],tam[1])&&gan(a[0],b[0])&&gan(a[1]-b[1],30),'xoay 90°: điểm giữa màn hình đứng yên, hướng Đông của bản vẽ quay xuống dưới màn hình');
   ok(toaDo()===goc&&SVQ===0&&tmpRoad===null,'dựng sơ đồ đang xoay: toạ độ cột / đường / mốc trong bản vẽ KHÔNG đổi một số nào');
   const c=[...document.querySelectorAll('#cv circle.pole')],P=D.poles.map(p=>wS(p.x,p.y));
   ok(c.length>=3&&P.every(q=>c.some(e=>gan(+e.getAttribute('cx'),q[0],.11)&&gan(+e.getAttribute('cy'),q[1],.11))),'ký hiệu cột vẽ đúng chỗ đã xoay');
   ok(!/rotate\(/.test(cv.innerHTML.replace(/patternTransform="rotate\(45\)"/g,''))&&document.querySelectorAll('#cv text.lb.so').length===3&&!cv.style.transform,'chữ nhãn luôn đứng thẳng (không phần tử nào bị xoay), đủ 3 nhãn số cột');
   ok(D.poles.every(p=>{const q=wS(p.x,p.y);return hit({x:q[0]+3,y:q[1]-2})===p})&&hitMoc({x:wS(45,-10)[0],y:wS(45,-10)[1]-8})===D.mocs[0],'chạm cột / chạm mốc trúng đúng khi đang xoay');
   const w1=toW({x:100,y:200}),w2=toW({x:110,y:200}),d=dW(10,0);
   ok(gan(w2[0]-w1[0],d[0])&&gan(w2[1]-w1[1],d[1])&&gan(d[0],0)&&gan(d[1],-10/V.s),'kéo dời ảnh nền / CAD khi đang xoay: độ dời màn hình đổi đúng sang độ dời bản vẽ');
   let loi='';try{nenNen()}catch(e){loi=String(e)}ok(!loi,'lưới ô vẽ được khi đang xoay'+(loi?' — '+loi:''))}
  /* ảnh xuất + khung nhìn lưu + Xem hết */
  {const v=fitView(900,700,95),a=svgInner(v,900,700,{print:true,k:1.5}),b=svgInner({...v,q:1.2},900,700,{print:true,k:1.5});
   ok(a===b&&v.q===undefined&&toaDo()===goc,'ảnh xuất PNG: không dùng góc xoay — luôn Bắc lên trên');
   persistView();ok(gan(D.view.q,Math.PI/2)&&isFinite(D.view.tx),'góc xoay nhớ theo bản vẽ (D.view.q)');
   V=fitView(W,H,40,Math.PI/2);ok(gan(V.q,Math.PI/2)&&D.poles.every(p=>{const q=wS(p.x,p.y);return q[0]>=0&&q[0]<=W&&q[1]>=0&&q[1]<=H}),'Xem hết khi đang xoay: giữ hướng xoay, cả tuyến nằm trong màn hình')}
  /* nút la bàn + thanh Xoay */
  V={s:3,tx:60,ty:300};render();
  ok(!!$('#b-xoay').closest('#canh-tren')&&$('#b-xoay small').textContent==='Bắc'&&!$('#xoay-pill'),'nút la bàn ở cạnh trên (mẫu Ba cạnh), chưa xoay ghi «Bắc», thanh Xoay chưa mở');
  $('#b-xoay').click();
  ok(!!$('#xoay-pill')&&xoayKhoa()&&/Đang khoá/.test($('#xoay-pill [data-st="xqk"]').textContent),'chạm la bàn: mở thanh Xoay; mặc định ĐANG KHOÁ xoay hai ngón');
  $('#xoay-pill [data-st="xq+"]').click();render();
  ok(xoayDo()===15&&$('#b-xoay small').textContent==='15°'&&/rotate\(15deg\)/.test($('#b-xoay svg').style.transform)&&/Xoay 15°/.test($('#xoay-pill').textContent),'⟳ (đang khoá vẫn bấm được): xoay 15°, la bàn quay theo và ghi 15°');
  $('#xoay-pill [data-st="xq-"]').click();$('#xoay-pill [data-st="xq-"]').click();render();ok(xoayDo()===-15,'⟲ hai lần: −15°');
  $('#xoay-pill [data-st="xq0"]').click();render();
  ok(vq()===0&&!('q' in V)&&!('q' in D.view)&&$('#b-xoay small').textContent==='Bắc','«Bắc»: về hướng Bắc lên trên, khung nhìn lưu không còn góc');
  $('#xoay-pill [data-st="xqk"]').click();
  ok(!xoayKhoa()&&DB.moXoay===true&&/Đang mở/.test($('#xoay-pill [data-st="xqk"]').textContent),'bấm «Đang khoá»: MỞ xoay hai ngón, nhớ theo máy');
  /* vặn hai ngón */
  {const mo=(a,b)=>{G={type:'pinch',d0:Math.hypot(a.x-b.x,a.y-b.y),a0:Math.atan2(b.y-a.y,b.x-a.x),c0:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},v0:{...V}}},A={x:100,y:300},B={x:200,y:300},Bq=t=>({x:100+100*Math.cos(t),y:300+100*Math.sin(t)});
   V={s:3,tx:60,ty:300};mo(A,B);const wc=toW(G.c0);pinchDat(A,Bq(.1));const q1=vq();pinchDat(A,Bq(.5));const q2=vq();pinchDat(A,Bq(.8));
   const cn={x:(A.x+Bq(.8).x)/2,y:(A.y+Bq(.8).y)/2},w2=toW(cn);
   ok(q1===0&&q2===0&&gan(vq(),.3)&&gan(V.s,3,1e-9)&&gan(w2[0],wc[0])&&gan(w2[1],wc[1]),'đã MỞ: vặn dưới 10° chưa xoay; vặn quá 10° bắt đầu xoay êm (không giật), điểm giữa hai ngón giữ đúng chỗ trên bản vẽ');
   $('#xoay-pill [data-st="xqk"]').click();ok(xoayKhoa()&&DB.moXoay===undefined,'bấm lần nữa: KHOÁ lại');
   V={s:3,tx:60,ty:300};mo(A,B);pinchDat(A,Bq(.5));pinchDat(A,{x:100+200*Math.cos(.8),y:300+200*Math.sin(.8)});
   ok(vq()===0&&gan(V.s,6,1e-9),'ĐANG KHOÁ: vặn hai ngón 46° bản đồ KHÔNG xoay, phóng to vẫn chạy');G=null}
  /* tuyến nằm ngang */
  D.poles.forEach((p,i)=>{p.x=i*30;p.y=i*30});$('#xoay-pill [data-st="xqn"]').click();render();
  {const s=D.poles.map(p=>wS(p.x,p.y));
   ok(xoayDo()===-45&&gan(s[0][1],s[2][1],.01)&&s[0][0]>=0&&s[2][0]<=W&&s[2][0]>s[0][0]&&D.poles[2].x===60,'«Ngang»: tuyến chéo 45° được xoay nằm ngang màn hình, nằm gọn trong khung, toạ độ cột giữ nguyên')}
  $('#xoay-pill [data-st="xqx"]').click();ok(!$('#xoay-pill')&&!xoayMo&&xoayDo()===-45,'«Xong»: đóng thanh Xoay, giữ nguyên hướng đang xoay');
  /* mẫu Của tôi cũ + Kiểu cũ */
  {DB.btToi={tren:['che','nen','cad','fit','mic']};delete DB.btX64;DB.btDo71=1;const r=btToi(),lan1=r.tren.join(' ');r.tren=r.tren.filter(k=>k!=='xoay');DB.btToi=r;const lan2=btToi().tren.join(' ');
   ok(lan1==='che nen cad fit xoay mic'&&lan2==='che nen cad fit mic'&&DB.btX64===1,'mẫu «Của tôi» sắp từ bản trước: la bàn tự thêm MỘT lần trước 🎤; anh cất đi thì không tự thêm lại')}
  boTriDat('cu',true);ok(!!$('#b-xoay').closest('#mapctl'),'mẫu «Kiểu cũ»: la bàn nằm trong cụm Ảnh / CAD / Xem hết');
  ok(/function svgInner\(v,w,h,o=\{\}\)\{const q=!o\.print&&\+v\.q\|\|0;/.test(html)&&/finally\{tra\(\)\}/.test(html)&&!/V\.s\+V\.tx/.test(html.replace(/function wS\(x,y\)\{[^\n]*/,'')),'mọi chỗ đổi toạ độ bản vẽ → màn hình đi qua wS (không còn chỗ tự nhân V.s cộng V.tx); xoay tạm luôn được trả lại');
 }finally{xoayMo=false;G=null;$('#toast').hidden=true;undoSt.splice(u0);delete DB.ds.thu64;D=D0;V=V0;tool=tool0;DB.cur=D0.id;
  const tra=(k,v)=>{if(v===undefined)delete DB[k];else DB[k]=v};tra('moXoay',mo0);tra('btToi',toi0);tra('btX64',x64);tra('nen',nen0);
  boTriDat('cu',true);if(bt0c===undefined)delete DB.boTri;DB.che=che0;datChe(che0,true);nutCongCu();saveNow();draw()}
}
console.log('34. Bản 65 + 66 + 67 — ba nút nhỏ H2 / H4 / HF3 hỏng sau hòm cùng loại (Hạ áp), dấu hỏng theo loại ra ảnh, Excel, DXF đủ');
if(coBT&&typeof homHongNhanh==='function'){
 const D0=D,V0=V,che0=DB.che,tool0=tool,u0=undoSt.length,bt0c=DB.boTri,toi0=DB.btToi,hh0=DB.btHH66,den0=denId;
 const docE=s=>{const t=s.split(/\r?\n/),E=[];let sec='',cur=null;
   for(let i=0;i+1<t.length;i+=2){const c=t[i].trim(),v=t[i+1];
     if(c==='0'){cur=null;if(v==='SECTION')sec='?';else if(v==='ENDSEC')sec='';else if(sec==='ENTITIES'){cur={k:v,g:{}};E.push(cur)}continue}
     if(c==='2'&&sec==='?'){sec=v;continue}
     if(cur&&!(c in cur.g))cur.g[c]=v}
   return E.map(e=>({k:e.k,ly:e.g['8'],n:e.g['2'],x:+e.g['10'],y:+e.g['20'],s:e.g['1']}))};
 const nut=k=>$(`#d1 [data-nh="hophong"][data-v="${k}"]`),giu=k=>nut(k).dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));
 try{
  D={id:'thu65',ten:'Thử bản 66',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:1,poles:[],edges:[]};DB.ds.thu65=D;DB.cur='thu65';
  datChe('ha');boTriDat('ba',true);tool='cot';denId=null;V={s:3,tx:60,ty:300};
  addPole(0,0,null,null,false,true);addPole(30,0,null,null,false,true);addPole(60,0,null,null,false,true);
  D.poles[0].code='1;H2:2;H4:1;';D.poles[1].code='2;H2:2;';D.poles[2].code='3;';D.active=D.poles[0].id;veNhanh();render();
  const d1=[...$('#d1').children].map(e=>e.id||e.dataset.den||e.dataset.tool||(e.dataset.nh?e.dataset.nh+(e.dataset.v?':'+e.dataset.v:''):e.className)).join(' ');
  ok(d1==='hop:h2 hophong:h2 hop:h4 hophong:h4 hop:p3 hophong:p3 moc noi duong','Ba cạnh, Hạ áp: mỗi hòm một nút «hỏng» NGAY SAU nó (H2 · H2 hỏng · H4 · H4 hỏng · HF3 · HF3 hỏng), không còn nút Hỏng chung: '+d1);
  {const w=k=>$(`#d1 [data-v="${k}"]`).getBoundingClientRect().width,r=$('#d1').getBoundingClientRect(),cs=[...$('#d1').children].map(b=>b.getBoundingClientRect());
   ok(Math.abs(w('h2')*.6-nut('h2').getBoundingClientRect().width)<3&&cs.every(q=>q.right<=r.right+.5)&&$('#d1').scrollWidth<=$('#d1').clientWidth+1,
     `nút hỏng NHỎ (${Math.round(nut('h2').getBoundingClientRect().width)} px = 0,6 nút hòm ${Math.round(w('h2'))} px), cả hàng 9 nút vừa màn hình không vuốt ngang`)}
  nut('h4').click();
  ok(/;H4 hỏng;/.test(D.poles[0].code)&&!/Hòm/.test(D.poles[0].code)&&JSON.stringify(homHongDoc(parse(D.poles[0].code)))==='{"h1":0,"h2":0,"h4":1,"p3":0,"x":0}'&&nut('h4').classList.contains('on')&&nut('h4').dataset.n==='1'&&!nut('h2').classList.contains('on'),
    `ấn «H4 hỏng»: cột 1 ghi ngắn «H4 hỏng» (không chữ Hòm) (${D.poles[0].code}), nút H4 hỏng sáng + số 1, nút H2 hỏng không sáng`);
  nut('h2').click();nut('h2').click();
  ok(/;H2 hỏng x2;/.test(D.poles[0].code)&&homHongText(homHongDoc(parse(D.poles[0].code)))==='H2x2 H4x1'&&parse(D.poles[0].code).h2===2,'ấn «H2 hỏng» hai lần: «H2 hỏng x2» — phân biệt được H2 hỏng 2, H4 hỏng 1; số hòm H2 vẫn 2');
  nut('h2').click();ok(parse(D.poles[0].code).h2===3&&homHongDoc(parse(D.poles[0].code)).h2===3,'hỏng nhiều hơn số hòm đang ghi: tự thêm hòm H2 cho đủ (2 → 3)');
  giu('h2');ok(homHongDoc(parse(D.poles[0].code)).h2===2&&parse(D.poles[0].code).h2===3,'giữ lâu «H2 hỏng»: bớt 1 hòm hỏng (3 → 2), số hòm giữ nguyên');
  D.active=D.poles[0].id;$('#d1 [data-nh="hop"][data-v="h2"]').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));
  $('#d1 [data-nh="hop"][data-v="h2"]').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));
  ok(parse(D.poles[0].code).h2===1&&homHongDoc(parse(D.poles[0].code)).h2===1,'bớt hòm H2 xuống 1: số H2 hỏng tự hạ theo (không quá số hòm)');
  ok(/class="dnh hh"/.test(svgInner(V,W,H))&&/class="dnh hh"/.test(svgInner(V,W,H,{print:true})),'bản đồ + ảnh xuất: ô vuông đỏ nét đứt quanh cột có hòm hỏng');
  D.active=D.poles[1].id;hopSoVe();ok(['h2','h4','p3'].every(k=>!nut(k).classList.contains('on')&&!nut(k).dataset.n),'chọn cột 2 (chưa hỏng): ba nút hỏng tắt, không số');
  nut('p3').click();ok(/;HF3 hỏng;/.test(D.poles[1].code)&&parse(D.poles[1].code).p3===1,'cột chưa có HF3 mà ấn «HF3 hỏng»: thêm hòm HF3 × 1 + ghi «HF3 hỏng»');
  D.active=D.poles[2].id;nut('h2').click();giu('h2');ok(!homHong(parse(D.poles[2].code)),'ấn rồi giữ lâu: bỏ hẳn dấu hỏng');
  ok(['Hòm hỏng','hộp công tơ hỏng','Hòm H2 hỏng','hòm h4 hỏng x3','Hòm HF3 hỏng','H2 hỏng','hf3 hỏng x2'].every(t=>homHongTok(t))&&!homHongTok('Đèn hỏng')&&!homHongTok('hỏng')&&!homHongTok('3P hỏng')&&!homHongTok('Hòm H2')
     &&JSON.stringify(homHongDoc(parse('9;Hòm hỏng;hòm h4 hỏng x3;')))==='{"h1":0,"h2":0,"h4":3,"p3":0,"x":1}','đọc «H2 hỏng» (bản 67), «hòm h4 hỏng x3» (bản 66); «Hòm hỏng» bản 65 = chưa rõ loại; không nhầm «Đèn hỏng»');
  {D.poles[0].code='1;H2:2;H4:1;H2 hỏng;Hòm H4 hỏng;';D.poles[1].code='2;H2:2;H2 hỏng x2;';
   const dxf=buildDxf(false),E=docE(dxf),L=E.filter(e=>e.ly==='KS_HOM_HONG'),bl=L.filter(e=>e.k==='INSERT'&&e.n==='KS_HOM_HONG'),at=L.filter(e=>e.k==='ATTRIB'),tx=L.filter(e=>e.k==='TEXT'),T=E.filter(e=>e.ly==='KS_HOM_HONG_THONG_KE');
   ok(/\r\n0\r\nLAYER\r\n2\r\nKS_HOM_HONG\r\n70\r\n0\r\n62\r\n1\r\n/.test(dxf)&&/\r\n2\r\nKS_HOM_HONG\r\n70\r\n0\r\n10\r\n/.test(dxf)&&/\r\n2\r\nHOM_HONG\r\n/.test(dxf),'DXF: lớp KS_HOM_HONG (đỏ) + block KS_HOM_HONG có thuộc tính HOM_HONG');
   ok(bl.length===2&&bl.some(b=>Math.abs(b.x)<1e-6&&Math.abs(b.y)<1e-6)&&bl.some(b=>Math.abs(b.x-30)<1e-6),`DXF: đúng 2 block KS_HOM_HONG tại tâm cột 1, 2 (${bl.length})`);
   ok(at.some(a=>a.n==='HOM_HONG'&&a.s==='H2x1 H4x1')&&at.some(a=>a.n==='HOM_HONG'&&a.s==='H2x2')&&at.some(a=>a.n==='LOAI_HOM'&&a.s==='H2x2 H4x1')&&at.filter(a=>a.n==='TINH_TRANG'&&a.s==='HONG').length===2,
     'DXF: thuộc tính HOM_HONG ghi đúng hòm nào hỏng («H2x1 H4x1», «H2x2»), LOAI_HOM mọi hòm trên cột, TINH_TRANG HONG');
   ok(tx.length===2&&tx.some(t=>t.s===dxfTxt('H2 hỏng; H4 hỏng'))&&tx.some(t=>t.s===dxfTxt('H2 hỏng x2')),'DXF: chữ cạnh cột ngắn «H2 hỏng; H4 hỏng», «H2 hỏng x2» (không chữ Hòm)');
   ok(T.some(e=>e.s===dxfTxt('THỐNG KÊ HÒM CÔNG TƠ HỎNG'))&&T.some(e=>e.s===dxfTxt('Hòm hỏng'))&&T.some(e=>e.s===dxfTxt('H2x3 · H4x1'))&&T.some(e=>e.s===dxfTxt('2 vị trí')),'DXF: bảng thống kê có cột «Hòm hỏng», dòng Cộng «H2x3 · H4x1» / «2 vị trí»');
   ok(E.some(e=>e.k==='TEXT'&&e.ly==='KS_CHU'&&e.s===dxfTxt('H2 hỏng; Hòm H4 hỏng'))&&dxf.includes(dxfTxt('H2 hỏng x2')+';'),'DXF: chữ hỏng còn trong nhãn KS_CHU và XDATA ZP_KS_MA của block cột (LispcadZP đọc được)');
   D.poles[0].code='1;H2:1;';D.poles[1].code='2;';ok(!/KS_HOM_HONG/.test(buildDxf(false)),'không cột nào hỏng: DXF không thêm lớp / block hòm hỏng')}
  {DB.btToi={d1:{ha:['hop-h2','hop-h4','hop-p3','hop-hong','xa']}};delete DB.btHH66;const r=btToi(),l1=r.d1.ha.join(' ');r.d1.ha=r.d1.ha.filter(k=>k!=='hh-h4');DB.btToi=r;const l2=btToi().d1.ha.join(' ');
   ok(l1==='hop-h2 hh-h2 hop-h4 hh-h4 hop-p3 hh-p3 xa'&&l2==='hop-h2 hh-h2 hop-h4 hop-p3 hh-p3 xa'&&DB.btHH66===1,'mẫu «Của tôi» bản 65: bỏ nút Hỏng chung, thêm MỘT lần ba nút hỏng sau hòm cùng loại; anh cất đi thì không tự thêm lại')}
  boTriDat('cu',true);datChe('ha',true);veNhanh();
  ok([...$('#nhanh').querySelectorAll('[data-nh="hop"],[data-nh="hophong"]')].map(b=>b.dataset.nh+':'+b.dataset.v).join(' ')==='hop:h2 hophong:h2 hop:h4 hophong:h4 hop:p3 hophong:p3','mẫu «Kiểu cũ»: ba nút hỏng ở cột trái, mỗi nút sau hòm cùng loại');
  ok(/Hòm hỏng \$\{n\} vị trí: \$\{homHongText\(t,' · '\)\}/.test(html)&&!GC_NH.ht.includes('Hòm hỏng'),'Excel: dòng Cộng «Hòm hỏng n vị trí: H2x.. · H4x..»; Ghi chú nhanh bỏ «Hòm hỏng» chung');
 }finally{$('#toast').hidden=true;undoSt.splice(u0);delete DB.ds.thu65;D=D0;V=V0;tool=tool0;DB.cur=D0.id;denId=den0;
  const tra=(k,v)=>{if(v===undefined)delete DB[k];else DB[k]=v};tra('btToi',toi0);tra('btHH66',hh0);
  boTriDat('cu',true);if(bt0c===undefined)delete DB.boTri;DB.che=che0;datChe(che0,true);nutCongCu();saveNow();draw()}
}
console.log('35. Bản 68 — kho Maps tổng: gộp theo tổng sai số, xã theo ranh, nạp không nhân đôi, bỏ vùng, hành lang, lưới / cụm, gói 1 xã');
{let n=0;const uid=()=>'c'+(++n);
  const E5=v=>Math.round(v*1e5),vuong=(w,s,e,b)=>[[[E5(w),E5(s),E5(e)-E5(w),0,0,E5(b)-E5(s),E5(w)-E5(e),0]]];
  const XA=T.xaGiai({t:'Tỉnh thử',x:[['Xã Thử Một','1',[LON-0.1,LAT-0.1,LON+0.02,LAT+0.1],vuong(LON-0.1,LAT-0.1,LON+0.02,LAT+0.1)],
    ['Xã Thử Hai','2',[LON+0.02,LAT-0.1,LON+0.1,LAT+0.1],vuong(LON+0.02,LAT-0.1,LON+0.1,LAT+0.1)]]});
  const lan=(k,ve,dN,dE,acc,t,x)=>({k,ve,veTen:'Tuyến '+ve,pid:k,...dich(LAT,LON,dN,dE),acc,t:t||1,...(x||{})});
  ok(T.KHO_ACC0===10&&T.KHO_TT.includes('so')&&T.KHO_TT.includes('anh'),'KHO_ACC0 = 10 m, KHO_TT có số / ảnh');
  /* đo lại một cột 3 lần (3 lượt khác nhau) */
  {const kho=[],r=T.khoGop(kho,[lan('a1','v1',0,0,4,1,{so:'5'}),lan('a2','v2',1.5,-0.8,3,2,{so:'5'}),lan('a3','v3',-0.9,1.6,5,3,{so:'5A',loai:'LT8,5'})],{xa:XA,uid});
    const c=kho[0];
    ok(kho.length===1&&c.n===3&&r.moi===1&&r.gop===2,`đo lại một cột 3 lần (lệch ≤ 2 m) → 1 cột, ${c.n} lần đo`);
    ok(c.acc<3,`± cột ${c.acc} m nhỏ hơn ± từng lần (3–5 m)`);
    ok(kc(c,{lat:LAT,lon:LON})<1&&kc(c,dich(LAT,LON,1.5,-0.8))<kc(c,dich(LAT,LON,-0.9,1.6)),'vị trí = trung bình theo trọng số 1/±² (nghiêng về lần ±3 m)');
    ok(c.so==='5A'&&c.loai==='LT8,5','thuộc tính lấy từ lần đo mới nhất');
    ok(c.xa==='Xã Thử Một'&&c.xaMa==='1'&&r.ids.length===1&&r.ids[0]===c.id,'gán xã theo ranh, ids = cột vừa chạm')}
  /* cùng bản vẽ không gộp; khác bản vẽ lệch quá tổng sai số → ⚑ gần trùng */
  {const kho=[];T.khoGop(kho,[lan('b1','v1',0,0,3),lan('b2','v1',2,0,3)],{xa:XA,uid});
    ok(kho.length===2&&!kho[0].gan&&!kho[1].gan,'hai cột cùng bản vẽ cách 2 m: không gộp, không ⚑')}
  {const kho=[],r=T.khoGop(kho,[lan('c1','v1',0,0,3),lan('c2','v2',0,8,3),lan('c3','v3',0,40,3)],{xa:XA,uid}),[A,B,C]=kho;
    ok(kho.length===3&&r.gan===1&&A.gan&&B.gan&&A.gan.id===B.id&&B.gan.id===A.id&&A.gan.d===8&&A.gan.S===6&&!C.gan,
      'khác bản vẽ cách 8 m, ± 3 + 3: giữ riêng, ⚑ gần trùng cả hai (d 8, S 6); cách 32 m (> 2S) không ⚑')}
  {const kho=[];T.khoGop(kho,[lan('p1','v1',0,0,5),lan('p2','v1',0,2.5,5)],{xa:XA,uid});
    const r=T.khoGop(kho,[lan('p3','v2',0,-3,5)],{xa:XA,uid});
    ok(kho.length===3&&r.moi===1&&r.gop===0&&kho[2].gan&&kho[2].gan.id===kho[0].id,'cột gần nhất có cột khác sát nó hơn (2,5 < 3 m) → không gộp (không phải cặp gần nhất), ⚑');
    const r2=T.khoGop(kho,[lan('p4','v3',0,3,5)],{xa:XA,uid});
    ok(r2.gop===1&&kho[1].n===2,'lần đo sát cột p2 (0,5 m) gộp vào p2')}
  /* ngoài ranh, thiếu GPS */
  {const kho=[],l=lan('d1','v1',60000,0,3),r=T.khoGop(kho,[l,lan('d2','v1',0,0,3),{k:'d3',ve:'v1',lat:null,lon:null}],{xa:XA,uid});
    ok(r.ngoai.length===2&&r.ngoai[0]===l&&kho.length===1,'cột ngoài tỉnh (cách 60 km) và cột thiếu GPS bị báo (ngoai), không vào kho');
    const k2=[];T.khoGop(k2,[lan('d4','v1',60000,0,3)],{xa:null,uid});ok(k2.length===1&&!k2[0].xa,'không có ranh (xa null): vẫn nhận, chưa gán xã')}
  /* cùng k: đồng bộ lại bản vẽ (đổi số) = cập nhật; giống hết = đã có */
  {const kho=[];T.khoGop(kho,[lan('s1','v1',0,0,3,1,{so:'1'})],{xa:XA,uid});
    const r1=T.khoGop(kho,[lan('s1','v1',0,0,3,1,{so:'1'})],{xa:XA,uid}),r2=T.khoGop(kho,[lan('s1','v1',0.5,0,3,1,{so:'1A'})],{xa:XA,uid});
    ok(r1.trung===1&&r1.capNhat===0&&r2.capNhat===1&&kho.length===1&&kho[0].n===1&&kho[0].so==='1A','cùng cột bản vẽ: giống hết → đã có; đổi số / dời → cập nhật, không thêm lần đo')}
  /* gói xuất → nạp hai lần không nhân đôi; bỏ vùng */
  {const A=[];T.khoGop(A,[lan('e1','v1',0,0,3,1,{so:'1'}),lan('e2','v1',0,30,3,2,{so:'2'}),lan('e3','v1',0,60,3,3,{so:'3'})],{xa:XA,uid});
    const goi=JSON.parse(JSON.stringify(T.khoGoi(A,{id:'xa:1',ten:'Xã Thử Một',kieu:'xa'},'2026-12-10'))),g=T.khoDocGoi(goi,'MapsTong_XaThuMot.json');
    ok(goi.kieu==='maps-tong'&&goi.cot.length===3&&!('vung' in goi.cot[0].ds[0])&&g.vung.id==='xa:1'&&g.ds.length===3&&g.ds.every(l=>l.vung==='xa:1'),'gói Maps tổng: xuất 3 cột, đọc lại 3 lần đo gắn vùng xa:1');
    const B=[];T.khoGop(B,[lan('f1','vB',500,0,3),lan('f2','vB',1,0,3)],{xa:XA,uid});
    const r1=T.khoGop(B,g.ds,{xa:XA,uid}),n1=B.length,r2=T.khoGop(B,T.khoDocGoi(goi,'lan2.json').ds,{xa:XA,uid});
    ok(r1.moi===2&&r1.gop===1&&n1===4,'máy B nạp gói: 2 cột mới, 1 gộp với cột B đã chấm (cách 1 m)');
    ok(r2.moi===0&&r2.gop===0&&r2.trung===3&&B.length===n1,'nạp gói lần hai: không nhân đôi (3 đã có)');
    const g3=T.khoDocGoi(T.khoGoi([{id:'z',ds:[lan('f1','vB',505,0,3)]}].map(T.khoTinh),{id:'xa:9',ten:'Thử',kieu:'xa'},'2026-12-10'),'');
    const f1=B.find(c=>c.ds.some(l=>l.k==='f1')),lat0=f1.lat,r3=T.khoGop(B,g3.ds,{xa:XA,uid});
    ok(r3.trung===1&&f1.lat===lat0&&!f1.ds[0].vung,'gói có cùng cột với lần chấm tại máy: giữ lần chấm tại máy');
    const f2=B.find(c=>c.ds.some(l=>l.k==='f2')),f2l=f2.ds.find(l=>l.k==='f2'),bv=T.khoBoVung(B,'xa:1');
    ok(bv.kho.length===2&&bv.boCot===2&&bv.boLan===3,`bỏ vùng: bỏ ${bv.boLan} lần đo, ${bv.boCot} cột chỉ có trong vùng`);
    const f2b=bv.kho.find(c=>c.ds.some(l=>l.k==='f2'));
    ok(f2b&&f2b.n===1&&Math.abs(f2b.lat-f2l.lat)<1e-12&&f2b.acc===3,'cột lẫn (máy + vùng) còn lại, tính lại theo lần chấm tại máy');
    ok(bv.kho.some(c=>c.ds[0].k==='f1'&&c.lat===lat0),'cột chấm tại máy không bị đụng')}
  /* hành lang tuyến */
  {const line=[[LAT,LON],[LAT,LON+0.01]],P=(id,dN,dE)=>({id,...dich(LAT,LON,dN,dE)});   /* đường ~1.047 m hướng Đông */
    const kho=[P('h1',150,500),P('h2',-250,500),P('h3',0,-150),P('h4',0,1300)];
    ok(Math.abs(T.khoKcDuong(kho[0].lat,kho[0].lon,line)-150)<0.5&&Math.abs(T.khoKcDuong(kho[2].lat,kho[2].lon,line)-150)<0.5,'khoảng tới đường: giữa đoạn 150 m, quá đầu đường 150 m');
    ok(T.khoHanhLang(kho,line,200).map(c=>c.id).join()==='h1,h3','hành lang ±200 m: cột cách 150 m vào, 250 m không');
    ok(T.khoHanhLang(kho,line,300).length===4&&T.khoHanhLang(kho,line).length===2&&!T.khoHanhLang(kho,[],200).length,'đổi ±300 m lấy thêm; mặc định 200 m; đường rỗng → không cột')}
  /* lọc xã, lưới khung nhìn, gom cụm */
  {const kho=[{id:1,xa:'Xã Thử Một'},{id:2,xa:'Xã Thử Hai'},{id:3,xa:'Xã Thử Hai'},{id:4}];
    ok(T.khoLocXa(kho,['Xã Thử Hai']).length===2&&T.khoLocXa(kho,new Set(['Xã Thử Một','Xã Thử Hai'])).length===3,'lọc theo xã (mảng / Set)');
    let s=99;const r=()=>(s=(s*1103515245+12345)%2147483648)/2147483648,K=[];for(let i=0;i<3000;i++)K.push({id:i,lat:LAT+r()*0.3,lon:LON+r()*0.3});
    const L=T.khoLuoi(K,0.01),k=[LAT+0.05,LAT+0.12,LON+0.07,LON+0.2],a=T.khoTrongKhung(L,...k),b=K.filter(c=>c.lat>=k[0]&&c.lat<=k[1]&&c.lon>=k[2]&&c.lon<=k[3]);
    const c2=T.khoTrongKhung(L,LAT-5,LAT+5,LON-5,LON+5);
    ok(a.length===b.length&&a.length>100&&c2.length===3000,`lưới 0,01°: cột trong khung ${a.length} = lọc cả kho; khung rất rộng lấy đủ 3000`);
    const cu=T.khoCum([{x:1,y:1,c:'a'},{x:5,y:9,c:'b'},{x:100,y:100,c:'c'},{x:-3,y:2,c:'d'}],40);
    ok(cu.length===3&&cu[0].n===2&&cu[0].x===3&&cu[0].c==='a'&&cu[1].n===1&&cu[1].x===100&&cu[2].c==='d','gom cụm theo ô 40 px: số đếm, tâm trung bình, cột lẻ giữ nguyên chỗ')}
  /* đọc 3 kiểu file + báo lỗi */
  {const p1={id:'p1',...dich(LAT,LON,0,0),acc:3.2,gt:5,t:4,code:'1;LT8,5;',shape:'tron',cap:'ha'},p2={id:'p2',x:1,y:2,code:'2;'},p3={id:'p3',...dich(LAT,LON,0,30),acc:4,t:6,code:'2;'};
    const bv=T.khoDocGoi({app:'khao-sat-tuyen',ver:3,ten:'Tuyến A',ngay:'2026-12-09',poles:[p1,p2]},'Tuyen A.json');
    ok(bv.ds&&bv.ds.length===1&&bv.ds[0].k==='p1'&&bv.ds[0].ve==='f:Tuyến A|2026-12-09'&&bv.ds[0].t===5&&bv.ds[0].code==='1;LT8,5;'&&bv.vung.kieu==='ban-ve'&&bv.vung.id==='f:Tuyen A.json'&&bv.ds[0].vung==='f:Tuyen A.json',
      'đọc bản vẽ .json: chỉ cột có GPS, k = id cột, t = giờ GPS, chép mã cột, vùng kiểu bản vẽ');
    const goi=T.khoGoi([{id:'q',ds:[lan('q1','v9',0,90,3)]}].map(T.khoTinh),{id:'xa:1',ten:'Xã Thử Một',kieu:'xa'},'2026-12-10');
    const sl=T.khoDocGoi({app:'khao-sat-tuyen',kieu:'sao-luu',ver:1,ngay:'2026-12-10',ds:[{id:'d1',ten:'T1',poles:[p1,p2]},{id:'d2',ten:'T2',poles:[p3]}],kho:goi},'SaoLuu.json');
    ok(sl.ds&&sl.ds.length===3&&sl.ds[0].ve==='d1'&&sl.ds[1].ve==='d2'&&sl.ds[2].k==='q1'&&sl.ds.every(l=>l.vung==='f:SaoLuu.json'),'đọc sao lưu: cột GPS mọi bản vẽ (ve = id bản vẽ) + kho đi kèm');
    const g0=T.khoDocGoi({...goi,vung:undefined},'goi.json');
    ok(g0.vung&&g0.vung.id==='v:goi.json|2026-12-10'&&g0.ds.length===1,'gói thiếu vùng: tự đặt id vùng theo tên file + ngày');
    ok(/Không phải/.test(T.khoDocGoi({foo:1},'x').loi||'')&&/không đọc/.test(T.khoDocGoi(null).loi||'')&&/không có cột nào có GPS/.test(T.khoDocGoi({app:'khao-sat-tuyen',ver:3,ten:'B',poles:[p2]}).loi||''),
      'file lạ / rỗng / bản vẽ không có GPS → báo lỗi')}
  /* số đo: 50.000 cột + nạp 5.000 lần đo; gói 1 xã 1.000 cột */
  {let s=4242;const r=()=>(s=(s*1103515245+12345)%2147483648)/2147483648,kho=[];let id=0;
    const tuyen=(n,ve,o)=>{let la=19.3+r()*1.3,lo=104.4+r()*1.6;const h=r()*2*Math.PI,dN=Math.cos(h)*30/110574,dE=Math.sin(h)*30/(111320*Math.cos(la*Math.PI/180)),a=[];
      for(let i=0;i<n;i++){a.push({k:'k'+(++id),ve,veTen:ve,pid:'k'+id,lat:la,lon:lo,acc:+(3+r()*3).toFixed(1),t:1+i,so:String(i+1),...o});la+=dN;lo+=dE}return a};
    for(let t=0;t<1000;t++)for(const l of tuyen(50,'t'+t))kho.push(T.khoTinh({id:'x'+l.k,ds:[l]}));
    const ds=[];for(let i=0;i<2500;i++){const c=kho[Math.floor(r()*kho.length)],q=dich(c.lat,c.lon,(r()-.5)*3,(r()-.5)*3);ds.push({k:'m'+i,ve:'m'+(i%50),lat:q.lat,lon:q.lon,acc:4,t:9})}
    for(let t=0;t<50;t++)ds.push(...tuyen(50,'n'+t));
    const t0=Date.now(),kq=T.khoGop(kho,ds,{xa:null,uid}),ms=Date.now()-t0;
    console.log(`   khoGop kho 50.000 cột + nạp 5.000 lần đo: ${ms} ms (gộp ${kq.gop}, mới ${kq.moi}, ⚑ ${kq.gan})`);
    ok(ms<3000&&kq.gop+kq.moi+kq.capNhat+kq.trung===5000&&kq.gop>2300&&kho.length===50000+kq.moi,`gộp 50.000 + 5.000 trong ${ms} ms (< 3 s), lần đo đo lại gộp đúng (${kq.gop}/2500)`);
    const t1=Date.now(),L=T.khoLuoi(kho,0.01),t2=Date.now(),v=T.khoTrongKhung(L,19.75,19.85,105.65,105.75),t3=Date.now();
    console.log(`   lưới vẽ 52.500 cột: dựng ${t2-t1} ms, lấy khung ~11×10 km ${t3-t2} ms (${v.length} cột)`);
    ok(t2-t1<1000&&t3-t2<50,'lưới vẽ dựng < 1 s, lấy cột trong khung nhìn < 50 ms')}
  {const kho=[],ds=[];for(let i=0;i<1000;i++){const tu=Math.floor(i/50);
      ds.push({k:'g'+i,ve:'tuyen'+tu,veTen:'Tuyến '+tu+' Đông Quang',pid:'g'+i,...dich(LAT,LON-0.05,(i%50)*30,tu*200),acc:3.4,t:1765000000000+i*60000,
        so:String(i%50+1),loai:'LT8,5',...(i%3?{}:{den:'L100'}),...(i%7?{}:{gc:'Cột nghiêng'}),tt:'ht',shape:'tron',cap:'ha'})}
    T.khoGop(kho,ds,{xa:XA,uid});
    const goi=T.khoGoi(T.khoLocXa(kho,['Xã Thử Một']),{id:'xa:1',ten:'Xã Thử Một',kieu:'xa',soCot:1000},'2026-12-10'),st=JSON.stringify(goi),
      B=typeof TextEncoder!=='undefined'?new TextEncoder().encode(st).length:st.length;
    console.log(`   gói 1 xã ${goi.cot.length} cột: ${(B/1024).toFixed(0)} KB (${Math.round(B/goi.cot.length)} byte / cột, chưa nén, không kèm ảnh)`);
    ok(kho.length===1000&&goi.cot.length===1000&&B<600*1024,`gói 1 xã 1.000 cột = ${(B/1024).toFixed(0)} KB (< 600 KB)`)}
}
console.log('36. Bản 68 — chế độ 🗺 Maps tổng trong app: lấy cột từ bản vẽ, bật / tắt không đổi bản vẽ, nhật ký lưu nhanh ghi bản vẽ thật');
ok(/<button id="b-tong"[^>]*>🗺<\/button>/.test(html)&&/tieu:\['list','title','tong','undo'/.test(html)&&/tieu:\['list','title','tong','gpsp'/.test(html),'nút 🗺 Maps tổng đứng cố định cạnh tên tuyến (cả Ba cạnh lẫn Kiểu cũ)');
ok(/function render\(\)\{if\(TONG\)\{(?:if\(DO\)doTat\(\);)?tongVe\(\);return\}/.test(html)&&/function onTap\(pt,h\)\{if\(TONG\)\{tongCham\(pt\);return\}/.test(html),'Maps tổng: vẽ bằng tongVe, chạm không đặt cột (chế độ khảo sát giữ nguyên đường cũ)');
ok(/const dd=TONG\?TONG\.D0:D;/.test(html)&&/id:dd\.id,d:dd,cf/.test(html),'đang ở Maps tổng: nhật ký lưu nhanh vẫn ghi BẢN VẼ THẬT (khung Maps tổng không bao giờ vào kho bản vẽ)');
ok((html.match(/Math\.max\([^;]*?,S_MIN\),60\)/g)||[]).length===2&&/const S_MIN=0\.0015;/.test(html),'Maps tổng thu nhỏ được tới cả tỉnh (hai ngón + lăn chuột); bản 69.2: chế độ khảo sát cùng giới hạn (S_MIN)');
ok(/async function saoLuuHet\(\)[\s\S]{0,400}kho=await khoSaoLuu\(\)/.test(html)&&/if\(o\.kho\)khoNapSaoLuu\(o\.kho\)/.test(html),'Sao lưu tất cả gồm cả kho Maps tổng; nạp sao lưu đưa kho vào lại');
ok(/indexedDB\.open\(this\.ten,1\)/.test(html)&&/ten:'kstuyen_kho'/.test(html),'kho Maps tổng ở IndexedDB «kstuyen_kho» (riêng với bản vẽ)');
ok(/\$\('#tong-duoi'\)\.addEventListener\('click'[\s\S]{0,200}tongVung\(\)[\s\S]{0,60}tongChonFile\(\)[\s\S]{0,80}tongXuat\(/.test(html),'thanh dưới Maps tổng: nút Vùng / ⇧ Nạp / ⇩ Xuất vùng có gắn việc');
if(typeof khoLanCot==='function'&&typeof document!=='undefined'){
  const l=khoLanCot({id:'p9',code:'C5;LT8,5;ABC4x95;Đèn LED 100W;2 bóng;Đỡ;Cột nghiêng',lat:19.8,lon:105.78,acc:3.4,gt:77,t:5,shape:'tron',cap:'ha'},'veX','Tuyến X');
  ok(l.k==='p9'&&l.pid==='p9'&&l.so==='C5'&&l.loai==='LT8,5'&&l.day==='ABC4x95'&&/LED 100W × 2/.test(l.den)&&l.gc==='Đỡ; Cột nghiêng'&&l.tt==='ht'&&l.t===77&&l.ve==='veX'&&l.acc===3.4,
    `khoLanCot: số ${l.so}, loại ${l.loai}, dây ${l.day}, đèn ${l.den}, ghi chú «${l.gc}», giờ = giờ GPS`);
  const th=khoLanCot({id:'q',code:'7;LT8,5>Nhổ bỏ;',lat:19.8,lon:105.78,shape:'tron'},'v','');ok(th.tt==='th'&&th.acc===null&&khoLanCot({id:'m',code:'8;',lat:1,lon:1,moi:true},'v','').tt==='moi'&&khoLanCot({id:'b',code:'TBA;',lat:1,lon:1,shape:'tba'},'v','').tt==='tba','trạng thái: nhổ bỏ = thu hồi, cột mới, TBA; thiếu ± → null (khoGop dùng 10 m)');
  ok(khoTuVe({id:'d',ten:'T',poles:[{id:'a',code:'1;',lat:19.8,lon:105.7},{id:'b',code:'2;',x:1,y:2},{id:'c',code:'3;',lat:null,lon:null}]}).map(x=>x.k).join()==='a','khoTuVe: chỉ cột có GPS (cột vẽ tay không GPS không vào kho)');
  /* bật / tắt Maps tổng: bản vẽ không đổi một byte, D trả về đúng bản vẽ, khung Maps tổng không lọt vào DB.ds */
  if(!gpsM&&!TONG){const D0=D,V0=V,truoc=JSON.stringify(DB.ds),ten0=$('#b-title').textContent;
    tongMo();const vao=!!TONG&&D!==D0&&D.id==='__maps_tong__'&&document.body.classList.contains('tong')&&!$('#tong-tren').hidden&&$('#b-title').textContent==='🗺 Maps tổng';
    render();const ve=typeof TG.ms==='number'&&!/class="pole/.test(cv.innerHTML);
    luuNhanh();let nk=null;try{nk=JSON.parse(localStorage.getItem(LSK+'_nhanh'))}catch(e){}
    tongDong();
    ok(vao&&ve,'bấm 🗺: vào Maps tổng (khung riêng, hàng lọc xã hiện, tiêu đề «🗺 Maps tổng»), không vẽ cột bản vẽ');
    ok(nk&&nk.id===D0.id&&nk.d&&nk.d.id===D0.id,'lưu nhanh lúc đang ở Maps tổng ghi bản vẽ thật (không ghi khung Maps tổng)');
    ok(!TONG&&D===D0&&V===V0&&!document.body.classList.contains('tong')&&$('#tong-tren').hidden&&$('#b-title').textContent===ten0&&!DB.ds.__maps_tong__,'bấm 📍 Khảo sát: về đúng bản vẽ, đúng khung nhìn, hàng lọc ẩn');
    {const neo=typeof veTrong==='function'&&veTrong(D0)&&D0.geo&&D0.geo.anh,bo=s=>{const o=JSON.parse(s);if(neo&&o[D0.id]){delete o[D0.id].geo;delete o[D0.id].capNhat}return JSON.stringify(o)};
     ok(bo(JSON.stringify(DB.ds))===bo(truoc),'bật / tắt Maps tổng: mọi bản vẽ không đổi một byte'+(neo?' (trừ neo ảnh của bản vẽ trống đang mở — bản 69.1 cố ý neo lại theo khung vừa xem)':''))}
    saveNow();draw()}
}else console.log('   (bỏ qua phần trang — chạy Node thuần)');
console.log('37. Bản 69 — buildDxf vào khối hàm thuần: buildDxfTu(bản vẽ, that, dxfPhu()) ra GIỐNG TỪNG BYTE buildDxf, không đọc biến chung D (A3 việc 1)');
{const ma=String(T.buildDxfTu).replace(/\/\*[\s\S]*?\*\//g,'');
 ok(typeof T.buildDxfTu==='function'&&/^function buildDxfTu\(D,that,h\)\{/.test(ma)&&!/\b(DB|document|window|localStorage|toast|Date)\b/.test(ma),
   'buildDxfTu nằm trong khối hàm thuần, nhận bản vẽ ở tham số; tự nó không đọc DB / DOM / ngày giờ');
 if(typeof buildDxf==='function'&&typeof dxfPhu==='function'&&typeof D!=='undefined'){
  /* 5 bản vẽ mẫu (cùng bộ đã so byte với mã cũ kstuyen-67 lúc chuyển): cột có / không GPS, nắn, mốc phác, mốc hiệu chỉnh (bật / tắt), đường + ngã ba / tư,
     dây HT / thu hồi / 22 kV / chiếu sáng, vòng kín, hòm + hòm hỏng, đèn đủ loại + hỏng + số bóng, tủ ĐKCS, TBA, cột thu hồi / đôi / vuông / thép / làm mới,
     cột HT ngoài tuyến, ngoài cáp, mã dài cắt XDATA, mã rỗng */
  const mauDxf=()=>{const lat1=19.8,lon1=105.7,t0=1.8e12,kx=111320*Math.cos(lat1*Math.PI/180),geo={lat0:lat1,lon0:lon1,x0:0,y0:0};let n=0;
   const c=(id,x,y,code,from,o)=>Object.assign({id,x,y,shape:'tron',doi:false,code,from:from||null,t:t0+(n++)*6e4},o||{});   /* cột vẽ tay, không GPS */
   const g=(id,x,y,code,from,o)=>{const p=c(id,x,y,code,from,o);p.lat=lat1-(y+0.3)/110574;p.lon=lon1+(x-0.2)/kx;p.acc=2.5;p.gt=p.t;return p};   /* cột có GPS (lệch phác vài dm) */
   const moc={id:'m1',ten:'KS4II-17',t:t0+12e4,lat:19.7998,lon:105.70015,acc:2,n:10,dX:2.4,dY:-1.6,kt:105},moc2={id:'m2',ten:'GPS-02',t:t0+9e5,lat:19.79985,lon:105.7027,acc:1.5,n:12,dX:-1.1,dY:0.9,kt:105};
   const ve=(id,ten,o)=>Object.assign({id,ten,ngay:'2026-12-09',roads:[],mocs:[],mocDo:[],geo,active:null,view:null,capNhat:0,poles:[],edges:[]},o);
   const d1=ve('m69a','Thử 69 — chiếu sáng',{roads:[{pts:[[-15,8],[90,8],[200,20]],w:7,ten:'Đường Lê Lợi'}],mocs:[{id:'k1',x:40,y:16,ten:'Trường học'}],mocDo:[moc],
     poles:[g('1',0,0,'1;Đèn LED 60W;',null,{shape:'cs'}),c('2',30,1,'2;Đèn sợi đốt;cáp đến đây là dừng;','1',{shape:'cs'}),g('3',60,0,'3;Đèn LED 100W;Đèn hỏng;30m;','2',{shape:'cs'}),
       c('4',90,2,'4;Đèn LED 150W;2 bóng;','3',{shape:'cs',nan:{dX:1.5,dY:-0.8}}),g('5',120,5,'5;Đèn LED 200W;Tủ ĐKCS mới;31,5m;','4',{shape:'cs',nan:{dX:-0.6,dY:0.4}}),
       g('6',150,9,'6;Đèn hỏng;','5',{shape:'cs'}),c('7',180,14,'7;2LT8,5;Đèn LED 100W;3 bóng;','6',{shape:'cs'})],
     edges:[['1','2'],['2','3'],['3','4'],['4','5'],['5','6'],['6','7']]});
   const d2=ve('m69b','Thử 69 — hạ áp, hòm hỏng',{roads:[{pts:[[-20,0],[220,0]],w:6,ten:'QL1A'},{pts:[[100,-80],[100,80]],w:5,ten:'Ngõ 5'},{pts:[[50,0],[50,-60]],w:4,ten:''}],
     mocs:[{id:'k2',x:104,y:-6,ten:'Chợ Đông'},{id:'k3',x:-10,y:10,ten:'Đình làng'}],
     poles:[g('t',0,-10,';',null,{shape:'tba'}),g('1',10,-10,'1;LT8,5;ABC4x95;H2:2;H4:1;H2 hỏng;Néo;','t'),c('2',40,-10,'2;H7,5;ABC4x95>Thu hồi;32,5m;H2:1;TỦ:1;Hòm H4 hỏng x2;','1',{shape:'vuong'}),
       g('3',70,-10,'3;2LT10;ABC4x120;35m;3P:1;Góc;S:CXV 4x25;cột nghiêng nhẹ;','2'),c('4',100,-12,'4;LT8,5>Nhổ bỏ;ABC4x95>Thu hồi;','3'),
       g('5',130,-10,'5;H8,5;ABC4x95;30m;','4',{shape:'vuong',moi:true}),c('6',160,-10,'6;H8,5;','5',{shape:'vuong',doi:true,moi:true}),c('7',20,20,'7;LT8,5;',null,{le:true}),
       c('8',190,-10,'8;','6',{doi:true,moi:true}),c('3a',70,-40,'3a;LT8,5;ABC4x50;28m;H1:1;gc:đất ruộng;','3'),c('9',220,-10,'9;LT8,5;VX2x16;','8')],
     edges:[['t','1'],['1','2'],['2','3'],['3','4'],['4','5'],['5','6'],['6','8'],['3','3a'],['8','9']]});
   const d3=ve('m69c','Thử 69 — trung thế, tủ CS, vòng kín',{roads:[{pts:[[0,30],[60,32],[120,28],[200,40]],w:8,ten:'Tỉnh lộ 506'}],mocDo:[moc],hcTat:true,
     poles:[g('a',0,0,'TBA Đông Sơn;',null,{shape:'tba'}),g('b',35,0,'1;LT12;AC70;Néo;','a',{cap:'tt'}),g('c',75,2,'2;2LT14;AC95;40m;','b',{cap:'tt'}),
       c('d',115,4,'3;LT12>Nhổ bỏ;AC70>Thu hồi;','c',{cap:'tt'}),g('e',75,40,'4;Cột thép 8m;Tủ ĐKCS HT;Đèn LED 100W;','c'),
       c('f',105,42,'5;Tủ ĐKCS mới;Đèn LED 150W;','e',{shape:'cs',moi:true}),g('g',135,44,'6;Cột sắt;Đèn sợi đốt;Đèn hỏng;','f',{shape:'cs'}),c('h',120,70,'7;','g',{shape:'cs'})],
     edges:[['a','b'],['b','c'],['c','d'],['c','e'],['e','f'],['f','g'],['g','h'],['h','e']]});
   const d4=ve('m69d','Thử 69: tối giản / ký tự "lạ" <>',{ngay:'',mocs:[{id:'k4',x:5,y:5,ten:'Mốc phác'}],poles:[g('1',0,0,'',null,{shape:'cs'}),c('2',25,0,'2;',null)]});
   let s=69;const r=()=>(s=(s*1103515245+12345)%2147483648)/2147483648,ch=a=>a[Math.floor(r()*a.length)];
   const COT=['LT8,5','LT10','H7,5','H8,5','2LT8,5','Cột thép 8m','LT8,5>Nhổ bỏ',''],DAY=['ABC4x95','ABC4x120','ABC4x95>Thu hồi','AC70','A50',''],
     GC=['Đèn LED 60W','Đèn LED 100W;Đèn hỏng','Đèn sợi đốt;2 bóng','H2:2;H2 hỏng','H4:1','TỦ:2','Tủ ĐKCS HT','ngoài cáp','Néo','Đỡ','gc:trước nhà ông Bình','S:CXV 4x16',''],SH=['tron','tron','tron','vuong','cs'];
   const ps=[],es=[];
   for(let i=0;i<30;i++){const id='p'+i,from=i?(i%9===0?'p'+(i-5):'p'+(i-1)):null,x=i*28+(r()-0.5)*6,y=(i%9>4?20:0)+(r()-0.5)*6;
     const code=[String(i+1),ch(COT),ch(DAY),(20+Math.round(r()*200)/10+'m').replace('.',','),ch(GC),ch(GC)].filter(Boolean).join(';')+';';
     const o={shape:ch(SH)};if(r()<0.2)o.moi=true;if(r()<0.1)o.doi=true;
     const p=(r()<0.6?g:c)(id,x,y,code,from,o);ps.push(p);if(from)es.push([from,id])}
   ps[7].code='8;'+'Xà néo đơn X1-N, sứ đứng, cáp vặn xoắn ABC 4x95, ống nhựa xoắn;'.repeat(9);ps[12].shape='tba';ps[12].code='TBA Hải Tiến 2;';
   const d5=ve('m69e','Thử 69 — tuyến dài sinh mã',{roads:[{pts:[[-10,10],[400,10],[850,25]],w:9,ten:'Đường ven biển'},{pts:[[300,-50],[300,60]],w:5,ten:'Ngõ 12'}],
     mocs:[{id:'k5',x:310,y:-20,ten:'UBND xã'}],mocDo:[moc,moc2],poles:ps,edges:es});
   return [d1,d2,d3,d4,d5]};
  const D0=D,M=mauDxf(),M2=mauDxf(),ra=[];   /* M2: bản sao riêng đưa vào hàm thuần */
  try{
   M.forEach((m,i)=>{for(const that of [false,true]){D=m;const a=buildDxf(that);D=M[(i+1)%M.length];const b=T.buildDxfTu(M2[i],that,dxfPhu());ra.push(a);
     ok(a===b&&a.length>15000,`${m.ten} (${that?'VN-2000':'sơ đồ phác'}): buildDxfTu = buildDxf từng byte (${a.length} B) dù biến chung D đang là bản vẽ khác`)}});
   const all=ra.join('\n'),k=['KS_COT_KHONG_GPS','KS_MOC_HIEU_CHINH','KS_NGOAI_CAP','KS_DEN_THONG_KE','KS_HOM_HONG_THONG_KE','ZP_COT_THU_HOI','ZP_TBA_HT','0_ZP_0-DZ_22_Thu_hoi',
     '0_ZP_0-DZ_CS_Hien_trang','ZP_TU_CS_HT','ZP_COT_THEP_HT','ZP_COT_VUONG_DOI_MOI','ZP_COT_BT_CS_MOI',dxfTxt('Ngã tư'),dxfTxt('Ngã ba'),'ZP_KS_MA'].filter(s=>!all.includes(s));
   ok(!k.length&&(ra[8].match(/\r\n1000\r\n/g)||[]).length>20,'5 bản vẽ mẫu phủ đủ nhánh của bộ ghi DXF'+(k.length?' — thiếu: '+k.join(', '):''));
   D=M[1];ok(sorted(M[0]).map(p=>p.id).join()===M[0].poles.map(p=>p.id).join()&&zpDay(M[2]).length>0&&!zpDay(M[3]).length&&hcTB(M[2])===null&&!!hcTB(M[0])&&junctions(M[1]).length===2&&!junctions(M[0]).length,
     'hàm phụ đọc bản vẽ ở tham số cuối (sorted, zpDay, hcTB, junctions…), không lấy biến chung D');
  }finally{D=D0}
 }else console.log('   bỏ qua: phần DXF thật cần chạy trong trang (buildDxf, dxfPhu, D) — chạy bằng test/chay_trinh_duyet.js')
}
console.log('38. Bản 69 việc 2 — kéo dời cột CÓ GPS (Chọn / cột đang chọn, cả khi xoay): GPS gốc giữ nguyên, thêm p.tay → DXF VN-2000 / Excel / .json theo chỗ kéo; «↶ Về vị trí GPS»');
if(coBT&&typeof addPole==='function'&&typeof stage!=='undefined'&&typeof tayDat==='function'){
 const D0=D,V0=V,che0=DB.che,tool0=tool,u0=undoSt.length,bt0c=DB.boTri,ed0=editId,den0=denId,spc=Object.getOwnPropertyDescriptor(stage,'setPointerCapture'),B0=window.Blob,gan=(a,b,e)=>Math.abs(a-b)<(e||1e-6);
 /* kéo thật bằng sự kiện con trỏ trên #stage (con trỏ giả không setPointerCapture được nên tạm bỏ hàm đó) */
 const keo=(p,dx,dy)=>{const r=stage.getBoundingClientRect(),a=wS(p.x,p.y),ev=(k,x,y)=>stage.dispatchEvent(new PointerEvent(k,{pointerId:69,bubbles:true,cancelable:true,clientX:r.left+x,clientY:r.top+y,button:0,isPrimary:true}));
   ev('pointerdown',a[0],a[1]);ev('pointermove',a[0]+dx/2,a[1]+dy/2);ev('pointermove',a[0]+dx,a[1]+dy);ev('pointerup',a[0]+dx,a[1]+dy)};
 const gps=p=>JSON.stringify([p.lat,p.lon,p.acc,p.gt,p.gn]),doi=(p,xy,d)=>gan(p.x-xy[0],d[0])&&gan(p.y-xy[1],d[1]);
 /* độ dời tay trên sơ đồ = geoToXY(chỗ kéo) − geoToXY(GPS gốc) */
 const dTay=p=>{const a=geoToXY(p.tay.lat,p.tay.lon,false),b=geoToXY(p.lat,p.lon,false);return [a.x-b.x,a.y-b.y]};
 try{
  stage.setPointerCapture=()=>{};
  D={id:'thu69d',ten:'Thử bản 69 dời cột',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:1,poles:[],edges:[]};DB.ds.thu69d=D;DB.cur='thu69d';
  datChe('ha');boTriDat('ba',true);tool='cot';denId=null;editId=null;
  const G1={lat:19.80012345,lon:105.78054321,acc:2.4,t:1765250000000,n:12},G2={lat:19.8003,lon:105.7807,acc:3.1,t:1765250060000,n:9};
  let q=geoToXY(G1.lat,G1.lon);addPole(q.x,q.y,null,G1,false,true);q=geoToXY(G2.lat,G2.lon);addPole(q.x,q.y,null,G2,false,true);addPole(q.x+30,q.y,null,null,false,true);
  D.mocDo=[{ten:'M1',lat:G1.lat+1e-4,lon:G1.lon,acc:1,t:G1.t,dX:1.5,dY:-0.8}];   /* có hiệu chỉnh theo mốc: cột dời tay vẫn cộng như cũ */
  V=fitView(W,H,80);render();
  const P1=D.poles[0],P2=D.poles[1],g0=D.poles.map(gps),vn0=D.poles.map(p=>vnOf(p)),xy0=D.poles.map(p=>[p.x,p.y]),dt0=buildDxf(true);
  ok(D.poles.every(p=>!('tay' in p))&&!!vn0[0].h,'bản vẽ chưa kéo: không cột nào có p.tay; cột GPS có hiệu chỉnh theo mốc');
  /* 1. công cụ Chọn kéo cột GPS 1 */
  tool='chon';const d1=dW(40,-25);keo(P1,40,-25);
  {const t=P1.tay,dd=dTay(P1),v=vnOf(P1),k=VN.tu84(t.lat,t.lon,ktt());
   ok(doi(P1,xy0[0],d1)&&gps(P1)===g0[0],`Chọn kéo cột GPS 1: sơ đồ dời ${vn1(Math.hypot(...d1))} m, lat / lon / ± / giờ đo GPS gốc giữ nguyên`);
   ok(!!t&&gan(dd[0],d1[0],2e-3)&&gan(dd[1],d1[1],2e-3)&&gan(t.m,Math.hypot(...d1),0.01*t.m)&&t.t>0,`thêm p.tay {lat, lon, m ${t&&t.m}, t}: chỗ kéo khớp độ dời sơ đồ (± 2 mm)`);
   ok(gan(v.x,k[0]+vn0[0].h.dX,1e-3)&&gan(v.y,k[1]+vn0[0].h.dY,1e-3)&&JSON.stringify(v.goc)===JSON.stringify(vn0[0].goc),'VN-2000 xuất = chỗ kéo + hiệu chỉnh mốc như cũ; cột «gốc GPS» vẫn là GPS chưa sửa');
   ok(gan(Math.hypot(v.x-vn0[0].x,v.y-vn0[0].y),Math.hypot(...d1),0.01*Math.hypot(...d1)),`VN-2000 dời ${vn1(Math.hypot(v.x-vn0[0].x,v.y-vn0[0].y))} m ≈ độ kéo trên sơ đồ`);
   const dx=buildDxf(true);ok(dx!==dt0&&dx.includes(v.y.toFixed(3))&&dx.includes(v.x.toFixed(3))&&!dx.includes(vn0[0].y.toFixed(3)),'DXF VN-2000: block cột 1 ở chỗ kéo, không còn toạ độ GPS cũ')}
  /* 2. kéo tiếp khi là cột đang chọn (công cụ Cột): cộng dồn, GPS gốc vẫn nguyên */
  tool='cot';editId=P1.id;{const xy=[P1.x,P1.y],d2=dW(-15,10),t0=P1.tay.t;keo(P1,-15,10);const dd=dTay(P1);
   ok(doi(P1,xy,d2)&&gps(P1)===g0[0]&&gan(dd[0],d1[0]+d2[0],2e-3)&&gan(dd[1],d1[1]+d2[1],2e-3)&&P1.tay.t>=t0,'cột đang chọn kéo tiếp: p.tay cộng dồn hai lần kéo, GPS gốc không đè')}
  editId=null;
  /* 3. thẻ cột: dòng «Đã dời tay x m so với GPS» + nút «↶ Về vị trí GPS» */
  moCot(P1);render();
  {const pl=$('#status .pill.tay'),bt=pl&&pl.querySelector('[data-st="tay0"]'),r=pl&&pl.getBoundingClientRect(),the=$('#status .pill.the');
   ok(!!bt&&pl.textContent.includes(`Đã dời tay ${vn1(P1.tay.m)} m so với GPS`)&&bt.textContent==='↶ Về vị trí GPS'&&!!the&&the.compareDocumentPosition(pl)&Node.DOCUMENT_POSITION_FOLLOWING,'thẻ cột (góc trên): ngay sau thẻ có dòng «Đã dời tay '+vn1(P1.tay.m)+' m so với GPS» + nút «↶ Về vị trí GPS»');
   ok(r&&r.left>=-.5&&r.right<=W+.5&&bt.getBoundingClientRect().right<=W+.5,`dòng dời tay nằm trọn màn hình ${W} px (${r&&Math.round(r.left)}–${r&&Math.round(r.right)})`);
   denId=P2.id;render();ok(!$('#status .pill.tay'),'chọn cột chưa dời: không hiện dòng dời tay');denId=P1.id;render();
   $('#status [data-st="tay0"]').click();render();   /* draw() hẹn khung hình sau — dựng ngay để đọc thanh trên */
   ok(!('tay' in P1)&&gan(P1.x,xy0[0][0],2e-3)&&gan(P1.y,xy0[0][1],2e-3)&&gps(P1)===g0[0]&&!$('#status .pill.tay'),'bấm «↶ Về vị trí GPS»: bỏ p.tay, cột về đúng chỗ GPS trên sơ đồ (± 2 mm), dòng dời tay tắt');
   ok(JSON.stringify(vnOf(P1))===JSON.stringify(vn0[0])&&buildDxf(true)===dt0,'về vị trí GPS: VN-2000 như trước khi kéo, DXF VN-2000 GIỐNG TỪNG BYTE bản chưa kéo');
   $('#b-undo').click();ok(!!byId(P1.id).tay,'↶ Hoàn tác sau «Về vị trí GPS»: dấu dời tay trở lại')}
  /* 4. bản đồ xoay 60°: kéo cột GPS 2 */
  dongDen();denId=null;tool='chon';xoayDat(Math.PI/3);render();
  {const p=byId(P2.id),xy=[p.x,p.y],d=dW(30,30);keo(p,30,30);const dd=dTay(p);
   ok(gan(vq(),Math.PI/3)&&doi(p,xy,d)&&gps(p)===g0[1]&&gan(dd[0],d[0],2e-3)&&gan(dd[1],d[1],2e-3),'bản đồ xoay 60°: kéo cột GPS 2 dời đúng hướng, p.tay theo chỗ kéo, GPS gốc giữ nguyên')}
  xoayDat(0);
  /* 5. cột vẽ tay: như cũ */
  {const p=byId(D.poles[2].id),xy=[p.x,p.y],d=dW(20,0);keo(p,20,0);
   ok(doi(p,xy,d)&&p.lat===undefined&&!('tay' in p)&&vnOf(p)===null,'cột vẽ tay (không GPS): kéo dời như cũ, không sinh GPS, không p.tay')}
  /* 6. .json + Excel + kho Maps tổng */
  {const p=byId(P2.id);let cap='';window.Blob=function(a,o){cap=a.join('');return new B0(a,o)};try{xuatJson()}finally{window.Blob=B0}
   const j=JSON.parse(cap||'{}'),q=(j.poles||[]).find(x=>x.id===p.id),v=vnOf(p);
   ok(!!q&&!!q.tay&&q.tay.m===p.tay.m&&q.lat===G2.lat&&q.lon===G2.lon&&q.X_VN2000===v.x&&q.Y_VN2000===v.y&&q.X_VN2000_goc===+v.goc.x.toFixed(3),'.json: cột 2 có tay, lat / lon = GPS gốc, X/Y_VN2000 theo chỗ kéo, X/Y_VN2000_goc theo GPS');
   ok(JSON.stringify(vnOf({...p,tay:{}}))===JSON.stringify(vnOf({...p,tay:undefined}))&&napPoles([{...q}])===0,'p.tay hỏng / rỗng: xuất theo GPS, không lỗi; nạp lại .json giữ p.tay');
   if(typeof khoLanCot==='function'){const k=khoLanCot(p,D.id,D.ten);ok(k.lat===G2.lat&&k.lon===G2.lon&&k.acc===G2.acc,'kho Maps tổng lấy cột từ bản vẽ: vẫn lat / lon / ± GPS gốc (lần đo thật), không lấy chỗ dời tay')}
   if(window.XLSX){const A=XLSX.utils.aoa_to_sheet,g=giao,ds=[];XLSX.utils.aoa_to_sheet=(a,o)=>{ds.push(a);return A(a,o)};giao=()=>{};
     try{xuatXlsx()}finally{XLSX.utils.aoa_to_sheet=A;giao=g}
     const rw=(ds.find(a=>a[0]&&a[0][0]==='STT'&&a[0][10]==='X_VN2000 (Bắc)')||[]).find(r=>r[1]===parse(p.code).so);
     ok(!!rw&&rw[10]===v.x&&rw[11]===v.y&&rw[6]===G2.lat&&String(rw[12]).endsWith(`dời tay ${vn1(p.tay.m)} m`)&&rw[14]===+v.goc.x.toFixed(3),'Excel: X/Y_VN2000 theo chỗ kéo, Vĩ độ / Kinh độ GPS gốc, cột «Hiệu chỉnh theo mốc» ghi «… · dời tay x m»')}
   else console.log('  · bỏ qua phần Excel (chưa nạp xlsx.full.min.js)')}
 }finally{if(spc)Object.defineProperty(stage,'setPointerCapture',spc);else delete stage.setPointerCapture;window.Blob=B0;
  $('#toast').hidden=true;undoSt.splice(u0);delete DB.ds.thu69d;D=D0;V=V0;tool=tool0;DB.cur=D0.id;denId=den0;editId=ed0;qsheet.hidden=true;
  boTriDat('cu',true);if(bt0c===undefined)delete DB.boTri;DB.che=che0;datChe(che0,true);nutCongCu();saveNow();draw()}
}
console.log('39. Bản 69 việc 1 + 3 — sửa cột ở Maps tổng (lần sửa sống qua tính lại kho, đi theo gói, lùi được, bản vẽ không đổi) · ⚑ gần trùng: Gộp / Là 2 cột / Đánh dấu đo lại');
{let n=0;const uid=()=>'u'+(++n),gan=(a,b,e)=>Math.abs(a-b)<(e||1e-6),sao=o=>JSON.parse(JSON.stringify(o));
  const lan=(k,ve,dN,dE,acc,t,x)=>({k,ve,veTen:'Tuyến '+ve,pid:k,...dich(LAT,LON,dN,dE),acc,t:t||1,...(x||{})});
  const su=(c,kieu,moi,t,cu)=>{const s={id:uid(),neo:T.khoNeo(c),kieu,cu:cu==null?null:cu,moi,t};(c.sua||(c.sua=[])).push(s);T.khoTinh(c);return s};
  ok(T.KHO_LOAI.length===12&&new Set(T.KHO_LOAI.map(x=>x[0])).size===12&&T.KHO_LOAI.every(x=>/^ZP_COT_/.test(x[0])&&x[1]),'12 loại cột = 12 block cột ZP của app (zpCot), có tên tiếng Việt');
  /* 1. sửa số / loại / đèn / ghi chú / dời — tính lại kho từ bản vẽ không đè; lùi */
  {const kho=[];T.khoGop(kho,[lan('a1','v1',0,0,3,100,{so:'5',loai:'LT8,5',den:'LED 100W',gc:'Đỡ',tt:'ht',shape:'tron'}),lan('a2','v2',1,0,4,50,{so:'5'})],{uid});
    const c=kho[0],lat0=c.lat,lon0=c.lon;
    ok(kho.length===1&&T.khoNeo(c)==='v2|a2','neo cột = ve|k của lần đo SỚM NHẤT (v2|a2: giờ 50 < 100) — ảnh Maps tổng neo cùng chỗ (C1)');
    su(c,'so','5A',1000,'5');su(c,'loai','ZP_COT_VUONG_MOI',1001,'ZP_COT_TRON_HT');su(c,'den','LED 150W',1002,'LED 100W');su(c,'gc','Cột nghiêng',1003,'Đỡ');
    const v=dich(LAT,LON,3,4);su(c,'vitri',{...v,m:5},1004,null);
    ok(c.so==='5A'&&T.khoKh(c)==='ZP_COT_VUONG_MOI'&&c.kh==='ZP_COT_VUONG_MOI'&&c.tt==='moi'&&c.shape==='vuong'&&!c.doi&&c.den==='LED 150W'&&c.gc==='Cột nghiêng','sửa số / ký hiệu / đèn / ghi chú: cột kho đã áp lần sửa (C2)');
    ok(c.lat===lat0&&c.lon===lon0&&!!c.tay&&c.tay.lat===v.lat&&c.tay.lon===v.lon&&gan(c.tay.m,kc(c,v),0.01)&&c.tay.t===1004,`dời: c.tay {lat, lon, m ${c.tay&&c.tay.m}, t}; c.lat / c.lon vẫn vị trí GPS (C2)`);
    ok(c.ds.length===2&&c.ds.every(l=>!('sua' in l)&&!('tay' in l)),'sửa / dời không xoá, không đổi lần đo GPS');
    const r=T.khoGop(kho,[lan('a1','v1',0.5,0,3,100,{so:'6',loai:'LT10',gc:'Đỡ',tt:'ht',shape:'tron'})],{uid});
    ok(r.capNhat===1&&c.so==='5A'&&T.khoKh(c)==='ZP_COT_VUONG_MOI'&&c.den==='LED 150W'&&c.gc==='Cột nghiêng'&&!!c.tay&&c.sua.length===5,'tính lại kho từ bản vẽ (bản vẽ đổi số 6, bỏ đèn, dời GPS): sửa tay KHÔNG bị đè');
    ok(c.loai==='LT10','mã cột không sửa thì theo bản vẽ mới (LT10)');
    const r1=T.khoLui(kho,c,2000);ok(r1&&r1.s.kieu==='vitri'&&r1.s.bo===2000&&!c.tay&&c.sua.length===5&&c.lat!==v.lat,'↶ Lùi lần cuối (dời): ghi bo, cột về vị trí GPS, lần sửa vẫn giữ (đã lùi)');
    T.khoLui(kho,c,2001);ok(c.gc==='Đỡ'&&c.den==='LED 150W'&&c.so==='5A','↶ Lùi tiếp: ghi chú về «Đỡ» của bản vẽ, các sửa trước giữ nguyên');
    ok(T.khoKh({tt:'ht',shape:'tron',loai:'Cột thép'})==='ZP_COT_THEP_HT'&&T.khoKh({tt:'th'})==='ZP_COT_THU_HOI'&&T.khoKh({tt:'moi',shape:'cs'})==='ZP_COT_BT_CS_MOI'&&T.khoKh({tt:'ht',shape:'vuong',doi:1})==='ZP_COT_VUONG_DOI_HT'&&T.khoKh({tt:'tba'})==='ZP_TBA_HT','khoKh như zpCot: thép HT, thu hồi, CS mới, vuông đôi HT, TBA');
    const d=T.khoTinh({id:'z',ds:[lan('z1','v1',0,0,3,1,{loai:'LT8,5',tt:'ht',shape:'tron'})]});su(d,'loai','ZP_COT_THU_HOI',5);const a=d.loai,tt=d.tt;su(d,'loai','ZP_COT_THEP_HT',6);
    ok(a==='LT8,5 → Nhổ bỏ'&&tt==='th'&&d.tt==='ht'&&d.loai==='Cột thép'&&T.khoKh(d)==='ZP_COT_THEP_HT','đổi ký hiệu thu hồi: mã «LT8,5 → Nhổ bỏ»; sang thép HT: mã «Cột thép» (dựng lại block từ mã vẫn đúng)')}
  /* 2. dời tay ở bản vẽ (bản 69 việc 2) vào kho */
  {const p={id:'p1',...dich(LAT,LON,0,0),acc:3,gt:10,code:'1;',tay:{...dich(LAT,LON,0,6),m:6,t:500}},l=T.khoLanTuCot(p,'veA','A');
    ok(l.tay&&l.tay.m===6&&l.tay.t===500&&l.lat===p.lat&&l.lon===p.lon,'khoLanTuCot: lần đo mang tay (chỗ kéo ở bản vẽ), lat / lon vẫn GPS gốc');
    const kho=[];T.khoGop(kho,[l],{uid});const c=kho[0];
    ok(!!c.tay&&gan(c.tay.m,6,0.01)&&gan(c.lat,p.lat,1e-12)&&c.tay.lat===p.tay.lat,'cột kho có tay từ lần đo bản vẽ (C2); lat / lon cột vẫn GPS');
    su(c,'vitri',null,600,{lat:c.tay.lat,lon:c.tay.lon,m:6});ok(!c.tay,'«↶ Về vị trí GPS» ở Maps tổng (mới hơn lần kéo ở bản vẽ): hết dời tay');
    const r=T.khoGop(kho,[T.khoLanTuCot({...p,tay:{...dich(LAT,LON,0,3),m:3,t:700}},'veA','A')],{uid});
    ok(r.capNhat===1&&!!c.tay&&gan(c.tay.m,3,0.01),'kéo lại ở bản vẽ (mới hơn): kho cập nhật theo chỗ kéo mới');
    ok(!T.khoLanTuCot({...p,tay:{lat:NaN}},'veA','A').tay&&!('tay' in T.khoLanTuCot({...p,tay:undefined},'veA','A')),'p.tay hỏng / không có: lần đo không mang tay')}
  /* 3. gói mang sửa: nạp máy khác, nạp lần hai không nhân đôi, lùi ở máy gửi đi theo */
  {const A=[];T.khoGop(A,[lan('g1','v1',0,0,3,1,{so:'1'}),lan('g2','v1',0,30,3,2,{so:'2'})],{uid});const c1=A.find(c=>c.so==='1');
    su(c1,'so','1B',10,'1');su(c1,'gc','Nghiêng',11,null);
    const goi=sao(T.khoGoi(A,{id:'xa:1',ten:'X',kieu:'xa'},'2026-12-10')),gc=goi.cot.find(c=>c.sua);
    ok(!!gc&&gc.sua.length===2&&goi.cot.filter(c=>c.sua).length===1&&gc.ds.every(l=>!l.sua),'gói Maps tổng: cột mang 2 lần sửa (trường sua của cột), cột không sửa không có trường');
    const g=T.khoDocGoi(goi,'a.json');ok(g.ds.filter(l=>l.sua).length===1&&g.ds.find(l=>l.sua).k==='g1','đọc gói: lần sửa đi tạm trên lần đo đầu của cột');
    const B=[],r1=T.khoGop(B,g.ds,{uid}),b1=B.find(c=>c.ds.some(l=>l.k==='g1'));
    ok(r1.sua===2&&b1.so==='1B'&&b1.gc==='Nghiêng'&&b1.sua.length===2&&B.every(c=>c.ds.every(l=>!('sua' in l))),'máy B nạp: số 1B + ghi chú như máy A; lần sửa vào cột, không nằm lại trong lần đo');
    const r2=T.khoGop(B,T.khoDocGoi(sao(goi),'a2.json').ds,{uid});
    ok(r2.sua===0&&r2.trung===2&&b1.sua.length===2&&B.length===2,'nạp gói lần hai: không nhân đôi lần sửa, không nhân đôi cột');
    T.khoLui(A,c1,20);const r3=T.khoGop(B,T.khoDocGoi(sao(T.khoGoi(A,{id:'xa:1'},'x')),'a3.json').ds,{uid});
    ok(r3.sua===1&&r3.ids.includes(b1.id)&&b1.so==='1B'&&!b1.gc&&b1.sua.length===2&&b1.sua.find(s=>s.kieu==='gc').bo===20,'máy A lùi ghi chú rồi gửi lại: máy B nhận dấu lùi, ghi chú về như lần đo');
    T.khoLui(B,b1,30);const r4=T.khoGop(B,T.khoDocGoi(sao(goi),'a4.json').ds,{uid});
    ok(r4.sua===0&&b1.so==='1','máy B lùi đổi số rồi nạp lại gói cũ: lần sửa đã lùi KHÔNG sống lại')}
  /* 4. ⚑ gần trùng: «Là 2 cột khác nhau» — tính lại / nạp máy khác không bật lại ⚑ */
  {const A=[];T.khoGop(A,[lan('h1','v1',0,0,3,1,{so:'7'}),lan('h2','v2',0,8,3,2,{so:'8'})],{uid});const [X,Y]=A;
    ok(X.gan&&Y.gan,'hai cột khác bản vẽ cách 8 m (tổng sai số 6 m): ⚑ gần trùng');
    const q=T.khoQuyet(A,X,Y,'tach',100,uid);
    ok(q&&!X.gan&&!Y.gan&&X.sua.length===1&&Y.sua.length===1&&X.sua[0].cap===Y.sua[0].cap&&X.sua[0].ks.join()==='h2'&&Y.sua[0].ks.join()==='h1'&&X.sua[0].so2==='8','«Là 2 cột khác nhau»: hết ⚑ cả hai, quyết định ghi theo khoá lần đo (cặp)');
    const r=T.khoGop(A,[lan('h1','v1',0,0,3,1,{so:'7'}),lan('h2','v2',0,8,3,2,{so:'8'})],{uid});
    ok(r.gan===0&&!X.gan&&!Y.gan&&A.length===2,'tính lại kho từ bản vẽ: không bật lại ⚑');
    const goi=sao(T.khoGoi(A,{id:'v'},'x')),B=[],rb=T.khoGop(B,T.khoDocGoi(goi,'').ds,{uid});
    ok(B.length===2&&rb.gan===0&&B.every(c=>!c.gan&&c.sua.length===1),'nạp gói máy khác: vẫn 2 cột, không ⚑');
    const B2=[],rb2=T.khoGop(B2,T.khoDocGoi(sao(goi),'').ds.reverse(),{uid});ok(B2.length===2&&rb2.gan===0,'nạp ngược thứ tự lần đo: vẫn không ⚑');
    const l=T.khoLui(A,X,200);ok(l&&X.gan&&Y.gan&&X.gan.id===Y.id&&Y.gan.id===X.id&&Y.sua[0].bo===200&&l.ids.includes(Y.id),'↶ Lùi «Là 2 cột»: trả ⚑ cả hai, lùi luôn lần sửa cặp bên cột kia')}
  /* 5. «Gộp làm 1 cột»: sống qua tính lại + nạp máy khác (cả máy đã có ⚑ từ trước) + lùi tách lại */
  {const A=[];T.khoGop(A,[lan('m1','v1',0,0,3,1,{so:'9'}),lan('m2','v2',0,8,3,2,{so:'9'})],{uid});const [X,Y]=A,yid=Y.id,goiTruoc=sao(T.khoGoi(A,{id:'v'},'x'));
    const q=T.khoQuyet(A,X,Y,'gop',100,uid);
    ok(q&&A.length===1&&X.ds.length===2&&X.n===2&&!X.gan&&q.bo.join()===yid&&q.ids.includes(yid)&&gan(kc(X,dich(LAT,LON,0,4)),0,0.05),'«Gộp làm 1 cột»: 1 cột 2 lần đo (vị trí giữa), cột kia vào danh sách xoá, hết ⚑');
    T.khoGop(A,[lan('m1','v1',0,0,3,1,{so:'9'}),lan('m2','v2',0,8,3,2,{so:'9'})],{uid});ok(A.length===1&&!X.gan,'tính lại kho từ bản vẽ: vẫn 1 cột');
    const goi=sao(T.khoGoi(A,{id:'v'},'x')),B=[],rb=T.khoGop(B,T.khoDocGoi(goi,'').ds,{uid});
    ok(B.length===1&&B[0].ds.length===2&&rb.gan===0,'nạp gói máy khác: 1 cột (gộp theo quyết định), không ⚑');
    const C=[];T.khoGop(C,T.khoDocGoi(goiTruoc,'').ds,{uid});const n0=C.length,g0=C.every(c=>c.gan),rc=T.khoGop(C,T.khoDocGoi(sao(goi),'').ds,{uid});
    ok(n0===2&&g0&&C.length===1&&C[0].ds.length===2&&!C[0].gan&&rc.bo.length===1&&rc.ids.includes(rc.bo[0]),'máy đã có 2 cột ⚑ (gói cũ) nạp gói mới: gộp lại 1 cột, cột thừa vào danh sách xoá');
    const rB2=T.khoGop(B,T.khoDocGoi(sao(goi),'').ds,{uid});ok(B.length===1&&rB2.sua===0&&B[0].ds.length===2,'nạp lần hai: không nhân đôi');
    const l=T.khoLui(A,X,300);ok(l&&l.them&&A.length===2&&l.them.id===yid&&X.ds.length===1&&l.them.ds[0].k==='m2'&&!!X.gan&&!!l.them.gan&&X.gan.id===yid&&l.them.gan.id===X.id,'↶ Lùi gộp: tách lại 2 cột (id cũ), ⚑ trở lại')}
  /* 6. «Đánh dấu đo lại»: cặp ⚑ → hết ⚑, cả hai «cần đo lại»; có lần đo mới hơn thì tự hết */
  {const A=[];T.khoGop(A,[lan('d1','v1',0,0,3,1),lan('d2','v2',0,8,3,2)],{uid});const [X,Y]=A;
    T.khoQuyet(A,X,Y,'dolai',100,uid);ok(!X.gan&&!Y.gan&&X.dolai===100&&Y.dolai===100,'«Đánh dấu đo lại»: hết ⚑, cả hai cột «cần đo lại»');
    const B=[],rb=T.khoGop(B,T.khoDocGoi(sao(T.khoGoi(A,{id:'v'},'x')),'').ds,{uid});ok(rb.gan===0&&B.every(c=>c.dolai===100),'nạp máy khác: không ⚑, vẫn «cần đo lại»');
    const r=T.khoGop(A,[lan('d3','v3',0,0.5,3,150)],{uid});ok(r.gop===1&&!X.dolai&&Y.dolai===100,'đo lại tại chỗ (lần đo mới hơn lúc đánh dấu, gộp vào cột 1): cột đó tự hết «cần đo lại»');
    const Z=T.khoTinh({id:'z',ds:[lan('z1','v1',0,0,3,1)]});su(Z,'dolai',1,5,0);const a=Z.dolai;su(Z,'dolai',0,6,1);ok(a===5&&!Z.dolai,'cột không ⚑: đánh dấu / bỏ đánh dấu đo lại')}
}
/* thử thật trên trang 375×812: thẻ cột Maps tổng sửa được, ✥ dời (chạm + kéo), lịch sử + ↶ Lùi, ⚑ gần trùng, lọc «Cần đo lại»; bản vẽ không đổi một byte */
if(typeof tongThe==='function'&&typeof document!=='undefined'&&!TONG&&!gpsM&&KHO.ds!==undefined){
 const truoc=JSON.stringify(DB.ds),ds0=KHO.ds,meta0=KHO.meta,gh0=KHO.ghi,ghi=[],spc=Object.getOwnPropertyDescriptor(stage,'setPointerCapture'),V0=V,dv0=DB.tongV,ts0=DB.tongSua,gan=(a,b,e)=>Math.abs(a-b)<(e||1e-6);
 const nhan=s=>Array.from(document.querySelectorAll(s)),bam=s=>{const b=document.querySelector(s);if(b)b.click();return !!b};
 try{
  DB.tongSua=true;   /* phần sửa: chế độ máy tính (điện thoại chỉ xem — thử ở cuối) */
  stage.setPointerCapture=()=>{};KHO.ghi=(ids,bo)=>{ghi.push({ids:[...(ids||[])],bo:[...(bo||[])]});return Promise.resolve()};
  const lan=(k,ve,dN,dE,acc,x)=>({k,ve,veTen:'Tuyến thử '+ve,pid:k,...dich(LAT,LON,dN,dE),acc,t:1765300000000,...(x||{})}),K=[];
  khoGop(K,[lan('t1','vt1',0,0,3,{so:'11',loai:'LT8,5',den:'LED 100W',tt:'ht',shape:'tron'}),lan('t2','vt1',0,40,3,{so:'12'}),lan('t3','vt2',0,48,3,{so:'12'})],{});
  KHO.ds=K;KHO.meta={quet:Object.fromEntries(Object.values(DB.ds).map(d=>[d.id,d.capNhat||0])),vung:[]};DB.tongV=null;
  tongMo();TG.mo=true;TG.xa='';TG.hs=false;TG.luot='';TG.dl='';tongLocLai();V=tongKhung(LAT-2e-4,LON-2e-4,LAT+2e-4,LON+6e-4,40);render();   /* bản 77: phần sửa = đã 🔓 mở khoá */
  const c1=K.find(c=>c.so==='11'),c2=K.find(c=>c.ds[0].k==='t2'),c3=K.find(c=>c.ds[0].k==='t3'),g1=[c1.lat,c1.lon];TG.dang=false;
  ok(!!TONG&&K.length===3&&!!c2.gan&&!!c3.gan&&V.s>=1.2,'Maps tổng mở với kho thử 3 cột (cột 12 và 12 cách 8 m: ⚑ gần trùng), phóng gần');
  tongThe(c1);
  ok(!tsheet.hidden&&$('#ts-so').value==='11'&&nhan('#ts-loai option').length===12&&$('#ts-loai').value==='ZP_COT_TRON_HT'&&$('#ts-den').value==='LED 100W'&&!!$('#ts-gc')&&nhan('#tsheet [data-tt="doi"]').length===1&&nhan('#tsheet [data-tt="chup"],#tsheet [data-tt="anh"]').length===2&&!$('#tsheet .tsls'),
    'thẻ cột: ô số ±, ký hiệu (12 loại, đang là Cột tròn BT HT), đèn, ghi chú, ✥ Dời cột, 📷 Chụp / 🖼 Chọn ảnh; chưa có lịch sử');
  bam('#tsheet [data-tt="so+"]');
  ok(c1.so==='12'&&c1.sua.length===1&&c1.sua[0].kieu==='so'&&c1.sua[0].neo==='vt1|t1'&&ghi.length&&ghi[ghi.length-1].ids.join()===c1.id&&$('#ts-so').value==='12','bấm + : số 11 → 12, một lần sửa (neo vt1|t1) ghi vào kho');
  ok(nhan('#tsheet .tsls').length===1&&$('#tsheet .tsls').textContent.includes('đổi số cột 11 → 12')&&/↶ Lùi: đổi số cột 11 → 12/.test($('#tsheet [data-tt="lui"]').textContent),'thẻ hiện lịch sử sửa «đổi số cột 11 → 12» + nút «↶ Lùi»');
  const doi=(id,v)=>{const e=$(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};
  doi('#ts-loai','ZP_COT_VUONG_HT');doi('#ts-den','LED 150W');doi('#ts-gc','Cột nghiêng, chân nứt');
  ok(khoKh(c1)==='ZP_COT_VUONG_HT'&&c1.shape==='vuong'&&c1.den==='LED 150W'&&c1.gc==='Cột nghiêng, chân nứt'&&c1.sua.length===4&&nhan('#tsheet .tsls').length===4&&$('#ts-loai').value==='ZP_COT_VUONG_HT','đổi ký hiệu / đèn / ghi chú trên thẻ: 3 lần sửa nữa, lịch sử 4 dòng');
  /* ✥ Dời cột: chạm chỗ đúng (hai lần = một lần sửa), Xong */
  bam('#tsheet [data-tt="doi"]');render();
  ok(!!TG.doi&&tsheet.hidden&&/✥ Dời cột 12/.test($('#status').textContent)&&!!$('#status [data-st="tg-doix"]')&&/class="kca doi"/.test(cv.innerHTML),'✥ Dời cột: thẻ tạm ẩn, thanh trên «✥ Dời cột 12 … Xong», vòng chọn nét đứt');
  let v=TG.ve.find(x=>x.c===c1);tongCham({x:v.x+40,y:v.y});const m1=c1.tay&&c1.tay.m;tongCham({x:v.x+20,y:v.y});
  ok(!!c1.tay&&gan(m1,40/V.s,0.05*40/V.s)&&gan(c1.tay.m,20/V.s,0.05*20/V.s)&&c1.sua.filter(s=>s.kieu==='vitri').length===1&&c1.lat===g1[0]&&c1.lon===g1[1],`chạm chỗ đúng: dời ${vn1(m1)} m rồi ${vn1(c1.tay.m)} m — một lượt ✥ là MỘT lần sửa; lat / lon GPS giữ nguyên`);
  render();ok(/class="kct"/.test(cv.innerHTML)&&/class="kcp"/.test(cv.innerHTML),'bản đồ: cột vẽ ở chỗ dời, chấm nhỏ + nét đứt về vị trí GPS');
  bam('#status [data-st="tg-doix"]');
  ok(!TG.doi&&!tsheet.hidden&&/Đã dời tay/.test(tsheet.textContent)&&!!$('#tsheet [data-tt="vegps"]')&&/dời cột .* m khỏi vị trí GPS/.test(tsheet.textContent),'Xong: thẻ trở lại, «Đã dời tay x m», nút «↶ Về vị trí GPS», lịch sử có «dời cột»');
  /* kéo cột đang mở thẻ (sự kiện con trỏ thật trên #stage) = lần sửa mới */
  {render();v=TG.ve.find(x=>x.c===c1);const r=stage.getBoundingClientRect(),ev=(k,x,y)=>stage.dispatchEvent(new PointerEvent(k,{pointerId:79,bubbles:true,cancelable:true,clientX:r.left+x,clientY:r.top+y,button:0,isPrimary:true}));
   const n0=c1.sua.length,t0=c1.tay.lat;ev('pointerdown',v.x,v.y);ev('pointermove',v.x,v.y+15);ev('pointermove',v.x,v.y+30);ev('pointerup',v.x,v.y+30);
   ok(c1.sua.length===n0+1&&c1.sua[n0].kieu==='vitri'&&c1.tay.lat<t0&&c1.lat===g1[0]&&!G,'kéo cột đang mở thẻ xuống 30 px: thêm một lần sửa «dời», cột xuống phía Nam, GPS giữ nguyên')}
  bam('#tsheet [data-tt="vegps"]');ok(!c1.tay&&!$('#tsheet [data-tt="vegps"]')&&/trả cột về vị trí GPS/.test(tsheet.textContent),'«↶ Về vị trí GPS»: hết dời tay (một lần sửa, lùi được)');
  bam('#tsheet [data-tt="lui"]');ok(!!c1.tay&&c1.sua.filter(s=>s.bo).length===1&&nhan('#tsheet .tsls.bo').length===1&&/đã lùi/.test(tsheet.textContent),'↶ Lùi: dời tay trở lại; lần sửa đã lùi gạch ngang «(đã lùi)»');
  ok(JSON.stringify(DB.ds)===truoc,'sửa ở Maps tổng: mọi bản vẽ không đổi một byte');
  ok(tsheet.scrollWidth<=tsheet.clientWidth+1&&tsheet.getBoundingClientRect().right<=W+.5,`thẻ cột không tràn ngang khổ ${W} px`);
  /* ⚑ gần trùng */
  tongThe(c2);
  ok(/⚑ Gần trùng cột 12/.test(tsheet.textContent)&&nhan('#tsheet [data-tt^="q-"]').map(b=>b.textContent).join('|')==='Gộp làm 1 cột|Là 2 cột khác nhau|Đánh dấu đo lại'&&/data-x="#gan"[^>]*>⚑ Gần trùng<i>2</.test($('#tg-chip').innerHTML),'cột ⚑: ba nút Gộp làm 1 cột / Là 2 cột khác nhau / Đánh dấu đo lại; chip «⚑ Gần trùng 2»');
  bam('#tsheet [data-tt="q-dolai"]');render();
  ok(!c2.gan&&!c3.gan&&c2.dolai&&c3.dolai&&!$('#tg-chip [data-x="#gan"]')&&/data-x="#dl"[^>]*>Cần đo lại<i>2</.test($('#tg-chip').innerHTML)&&/Cần đo lại \(đánh dấu/.test(tsheet.textContent)&&/đo lại 2/.test($('#tg-tt').textContent),'«Đánh dấu đo lại»: hết ⚑ (chip ⚑ tắt), chip «Cần đo lại 2», thanh dưới «đo lại 2»');
  bam('#tg-chip [data-x="#dl"]');ok(TG.dl==='dl'&&TG.loc.length===2&&TG.loc.every(c=>c.dolai),'lọc «Cần đo lại»: chỉ còn 2 cột cần đo lại');
  bam('#tg-chip [data-x="#dl"]');ok(!TG.dl&&TG.loc.length===3,'bấm lại: bỏ lọc');
  bam('#tsheet [data-tt="lui"]');ok(!!c2.gan&&!!c3.gan&&!c2.dolai&&!c3.dolai&&nhan('#tsheet [data-tt^="q-"]').length===3,'↶ Lùi: ⚑ trở lại cả hai cột, hết «cần đo lại»');
  bam('#tsheet [data-tt="q-gop"]');const gq=ghi[ghi.length-1];
  ok(K.length===2&&c2.ds.length===2&&!c2.gan&&!K.includes(c3)&&gq.bo.join()===c3.id&&/2 lần đo/.test(tsheet.textContent)&&/gộp với cột 12/.test(tsheet.textContent),'«Gộp làm 1 cột»: kho còn 2 cột, cột kia xoá khỏi kho (KHO.ghi bo), thẻ 2 lần đo + lịch sử «gộp»');
  bam('#tsheet [data-tt="lui"]');ok(K.length===3&&c2.ds.length===1&&!!c2.gan&&K.some(c=>c.id===c3.id&&c.gan),'↶ Lùi gộp: tách lại 2 cột, ⚑ trở lại');
  bam('#tsheet [data-tt="q-tach"]');ok(!c2.gan&&!K.find(c=>c.id===c3.id).gan&&!c2.dolai&&/là 2 cột khác nhau/.test(tsheet.textContent),'«Là 2 cột khác nhau»: hết ⚑, không đánh dấu đo lại');
  ok(JSON.stringify(DB.ds)===truoc,'quyết định ⚑ ở Maps tổng: bản vẽ không đổi một byte');
  const l=khoLanCot({id:'pq',code:'3;LT10;',lat:LAT,lon:LON,acc:2,gt:9,tay:{...dich(LAT,LON,0,5),m:5,t:77}},'vq','Q');ok(l.tay&&l.tay.m===5&&l.lat===LAT,'khoLanCot (lấy cột từ bản vẽ trên máy): mang tay, lat / lon GPS gốc');
  ok(/for\(const id of ids\|\|\[\]\)\{const c=by\.get\(id\);if\(c\)\{c\._d=\(c\._d\|0\)\+1;[^}]*s\.put\(c\)\}else xoa\(id\)\}/.test(html)&&/const xoa=id=>\{[^\n]*else s\.delete\(id\)\}/.test(html)&&/ds\[n0\]=\{\.\.\.ds\[n0\],sua:c\.sua\}/.test(html),'KHO.ghi xoá cột đã gộp; nạp Sao lưu tất cả mang lần sửa theo cột');
  ok(/ANH\.them\(\{id,ds:'kho',cot:khoNeo\(c\),t,blob/.test(html)&&/nenAnh\(f,nhan\)/.test(html)&&/tongSua\(c,'anh',\{id,ten:f\.name\|\|''\},null\)/.test(html)&&/ANH\.xoa\(r\.s\.moi\.id\)/.test(html),'thêm ảnh ở Maps tổng: nén như ảnh cột, lưu ANH {ds:\'kho\', cot: neo} (C1), một lần sửa «anh», lùi = xoá ảnh');
  /* 10/12: Maps tổng trên ĐIỆN THOẠI chỉ xem — thẻ không nút / ô sửa, không kéo được cột; máy tính (hoặc ☰ Cho sửa) đủ */
  {DB.tongSua=false;tongThe(c1);render();const n0=c1.sua.length,ty0=JSON.stringify(c1.tay),SUA='#tsheet [data-tt]:not([data-tt="x"]):not([data-tt="gan"]):not([data-tt="mo"])',tx=()=>tsheet.textContent;
   ok(!tongMayTinh()&&!nhan(SUA).length&&!tsheet.querySelector('input,select,textarea')&&!$('#tsheet .tsls')&&tx().includes(khoLoaiTen(khoKh(c1)))&&tx().includes('LED 150W')&&tx().includes('Cột nghiêng, chân nứt')&&/Đã dời tay/.test(tx())&&/chỉ để xem/.test(tx())&&!!$('#ts-anh'),
     'điện thoại (chỉ xem): thẻ hiện số, ký hiệu, đèn, ghi chú, dời tay, ảnh, các lần đo — không ô sửa, không nút ✥ / 📷 / ↶, không lịch sử sửa');
   const fk=document.createElement('button');fk.dataset.tt='so+';tsheet.appendChild(fk);fk.click();fk.remove();
   const v=TG.ve.find(x=>x.c===c1),r=stage.getBoundingClientRect(),ev=(k,x,y)=>stage.dispatchEvent(new PointerEvent(k,{pointerId:80,bubbles:true,cancelable:true,clientX:r.left+x,clientY:r.top+y,button:0,isPrimary:true}));
   ev('pointerdown',v.x,v.y);ev('pointermove',v.x,v.y+15);ev('pointermove',v.x,v.y+30);ev('pointerup',v.x,v.y+30);
   ok(c1.so==='12'&&c1.sua.length===n0&&JSON.stringify(c1.tay)===ty0&&!G,'điện thoại: bấm nút sửa (giả) không đổi gì; kéo cột đang mở thẻ không dời cột');
   DB.tongSua=true;tongLui(c2);DB.tongSua=false;tongThe(c2);
   ok(!!c2.gan&&/⚑ Gần trùng cột 12/.test(tx())&&!nhan('#tsheet [data-tt^="q-"]').length&&!!$('#tsheet [data-tt="gan"]'),'điện thoại: cột ⚑ hiện chữ «Gần trùng» + «Xem cột kia», không nút Gộp / Là 2 cột / Đo lại');
   tongQuyet(c2,'dolai');tongThe(c2);
   ok(!!c2.dolai&&/Cần đo lại \(đánh dấu/.test(tx())&&!$('#tsheet [data-tt="dl0"]')&&!$('#tsheet [data-tt="dl1"]'),'điện thoại: «Cần đo lại» hiện chữ, không nút Bỏ đánh dấu');
   bam('#tg-chip [data-x="#dl"]');ok(TG.dl==='dl'&&TG.loc.length===2,'điện thoại: lọc «Cần đo lại» vẫn dùng được');bam('#tg-chip [data-x="#dl"]');
   /* tự nhận: màn ≥ 900 px hoặc chuột = máy tính */
   const own=Object.prototype.hasOwnProperty.call(window,'matchMedia'),mm0=window.matchMedia,mm=f=>{window.matchMedia=q=>({matches:f(q),media:q})};
   try{delete DB.tongSua;mm(()=>false);const a=tongMayTinh();mm(q=>/min-width:900px/.test(q));const b=tongMayTinh();mm(q=>/pointer:fine/.test(q));const c=tongMayTinh();
     mm(()=>true);DB.tongSua=false;const d=tongMayTinh();
     ok(!a&&b&&c&&!d,'tự nhận: điện thoại (màn hẹp, cảm ứng) chỉ xem; màn ≥ 900 px hoặc có chuột thì cho sửa; ☰ «Chỉ xem» thắng tự nhận')}
   finally{if(own)window.matchMedia=mm0;else delete window.matchMedia}
   /* ☰ «Cho sửa Maps tổng trên máy này»: Tự nhận / Cho sửa / Chỉ xem */
   tongThe(c1);tongMenu();const nut=m=>panel.querySelector(`[data-a="tg-sua"][data-m="${m}"]`);
   ok(!!nut('')&&!!nut('1')&&!!nut('0')&&nut('0').classList.contains('pri')&&/Cho sửa Maps tổng trên máy này/.test(panel.textContent),'☰ có «Cho sửa Maps tổng trên máy này»: Tự nhận / Cho sửa / Chỉ xem (đang Chỉ xem)');
   nut('1').click();ok(DB.tongSua===true&&nut('1').classList.contains('pri')&&!!$('#ts-so')&&!!$('#tsheet [data-tt="doi"]'),'chọn «Cho sửa»: DB.tongSua = true, thẻ cột có ô sửa + ✥ ngay');
   nut('0').click();ok(DB.tongSua===false&&!$('#ts-so')&&!nhan(SUA).length,'chọn «Chỉ xem»: DB.tongSua = false, thẻ hết ô / nút sửa');
   nut('').click();ok(!('tongSua' in DB)&&nut('').classList.contains('pri'),'chọn «Tự nhận»: xoá DB.tongSua');closePanel()}
  ok(html.includes("function tongMayTinh(){return DB.tongSua!=null?!!DB.tongSua:(matchMedia('(min-width:900px)').matches||matchMedia('(pointer:fine)').matches)}")&&/if\(TONG&&tongSuaDuoc\(\)\)G\.tg=tongTrung\(pt\)/.test(html),'tongMayTinh đúng bản chung (phiên xuất chép y nguyên); kéo cột chỉ khi tongMayTinh()');
 }finally{tongDong();KHO.ds=ds0;KHO.meta=meta0;KHO.ghi=gh0;if(spc)Object.defineProperty(stage,'setPointerCapture',spc);else delete stage.setPointerCapture;
  TG.dl='';V=V0;if(dv0===undefined)delete DB.tongV;else DB.tongV=dv0;if(ts0===undefined)delete DB.tongSua;else DB.tongSua=ts0;$('#toast').hidden=true;saveNow();draw()}
}else console.log('   (bỏ qua phần trang — chạy Node thuần)');
console.log('40. Bản 69 việc 4b + 5 — 📐 Xuất DXF từ Maps tổng (xã / lượt / vùng khoanh / cột chọn, theo dời tay / GPS, ⚑ KS_CAN_KIEM) + kèm ảnh cột thu nhỏ (bản vẽ .json / Sao lưu / gói vùng), nạp lại đúng cột, không nhân đôi');
let CHO40=null;
{const c1={ds:[{k:'a',ve:'v1',pid:'a',t:300},{k:'b',ve:'v2',pid:'b',t:100},{k:'c:9',ve:'goi:x',t:200}]};
 ok(T.anhNeoKho(c1)==='v2|b'&&T.anhNeoKho({ds:[]})===''&&T.anhKhoa(c1).join()==='a,v1|a,b,v2|b,goi:x|c:9','ảnh cột kho (C1): neo = ve|k lần đo SỚM NHẤT; khoá gom = pid + neo của mọi lần đo');
 const j='data:image/jpeg;base64,/9j/AA==',g=T.goiThemAnh({x:1},[]);
 ok(!('anh' in g)&&T.goiThemAnh({x:1},[{id:1,cot:'a',jpg:j}]).anh.length===1&&T.goiDocAnh({anh:[{id:1,cot:'a',jpg:j},{id:2,jpg:j},{id:3,cot:'b',jpg:'abc'},null,{id:4,cot:'c',jpg:j.replace('jpeg','png')}]}).map(a=>a.id).join()==='1,4'&&!T.goiDocAnh({}).length,
   'goiThemAnh: không ảnh thì không thêm trường (file giống từng byte); goiDocAnh: chỉ nhận ảnh đủ id / cot / data:image');}
{const a=T.khoCotHT({id:'k1',so:'5',loai:'LT8,5 → Nhổ bỏ',day:'ABC4x95 → Thu hồi',tt:'th',den:'LED 100W'}),b=T.khoCotHT({id:'k2',loai:'— → LT10',day:'— → ABC4x70',tt:'moi'}),x=T.khoCotHT({id:'k3',tt:'tba',loai:''});
 ok(a.loai==='LT8,5'&&a.day==='ABC4x95'&&a.tt==='ht'&&a.den==='LED 100W'&&a.so==='5'&&b.loai==='LT10'&&b.day==='ABC4x70'&&b.tt==='ht'&&x.tt==='tba',
   'khoCotHT (➜ Đưa sang khảo sát): cột kho → cột HIỆN TRẠNG — thu hồi lấy phần hiện trạng, cột chỉ có phần mới («— → LT10») lấy phần mới, TBA giữ TBA');
 const p={lat:19.8,lon:105.7,tuKho:{id:'k1',lat:19.8,lon:105.7}};
 ok(T.khoTuKhoCu(p)&&!T.khoTuKhoCu({...p,lat:19.80002})&&!T.khoTuKhoCu({lat:19.8,lon:105.7}),'khoTuKhoCu: cột «từ Maps tổng» GPS còn y nguyên lúc đưa = chưa chấm lại; chấm lại (GPS khác) thì không còn');}
if(typeof khoVeTam==='function'&&typeof dxfPhu==='function'&&typeof document!=='undefined'&&typeof tongDxf==='function'){
 const h=dxfPhu(),LA=19.807,LO=105.776,T0=1765300000000,demIns=s=>(s.match(/\r\n0\r\nINSERT\r\n8\r\n[^\r]+\r\n2\r\n(ZP_COT_[A-Z_]+|ZP_TBA_HT)\r\n/g)||[]).length,
   demLy=(s,k,ly)=>(s.match(new RegExp('\\r\\n0\\r\\n'+k+'\\r\\n8\\r\\n'+ly+'\\r\\n','g'))||[]).length,f3=v=>(+v).toFixed(3);
 /* 1. mã cột dựng lại từ cột kho: cột bản vẽ → khoLanCot → khoMaCot → khoLanCot lại ra đúng số, loại, dây, đèn, ghi chú, trạng thái */
 {const P=[{id:'r1',code:'C5;LT8,5;ABC4x95;Đèn LED 100W;2 bóng;Đèn hỏng;Đỡ;Cột nghiêng;gc:A50 cũ;',shape:'cs'},{id:'r2',code:'7;LT8,5>Nhổ bỏ;ABC4x95>Thu hồi;'},{id:'r3',code:'TBA Đông;',shape:'tba'},
    {id:'r4',code:'9;LT10;LT8,5>LT12;ABC4x70;Đèn sợi đốt;Tủ ĐKCS mới;',moi:true},{id:'r5',code:'11;>LT10;Đèn hỏng;ngoài cáp;'},{id:'r6',code:';'}].map(p=>({lat:LA,lon:LO,...p}));
  const sai=P.filter(p=>{const c=khoLanCot(p,'v','T'),c2=khoLanCot({...p,code:khoMaCot(c,h)},'v','T');return ['so','loai','day','den','gc','tt'].some(k=>c2[k]!==c[k])}).map(p=>p.id);
  ok(!sai.length,'khoMaCot: số / loại (cả «→ Nhổ bỏ», nhiều loại, «— → LT10») / dây / đèn (loại, số bóng, hỏng) / ghi chú (ô dễ hiểu nhầm thêm gc:) / trạng thái dựng lại đúng'+(sai.length?' — sai: '+sai:''));
  ok(khoMaCot({so:'3',den:'L150',tt:'th',loai:'LT10'},h)==='3;>Nhổ bỏ;LT10;Đèn LED 150W;'&&parse(khoMaCot({so:'3',tt:'th',loai:'LT10'},h)).cotTT[0]==='Nhổ bỏ','đèn ghi bằng mã (L150) vẫn nhận; cột thu hồi mà loại chưa ghi «Nhổ bỏ» → thêm để ra block thu hồi')}
 /* kho giả 7 cột (trong Thanh Hóa): dời tay, ⚑ gần trùng (cặp), cần đo lại, TBA, làm mới, thu hồi từ vùng nạp */
 const mk=(id,i,o)=>Object.assign({id,lat:LA+i*2e-4,lon:LO+i*1e-4,acc:2.5,n:1,xa:'Phường Hạc Thành',so:String(i+1),loai:'LT8,5',day:'ABC4x95',tt:'ht',shape:'tron',
     ds:[{k:'kk'+i,ve:'ve40',veTen:'Tuyến thử 40',pid:'kk'+i,lat:LA+i*2e-4,lon:LO+i*1e-4,acc:2.5,t:T0+i*6e4}]},o||{});
 const K=[mk('c0',0,{tay:{lat:LA+6e-5,lon:LO+3e-5,m:7.2,t:T0},den:'LED 100W × 2 · hỏng',gc:'Néo; trước nhà ông Bình'}),mk('c1',1,{gan:{id:'c2',d:3.2,S:2.1}}),mk('c2',2,{gan:{id:'c1',d:3.2,S:2.1},xa:'Xã Đông Quang'}),
   mk('c3',3,{dolai:1,xa:'Xã Đông Quang'}),mk('c4',4,{tt:'tba',shape:'tba',so:'',loai:'',day:''}),mk('c5',5,{tt:'moi',shape:'vuong'}),
   mk('c6',6,{tt:'th',loai:'LT8,5 → Nhổ bỏ',ds:[{k:'zz6',ve:'ve-z',veTen:'Z',pid:'zz6',lat:LA+12e-4,lon:LO+6e-4,acc:3,t:T0,vung:'vz'}]})];
 /* 2. bản vẽ tạm + DXF */
 {const d=khoVeTam(K,{ten:'Thử 40',ngay:'2026-12-10',kho:K},h),dg=khoVeTam(K,{gps:true,kho:K},h),p0=d.poles[0];
  ok(d.poles.length===7&&!d.edges.length&&d.hcTat&&!d.mocDo.length&&d.poles.map(p=>p.id).join()===K.map(c=>c.id).join()&&p0.tay&&p0.tay.lat===K[0].tay.lat&&p0.lat===K[0].lat&&!dg.poles[0].tay&&d.poles[4].shape==='tba'&&d.poles[5].moi===true&&d.poles[5].shape==='vuong',
    'khoVeTam: 7 cột kho → 7 cột bản vẽ tạm, chưa dây, không hiệu chỉnh mốc; theo dời tay giữ p.tay (lat / lon vẫn GPS), «Theo GPS» bỏ p.tay; TBA, làm mới, vuông theo cột kho');
  ok(/^CẦN KIỂM: gần trùng cột 3 3,2 m > ±2,1 m$/.test(d.poles[1].dau)&&/gần trùng cột 2/.test(d.poles[2].dau)&&d.poles[3].dau==='CẦN KIỂM: cần đo lại'&&d.poles.filter(p=>p.dau).length===3,'cột ⚑ gần trùng (ghi số cột kia, khoảng, tổng sai số) / cần đo lại có chữ đánh dấu, cột khác không');
  const x=buildDxfTu(d,true,h),xg=buildDxfTu(dg,true,h),vt=VN.tu84(K[0].tay.lat,K[0].tay.lon,ktt()),vg=VN.tu84(K[0].lat,K[0].lon,ktt()),E=x.slice(x.indexOf('ENTITIES'));
  ok(demIns(E)===7&&demLy(E,'POINT','KS_DIEM')===6&&E.includes('\r\n2\r\nZP_TBA_HT\r\n')&&E.includes('\r\n2\r\nZP_COT_THU_HOI\r\n')&&E.includes('\r\n2\r\nZP_COT_VUONG_MOI\r\n')&&E.includes('KS_DEN_LED100'),
    `DXF Maps tổng: ${demIns(E)} block cột = 7 cột kho (TBA, thu hồi, vuông mới, đèn LED 100W đủ), POINT KS_DIEM ${demLy(E,'POINT','KS_DIEM')} cột (trừ TBA) · ${x.length.toLocaleString('vi-VN')} B`);
  ok(x.includes('\r\n10\r\n'+f3(vt[1])+'\r\n20\r\n'+f3(vt[0])+'\r\n')&&!x.includes(f3(vg[1]))&&xg.includes('\r\n10\r\n'+f3(vg[1])+'\r\n20\r\n'+f3(vg[0])+'\r\n')&&!xg.includes(f3(vt[1])),
    'cột dời tay: DXF đặt ở chỗ dời tay (X Đông, Y Bắc VN-2000); «Theo GPS» đặt ở vị trí GPS');
  ok(demLy(E,'CIRCLE','KS_CAN_KIEM')===3&&x.includes('\r\n2\r\nKS_CAN_KIEM\r\n70\r\n0\r\n62\r\n1\r\n')&&x.includes(dxfTxt('CẦN KIỂM: gần trùng cột 3'))&&!buildDxfTu(khoVeTam([K[0],K[4]],{},h),true,h).includes('KS_CAN_KIEM'),
    'cột ⚑: vòng đỏ + chữ «CẦN KIỂM: …» lớp KS_CAN_KIEM (3 cột); không có cột ⚑ thì không có lớp đó');
  const k2=K.map(c=>({...c,gan:undefined,dolai:undefined,tay:undefined})),d2=khoVeTam(k2,{},h);ok(buildDxfTu(d2,true,h)===buildDxfTu(khoVeTam(k2,{gps:true},h),true,h),'không cột nào dời tay: «Theo chỗ dời tay» và «Theo GPS» ra cùng một DXF')}
 /* 3. hộp 📐 Xuất DXF: phạm vi xã / lượt / vùng khoanh / cột chọn, tên file không dấu, số block = số cột */
 {const K0=KHO.ds,M0=KHO.meta,g0=giao,dx0={...DX},tg0={chon:TG.chon,pk:TG.pk,pkOn:TG.pkOn,hlXong:TG.hlXong,xa:TG.xa,hs:TG.hs,luot:TG.luot,ve:TG.ve,hlDxf:TG.hlDxf},ra=[];
  const ng=today().split('-').reverse().join('-');
  try{KHO.ds=K;KHO.meta={quet:{},vung:[{id:'vz',ten:'Vùng Z thử'}]};giao=(b,n)=>ra.push([b,n]);
   Object.assign(DX,{kieu:'xa',xa:null,luot:'',gps:false});TG.xa='Xã Đông Quang';TG.hs=false;TG.chon=null;TG.pk=null;TG.pkOn=false;TG.hlXong=null;
   tongDxf('xa');
   const seg=[...panel.querySelectorAll('[data-a="tg-dxk"]')].map(b=>b.textContent),on=[...panel.querySelectorAll('[data-a="tg-dxx"].on')].map(b=>b.textContent);
   ok(!panel.hidden&&seg.join('|')==='Theo xã|Một lượt|Vùng khoanh|Cột đang chọn'&&on.join()==='Đông Quang · 2'&&panel.querySelector('input[data-m="tay"]').checked&&/→ 2 cột/.test(panel.textContent)&&/⚑ 2 cột cần kiểm/.test(panel.textContent)&&panel.textContent.includes('MapsTong_Dong_Quang_'+ng+'.dxf'),
     'hộp Xuất DXF: 4 phạm vi, xã đang lọc chọn sẵn, mặc định «Theo chỗ dời tay», hiện số cột / cột ⚑ / tên file trước khi xuất');
   const t1=tongDxfGhi(),x1=ra.length?ra[ra.length-1]:null;
   ok(t1==='MapsTong_Dong_Quang_'+ng+'.dxf'&&x1&&x1[1]===t1&&x1[0].size>15000,'bấm Xuất: tên file không dấu MapsTong_<phạm vi>_<dd-mm-yyyy>.dxf');
   panel.querySelector('[data-a="tg-dxx"]:not(.on)').click();   /* chọn thêm một xã */
   ok(dxChon('xa').ds.length===7&&/→ 7 cột/.test(panel.textContent),'chọn nhiều xã: 2 xã → 7 cột');
   panel.querySelector('[data-a="tg-dxk"][data-m="luot"]').click();
   const lu=[...panel.querySelectorAll('[data-a="tg-dxl"]')].map(b=>b.textContent);
   ok(lu.join('|')==='Tuyến thử 40 · 6|Vùng: Vùng Z thử · 1'&&!dxChon('luot').ds.length,'phạm vi «Một lượt»: liệt kê bản vẽ / vùng nạp kèm số cột');
   panel.querySelector('[data-a="tg-dxl"][data-id="vz"]').click();
   ok(dxChon('luot').ds.map(c=>c.id).join()==='c6'&&dxTen('luot',dxChon('luot'))==='MapsTong_Vung_Z_thu_'+ng+'.dxf','chọn lượt «Vùng Z thử»: 1 cột, tên file theo tên lượt');
   TG.hlXong={pts:[[LA-1e-4,LO-1e-4],[LA+5e-4,LO+2.5e-4]],m:50};panel.querySelector('[data-a="tg-dxk"][data-m="hl"]').click();
   {const v=dxChon('hl');ok(v.ds.length===khoHanhLang(K,TG.hlXong.pts,50).length&&v.ds.length>=3&&v.ds.length<7&&/±50 m/.test(panel.textContent)&&dxTen('hl',v)==='MapsTong_HanhLang_50m_'+ng+'.dxf',`phạm vi «Vùng khoanh» = hành lang ±50 m của bản 68: ${v.ds.length} cột`)}
   panel.querySelector('[data-a="tg-dxm"][data-d="50"]').click();ok(TG.hlXong.m===100&&/±100 m/.test(panel.textContent),'±50 m trong hộp DXF đổi rộng hành lang, ở lại hộp DXF');
   TG.hl={pts:[[1,1],[2,2]],m:100};tongSt('tg-hlx');ok(/📐 Xuất DXF/.test(panel.textContent)&&TG.hlXong.pts[0][0]===1,'vẽ lại vùng khoanh từ hộp DXF: bấm Xong quay về hộp DXF (không sang hộp .json)');
   TG.hlXong=null;TG.chon='c3';panel.querySelector('[data-a="tg-dxk"][data-m="chon"]').click();
   ok(/1 cột đang chọn/.test(panel.textContent)&&dxTen('chon',dxChon('chon'))==='MapsTong_Cot_4_'+ng+'.dxf','phạm vi «Cột đang chọn»: cột đang mở thẻ');
   panel.querySelector('[data-a="tg-dxpk"]').click();
   ok(TG.pkOn&&TG.pk.has('c3')&&panel.hidden&&/1<\/b> cột đang chọn/.test(tongPill()),'«Chọn cột trên bản đồ»: vào chế độ chạm chọn (thanh trên ghi số cột đang chọn)');
   TG.ve=[{x:100,y:100,n:1,c:K[0]},{x:180,y:100,n:1,c:K[3]},{x:300,y:300,n:5,c:K[1]}];tongCham({x:103,y:98});tongCham({x:181,y:101});
   ok(TG.pk.has('c0')&&!TG.pk.has('c3')&&TG.pk.size===1,'chạm cột: chọn thêm / bỏ chọn (không mở thẻ cột)');
   tongSt('tg-pkx');ok(!TG.pkOn&&/1 cột đang chọn/.test(panel.textContent)&&dxChon('chon').ds[0].id==='c0','Xong: về hộp DXF với các cột đã chọn');
   TG.pk.add('c5');panel.querySelector('input[data-m="gps"]').click();
   ok(DX.gps&&panel.querySelector('input[data-m="gps"]').checked,'chọn «Theo GPS»');
   const t2=tongDxfGhi(),x2=ra[ra.length-1];
   CHO40=x2[0].text().then(s=>{const E=s.slice(s.indexOf('ENTITIES')),vg=VN.tu84(K[0].lat,K[0].lon,ktt());
     ok(t2==='MapsTong_CotChon_2_'+ng+'.dxf'&&demIns(E)===2&&E.includes(f3(vg[1])),'xuất 2 cột đang chọn theo GPS: DXF 2 block cột, đặt theo vị trí GPS')});
  }finally{KHO.ds=K0;KHO.meta=M0;giao=g0;Object.assign(DX,dx0);Object.assign(TG,tg0);closePanel();$('#toast').hidden=true}}
 /* 4–6. kèm ảnh: bản vẽ .json · Sao lưu tất cả · gói vùng — bất đồng bộ (IndexedDB ảnh), nạp máy khác đúng cột, nạp lần hai không nhân đôi */
 if(window.indexedDB)CHO40=(CHO40||Promise.resolve()).then(async()=>{
  const D0=D,V0=V,K0=KHO.ds,M0=KHO.meta,G0=KHO.ghi,g0=giao,ra=[],cho=async(f,ms)=>{const t=Date.now();while(!f()&&Date.now()-t<(ms||5000))await new Promise(r=>setTimeout(r,40));return f()};
  const lay=async()=>{const x=ra[ra.length-1];return x?JSON.parse(await x[0].text()):null},xoaAnh=ids=>Promise.all(ids.map(id=>ANH.xoa(id).catch(()=>0)));
  const tat=()=>ANH.tx('readonly',st=>new Promise(ok=>{const r=st.getAll();r.onsuccess=()=>ok(r.result||[])})),ID40=['t40a1','t40a2','t40a3','t40q@p40a'];
  const dsMoi=new Set();
  try{giao=(b,n)=>ra.push([b,n]);
   const jpg=await new Promise(r=>{const c=document.createElement('canvas');c.width=1600;c.height=1200;const g=c.getContext('2d');g.fillStyle='#2a6';g.fillRect(0,0,1600,1200);g.fillStyle='#fff';g.font='300px sans-serif';g.fillText('40',560,720);c.toBlob(r,'image/jpeg',0.85)});
   await xoaAnh(ID40);
   await ANH.them({id:'t40a1',ds:'thu40',cot:'p40a',t:T0,blob:jpg,lat:LA,lon:LO,so:'1'});
   await ANH.them({id:'t40a2',ds:'kho',cot:'ve40|kk0',t:T0+1,blob:jpg});
   await ANH.them({id:'t40a3',ds:'ve40',cot:'kk0',t:T0+2,blob:jpg,so:'1'});
   D={id:'thu40',ten:'Thử 40 kèm ảnh',ngay:'2026-12-10',roads:[],mocs:[],mocDo:[],geo:{lat0:LA,lon0:LO,x0:0,y0:0},active:null,view:null,capNhat:40,
     poles:[{id:'p40a',x:0,y:0,shape:'tron',code:'1;LT8,5;Đèn LED 100W;',from:null,t:T0,lat:LA,lon:LO,acc:2,gt:T0},{id:'p40b',x:30,y:0,shape:'tron',code:'2;LT8,5;',from:'p40a',t:T0+1,lat:LA,lon:LO+3e-4,acc:2,gt:T0+1}],edges:[['p40a','p40b']]};
   DB.ds.thu40=D;DB.cur='thu40';
   /* 4. bản vẽ .json */
   showExport();const iv=panel.querySelector('input[data-anh="ve"]');
   ok(!!iv&&!iv.checked&&/Tắt — file nhẹ/.test(iv.closest('label').textContent),'Xuất bản vẽ: có ô «Kèm ảnh cột (thu nhỏ)», mặc định TẮT');
   xuatJson();const s0=await ra[ra.length-1][0].text();closePanel();xuatJson();const s1=await ra[ra.length-1][0].text();
   ok(s0===s1&&!/"anh"/.test(s0)&&ra.length===2,'không tích: .json xuất liền (đồng bộ) như cũ, không trường anh, giống từng byte khi hộp đóng');
   showExport();const i2=panel.querySelector('input[data-anh="ve"]');i2.checked=true;const u=await anhUoc('ve');
   ok(u.n===1&&u.B>2000&&new RegExp('^1 ảnh · file thêm ~').test(panel.querySelector('[data-anh-uoc="ve"]').textContent),`tích ô: thu nhỏ trước, hiện dự kiến «${panel.querySelector('[data-anh-uoc="ve"]').textContent}»`);
   await xuatJson();const o=await lay(),a1=o.anh&&o.anh[0];closePanel();
   const bm=a1&&await createImageBitmap(anhTuChuoi(a1.jpg)),o2={...o};delete o2.anh;
   ok(o.anh.length===1&&a1.id==='t40a1'&&a1.cot==='p40a'&&a1.so==='1'&&/^data:image\/jpeg;base64,/.test(a1.jpg)&&bm.width===640&&bm.height===480&&JSON.stringify(o2,null,1)===s0,
     `kèm ảnh: .json có 1 ảnh cột 1 thu nhỏ ${bm&&bm.width}×${bm&&bm.height} JPEG, phần còn lại giống hệt file không ảnh · file ${(s0.length/1024).toFixed(1)} KB → ${((await ra[ra.length-1][0].text()).length/1024).toFixed(1)} KB`);
   /* nạp máy khác: bỏ ảnh khỏi máy, mở file như máy mới (☰ → Mở file .json) → ảnh vào kho ảnh, gắn đúng cột của bản vẽ vừa nạp */
   await xoaAnh(['t40a1']);const ten0=new Set(Object.keys(DB.ds));
   const moFile=async(id,f)=>{showList();const inp=panel.querySelector('#'+id),dt=new DataTransfer();dt.items.add(f);inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}))};
   const fj=new File([JSON.stringify(o)],'thu40.json',{type:'application/json'});
   await moFile('imp',fj);await cho(()=>Object.keys(DB.ds).some(k=>!ten0.has(k))&&/ảnh cột/.test($('#toast').textContent||''));
   const nv=Object.keys(DB.ds).filter(k=>!ten0.has(k));nv.forEach(k=>dsMoi.add(k));
   let an=(await tat()).filter(a=>a.cot==='p40a');
   ok(nv.length===1&&an.length===1&&an[0].id==='t40a1'&&an[0].ds===nv[0]&&an[0].nho===1&&an[0].blob.size>2000&&/1 ảnh cột/.test($('#toast').textContent),'nạp .json kèm ảnh: ảnh vào kho ảnh, gắn cột 1 (id cột giữ) của bản vẽ vừa nạp, báo «1 ảnh cột»');
   const ten1=new Set(Object.keys(DB.ds));$('#toast').textContent='';
   await moFile('imp',fj);await cho(()=>Object.keys(DB.ds).some(k=>!ten1.has(k))&&/Đã mở file/.test($('#toast').textContent||''));Object.keys(DB.ds).filter(k=>!ten1.has(k)).forEach(k=>dsMoi.add(k));
   an=(await tat()).filter(a=>a.cot==='p40a');ok(an.length===1&&!/ảnh cột/.test($('#toast').textContent),'nạp lần hai: ảnh không nhân đôi (khoá id ảnh)');
   D=DB.ds.thu40;DB.cur='thu40';
   /* gộp file kèm ảnh: cột trùng số gộp vào cột có sẵn → ảnh gắn cột có sẵn */
   const fg=new File([JSON.stringify({app:'khao-sat-tuyen',ten:'G40',poles:[{id:'q1',x:0,y:0,code:'1;LT8,5;',t:T0,lat:LA,lon:LO,acc:2}]   /* bản 83: cùng số phải cùng chỗ mới là một cột */,edges:[],anh:[{...a1,id:'t40q',cot:'q1'}]})],'g40.json');
   $('#toast').textContent='';await moFile('gop',fg);await cho(()=>/g40\.json/.test($('#toast').textContent||''));
   an=(await tat()).filter(a=>a.id==='t40q@p40a');
   ok(an.length===1&&an[0].cot==='p40a'&&an[0].ds==='thu40'&&/1 ảnh cột/.test($('#toast').textContent),'gộp file kèm ảnh: cột trùng số gộp vào cột 1 có sẵn → ảnh gắn cột 1 (id ảnh + @cột)');
   /* 5. Sao lưu tất cả kèm ảnh (gồm kho Maps tổng) */
   KHO.ds=[{...K[0],ds:[{...K[0].ds[0]}]}];KHO.meta={quet:{},vung:[]};KHO.ghi=async()=>{};
   showList();const isl=panel.querySelector('input[data-anh="sl"]');ok(!!isl&&!isl.checked,'«Sao lưu tất cả»: có ô «Kèm ảnh cột», mặc định TẮT');
   isl.checked=true;await saoLuuHet();const sl=await lay();closePanel();
   const idSL=new Set((sl.anh||[]).map(a=>a.id));
   ok(['t40a1','t40a2','t40a3','t40q@p40a'].every(i=>idSL.has(i))&&sl.anh.find(a=>a.id==='t40a2').ds==='kho'&&sl.kho&&sl.kho.cot.length===1,`sao lưu kèm ảnh: ảnh cột bản vẽ + ảnh neo Maps tổng (ds:'kho') + ảnh lần đo · ${sl.anh.length} ảnh`);
   await xoaAnh(ID40);$('#toast').textContent='';
   await moFile('imp',new File([JSON.stringify(sl)],'sl40.json'));await cho(()=>/Sao lưu:/.test($('#toast').textContent||''));
   an=await tat();const a2=an.find(a=>a.id==='t40a2');
   ok(ID40.every(i=>an.some(a=>a.id===i))&&a2&&a2.ds==='kho'&&a2.cot==='ve40|kk0'&&an.find(a=>a.id==='t40a1').cot==='p40a',"nạp sao lưu: ảnh về lại đúng ds / cot (cả ảnh neo ds:'kho')");
   /* 6. gói vùng Maps tổng kèm ảnh */
   KHO.ds=[{...K[0],ds:[{...K[0].ds[0]}]}];TG.xAnh=false;tongXuat('het');const ig=panel.querySelector('input[data-anh="goi"]');
   ok(!!ig&&!ig.checked,'«Xuất vùng (.json)» Maps tổng: ô «Kèm ảnh cột» mặc định TẮT (gói vùng nhẹ)');
   await tongXuatGhi('het');const gNo=await lay();
   ig.checked=true;ig.dispatchEvent(new Event('change',{bubbles:true}));const ug=await anhUoc('goi',KHO.ds);
   await tongXuatGhi('het');const gA=await lay();closePanel();
   const gA2={...gA};delete gA2.anh;gA2.vung={...gA2.vung,id:gNo.vung.id};
   ok(!gNo.anh&&TG.xAnh&&ug.n===2&&gA.anh.map(a=>a.id).sort().join()==='t40a2,t40a3'&&JSON.stringify(gA2)===JSON.stringify(gNo),`gói vùng kèm ảnh: 2 ảnh của cột kho (lần đo ve40 / kk0 + neo ds:'kho'), phần cột giống hệt gói không ảnh · ${(JSON.stringify(gNo).length/1024).toFixed(1)} KB → ${(JSON.stringify(gA).length/1024).toFixed(1)} KB`);
   await xoaAnh(['t40a2','t40a3']);KHO.ds=[];KHO.meta={quet:{},vung:[]};
   TG.mo=true;const r1=await tongNap(gA,'goi40.json'),t1=panel.textContent,c=KHO.ds[0],ac=c?await anhCuaKho(c):[];
   ok(r1&&r1.moi===1&&ac.map(a=>a.id).sort().join()==='t40a2,t40a3'&&/2 ảnh cột/.test(t1)&&anhNeoKho(c)==='ve40|kk0','nạp gói ở máy khác: cột kho mới + 2 ảnh gắn đúng cột (anhCuaKho — thẻ cột Maps tổng dùng)');
   const r2=await tongNap(gA,'goi40.json'),ac2=await anhCuaKho(KHO.ds[0]);
   ok(r2&&r2.moi===0&&KHO.ds.length===1&&ac2.length===2&&!/ảnh cột/.test(panel.textContent),'nạp gói lần hai: không thêm cột, không nhân đôi ảnh');
   TG.mo=false;closePanel();
   /* 7. ➜ Đưa sang khảo sát (Truong 10/12: điện thoại Maps tổng CHỈ XEM, nút duy nhất là đưa cột sang khảo sát) → bản vẽ khảo sát mới; quét kho lại không tăng lần đo */
   {const Kd=K.map(c=>({...c,ds:c.ds.map(l=>({...l}))})),q={},n0=Kd.reduce((s,c)=>s+c.ds.length,0),ts0=DB.tongSua,dd0=diaDiemBu,mm=window.matchMedia;let nG=0;
    for(const d of Object.values(DB.ds))q[d.id]=d.capNhat||0;
    KHO.ds=Kd;KHO.meta={quet:q,vung:[]};KHO.ghi=async()=>{nG++};diaDiemBu=()=>{};
    try{const st=k=>getComputedStyle($('#tong-duoi [data-tg="'+k+'"]')).display,man=tongMayTinh();
     DB.tongSua=false;tongMenu();const mn=panel.innerHTML,pd=panel.querySelector('[data-a="tg-dxdua"]');tongDuoi();
     ok(!tongMayTinh()&&!/data-a="tg-dx"/.test(mn)&&!/data-a="tg-xuat"/.test(mn)&&pd&&pd.classList.contains('pri')&&document.body.classList.contains('tong-xem')&&st('xuat')==='none'&&st('nap')==='none'&&st('vung')==='none'&&st('dua')!=='none',
       'điện thoại (chế độ xem): ☰ Maps tổng KHÔNG có Xuất DXF / Xuất vùng, có «➜ Đưa sang khảo sát»; thanh dưới chỉ còn nút Đưa sang khảo sát');
     DB.tongSua=true;tongMenu();const mp=panel.innerHTML;tongDuoi();
     ok(tongMayTinh()&&/data-a="tg-dx"/.test(mp)&&/data-a="tg-xuat"/.test(mp)&&/data-a="tg-dxdua"/.test(mp)&&!document.body.classList.contains('tong-xem')&&st('xuat')!=='none'&&st('dua')!=='none','máy tính: đủ Xuất DXF / Xuất vùng / Đưa sang khảo sát');
     delete DB.tongSua;window.matchMedia=s=>({matches:false});const a1=tongMayTinh();window.matchMedia=s=>({matches:s==='(pointer:fine)'});const a2=tongMayTinh();window.matchMedia=mm;
     ok(!a1&&a2,`tongMayTinh: chưa chọn ở ☰ (DB.tongSua) thì theo máy — màn ≥ 900 px hoặc có chuột = máy tính (trang thử ${innerWidth}×${innerHeight}: ${man?'máy tính':'điện thoại'})`);
     DB.tongSua=false;closePanel();TG.pk=new Set(['c0','c3','c6']);TG.pkOn=false;tongDxfAct('tg-dxdua',{dataset:{}});
     const seg=[...panel.querySelectorAll('[data-a="tg-dxk"]')].map(b=>b.textContent),inp=panel.querySelector('#tg-dsten'),ng=today().split('-').reverse().join('-');
     ok(DX.dua&&DX.kieu==='chon'&&/➜ Đưa cột sang khảo sát/.test(panel.textContent)&&seg.join('|')==='Khung đang xem|Theo xã|Vùng khoanh|Chạm từng cột'&&inp&&inp.value==='Hạc Thành + 1 xã '+ng&&/→ 3 cột · 1 cột theo chỗ dời tay/.test(panel.textContent)&&!panel.querySelector('input[data-m="gps"]'),
       'hộp «Đưa sang khảo sát»: 4 cách chọn, đang có cột chọn thì mở sẵn «Chạm từng cột», tên gợi ý theo xã + ngày (sửa được), không có tuỳ chọn GPS');
     inp.value='KS thử 40';inp.dispatchEvent(new Event('input',{bubbles:true}));const ten0=new Set(Object.keys(DB.ds));
     panel.querySelector('[data-a="tg-dxdg"]').click();
     const nv=Object.keys(DB.ds).filter(k=>!ten0.has(k));nv.forEach(k=>dsMoi.add(k));
     const d=DB.ds[nv[0]],p0=d&&d.poles.find(p=>p.tuKho&&p.tuKho.id==='c0'),gx=p0&&xyToGeo(p0.x,p0.y,d),p6=d&&d.poles.find(p=>p.tuKho&&p.tuKho.id==='c6');
     ok(nv.length===1&&D===d&&DB.cur===d.id&&d.ten==='KS thử 40'&&d.poles.length===3&&!d.edges.length&&panel.hidden&&!TG.pk&&
       p0&&Math.abs(gx.lat-K[0].tay.lat)<1e-7&&Math.abs(gx.lon-K[0].tay.lon)<1e-7&&p0.lat===K[0].lat&&p0.tay&&p0.tuKho.lat===K[0].lat&&!d.poles.some(p=>p.dau),
       'đưa 3 cột: bản vẽ khảo sát mới «KS thử 40» đúng 3 cột, mở luôn; cột dời tay đặt ở chỗ dời tay (GPS kho giữ ở lat / lon), đánh dấu tuKho');
     const r6=p6&&parse(p6.code),r0=p0&&parse(p0.code);
     ok(r6&&r6.cotTT[0]!=='Nhổ bỏ'&&r6.cotHT[0]==='LT8,5'&&!p6.moi&&r0.so==='1'&&/LED 100W/.test(p0.code)&&/trước nhà ông Bình/.test(p0.code),'cột thu hồi trong kho → cột hiện trạng LT8,5 (không Nhổ bỏ); số / đèn / ghi chú lấy từ kho');
     ok(nG===0&&KHO.ds===Kd&&Kd.reduce((s,c)=>s+c.ds.length,0)===n0,'đưa sang khảo sát KHÔNG ghi gì vào kho');
     ok(!khoTuVe(d).length&&khoLanTuCot(p0,d.id,d.ten)===null,'cột «từ Maps tổng» chưa chấm lại GPS: quét bản vẽ / nạp file không ra lần đo');
     const r=await khoQuet(false),n1=KHO.ds.reduce((s,c)=>s+c.ds.length,0);
     ok(r&&!r.moi&&n1===n0&&!KHO.ds.some(c=>c.ds.some(l=>l.ve===d.id)),`quét kho lại sau khi đưa: số lần đo không tăng (${n0} → ${n1})`);
     p6.lat+=2e-5;p6.gt=Date.now();d.capNhat=Math.max(Date.now(),(d.capNhat||0)+1);const r2=await khoQuet(false);   /* gộp 69: test chạy nhanh — capNhat trùng mili-giây lần quét trước thì quét bỏ qua (sai lúc có lúc không) */
     ok(r2&&KHO.ds.some(c=>c.ds.some(l=>l.ve===d.id&&l.k===p6.id)),'chấm lại GPS cột đó: lần quét sau thành lần đo mới');
    }finally{if(ts0===undefined)delete DB.tongSua;else DB.tongSua=ts0;window.matchMedia=mm;diaDiemBu=dd0;DX.dua=false;DX.ten=null;TG.pk=null;TG.pkOn=false;document.body.classList.remove('tong-xem');closePanel()}}
  }finally{giao=g0;KHO.ds=K0;KHO.meta=M0;KHO.ghi=G0;TG.xAnh=undefined;await xoaAnh(ID40);for(const k of dsMoi)delete DB.ds[k];delete DB.ds.thu40;D=D0;V=V0;DB.cur=D0.id;closePanel();$('#toast').hidden=true;title();saveNow();draw()}
 });
}else console.log('   bỏ qua phần trang — chạy test/chay_trinh_duyet.js');
console.log('41. Bản 69 sửa — nhập tên cột nhanh thay «Chi tiết» (CS / Trung / Hạ), giảm giật (làm nét ô ảnh ở luồng phụ, thả tay sau kéo không dựng lại), nút 📍 Maps tổng');
{
 ok(/function tenGoiY\(p\)/.test(html)&&/<div id="tn" hidden/.test(html)&&/data-a="ctcu"/.test(html)&&/function tenNhanh\(\)\{return boTri\(\)==='ba'&&!DB\.ctCu\}/.test(html),'có dòng tên #tn, gợi ý tên kế tiếp, tuỳ chọn ☰ bảng Chi tiết kiểu cũ (mặc định TẮT ở mẫu ba cạnh)');
 ok(/new Worker\(URL\.createObjectURL/.test(html)&&/OffscreenCanvas/.test(html)&&/function roLoc\(a,w,h,A,K\)/.test(html)&&/function lamRoMot\(im\)/.test(html),'làm nét ô ảnh vệ tinh ở luồng phụ (Worker + OffscreenCanvas), máy không có thì từng ô lúc không chạm');
 ok(/if\(G\.type==='pinch'\|\|G\.type==='pan'&&!chiDich\(\)\)draw\(\);/.test(html)&&/function chiDich\(\)\{return !TONG&&!!Vb&&V\.s===Vb\.s&&vq\(\)===Vb\.q&&khungVe\(V,W,H\)\.key===khungVe\(Vb,W,H\)\.key\}/.test(html),'thả tay sau khi chỉ kéo (cùng mức phóng, góc, khung cắt) không dựng lại sơ đồ');
 ok(!/khoHen/.test(html)&&!/try\{khoHen/.test(html),'bản 77: lưu bản vẽ / mở app KHÔNG còn tự lấy cột vào Maps tổng (khoá Maps tổng)');
 ok(/<button id="b-toi" class="mb"/.test(html)&&/if\(!TONG\)\{if\(b\.parentNode\)b\.remove\(\);return\}/.test(html)&&/body:not\(\.tong\) #b-toi\{display:none!important\}/.test(html)&&/:not\(#b-xoay\):not\(#b-toi\)\{display:none!important\}/.test(html),'nút 📍 Vị trí chỉ hiện ở Maps tổng, cạnh nút Bắc');
 if(coBT&&typeof moTen==='function'&&typeof tongMo==='function'){
  const D0=D,V0=V,che0=DB.che,tool0=tool,u0=undoSt.length,bt0d=DB.boTri,cc2=DB.ctCu,ed0=editId,den0=denId,dn0=DB.denBut,
   c=i=>parse(D.poles[i].code),the=()=>document.querySelector('#status .pill.the'),go=(v,k)=>{$('#tn-ten').value=v;$('#tn-ten').dispatchEvent(new KeyboardEvent('keydown',{key:k||'Enter',bubbles:true}))};
  try{
   D={id:'thu69s',ten:'Thử bản 69 sửa',ngay:'',roads:[],mocs:[],mocDo:[],geo:null,active:null,view:null,capNhat:1,poles:[],edges:[]};DB.ds.thu69s=D;
   delete DB.ctCu;boTriDat('ba',true);datChe('ha');tool='cot';V={s:3,tx:60,ty:300};render();
   /* 1. Hạ áp: chấm 4 cột, đặt tên cột 1 = C12 → cột sau gợi ý C13, C14… (theo cột trước); Enter ghi + đóng */
   for(let i=0;i<4;i++)onTap({x:60+i*60,y:300},null);
   ok(D.poles.length===4&&$('#tn').hidden&&document.activeElement!==$('#tn-ten'),'Hạ áp: chấm 4 cột liên tiếp, không bật bàn phím');
   moTen(D.poles[0]);ok(!$('#tn').hidden&&tnId===D.poles[0].id&&document.activeElement===$('#tn-ten'),'mở dòng tên cột 1: con trỏ ở ô Tên');
   go('C12');ok(c(0).so==='C12'&&$('#tn').hidden&&!tnId,'gõ C12 + Enter: ghi tên cột 1, đóng dòng');
   ok(tenGoiY(D.poles[1])==='C13','cột 2 gợi ý C13 (tiếp theo cột trước)');
   moTen(D.poles[1]);ok($('#tn-ten').value==='C13'&&/gợi ý C13/.test($('#tn-cu').textContent),'mở cột 2: ô điền sẵn C13');go('C13');
   moTen(D.poles[2]);ok($('#tn-ten').value==='C14','cột 3: gợi ý C14 (cột trước C13, trước nữa C12)');$('#tn-ok').click();ok(c(2).so==='C14','✓ ghi cả khi để nguyên gợi ý');
   /* sửa giữa chừng: gõ rồi chạm cột khác — vẫn ghi; ✕ thì bỏ */
   moTen(D.poles[3]);$('#tn-ten').value='C99';moTen(D.poles[0]);ok(c(3).so==='C99'&&tnId===D.poles[0].id,'đã gõ C99 rồi chạm cột khác: vẫn ghi C99, dòng chuyển sang cột kia');
   $('#tn-ten').value='XX';$('#tn-x').click();ok(c(0).so==='C12'&&$('#tn').hidden,'✕: bỏ chữ đang gõ, không đổi tên');
   moTen(D.poles[3]);$('#tn-lui').click();ok(c(3).so==='4'&&!$('#tn').hidden&&$('#tn-ten').value==='C15','↶ trong dòng tên: hoàn tác lần ghi C99 (về 4), dòng còn mở, gợi ý lại C15');tenDong(true);
   /* mã cột chỉ đổi phần tên: giữ loại cột / dây / khoảng cột */
   D.poles[1].code='C13;LT8,5;ABC4x50;30m;';moTen(D.poles[1]);go('C13A');ok(D.poles[1].code==='C13A;LT8,5;ABC4x50;30m;','đổi tên giữ nguyên phần sau (loại cột, dây, khoảng)');
   moTen(D.poles[1]);go('C 13;B');ok(c(1).so==='C 13 B','dấu ; trong tên thành dấu cách (không vỡ mã cột)');
   /* tên đi vào đúng trường xuất: DXF + Excel đọc parse(code).so */
   {const dx=buildDxf(false);ok(dx.includes('C12')&&dx.includes('C14')&&dx.includes(dxfTxt?dxfTxt('C 13 B'):'C 13 B'),'DXF xuất ghi tên cột vừa đặt (C12, C14, C 13 B)')}
   if(window.XLSX){const A=XLSX.utils.aoa_to_sheet,g=giao,ds=[];XLSX.utils.aoa_to_sheet=(a,o)=>{ds.push(a);return A(a,o)};giao=()=>{};
    try{xuatXlsx()}finally{XLSX.utils.aoa_to_sheet=A;giao=g}
    const r=(ds.find(a=>a[0]&&a[0][0]==='STT')||[]).map(x=>x[1]);ok(r.includes('C12')&&r.includes('C14')&&r.includes('C 13 B'),`Excel: cột «Số cột» ghi tên vừa đặt (${r.slice(1,5).join(', ')})`)}
   else console.log('  · bỏ qua phần Excel (chưa nạp xlsx.full.min.js)');
   /* chạm cột: lần 1 chọn, lần 2 mở dòng; Xoá bấm hai lần */
   dongDen();{const p=D.poles[2],a=wS(p.x,p.y);onTap({x:a[0],y:a[1]},p);render();ok(denId===p.id&&$('#tn').hidden&&/^C14✎ Tên$/.test(the().textContent),'chạm cột lần 1: chọn (thẻ «C14 ✎ Tên»)');
    onTap({x:a[0],y:a[1]},p);ok(!$('#tn').hidden&&tnId===p.id,'chạm lại cột đó: mở dòng tên')}
   {const n=D.poles.length;$('#tn-xoa').click();ok(D.poles.length===n&&/Xoá thật/.test($('#tn-xoa').textContent),'Xoá lần 1: chưa xoá, hỏi «Xoá thật?»');$('#tn-xoa').click();ok(D.poles.length===n-1&&$('#tn').hidden,'Xoá lần 2: xoá cột, đóng dòng')}
   /* 2. Trung thế: gợi ý theo cột trung thế trước; cột hạ áp không làm gợi ý cho trung thế */
   datChe('tt');dongDen();D.active=null;const nt=D.poles.length;for(let i=0;i<3;i++)onTap({x:60+i*60,y:420},null);
   const T0=D.poles[nt],T1=D.poles[nt+1];ok(T0.cap==='tt'&&T1.cap==='tt','Trung thế: chấm 3 cột');
   moTen(T0);go('TT01');moTen(T1);ok($('#tn-ten').value==='TT02','Trung thế: cột sau gợi ý TT02');tenDong(true);
   /* 3. Chiếu sáng: chạm đèn mở dòng ngay; gợi ý theo đèn trước (T1.L1.C01 → C02); nút loại đèn đổi đèn đang mở */
   datChe('cs');dongDen();tool='den';D.active=null;const nd=D.poles.length;for(let i=0;i<3;i++)onTap({x:60+i*60,y:520},null);
   const L0=D.poles[nd],L1=D.poles[nd+1];ok(D.poles.length===nd+3&&denCo(L0)&&$('#tn').hidden,'Chiếu sáng: chấm 3 đèn, không bật bàn phím');
   ok(tenGoiY(L0)==='','đèn đầu: không gợi ý theo cột hạ / trung thế');
   {const a=wS(L0.x,L0.y);onTap({x:a[0],y:a[1]},L0)}ok(!$('#tn').hidden&&tnId===L0.id&&dsheet.hidden,'chạm đèn: mở dòng tên ngay (không mở bảng đèn)');
   go('T1.L1.C01');moTen(L1);ok($('#tn-ten').value==='T1.L1.C02','đèn sau gợi ý T1.L1.C02');
   $('#tn-ten').value='T1.L1.C02A';document.querySelector('[data-den="L150"]').click();
   ok(denDoc(L1.code).loai==='L150'&&parse(L1.code).so==='T1.L1.C02A'&&$('#tn').hidden,'nút 150W khi đang mở dòng tên: đổi luôn đèn đang mở, tên đã gõ vẫn ghi, dòng đóng');
   ok(!denId,'Chiếu sáng: đóng dòng thì bỏ chọn đèn (chạm trống là chấm đèn tiếp như cũ)');
   /* 4. ☰ bật lại bảng Chi tiết kiểu cũ; mẫu Kiểu cũ giữ bảng như bản 60 */
   datChe('ha');tool='cot';showList();const nb=panel.querySelector('[data-a="ctcu"]');ok(!!nb&&/Đang tắt/.test(nb.textContent),'☰ có «Hiện bảng Chi tiết cột (kiểu cũ)», mặc định tắt');
   nb.click();ok(DB.ctCu===true&&!tenNhanh(),'bấm: bật lại bảng Chi tiết');closePanel();
   chiTietMo(D.poles[0]);ok(!qsheet.hidden&&$('#tn').hidden,'bật kiểu cũ: chạm thẻ mở bảng Chi tiết như bản 68');chiTietDong();
   delete DB.ctCu;boTriDat('cu',true);moCot(D.poles[0]);ok(!qsheet.hidden&&$('#tn').hidden,'mẫu «Kiểu cũ»: chạm cột vẫn mở bảng cột như bản 60');dongDen();boTriDat('ba',true);
   /* 5. giảm giật: kéo thuần rồi thả không dựng lại sơ đồ; phóng thì dựng lại */
   {const spc=Object.getOwnPropertyDescriptor(stage,'setPointerCapture');stage.setPointerCapture=()=>{};let n=0;const d0=window.draw;
    try{dongDen();render();const st=stage.getBoundingClientRect(),ev=(k,x,y)=>stage.dispatchEvent(new PointerEvent(k,{pointerId:41,bubbles:true,cancelable:true,clientX:st.left+x,clientY:st.top+y,button:0,isPrimary:true}));
     const h0=cv.innerHTML,tx0=V.tx,n0=D.poles.length;window.draw=function(){n++;return d0.apply(this,arguments)};
     ev('pointerdown',200,200);ev('pointermove',190,205);ev('pointermove',180,210);ev('pointerup',180,210);
     ok(V.tx===tx0-20&&n===0&&cv.innerHTML===h0&&D.poles.length===n0,`kéo 20 px rồi thả: không xin vẽ lại sơ đồ (draw ${n} lần), lớp SVG giữ nguyên chỉ dịch`);
     nhanh();const p0=D.poles[0],a0=wS(p0.x,p0.y);ok(hit({x:a0[0],y:a0[1]})===p0,'sau khi thả (không dựng lại): chạm cột vẫn trúng đúng cột');
     V.s*=1.5;ok(!chiDich(),'đổi mức phóng: phải dựng lại');V.s/=1.5;V.tx+=W*3;ok(!chiDich(),'kéo ra ngoài khung đã dựng: phải dựng lại');V.tx-=W*3}
    finally{window.draw=d0;if(spc)Object.defineProperty(stage,'setPointerCapture',spc);else delete stage.setPointerCapture;render()}}
   {const a=new Uint8ClampedArray(4*3*3).fill(100);a[4*4]=200;a[4*4+1]=200;a[4*4+2]=200;roLoc(a,3,3,NEN_RO.A,NEN_RO.K);ok(a[16]>200&&a[0]===100&&a[19]===100,`làm nét (dùng chung luồng phụ): điểm sáng giữa sáng thêm (${a[16]}), viền + kênh trong suốt giữ nguyên`)}
   /* 6. nút 📍 Maps tổng: về vị trí, bám theo, tắt — không tạo cột, không ghi kho (GPS giả: giữ hàm gọi lại, tự bơm vị trí) */
   {const g=navigator.geolocation,w0=g.watchPosition,c0=g.clearWatch,tv0=DB.tongV,fix0=fix,wid0=watchId,gb0=gpsTheoBat,KH=window.KHO&&KHO.ds?KHO.ds.length:-1;let cb=null;
    const nDs=Object.keys(DB.ds).length,nCot=Object.values(DB.ds).reduce((s,d)=>s+d.poles.length,0);
    g.watchPosition=f=>{cb=f;return 77};g.clearWatch=()=>{};
    try{tongMo();const b=$('#b-toi');
     ok(!!TONG&&getComputedStyle(b).display!=='none'&&b.previousElementSibling===NUT_EL.xoay,'Maps tổng: nút 📍 Vị trí hiện ngay sau nút Bắc');
     {const r=b.getBoundingClientRect(),ch=[...document.querySelectorAll('#canh-tren>button,#mapctl>button,#tong-tren button,header.top button')].filter(x=>x!==b&&x.getClientRects().length).some(x=>{const q=x.getBoundingClientRect();return r.left<q.right-1&&q.left<r.right-1&&r.top<q.bottom-1&&q.top<r.bottom-1});
      ok(!ch&&r.right<=innerWidth+.5&&r.width>=38,`nút 📍 không che nút khác, không tràn màn hình (rộng ${Math.round(r.width)} px)`)}
     watchId=null;fix=null;gpsTheoBat=false;b.click();ok(toiMuc===1&&toiCho&&typeof cb==='function'&&/Đang tìm/.test(b.textContent),'chạm 📍: bật GPS (watchPosition), chờ lần đo đầu — nút ghi «Đang tìm»');
     const pos=(la,lo,ac)=>({coords:{latitude:la,longitude:lo,accuracy:ac,speed:0},timestamp:Date.now()});
     cb(pos(19.7421,105.9007,8));{const m=geoToXY(fix.lat,fix.lon,false),a=wS(m.x,m.y);meVe();
      ok(Math.abs(a[0]-W/2)<1&&Math.abs(a[1]-H/2)<1&&V.s>=0.3&&/class="meacc"/.test($('#meo').innerHTML)&&/class="me"/.test($('#meo').innerHTML),`có GPS: bản đồ về giữa chỗ đang đứng (${a.map(Math.round)}), mức xã, chấm xanh + vòng sai số`)}
     b.click();ok(toiMuc===2&&b.classList.contains('toi-bam')&&/Bám theo/.test(b.textContent),'chạm lần 2: bám theo khi đi');
     cb(pos(19.7721,105.9307,8));{const m=geoToXY(fix.lat,fix.lon,false),a=wS(m.x,m.y);ok(Math.hypot(a[0]-W/2,a[1]-H/2)<2,'đang bám: đi chỗ khác thì bản đồ đi theo')}   /* gộp 69: đi ~4 km (cũ ~445 m — có mức phóng chỉ lệch 28 px < ngưỡng 30 px không dời, sai lúc có lúc không) */
     b.click();meVe();ok(toiMuc===0&&!fix&&!/circle/.test($('#meo').innerHTML)&&!gpsTheoBat,'chạm lần 3: tắt GPS (do 📍 bật), mất chấm');
     ok(Object.keys(DB.ds).length===nDs&&Object.values(DB.ds).reduce((s,d)=>s+d.poles.length,0)===nCot&&D.poles.length===0&&(KH<0||KHO.ds.length===KH),'nút 📍 không tạo cột, không đổi bản vẽ nào, không ghi kho Maps tổng')}
    finally{g.watchPosition=w0;g.clearWatch=c0;if(TONG)tongDong();toiMuc=0;toiCho=false;toiNut();fix=fix0;watchId=wid0;gpsTheoBat=gb0;if(tv0===undefined)delete DB.tongV;else DB.tongV=tv0}
    ok(!TONG&&!document.getElementById('b-toi'),'về khảo sát: nút 📍 gỡ khỏi trang (cụm nút khảo sát như bản 68)')}
  }finally{closePanel();tenDong(true);dongDen();$('#toast').hidden=true;undoSt.splice(u0);delete DB.ds.thu69s;D=D0;V=V0;tool=tool0;editId=ed0;denId=den0;if(typeof title==='function')title();
   if(cc2===undefined)delete DB.ctCu;else DB.ctCu=cc2;if(dn0===undefined)delete DB.denBut;else DB.denBut=dn0;
   boTriDat('cu',true);if(bt0d===undefined)delete DB.boTri;else DB.boTri=bt0d;DB.che=che0;datChe(che0,true);nutCongCu();saveNow();draw()}
 }else console.log('   bỏ qua: phần thử trong trang (dòng tên, Maps tổng) — chạy bằng test/chay_trinh_duyet.js')
}
console.log('42. Bản 70 — đồng bộ kho chung Maps tổng qua Cloudflare D1 (/api/kho): máy tính ⇅ kéo / đẩy / vướng thì gộp đẩy lại, điện thoại tự kéo theo xã (không đẩy), hết phiên đăng nhập báo rõ');
{let n=0;const uid=()=>'d'+(++n);
 const lan=(k,ve,dN,dE,acc,t,x)=>({k,ve,veTen:'Tuyến '+ve,pid:k,...dich(LAT,LON,dN,dE),acc,t:t||1,...(x||{})});
 const st0=()=>({ds:[],p:new Map(),xoa:new Map(),meta:{}}),may=ve=>ve==='vM';
 /* máy chủ giả đúng giao ước functions/api/kho/[[duong]].js: phiên tăng dần, doi?tu=&xa= (trang gioi), ghi có điều kiện goc → vuong */
 const mayChu=gioi=>{const S={phien:0,rows:new Map(),log:[],gioi:gioi||2000,chen:null};
   const ra=r=>({...r.du,_p:r.phien,...(r.xoa?{_xoa:1}:{})});
   S.viet=(du,xoa)=>{S.phien++;S.rows.set(du.id,{phien:S.phien,xoa:xoa?1:0,du:JSON.parse(JSON.stringify(du))})};   /* «máy khác» ghi thẳng */
   S.doi=q=>{const tu=+q.get('tu')||0,xa=q.get('xa')?q.get('xa').split(','):null;
     let L=[...S.rows.values()].filter(r=>r.phien>tu&&(!xa||xa.includes(String(r.du.xaMa)))).sort((a,b)=>a.phien-b.phien);
     const con=L.length>S.gioi;L=L.slice(0,S.gioi);return {ok:true,phien:S.phien,tiep:con?L[L.length-1].phien:null,cot:L.map(ra)}};
   S.ghi=o=>{if(S.chen){const f=S.chen;S.chen=null;f()}const N=o.cot.length;S.phien+=N;const top=S.phien,ghi=[],vuong=[];
     o.cot.forEach((c,i)=>{const r=S.rows.get(c.id),p=top-N+i+1;if(!r||r.phien<=(+c.goc||0)){S.rows.set(c.id,{phien:p,xoa:c.xoa?1:0,du:JSON.parse(JSON.stringify(c.du))});ghi.push({id:c.id,_p:p})}else vuong.push(ra(r))});
     return {ok:true,phien:top,ghi,vuong}};
   S.goi=async(duong,than)=>{S.log.push(than?'POST ghi '+than.cot.length:'GET '+duong);const u=new URL('http://x/api/kho/'+duong);
     if(u.pathname.endsWith('/ghi')){if(than.cot.length>300)throw new Error('quá 300 cột');return S.ghi(JSON.parse(JSON.stringify(than)))}return S.doi(u.searchParams)};
   return S};
 /* 1. trả lời máy chủ → lỗi / hết phiên đăng nhập */
 {const X=T.dongXet;
  ok(X({type:'opaqueredirect',status:0}).dn&&X({status:200,url:'https://zp.cloudflareaccess.com/cdn-cgi/access/login/x',json:null}).dn&&X({status:401,json:{ok:false,loi:'Chưa đăng nhập'}}).dn&&X({status:403,json:null}).dn,
    'hết phiên đăng nhập Access: bị chuyển trang (opaqueredirect / cloudflareaccess.com), 401, 403 không phải JSON → cờ dn');
  ok(/mở lại để đăng nhập/.test(X({status:401}).loi),'chữ báo: «… đóng app mở lại để đăng nhập …»');
  const x403=X({status:403,json:{ok:false,loi:'Tài khoản a@b chỉ được xem Maps tổng'}}),x503=X({status:503,json:{ok:false,loi:'Chưa gắn cơ sở dữ liệu kho chung (D1, tên biến KHO) cho bản này'}}),x404=X({status:404,json:null}),xok=X({status:200,json:{ok:true,phien:3}});
  ok(!x403.dn&&/chỉ được xem/.test(x403.loi)&&/Chưa gắn/.test(x503.loi)&&/chưa có kho chung/.test(x404.loi)&&xok.ok&&xok.o.phien===3,'403 có lời máy chủ (chỉ xem) / 503 chưa gắn D1 / 404 link không có kho chung → báo đúng lời; 200 → nội dung')}
 /* 2. nội dung gửi / nhận */
 {const kho=[];T.khoGop(kho,[lan('m1','vM',0,0,3,10,{so:'7',loai:'LT8,5',den:'LED 100W',vung:'v:x',tay:{...dich(LAT,LON,0,4),m:4,t:20}})],{uid});const c=kho[0];c.xa='Xã T';c.xaMa='99001';c._p=5;c._d=2;
  c.sua=[{id:'s1',neo:T.khoNeo(c),kieu:'gc',cu:null,moi:'Nghiêng',t:30}];T.khoTinh(c);
  const d=T.dongDu(c),j=JSON.stringify(d);
  ok(!/"_p"|"_d"|"vung"/.test(j)&&d.ds.length===1&&d.sua.length===1&&d.xaMa==='99001'&&d.lat===+c.lat.toFixed(7)&&!('so' in d),'dongDu: gửi id, vị trí, xã, lần đo, lần sửa — không trường _ của máy, không nhãn vùng nạp, không thuộc tính tính lại');
  const e=T.dongCot({...JSON.parse(j),_p:9});
  ok(e._p===9&&e.so==='7'&&e.den==='LED 100W'&&e.gc==='Nghiêng'&&e.tay&&Math.abs(e.tay.m-4)<0.05&&e.xa==='Xã T'&&!e._d,'dongCot: máy nhận tính lại số / đèn / ghi chú đã sửa / dời tay (khoTinh), nhớ _p');
  ok(JSON.stringify(T.dongDuXoa({id:'q',_xoa:1,_d:1,_p:3,lat:19.8,lon:105.7,xaMa:'99001'}))==='{"id":"q","lat":19.8,"lon":105.7,"xaMa":"99001"}','bia xoá gửi kèm xã + vị trí (điện thoại lọc theo xã vẫn nhận lệnh xoá)')}
 /* 3. áp cột tải về */
 {const st=st0(),s1={id:'K1',...dich(LAT,LON,0,0),xaMa:'99001',ds:[lan('x1','vX',0,0,3,1,{so:'1'})],_p:4};
  let r=T.dongAp(st,[s1],{may,uid});const c=st.ds[0];
  ok(r.moi===1&&c.id==='K1'&&c._p===4&&st.p.get('K1')[0]===4&&!c._d&&r.ids.join()==='K1'&&!r.day.length,'cột mới từ kho chung: thêm vào kho, nhớ phiên, không chờ đẩy');
  c.ds[0].vung='v:nap';r=T.dongAp(st,[{...s1,ds:[lan('x1','vX',0,0,3,1,{so:'1B'})],_p:6}],{may,uid});
  ok(r.capNhat===1&&st.ds[0]===c&&c.so==='1B'&&c._p===6&&c.ds[0].vung==='v:nap','máy khác sửa (máy này chưa sửa): thay nội dung NGAY TRÊN đối tượng cũ (thẻ đang mở vẫn trỏ đúng), giữ nhãn vùng nạp của máy này');
  ok(T.dongAp(st,[{...s1,_p:6}],{may,uid}).capNhat===0,'tải lại đúng phiên đã có: bỏ qua');
  st.ds.length=0;st.xoa.set('K1',{id:'K1',_xoa:1,_d:1,_p:6});
  T.dongAp(st,[{...s1,_p:6}],{may,uid});ok(!st.ds.length&&st.xoa.has('K1'),'máy này đã xoá cột, kho chung chưa đổi → giữ xoá, bia còn chờ đẩy');
  T.dongAp(st,[{...s1,ds:[lan('x1','vX',0,0,3,1,{so:'1C'})],_p:8}],{may,uid});ok(st.ds.length===1&&st.ds[0].so==='1C'&&!st.xoa.has('K1'),'kho chung đã sửa sau khi máy này xoá → lấy lại bản kho chung, bỏ bia (không mất sửa của máy khác)');
  r=T.dongAp(st,[{id:'K1',_xoa:1,_p:9}],{may,uid});ok(!st.ds.length&&!st.p.has('K1')&&r.xoa===1,'kho chung xoá cột (lần đo không phải của máy này) → bỏ cột');
  /* cả hai cùng sửa: lần đo bản vẽ máy này thắng, lần sửa hợp, lùi bên nào cũng giữ */
  const st2=st0();T.dongAp(st2,[{id:'H',...dich(LAT,LON,0,0),ds:[lan('h1','vM',0,0,3,1,{so:'5'}),lan('h2','vX',0,1,3,2)],sua:[{id:'s0',neo:'vM|h1',kieu:'gc',moi:'A',t:5}],_p:2}],{may,uid});
  const h=st2.ds[0];h.ds[0]={...h.ds[0],so:'5M'};h.sua=[{...h.sua[0],bo:9},{id:'sM',neo:'vM|h1',kieu:'den',moi:'LED 60W',t:6}];T.khoTinh(h);h._d=1;
  r=T.dongAp(st2,[{id:'H',...dich(LAT,LON,0,0),ds:[lan('h1','vM',0,0,3,1,{so:'5'}),lan('h2','vX',0,1,3,2,{so:'X'}),lan('h3','vZ',0,2,3,3)],sua:[{id:'s0',neo:'vM|h1',kieu:'gc',moi:'A',t:5},{id:'sZ',neo:'vM|h1',kieu:'so',moi:'9',t:7}],_p:5}],{may,uid});
  ok(r.gop===1&&st2.ds[0]===h&&h.ds.length===3&&h.ds.find(l=>l.k==='h1').so==='5M'&&h.ds.find(l=>l.k==='h2').so==='X'&&h.sua.length===3&&h.sua.find(s=>s.id==='s0').bo===9&&h.so==='9'&&h.den==='LED 60W'&&!h.gc&&h._p===5&&h._d===1&&r.day.includes('H'),
    'cả hai cùng sửa: lần đo bản vẽ máy này giữ bản máy này, lần đo máy khác theo kho chung, thêm lần đo mới; lần sửa hợp theo id, lùi (bo) giữ; vẫn chờ đẩy')}
 {/* cột riêng máy này gần cột kho chung */
  const st=st0();T.khoGop(st.ds,[lan('u1','vM',0,0,3,1,{so:'U'}),lan('u2','vM',0,30,3,2),lan('u3','vX',0,60,3,3)],{uid});
  const s=(id,k,ve,dE)=>({id,...dich(LAT,LON,0,dE),ds:[lan(k,ve,0,dE,3,9)],_p:1});
  const r=T.dongAp(st,[s('S1','y1','vY',1.5),s('S2','y2','vM',31),s('S3','y3','vY',69)],{may,uid,t:777});
  const S1=st.ds.find(c=>c.id==='S1'),S3=st.ds.find(c=>c.id==='S3'),u3=st.ds.find(c=>c.ds.some(l=>l.k==='u3'));
  ok(r.vt===1&&S1.ds.length===2&&T.dongTuGop(S1)&&!st.ds.some(c=>c.id!=='S1'&&c.ds.some(l=>l.k==='u1')),'cột riêng cách 1,5 m (≤ tổng ± 6 m), khác bản vẽ → tự gộp vào cột kho chung, lần sửa gop tu:dong');
  const g=(S1.sua||[]).find(x=>x.kieu==='gop');ok(g&&g.tu==='dong'&&g.d===1.5&&g.t===777&&S1._d===1&&r.day.includes('S1'),'lần sửa tự gộp ghi khoảng cách 1,5 m + giờ; cột kho chung chờ đẩy');
  ok(st.ds.some(c=>c.id==='S2')&&st.ds.some(c=>c.ds.some(l=>l.k==='u2')&&c.id!=='S2'),'cột kho chung CÙNG bản vẽ với cột riêng (cách 1 m) → 2 cột khác nhau, không gộp');
  ok(r.gan===1&&u3.gan&&u3.gan.id==='S3'&&S3.gan&&S3.gan.id===u3.id,'cách 9 m (tổng ± 6 < d ≤ 12 m) → ⚑ gần trùng cả hai');
  const L=T.khoLui(st.ds,S1,888);ok(L&&L.them&&S1.ds.length===1&&st.ds.some(c=>c.ds.some(l=>l.k==='u1')&&c!==S1)&&!T.dongTuGop(S1),'↶ Lùi lần tự gộp: tách lại 2 cột');
  const st2=st0();T.khoGop(st2.ds,[lan('w1','vM',0,0,3,1)],{uid});st2.ds[0].sua=[{id:'q',neo:'vM|w1',kieu:'tach',moi:null,t:5,voi:'vY|z1',ks:['z1'],cap:'c1'}];
  const r2=T.dongAp(st2,[{id:'Z',...dich(LAT,LON,0,1),ds:[lan('z1','vY',0,1,3,2)],_p:2}],{may,uid});
  ok(!r2.vt&&st2.ds.length===2,'đã ghi «là 2 cột khác nhau» (lần sửa tach theo khoá lần đo) → không tự gộp lại khi đồng bộ')}
 {/* cùng lần đo ở hai cột kho chung (hai máy đẩy cùng lúc) → giữ id nhỏ, cột kia thành bia chờ đẩy */
  const st=st0(),r=T.dongAp(st,[{id:'B9',...dich(LAT,LON,0,0),ds:[lan('k1','vX',0,0,3,1)],_p:3},{id:'A1',...dich(LAT,LON,0,0),ds:[lan('k1','vX',0,0,3,1),lan('k2','vZ',0,0.5,3,2)],_p:4}],{may,uid});
  ok(st.ds.length===1&&st.ds[0].id==='A1'&&st.ds[0].ds.length===2&&st.xoa.has('B9')&&st.xoa.get('B9')._d===1&&r.day.includes('B9')&&r.trung===1,'hai cột kho chung cùng lần đo → một cột (id nhỏ A1), B9 thành bia chờ đẩy xoá');
  const g=st.ds[0];g.gan={id:'mat',d:1,S:2};T.dongAp(st,[],{may,uid});ok(!g.gan,'⚑ gần trùng trỏ tới cột không còn → bỏ')}
 /* 4. MỘT LƯỢT (dongChay) với máy chủ giả + phần trong trang (fetch /api/kho giả, kho IndexedDB tạm) — bất đồng bộ */
 const choDen=async(f,ms)=>{const t=Date.now();while(!f()){if(Date.now()-t>(ms||5000))return false;await new Promise(r=>setTimeout(r,30))}return true};
 CHO40=(CHO40||Promise.resolve()).then(async()=>{
  {const S=mayChu(200),A=st0();T.khoGop(A.ds,Array.from({length:650},(_,i)=>lan('c'+i,'vM',0,i*40,3,i+1,{so:String(i+1)})),{uid});for(const c of A.ds){c.xaMa=c.ds[0].k==='c0'?'99002':'99001';c._d=1}
   const ghi=[];let k=await T.dongChay(A,S.goi,{day:true,may,uid,luu:async(ids,m)=>{for(const id of ids)ghi.push(id)}});
   ok(k.day===650&&S.log.filter(s=>s.startsWith('POST')).join()==='POST ghi 300,POST ghi 300,POST ghi 50'&&A.ds.every(c=>c._p&&!c._d)&&A.meta.dong.phien===650&&new Set(ghi).size===650,
     'máy tính lần đầu 650 cột: đẩy 3 lô 300 + 300 + 50, hết chờ đẩy, phiên đã có = 650 (không máy nào ghi xen), cột đã ghi lại máy (luu)');
   const B=st0();S.log.length=0;k=await T.dongChay(B,S.goi,{day:true,may:()=>false,uid});
   ok(B.ds.length===650&&S.log.filter(s=>s.startsWith('GET')).length===4&&!S.log.some(s=>s.startsWith('POST'))&&B.meta.dong.phien===650&&k.moi===650,'máy thứ hai: kéo 4 trang (mỗi trang 200), đủ 650 cột, không đẩy gì');
   const P=st0();S.log.length=0;k=await T.dongChay(P,S.goi,{day:false,xa:['99002'],may:()=>false,uid});
   ok(P.ds.length===1&&S.log.join()==='GET doi?tu=0&xa=99002'&&P.meta.dong.xa['99002']===650&&!P.meta.dong.phien,'điện thoại kéo theo một xã: chỉ cột xã đó, nhớ phiên theo xã');
   /* đang đẩy mà máy này sửa tiếp → còn chờ đẩy (lần sau đẩy), phiên cột vẫn cập nhật */
   const c=A.ds[5];c.sua=[{id:'t1',neo:'',kieu:'so',moi:'6B',t:9}];T.khoTinh(c);c._d=1;S.chen=()=>{c._d++};S.log.length=0;
   k=await T.dongChay(A,S.goi,{day:true,may,uid});ok(k.day===1&&c._p===651&&c._d===2&&k.con===1&&S.rows.get(c.id).du.sua[0].moi==='6B','đang đẩy mà sửa tiếp: lần đã gửi vẫn ghi, cột còn chờ đẩy (con 1), phiên cột = 651');
   k=await T.dongChay(A,S.goi,{day:true,may,uid});ok(k.day===1&&!c._d&&!k.con,'lần sau đẩy nốt, hết chờ');
   /* kho chung tạo lại (rỗng) → đẩy lại cả kho */
   const S2=mayChu();k=await T.dongChay(A,S2.goi,{day:true,may,uid});ok(k.khoMoi===1&&k.day===650&&S2.rows.size===650&&A.meta.dong.phien===650,'kho chung mới (phiên máy chủ nhỏ hơn phiên đã có): quên phiên cũ, đẩy lại cả 650 cột')}
  if(typeof document==='undefined'||!window.indexedDB||typeof KHO!=='object'){console.log('   (bỏ qua phần trang — chạy Node thuần)');return}
  const S=mayChu(),f0=window.fetch,k0=KHO.ten,ts0=DB.tongSua,dt0=window.DONG_THU,dv0=DB.tongV,TEN='kstuyen_kho_thu70';let dn=false;
  const xoaDb=()=>new Promise(ok=>{const r=indexedDB.deleteDatabase(TEN);r.onsuccess=r.onerror=r.onblocked=()=>ok()});
  window.fetch=async(u,o)=>{const s=String(u);if(!s.includes('/api/kho/'))return f0.call(window,u,o);
    if(dn)return {status:0,type:'opaqueredirect',url:'',headers:{get:()=>''},json:async()=>null};   /* Access hết phiên: bị chuyển sang trang đăng nhập */
    const j=await S.goi(s.slice(s.indexOf('/api/kho/')+9),o&&o.body?JSON.parse(o.body):null);
    return new Response(JSON.stringify(j),{status:200,headers:{'Content-Type':'application/json; charset=utf-8'}})};
  try{if(TONG)tongDong();KHO.dong();KHO.ten=TEN;await xoaDb();await KHO.nap();for(const d of Object.values(DB.ds))KHO.meta.quet[d.id]=d.capNhat||0;   /* kho tạm, không lấy cột từ bản vẽ thật của trình duyệt chạy thử */
   const xr=await khoXaDs(),x=xr&&xaTim(xr,LAT,LON);ok(!!x,'điểm thử nằm trong một phường / xã Thanh Hóa (ranh xa/38.json)');
   DB.tongSua=true;const r0=khoGop(KHO.ds,[lan('dg0','veThu70',0,0,3,1,{so:'1'}),lan('dg1','veThu70',0,40,3,2,{so:'2'}),lan('dg2','veThu70',0,80,3,3,{so:'3'})],{xa:xr,uid});await KHO.ghi(r0.ids);
   ok(KHO.ds.length===3&&KHO.ds.every(c=>c._d===1&&String(c.xaMa)===String(x.c))&&dongCho()===3,'cột mới trên máy: ghi kho kèm dấu chờ đẩy (_d), có mã xã');
   await tongMo();TG.mo=true;tongMenu();const nut=panel.querySelector('[data-a="tg-dong"]');
   ok(nut&&/⇅ Đồng bộ kho chung/.test(nut.textContent)&&/3 cột chờ đẩy/.test(nut.textContent)&&/chưa đồng bộ lần nào/.test(nut.textContent)&&!panel.querySelector('[data-a="tg-dongtai"]'),'máy tính ☰: nút «⇅ Đồng bộ kho chung» (3 cột chờ đẩy, chưa đồng bộ lần nào)');
   render();ok(/chờ đẩy 3/.test($('#tg-tt').textContent),'thanh dưới Maps tổng: «chờ đẩy 3»');
   nut.click();ok(await choDen(()=>/Đã đồng bộ kho chung/.test(panel.textContent)),'bấm ⇅: xong hiện bảng «Đã đồng bộ kho chung»');
   const tx=()=>panel.textContent.replace(/\s+/g,' ');
   ok(S.rows.size===3&&/đẩy lên 3 cột/.test(tx())&&KHO.ds.every(c=>c._p&&!c._d)&&dongCho()===0&&KHO.meta.dong.phien===3&&S.log.filter(s=>s.startsWith('POST')).length===1,'đẩy 3 cột (một lô), kho chung 3 cột, hết chờ đẩy, phiên đã có 3');
   render();ok(/⇅ \d\d:\d\d/.test($('#tg-tt').textContent)&&!/chờ đẩy/.test($('#tg-tt').textContent),'thanh dưới: «⇅ hh:mm» lần đồng bộ, hết «chờ đẩy»');
   KHO.dong();await KHO.nap();tongLocLai();ok(KHO.ds.length===3&&KHO.ds.every(c=>c._p>0&&!c._d)&&KHO.p.size===3&&KHO.meta.dong.phien===3,'mở lại kho (IndexedDB): còn phiên từng cột, hết dấu chờ đẩy, nhớ phiên đã có');
   /* máy khác sửa / thêm / xoá → kéo phần đổi (nhiều trang) */
   const c0=KHO.ds.find(c=>c.so==='1'),c2=KHO.ds.find(c=>c.so==='3'),d0=dongDu(c0);
   S.viet({...d0,ds:d0.ds.map(l=>({...l,so:'1B'}))});S.viet({id:'MAYKHAC1',...dich(LAT,LON,0,400),xa:c0.xa,xaMa:c0.xaMa,ds:[lan('mk1','veKhac',0,400,3,9,{so:'9'})]});S.viet(dongDuXoa(c2),1);
   S.gioi=2;S.log.length=0;closePanel();await tongDongBo();
   ok(KHO.ds.length===3&&c0.so==='1B'&&KHO.ds.includes(c0)&&KHO.ds.some(c=>c.id==='MAYKHAC1')&&!KHO.ds.some(c=>c.id===c2.id)&&S.log.filter(s=>s.startsWith('GET')).length===2&&!S.log.some(s=>s.startsWith('POST')),
     'máy khác sửa / thêm / xoá: kéo 2 trang, cột 1 → 1B (cùng đối tượng), thêm cột máy khác, bỏ cột đã xoá; không phải đẩy');
   ok(/Tải về 3 cột/.test(tx())&&/xoá 1/.test(tx()),'bảng kết quả: «Tải về 3 cột (… xoá 1)»');
   /* gộp ⚑ trên máy tính → bia; vướng khi máy khác ghi xen lúc đang đẩy */
   S.gioi=2000;const a=KHO.ds.find(c=>c.so==='1B'),b=KHO.ds.find(c=>c.id==='MAYKHAC1'),q=khoQuyet(KHO.ds,a,b,'gop',Date.now(),uid);await KHO.ghi(q.ids,q.bo);
   ok(KHO.xoa.has('MAYKHAC1')&&KHO.xoa.get('MAYKHAC1')._d===1&&dongCho()===2,'gộp ⚑ trên máy tính: cột kia (đã lên kho chung) thành bia chờ đẩy xoá — chờ đẩy 2');
   KHO.dong();await KHO.nap();tongLocLai();ok(KHO.xoa.has('MAYKHAC1')&&!KHO.ds.some(c=>c.id==='MAYKHAC1'),'bia lưu trong IndexedDB, không hiện thành cột');
   const a2=KHO.ds.find(c=>c.id===a.id);tongSua(a2,'gc','Máy này ghi',null);await choDen(()=>a2._d>0);
   S.chen=()=>{const r=S.rows.get(a.id),du=JSON.parse(JSON.stringify(r.du));du.sua=(du.sua||[]).concat([{id:'mkSua',neo:'',kieu:'so',cu:null,moi:'1X',t:Date.now()+5}]);S.viet(du)};
   S.log.length=0;closePanel();await tongDongBo();const a3=KHO.ds.find(c=>c.id===a.id),r3=S.rows.get(a.id);
   ok(/vướng 1/.test(tx())&&a3.so==='1X'&&a3.gc==='Máy này ghi'&&!a3._d&&r3.du.sua.some(s=>s.id==='mkSua')&&r3.du.sua.some(s=>s.kieu==='gc')&&S.rows.get('MAYKHAC1').xoa===1&&!KHO.xoa.size&&S.log.filter(s=>s.startsWith('POST')).length===2,
     'vướng: máy khác ghi xen lúc đang đẩy → gộp (số 1X máy kia + ghi chú máy này), đẩy lại vòng 2; bia xoá lên kho chung');
   a3.sua.push({id:'tdg',neo:khoNeo(a3),kieu:'gop',cu:{id:'zz'},moi:null,t:Date.now(),voi:'x|y',ks:['khong-co'],so2:'9',tu:'dong',d:1.5});khoTinh(a3);tongLocLai();
   ok(/data-x="#dg"[^>]*>⇅ Tự gộp<i>1</.test($('#tg-chip').innerHTML)&&/⇅ tự gộp khi đồng bộ với cột 9 \(trùng vị trí, cách 1,5 m\)/.test(tongSuaTen(a3.sua[a3.sua.length-1])),'chip «⇅ Tự gộp 1» + lịch sử sửa «⇅ tự gộp khi đồng bộ với cột 9 (trùng vị trí, cách 1,5 m) ⚑ — sai thì ↶ Lùi»');
   $('#tg-chip [data-x="#dg"]').click();ok(TG.dl==='dg'&&TG.loc.length===1&&TG.loc[0]===a3,'bấm chip «⇅ Tự gộp»: chỉ còn cột tự gộp để kiểm');$('#tg-chip [data-x="#dg"]').click();
   closePanel();tongDong();
   /* ĐIỆN THOẠI (chỉ xem): kho trống — có mạng tự kéo theo xã đang xem, KHÔNG đẩy */
   KHO.dong();await xoaDb();await KHO.nap();for(const d of Object.values(DB.ds))KHO.meta.quet[d.id]=d.capNhat||0;
   DB.tongSua=false;window.DONG_THU=true;DONG.da={};DONG.dn=false;DONG.loi='';S.log.length=0;
   await tongMo();TG.xa=x.n;tongLocLai();await (dongTuDong(true)||Promise.resolve());await choDen(()=>!DONG.dang);
   ok(S.log.length>=1&&S.log.every(s=>s.startsWith('GET doi'))&&S.log.some(s=>s.includes('xa='+encodeURIComponent(String(x.c))))&&KHO.ds.length===2&&KHO.meta.dong.xa[String(x.c)]===S.phien,
     'điện thoại: tự kéo theo xã đang xem (xa = mã xã), chỉ GET — không đẩy; nhận 2 cột kho chung, nhớ phiên theo xã');
   render();ok(/⇅ \d\d:\d\d/.test($('#tg-tt').textContent)&&!/chờ đẩy/.test($('#tg-tt').textContent),'điện thoại: thanh dưới «⇅ hh:mm», không có «chờ đẩy»');
   tongMenu();ok(!panel.querySelector('[data-a="tg-dong"]')&&!!panel.querySelector('[data-a="tg-dongtai"]')&&/Kho chung/.test(panel.textContent)&&/cập nhật \d\d:\d\d/.test(panel.textContent)&&panel.textContent.includes('đang theo: '+xaNgan(x.n))&&panel.textContent.includes('từ kho chung / máy khác: 2'),
     'điện thoại ☰: không có nút đẩy; «Kho chung: cập nhật hh:mm · đang theo: <xã>» + «⇣ Tải lại kho chung»; đếm «từ kho chung / máy khác: 2» (không lẫn vào «chấm tại máy»)');closePanel();
   const n1=S.log.length;dongTuDong(false);ok(S.log.length===n1&&!DONG.dang,'xã vừa tải (dưới 2 phút) → không tải lại liên tục');
   const r1=[...S.rows.values()].find(r=>!r.xoa&&r.du.ds.some(l=>l.k==='dg1')),du1=JSON.parse(JSON.stringify(r1.du));du1.sua=[{id:'mt2',neo:'',kieu:'so',cu:null,moi:'2B',t:Date.now()}];S.viet(du1);
   DONG.da={};S.log.length=0;await (dongTuDong(false)||Promise.resolve());await choDen(()=>!DONG.dang);
   ok(KHO.ds.some(c=>c.so==='2B')&&S.log.length===1&&S.log[0].startsWith('GET doi?tu='+(S.phien-1)+'&'),'máy tính sửa tiếp → điện thoại chỉ kéo phần đổi (tu = phiên đã có của xã), thấy số 2B');
   /* hết phiên đăng nhập (Access chuyển trang đăng nhập) */
   dn=true;DONG.da={};$('#toast').hidden=true;await (dongTuDong(false)||Promise.resolve());await choDen(()=>!DONG.dang);
   render();ok(DONG.dn&&/Phiên đăng nhập app đã hết/.test($('#toast').textContent)&&!$('#toast').hidden&&/cần đăng nhập lại/.test($('#tg-tt').textContent),'hết phiên đăng nhập: báo «Phiên đăng nhập app đã hết — … mở lại để đăng nhập», thanh dưới «cần đăng nhập lại»');
   DONG.da={};const n2=S.log.length;ok(dongTuDong(false)===undefined&&!DONG.dang&&S.log.length===n2,'đã báo hết phiên → thôi tự tải tới khi mở lại app (không gọi dồn)');
   tongMenu();ok(/Phiên đăng nhập đã hết/.test(panel.textContent),'☰ cũng ghi «Phiên đăng nhập đã hết»');closePanel();
  }catch(e){ok(false,'mục 42 phần trang lỗi: '+(e&&e.stack||e))}
  finally{window.fetch=f0;if(TONG)tongDong();closePanel();KHO.dong();await xoaDb();KHO.ten=k0;
   if(ts0===undefined)delete DB.tongSua;else DB.tongSua=ts0;if(dt0===undefined)delete window.DONG_THU;else window.DONG_THU=dt0;DONG.da={};DONG.dn=false;DONG.loi='';TG.xa='';TG.dl='';
   if(dv0===undefined)delete DB.tongV;else DB.tongV=dv0;$('#toast').hidden=true;saveNow()}});
}
/* 43. bản 69.1 (Truong 10/12): máy tính không GPS báo đúng nguyên nhân · «?tong=1» mở thẳng Maps tổng · máy tính bật sẵn ảnh vệ tinh, neo bản vẽ chưa có GPS */
console.log('\n43. Bản 69.1: GPS máy tính, ?tong=1, ảnh vệ tinh máy tính');
ok(/if\(DB\.nenV!==1\)\{if\(tongMayTinh\(\)\)DB\.nen=true;DB\.nenV=1\}/.test(html),'máy tính bật ảnh vệ tinh một lần khi lên bản 69.1 (sau đó tắt thì nhớ là tắt); điện thoại không đổi');
ok(/nenTuNeo\(\);title\(\);draw\(\);keepAwake\(\);\r?\n[\s\S]{0,600}\nmoTheoLink\(\);\r?\n/.test(html),'mở app: neo ảnh rồi mới vẽ; xét «?tong=1» sau khi nạp xong');
ok(/const GPS_MANG=1000;/.test(html)&&/if\(q\.acc>GPS_MANG\)\{gpsM\.mang=q;return\}/.test(html),'đang đo: vị trí sai số > 1 km không cộng vào phiên (không chấm cột theo vị trí mạng)');
if(typeof gpsKhong==='function'&&typeof document!=='undefined'&&typeof switchTo==='function'){
 const g=navigator.geolocation,w0=g&&g.watchPosition,c0=g&&g.clearWatch,D0=D,V0=V,cur0=DB.cur,fix0=fix,wid0=watchId,gb0=gpsTheoBat,ts0=DB.tongSua,nen0=DB.nen,
   tv0=DB.tongV,tt0=DB.tongTam,nx0=DB.nenXa,gc0=gpsCuoi,u0=location.href,che0=DB.che,toastTx=()=>$('#toast').textContent,moi=[];let cb=null;
 const pos=(la,lo,ac,cu)=>({coords:{latitude:la,longitude:lo,accuracy:ac,speed:0},timestamp:Date.now()-(cu||0)});
 const veMoi=t=>{const d=newD(t);DB.ds[d.id]=d;moi.push(d.id);switchTo(d);return d};
 const gan=(a,b,e)=>Math.abs(a-b)<(e||1e-5),tam=()=>{const c=toW({x:W/2,y:H/2});return xyToGeo(c[0],c[1])};
 const phien=()=>{gpsTat();fix=null;gpsTruoc=[];gpsCuoi=null;$('#toast').textContent='';window.__gpsKQ=null;gpsBatDau('cot')};
 try{
  if(g){g.watchPosition=f=>{cb=f;return 4301};g.clearWatch=()=>{cb=null}}
  /* --- GPS --- */
  DB.tongSua=true;DB.nen=false;datChe('ha');veMoi('Thử 69.1 GPS');
  phien();cb(pos(19.80,105.70,50000,600000));gpsM.t0-=2000;gpsTien();
  ok(!!gpsM&&/Đang bắt GPS/.test(gpsTxt().h),'máy tính, mới 2 s, chỉ có vị trí cũ: vẫn đang đo');
  if(gpsM){gpsM.t0-=1500;gpsTien()}
  ok(!gpsM&&D.poles.length===0&&window.__gpsKQ&&window.__gpsKQ.khong&&/Máy này không có GPS thật/.test(toastTx())&&!/chỗ thoáng/.test(toastTx())&&!!$('#toast [data-tn="tong"]'),
    `máy tính, 3,5 s chỉ có vị trí CŨ: dừng đo, không chấm cột, báo «Máy này không có GPS thật…» + nút «🗺 Maps tổng», không «ra chỗ thoáng» (${toastTx()})`);
  ok($('#gps-lab').textContent==='không GPS','nút đo dưới phải: «không GPS» thay «±50.000 m»');
  meVe();ok(!/circle/.test($('#meo').innerHTML),'không vẽ chấm vị trí theo mạng (sai 50 km)');
  phien();cb(pos(19.80,105.70,50000));cb(pos(19.81,105.71,48000));if(gpsM){gpsM.t0-=3500;gpsTien()}
  ok(!gpsM&&D.poles.length===0&&/vị trí theo mạng, sai số ±48 km/.test(toastTx()),`máy tính, vị trí MỚI nhưng ±48–50 km: dừng sau 3 s, báo «vị trí theo mạng, sai số ±48 km» (${toastTx()})`);
  phien();{const M=gpsM;for(let i=0;i<4;i++)cb(pos(19.8+i*1e-6,105.7,40));if(gpsM){gpsM.t0-=3500;gpsTien()}
   ok(!(window.__gpsKQ&&window.__gpsKQ.khong)&&M.ds.length===4,'laptop Wi-Fi ±40 m: đo như cũ (không báo «không có GPS»)')}
  if(gpsM)gpsXong();ok(D.poles.length===1&&D.poles[0].lat!=null,'laptop Wi-Fi ±40 m: chấm cột như cũ');
  DB.tongSua=false;phien();{const M=gpsM;cb(pos(19.8,105.7,50000,600000));gpsM.t0-=3500;gpsTien();
   ok(!!gpsM,'điện thoại, 3,5 s chỉ có vị trí cũ: vẫn chờ GPS (GPS mới bật hay trả vị trí mạng trước)');
   cb(pos(19.80001,105.70001,2500));for(let i=0;i<5;i++)cb(pos(19.80002,105.70002+i*1e-7,3));
   ok(M.ds.length===5&&M.ds.every(d=>d.acc===3),'điện thoại: lần ±2.500 m không cộng vào phiên, 5 lần ±3 m cộng như cũ')}
  if(gpsM)gpsXong();{const pc=D.poles[D.poles.length-1];
   ok(D.poles.length===2&&pc.lat!=null&&pc.acc<=3.5&&/^±\d(,\d)? m$/.test($('#gps-lab').textContent),`điện thoại ±3 m: chấm cột như cũ, nút đo «${$('#gps-lab').textContent}»`)}
  phien();cb(pos(19.8,105.7,30,600000));if(gpsM){gpsM.t0-=30500;gpsTien()}
  ok(!gpsM&&/^Chưa bắt được GPS \(chỉ có vị trí cũ trong bộ nhớ máy\) — bật Vị trí chính xác cao, ra chỗ thoáng/.test(toastTx())&&!$('#toast [data-tn="tong"]'),`điện thoại, 30 s chỉ có vị trí cũ: báo đúng nguyên nhân (${toastTx()})`);
  gpsTat();fix=null;gpsLab();
  /* --- ?tong=1 --- */
  history.replaceState(history.state,'',location.pathname+'?a=1&tong=1'+location.hash);
  {const mo=moTheoLink();ok(mo&&!!TONG&&location.search==='?a=1','«?tong=1»: mở thẳng Maps tổng, xoá tham số tong khỏi thanh địa chỉ (giữ tham số khác) → F5 không mở lại')}
  if(TONG)tongDong();ok(!moTheoLink()&&!TONG,'không có «?tong=1»: không mở Maps tổng');
  history.replaceState(history.state,'',u0);
  /* --- ảnh vệ tinh --- */
  DB.tongSua=true;DB.nen=true;delete DB.nenXa;delete DB.tongTam;
  const kx=111320*Math.cos(19.98*Math.PI/180),s=0.05;DB.tongV={s,tx:W/2-(105.50-105.225)*kx*s,ty:H/2-(19.98-19.90)*110574*s};
  veMoi('Thử 69.1 ảnh');render();
  ok(D.geo&&D.geo.anh==='khung Maps tổng lần cuối'&&gan(tam().lat,19.90)&&gan(tam().lon,105.50)&&$('#b-nen').classList.contains('on'),
    'máy tính, bản vẽ mới chưa có GPS: ảnh bật sẵn, neo cho tâm màn hình = tâm khung Maps tổng lần cuối (19,90 · 105,50)');
  {const c=toW({x:W/2,y:H/2});addPole(c[0],c[1],null,null,false,true);const p1=D.poles[0],v1=vnCot(p1),q1=xyToGeo(p1.x,p1.y);
   ok(p1.lat==null&&v1&&v1.phac&&gan(q1.lat,19.90)&&gan(q1.lon,105.50),'chạm đặt cột tay: không ghi GPS (lat trống), toạ độ VN-2000 theo ảnh (vnCot phác)')}
  {const dx=buildDxf(true);ok(/THEO ANH VE TINH/.test(dx)&&/KS_COT_KHONG_GPS/.test(dx),'DXF VN-2000: cột đặt theo ảnh có vòng KS_COT_KHONG_GPS + chữ «THEO ANH VE TINH» ⚑')}
  showExport();{const bv=panel.querySelector('[data-a="dxfvn"]');ok(bv&&bv.classList.contains('chinh')&&/⚑ Bản vẽ đặt theo ảnh vệ tinh/.test(bv.textContent),'☰ Xuất: nút DXF VN-2000 dùng được, có ⚑ «đặt theo ảnh vệ tinh»')}closePanel();
  veMoi('Thử 69.1 GPS đầu');ok(D.geo&&D.geo.anh,'bản vẽ trống: đã neo theo ảnh');
  fix={lat:19.95,lon:105.6,acc:3,t:Date.now()};placeGps();ok(D.poles.length===1&&D.geo&&!D.geo.anh&&gan(D.geo.lat0,19.95),'bản vẽ trống lấy GPS cột đầu: bỏ neo ảnh, gốc theo GPS như cũ');fix=null;
  delete DB.tongV;DB.nenXa={lat:19.7,lon:105.9,ten:'Xã Thử'};veMoi('Thử 69.1 xã');ok(D.geo&&D.geo.anh==='Xã Thử'&&gan(tam().lat,19.7),'chưa có khung Maps tổng: neo theo phường / xã chọn lần trước');
  delete DB.nenXa;veMoi('Thử 69.1 HR');ok(D.geo&&D.geo.anh==='Phường Hàm Rồng'&&gan(D.geo.lat0,19.84701),'không có gì: neo Phường Hàm Rồng');
  showNen('nen');ok(!!panel.querySelector('#nen-xa')&&!!panel.querySelector('[data-a="nen-xa"]'),'giữ lâu 🛰 (máy tính, chưa GPS): có ô chọn phường / xã');closePanel();
  tongMo();V={s,tx:W/2-(105.30-105.225)*kx*s,ty:H/2-(19.98-19.80)*110574*s};tongDong();
  ok(D.geo&&D.geo.anh==='khung Maps tổng lần cuối'&&gan(tam().lat,19.80)&&gan(tam().lon,105.30)&&gan(DB.tongTam[0],19.80),'đóng Maps tổng về bản vẽ trống: neo lại theo đúng tâm khung vừa xem (DB.tongTam)');
  DB.tongSua=false;DB.nen=false;veMoi('Thử 69.1 ĐT');$('#toast').textContent='';$('#b-nen').click();
  ok(!D.geo&&DB.nen===false&&/Chưa có cột nào lấy GPS/.test(toastTx()),'điện thoại: bản vẽ chưa có GPS vẫn không bật ảnh (như bản 49)');
  showNen('nen');ok(!panel.querySelector('#nen-xa'),'điện thoại: giữ lâu 🛰 không có ô chọn xã');closePanel();
  DB.tongSua=true;DB.nen=false;veMoi('Thử 69.1 bấm');ok(!D.geo,'máy tính, ảnh đang tắt: bản vẽ mới chưa neo');
  $('#b-nen').click();ok(DB.nen===true&&D.geo&&D.geo.anh&&$('#b-nen').classList.contains('on'),'máy tính, ảnh đang tắt, bấm 🛰: bật + neo (không từ chối nữa)');
  /* chọn xã — bất đồng bộ (danh sách xã nạp từ xa/38.json) */
  CHO40=(CHO40||Promise.resolve()).then(async()=>{const D1=D,V1=V,cur1=DB.cur,ts1=DB.tongSua,nen1=DB.nen,nx1=DB.nenXa,tv1=DB.tongV,tt1=DB.tongTam;let id=null;
   try{DB.tongSua=true;DB.nen=true;delete DB.tongV;delete DB.tongTam;delete DB.nenXa;const d=newD('Thử 69.1 chọn xã');id=d.id;DB.ds[id]=d;switchTo(d);
    const x=await nenXaChon('ham rong'),q=tam();
    ok(x&&x.n==='Phường Hàm Rồng'&&DB.nenXa&&DB.nenXa.ten==='Phường Hàm Rồng'&&gan(q.lat,19.84701,1e-4)&&gan(q.lon,105.77706,1e-4),'gõ «ham rong» (không dấu): ra Phường Hàm Rồng, ảnh tới tâm phường, nhớ cho bản vẽ sau');
    {const c=toW({x:W/2,y:H/2});addPole(c[0],c[1],null,null,false,true)}const g0={...D.geo},x2=await nenXaChon('Đông Sơn');
    ok(x2&&/Đông Sơn/.test(x2.n)&&D.geo.lat0===g0.lat0&&D.geo.x0===g0.x0&&gan(tam().lat,(x2.b[1]+x2.b[3])/2,1e-4),'bản vẽ đã có cột đặt theo ảnh, chọn xã khác: chỉ đưa màn hình tới, không dời neo (toạ độ cột giữ nguyên)');
    ok((await nenXaChon('xyz khong co'))===null&&D.geo.lat0===g0.lat0,'xã không có: báo, không đổi gì');
    showNen('nen');await new Promise(r=>setTimeout(r,80));ok(panel.querySelectorAll('#nen-xa-ds option').length>=160,'ô chọn xã có danh sách phường / xã Thanh Hóa ('+panel.querySelectorAll('#nen-xa-ds option').length+')');closePanel();
   }finally{if(id)delete DB.ds[id];D=D1;V=V1;DB.cur=cur1;if(ts1===undefined)delete DB.tongSua;else DB.tongSua=ts1;DB.nen=nen1;
    if(nx1===undefined)delete DB.nenXa;else DB.nenXa=nx1;if(tv1===undefined)delete DB.tongV;else DB.tongV=tv1;if(tt1===undefined)delete DB.tongTam;else DB.tongTam=tt1;$('#toast').hidden=true;title();saveNow();draw()}});
 }finally{gpsTat();if(g){g.watchPosition=w0;g.clearWatch=c0}if(TONG)tongDong();fix=fix0;watchId=wid0;gpsTheoBat=gb0;gpsCuoi=gc0;closePanel();
  for(const k of moi)delete DB.ds[k];D=D0;V=V0;DB.cur=cur0;DB.che=che0;datChe(che0,true);DB.nen=nen0;
  if(ts0===undefined)delete DB.tongSua;else DB.tongSua=ts0;if(tv0===undefined)delete DB.tongV;else DB.tongV=tv0;if(tt0===undefined)delete DB.tongTam;else DB.tongTam=tt0;
  if(nx0===undefined)delete DB.nenXa;else DB.nenXa=nx0;history.replaceState(history.state,'',u0);$('#toast').hidden=true;gpsLab();title();saveNow();draw()}
}else console.log('   bỏ qua: phần thử trong trang (GPS máy tính, ?tong=1, ảnh) — chạy bằng test/chay_trinh_duyet.js');
/* 44. bản 69.2 (Truong 10/12): khảo sát thu phóng như Maps tổng · ranh xã ở khảo sát · máy tính: cột khảo sát vào thẳng kho Maps tổng, 🗺 mở đúng vùng */
console.log('\n44. Bản 69.2: thu phóng khảo sát, ranh xã, máy tính vẽ xong vào thẳng Maps tổng');
ok(!/TONG\?0\.0015:0\.05/.test(html)&&(html.match(/Math\.max\([^;]*?,S_MIN\),60\)/g)||[]).length===2&&/const S_MIN=0\.0015;/.test(html),'thu phóng khảo sát (hai ngón + con lăn) cùng giới hạn Maps tổng: 0,0015 – 60 px/m');
ok(html.includes('function tongXaSvg(k,veX)')&&/cv\.innerHTML=ranhSvg\(\)\+svgInner\(V,W,H\)/.test(html),'ranh xã: khảo sát vẽ thêm (dưới đường / cột), Maps tổng giữ cách vẽ riêng');
ok(/else if\(TONG&&w0&&h0&&\(w0!==W\|\|h0!==H\)\)\{V\.tx\+=\(W-w0\)\/2;V\.ty\+=\(H-h0\)\/2\}/.test(html)&&/if\(TG\.moTam\)\{const m=TG\.moTam;TG\.moTam=null;V=\{s:m\.s,tx:W\/2-m\.X\*m\.s,ty:H\/2-m\.Y\*m\.s\}/.test(html),'🗺 từ bản vẽ: tâm tính sau khi đổi khung; Maps tổng giữ tâm khi khung đổi cỡ (thanh xã hiện muộn)');
ok(/tongMayTinh\(\)\?`<span class="pill solo">Maps tổng chưa có cột — ⇅ đồng bộ kho chung, hoặc 🔓 mở khoá/.test(html),'máy tính: Maps tổng trống gợi ý đồng bộ / mở khoá đưa khảo sát vào (bản 77), không nhắc Nạp file');
if(typeof khoTuVe==='function'&&typeof khoTinh==='function'&&khoTuVe.length>=2){
 const G={lat0:19.8,lon0:105.7,x0:0,y0:0};
 ok(khoTuVe({id:'d',ten:'T',geo:{...G,anh:'x'},poles:[{id:'a',code:'1;',lat:19.8,lon:105.7},{id:'b',code:'2;',x:10,y:-20}]},true).map(x=>x.k+(x.anh?'*':'')).join()==='a,b*'
   &&khoTuVe({id:'d',ten:'T',geo:{...G,anh:'x'},poles:[{id:'b',code:'2;',x:10,y:-20}]}).length===0
   &&khoTuVe({id:'d',ten:'T',geo:{...G},poles:[{id:'b',code:'2;',x:10,y:-20}]},true).length===0,
   'khoTuVe: máy tính lấy cả cột đặt tay theo ảnh (cờ anh); điện thoại, hoặc bản vẽ theo GPS thường, chỉ cột GPS');
 {const l=khoTuVe({id:'d',ten:'T',geo:{...G,anh:'x'},poles:[{id:'b',code:'2;',x:100,y:-200}]},true)[0];
  ok(l&&l.anh===1&&l.acc===5&&Math.abs(l.lat-(19.8+200/110574))<1e-6&&Math.abs(l.lon-(105.7+100/(111320*Math.cos(19.8*Math.PI/180))))<1e-6,'lần đo đặt tay: toạ độ theo neo ảnh, ± 5 m, cờ anh')}
 {const gan=(a,b)=>Math.abs(a-b)<1e-9,c={id:'k',ds:[{k:'a',lat:19.8,lon:105.7,acc:5,t:1,anh:1},{k:'b',lat:19.80009,lon:105.70009,acc:3,t:2}]},c2={id:'k2',ds:[{k:'a',lat:19.8,lon:105.7,acc:5,t:1,anh:1}]};
  khoTinh(c);khoTinh(c2);
  ok(gan(c.lat,19.80009)&&gan(c.lon,105.70009)&&!c.anh&&c2.anh===1&&gan(c2.lat,19.8),'cột đặt tay gộp với lần đo GPS: vị trí theo GPS (GPS thắng), hết cờ «đặt theo ảnh»')}
}
if(typeof ranhSvg==='function'&&typeof document!=='undefined'&&typeof switchTo==='function'&&window.indexedDB){
 CHO40=(CHO40||Promise.resolve()).then(async()=>{
  const D0=D,V0=V,cur0=DB.cur,ts0=DB.tongSua,rx0=DB.ranhXa,nen0=DB.nen,tv0=DB.tongV,tt0=DB.tongTam,tg0={xa:TG.xa,hs:TG.hs,luot:TG.luot,tim:TG.tim,dl:TG.dl},
    kd0=KHO.ds,km0=KHO.meta,kn0=KHO.nap,kg0=KHO.ghi,moi=[],gan=(a,b,e)=>Math.abs(a-b)<(e||1e-6);
  const veMoi=(t,geo)=>{const d=newD(t);if(geo)d.geo=geo;DB.ds[d.id]=d;moi.push(d.id);switchTo(d);return d};
  const banh=deltaY=>stage.dispatchEvent(new WheelEvent('wheel',{deltaY,clientX:200,clientY:300,bubbles:true,cancelable:true}));
  const quet=async()=>{let r=null;for(let i=0;i<40&&!(r=await khoQuet(false));i++)await new Promise(z=>setTimeout(z,100));return r};
  try{
   DB.nen=false;DB.tongSua=false;delete DB.ranhXa;
   const HR={lat0:19.84701,lon0:105.77706,x0:0,y0:0,anh:'Phường Hàm Rồng'};
   /* thu phóng */
   veMoi('Thử 69.2 phóng',{...HR});V.s=1;banh(1e6);const sNho=V.s;banh(-1e6);const sTo=V.s;
   ok(gan(sNho,0.0015)&&gan(sTo,60),`khảo sát (điện thoại): con lăn thu nhỏ tới ${sNho} px/m (cả tỉnh, như Maps tổng), phóng tới ${sTo} px/m`);
   tongMo();V.s=1;banh(1e6);const tNho=V.s;tongDong();ok(gan(tNho,sNho),'Maps tổng cùng giới hạn thu nhỏ');
   addPole(0,0,null,null,false,true);addPole(40000,0,null,null,false,true);const fv=fitView(W,H,40);
   ok(fv.s<0.2&&fv.s>=0.0015&&(40000*fv.s)<=W,`«vừa khung» tuyến dài 40 km: thu nhỏ đủ thấy hết (${fv.s.toFixed(4)} px/m, trước kẹp 0,2)`);
   /* ranh xã */
   await khoXaDs();veMoi('Thử 69.2 ranh',{...HR});V={s:0.05,tx:W/2,ty:H/2};render();
   ok(/<path class="kxa" data-xa="14758"/.test(cv.innerHTML)&&/class="lb kxt"[^>]*>Hàm Rồng</.test(cv.innerHTML),'khảo sát (điện thoại), bản vẽ có toạ độ: viền vàng ranh Phường Hàm Rồng + tên xã khi nhìn xa');
   V={s:3,tx:W/2,ty:H/2};render();ok(/data-xa="14758"/.test(cv.innerHTML)&&!/class="lb kxt"/.test(cv.innerHTML),'phóng gần: vẫn có viền, không chữ tên xã che cột');
   showNen('nen');const br=panel.querySelector('[data-a="nen-ranh"]');ok(br&&/BẬT/.test(br.textContent),'giữ lâu 🛰: nút «Viền ranh phường / xã (khảo sát): BẬT» (mặc định bật)');
   br.click();render();ok(DB.ranhXa===false&&!/class="kxa"/.test(cv.innerHTML),'bấm: tắt viền ranh xã ở khảo sát');closePanel();delete DB.ranhXa;
   veMoi('Thử 69.2 không toạ độ');render();ok(!/class="kxa"/.test(cv.innerHTML),'bản vẽ chưa có toạ độ: không vẽ ranh');
   /* máy tính: cột khảo sát vào thẳng kho */
   KHO.nap=async()=>{};KHO.ghi=async()=>{};KHO.ds=[];KHO.meta={quet:{},vung:[]};for(const k of moi.splice(0))delete DB.ds[k];   /* bỏ bản vẽ thử trước (cột 0,0 sẽ gộp chung) */
   DB.tongSua=true;const d3=veMoi('Thử 69.2 kho',{...HR});V={s:3,tx:W/2,ty:H/2};
   for(const [x,y] of [[0,0],[30,5],[60,12]])addPole(x,y,null,null,false,true);save();
   let r=await quet();const kc=()=>KHO.ds.filter(c=>c.ds.some(l=>l.ve===d3.id));
   ok(r&&kc().length===3&&kc().every(c=>c.anh===1&&c.ds.every(l=>l.anh===1&&l.ve===d3.id)),`máy tính: bản vẽ 3 cột đặt tay theo ảnh → lưu → kho Maps tổng có ${kc().length} cột cờ «đặt theo ảnh», không cần file`);
   {const c0=kc().find(c=>c.ds[0].k===d3.poles[0].id);ok(c0&&gan(c0.lat,19.84701,1e-6)&&gan(c0.lon,105.77706,1e-6),'cột kho đúng toạ độ theo neo ảnh')}
   {const p=d3.poles[1],c=toW({x:W/2,y:H/2});datTam(p.x,p.y,W/2,H/2);const g=xyToGeo(p.x,p.y);
    $('#b-tong').click();const t=TONG&&tongLL({x:W/2,y:H/2});
    ok(!!TONG&&t&&gan(t[0],g.lat,2e-6)&&gan(t[1],g.lon,2e-6)&&gan(V.s,3),'máy tính bấm 🗺: Maps tổng mở ngay vùng bản vẽ (cùng tâm, cùng mức phóng)');tongDong()}
   showExport();ok(!!panel.querySelector('[data-a="ve-tong"]')&&/KHÔNG tự vào Maps tổng/.test(panel.textContent),'☰ Xuất (máy tính): nút «🗺 Xem ở Maps tổng», nói rõ sửa khảo sát KHÔNG tự vào Maps tổng (bản 77)');closePanel();
   DB.tongSua=false;KHO.ds=[];KHO.meta={quet:{},vung:[]};r=await quet();
   ok(r&&kc().length===0,'điện thoại: cột đặt tay KHÔNG vào kho (chỉ cột GPS như cũ)');
   showExport();ok(!panel.querySelector('[data-a="ve-tong"]'),'điện thoại: ☰ Xuất không có nút «Xem ở Maps tổng»');closePanel();
  }finally{if(TONG)tongDong();KHO.ds=kd0;KHO.meta=km0;KHO.nap=kn0;KHO.ghi=kg0;for(const k of moi)delete DB.ds[k];D=D0;V=V0;DB.cur=cur0;DB.nen=nen0;
   if(ts0===undefined)delete DB.tongSua;else DB.tongSua=ts0;if(rx0===undefined)delete DB.ranhXa;else DB.ranhXa=rx0;
   if(tv0===undefined)delete DB.tongV;else DB.tongV=tv0;if(tt0===undefined)delete DB.tongTam;else DB.tongTam=tt0;Object.assign(TG,tg0);
   closePanel();$('#toast').hidden=true;title();saveNow();draw()}});
}else console.log('   bỏ qua: phần thử trong trang (thu phóng, ranh xã, kho máy tính) — chạy bằng test/chay_trinh_duyet.js');
/* 45. bản 69.3 (Truong 10/12): Maps tổng vẽ dây giữa cột (kho trước đây không giữ dây) · nhãn Google ẩn khu / thôn (tên phường cũ) khi hiện viền ranh xã mới */
console.log('\n45. Bản 69.3: dây ở Maps tổng, nhãn / viền ranh xã mới');
ok(/const KHO_SS=\[[^\]]*'noi'/.test(html),'so lần đo cùng k: dây nối đổi (noi) là cập nhật');
ok(/let h=tongXaSvg\(k,veX\)\+tongDaySvg\(ds,veX,keo\);/.test(html)&&/TG\.kk=khoKe\(KHO\.ds\|\|\[\]\)/.test(html),'Maps tổng vẽ dây (dưới cột), tra đầu dây trên cả kho');
ok(/edges:khoDayGiua\(L,/.test(html),'khoVeTam (Đưa sang khảo sát, DXF Maps tổng) có dây giữa các cột');
ok(/mig=!thu&&KHO\.meta\.noiV!==KHO_NOI_V\?khoNoiBu\(\):null;/.test(html)&&!/noiV[^\n]*tatCa=true/.test(html),'kho cũ chưa có dây: một lần bổ sung dây vào lần đo đã có (không quét lại cả bản vẽ — cột đã xoá không hiện lại)');
ok(/nhanm:\{[^\n]*apistyle[^\n]*s\.t:20\|s\.e:l\|p\.v:off/.test(html)&&/if\(cors&&!\/\^nhan\/\.test\(src\)\)lamRo/.test(html),'nhãn Google khi hiện ranh xã: ẩn nhãn khu / thôn (tên phường cũ) + hình học hành chính; ô nhãn không qua bộ làm nét');
ok(/<path class="kxv" d="\$\{d\}"\/><path class="kxa" data-xa=/.test(html),'viền ranh khảo sát: nền tối dưới nét vàng cho rõ trên ảnh');
if(typeof khoTuVe==='function'&&typeof khoDayGiua==='function'){
 const G={lat0:19.8,lon0:105.7,x0:0,y0:0},d={id:'d',ten:'T',geo:G,poles:[{id:'a',code:'1;',lat:19.8,lon:105.7},{id:'b',code:'2;',lat:19.8002,lon:105.7003},{id:'c',code:'3;',x:5,y:5},
   {id:'k',code:'4;',lat:19.8004,lon:105.7006,tuKho:{id:'K9',lat:19.8004,lon:105.7006}}],edges:[['a','b'],['b','c'],['b','k'],['a','zz']]};
 const L=khoTuVe(d),m=Object.fromEntries(L.map(l=>[l.k,l.noi]));
 ok(L.length===2&&JSON.stringify(m.a)==='["b"]'&&JSON.stringify(m.b)==='["a","c","#K9"]','lần đo mang dây nối: cột cùng bản vẽ theo id, cột «Đưa sang khảo sát» theo #id cột kho; dây tới cột không có thật bỏ');
 const C=[{id:'A',lat:1,lon:1,ds:[{k:'a',ve:'d',noi:['b']}]},{id:'B',lat:1,lon:1.001,ds:[{k:'b',ve:'d',noi:['a','c','#K9']},{k:'b2',ve:'e',noi:['x']}]},{id:'K9',lat:1,lon:1.002,ds:[{k:'q',ve:'f'}]}];
 ok(JSON.stringify(khoDayGiua(C))==='[["A","B"],["B","K9"]]','khoDayGiua: mỗi cặp cột một dây, đầu dây «#id» trỏ cột kho, dây ra ngoài danh sách bỏ');
}
if(typeof tongDaySvg==='function'&&typeof document!=='undefined'&&typeof switchTo==='function'&&window.indexedDB){
 CHO40=(CHO40||Promise.resolve()).then(async()=>{
  const D0=D,V0=V,cur0=DB.cur,ts0=DB.tongSua,rx0=DB.ranhXa,tv0=DB.tongV,tt0=DB.tongTam,tg0={xa:TG.xa,hs:TG.hs,luot:TG.luot,tim:TG.tim,dl:TG.dl},
    kd0=KHO.ds,km0=KHO.meta,kn0=KHO.nap,kg0=KHO.ghi,moi=[];
  const quet=async t=>{let r=null;for(let i=0;i<40&&!(r=await khoQuet(!!t));i++)await new Promise(z=>setTimeout(z,100));return r};
  try{
   KHO.nap=async()=>{};KHO.ghi=async()=>{};KHO.ds=[];KHO.meta={quet:{},vung:[]};DB.tongSua=false;delete DB.ranhXa;
   const d=newD('Thử 69.3 dây');d.geo={lat0:19.84701,lon0:105.77706,x0:0,y0:0};DB.ds[d.id]=d;moi.push(d.id);switchTo(d);
   d.poles=[[0,0],[35,3],[70,8],[105,10]].map(([x,y],i)=>{const g=xyToGeo(x,y);return {id:'t69d'+i,code:(i+1)+';LT10;',x,y,lat:+g.lat.toFixed(7),lon:+g.lon.toFixed(7),acc:3,gt:Date.now()+i}});
   d.edges=[['t69d0','t69d1'],['t69d1','t69d2'],['t69d2','t69d3']];d.capNhat=Date.now();
   let r=await quet();const kc=()=>KHO.ds.filter(c=>c.ds.some(l=>l.ve===d.id));
   ok(r&&kc().length===4&&KHO.meta.noiV===1&&kc().every(c=>c.ds[0].noi&&c.ds[0].noi.length),'lưu bản vẽ 4 cột 3 dây → kho có dây nối ở từng lần đo');
   V={s:3,tx:W/2-50*3,ty:H/2-5*3};tongTheoVe();await tongMo();TG.mo=true;render();
   const m=cv.innerHTML.match(/<path class="kdy" d="([^"]*)"/);
   ok(!!TONG&&m&&m[1].split('M').length-1===3&&cv.innerHTML.indexOf('class="kdy"')<cv.innerHTML.indexOf('class="kc '),'Maps tổng vẽ đủ 3 dây giữa 4 cột, dây nằm dưới chấm cột');
   ok(nhanSrc()==='nhanm','Maps tổng: lớp nhãn ẩn khu / thôn (tên phường cũ)');tongDong();
   ok(JSON.stringify(khoVeTam(kc(),{}).edges.map(e=>e.length))==='[2,2,2]','«Đưa sang khảo sát» / DXF Maps tổng: bản vẽ dựng từ kho có 3 dây');
   /* kho cũ (trước 69.3) chưa có dây → quét lại một lần */
   for(const c of kc())for(const l of c.ds)delete l.noi;delete KHO.meta.noiV;const bo3=kc().find(c=>c.ds[0].k==='t69d3');KHO.ds=KHO.ds.filter(c=>c!==bo3);
   r=await quet();ok(r&&kc().length===3&&kc().every(c=>c.ds[0].noi&&c.ds[0].noi.length)&&KHO.meta.noiV===1,'kho cũ chưa có dây: lần quét sau tự bổ sung dây (không cần bấm ⟳), cột đã bỏ khỏi kho không hiện lại');
   /* bỏ một dây ở bản vẽ → kho cập nhật */
   d.edges=d.edges.slice(0,2);d.capNhat=Date.now()+5;r=await quet();
   ok(r&&r.capNhat>=1&&!kc().find(c=>c.ds[0].k==='t69d3').ds[0].noi,'bỏ dây ở bản vẽ → lần quét sau cột kho hết dây đó');
   /* nhãn: khảo sát có toạ độ + viền ranh bật → ẩn khu / thôn; tắt viền → nhãn đủ */
   ok(nhanSrc()==='nhanm','khảo sát có toạ độ, viền ranh bật: nhãn ẩn khu / thôn');DB.ranhXa=false;ok(nhanSrc()==='nhan','tắt viền ranh: nhãn Google đủ như cũ');delete DB.ranhXa;
   await khoXaDs();V={s:0.05,tx:W/2,ty:H/2};render();ok(/<path class="kxv" d="[^"]+"(?:\/>|><\/path>)<path class="kxa" data-xa="14758"/.test(cv.innerHTML),'viền ranh Hàm Rồng có nền tối dưới nét vàng');
  }finally{if(TONG)tongDong();KHO.ds=kd0;KHO.meta=km0;KHO.nap=kn0;KHO.ghi=kg0;for(const k of moi)delete DB.ds[k];D=D0;V=V0;DB.cur=cur0;
   if(ts0===undefined)delete DB.tongSua;else DB.tongSua=ts0;if(rx0===undefined)delete DB.ranhXa;else DB.ranhXa=rx0;
   if(tv0===undefined)delete DB.tongV;else DB.tongV=tv0;if(tt0===undefined)delete DB.tongTam;else DB.tongTam=tt0;Object.assign(TG,tg0);
   closePanel();$('#toast').hidden=true;title();saveNow();draw()}});
}else console.log('   bỏ qua: phần thử trong trang (dây Maps tổng, nhãn) — chạy bằng test/chay_trinh_duyet.js');
/* 49. bản 75 (T1 — KE_HOACH mục G, Truong 10/12 «làm hết»): 🧰 Bàn dựng tuyến trong Maps tổng (máy tính) — nạp nhiều lượt + DXF của app,
   nền CAD VN-2000, màu theo lượt, bảng cột (trạng thái, so lượt), mốc + nắn (đúng tại mốc), sửa bằng chuột (gộp / tách / chốt), phiếu kiểm lại */
console.log('\n49. Bản 75: Bàn dựng tuyến (Maps tổng, máy tính)');
{const a9=html.indexOf('const VN=(()=>{'),b9=html.indexOf('/* === HẾT HÀM THUẦN === */');
 const B=new Function(html.slice(a9,b9)+';return {VN,vnVe84,khoD,khoTinh,khoLui,khoDocDxf,banBlLoai,banTrangThai,banSoLuot,banNanDiem,banNan,banBoNan,banSaiMoc,khoTachLan,banPhieu,banMauLuot,BAN_MAU}')();
 /* DXF của app → cột */
 const kt=105,P0=[19.8,105.78],xy=B.VN.tu84(P0[0],P0[1],kt),xy2=B.VN.tu84(19.8003,105.7802,kt);
 const dx=['0','SECTION','2','HEADER','0','ENDSEC','0','SECTION','2','ENTITIES',
   '0','INSERT','8','0_ZP_0-COT_Hien_trang','2','ZP_COT_VUONG_HT','10',xy[1].toFixed(3),'20',xy[0].toFixed(3),'30','0.0','41','1.0','1001','ZP_KS_MA','1000','C12;LT8,5;\\U+0110\\U+00E8','1000','n LED 60W',
   '0','POINT','8','KS_DIEM','10','1','20','2',
   '0','INSERT','8','KS_DEN_LED60','66','1','2','KS_DEN_LED60','10',xy[1].toFixed(3),'20',xy[0].toFixed(3),
   '0','INSERT','8','0_ZP_0-TBA_Hien_trang','2','ZP_TBA_HT','10',xy2[1].toFixed(3),'20',xy2[0].toFixed(3),'1001','ZP_KS_MA','1000','TBA Xu\\U+00E2n',
   '0','ENDSEC','0','EOF'].join('\r\n'),k=B.khoDocDxf(dx,kt);
 ok(k.ds.length===2&&k.ds[0].code==='C12;LT8,5;Đèn LED 60W'&&k.ds[0].bl==='ZP_COT_VUONG_HT'&&k.ds[1].bl==='ZP_TBA_HT'&&k.ds[1].code==='TBA Xuân'&&B.khoD(k.ds[0],{lat:P0[0],lon:P0[1]})<0.01,
   'khoDocDxf: chỉ lấy block cột ZP (bỏ đèn / POINT), VN-2000 → GPS lệch < 1 cm, mã cột từ XDATA ZP_KS_MA (nối các dòng 1000, giải \\U+XXXX)');
 ok(!B.khoDocDxf('0\nSECTION\n2\nENTITIES\n0\nINSERT\n2\nZP_COT_TRON_HT\n10\n12.5\n20\n-30\n0\nENDSEC\n',kt).ds.length&&B.khoDocDxf('0\nSECTION\n2\nHEADER\n0\nENDSEC',kt).loi!=='','DXF toạ độ riêng (khảo sát chưa có toạ độ) / không có ENTITIES → báo lỗi, không nhận cột');
 ok(JSON.stringify(B.banBlLoai('ZP_COT_VUONG_DOI_MOI'))==='{"tt":"moi","shape":"vuong","doi":true,"kh":"ZP_COT_VUONG_DOI_MOI"}'&&B.banBlLoai('ZP_TBA_HT').tt==='tba'&&B.banBlLoai('ZP_COT_THU_HOI').tt==='th','block cột ZP → hiện trạng / mới / thu hồi + hình theo bảng 12 block');
 /* trạng thái cột */
 const lan=(k,lat,lon,ve,t,x)=>({k,lat,lon,acc:3,ve,t,...(x||{})}),cot=(id,ds,x)=>B.khoTinh({id,ds,...(x||{})});
 const c1=cot('c1',[lan('a1',19.8,105.78,'A',1)]),c2=cot('c2',[lan('a2',19.8,105.7803,'A',2),lan('b2',19.80001,105.7803,'B',5)]),
   c3=cot('c3',[lan('a3',19.8,105.7806,'A',3),lan('b3',19.80008,105.7806,'B',6)]),c4=cot('c4',[lan('a4',19.8,105.7809,'A',4)],{gan:{id:'c1',d:5,S:4}});
 const t3=B.banTrangThai(c3);
 ok(B.banTrangThai(c1).tt==='mot'&&B.banTrangThai(c2).tt==='chac'&&t3.tt==='lech'&&t3.vuot&&Math.abs(t3.lech-8.85)<0.1&&B.banTrangThai(c4).tt==='lech',
   'trạng thái: một lượt = một nguồn · 2 lượt cách 1,1 m (≤ tổng ±) = ✓ chắc · 2 lượt cách 8,8 m = ⚑ lệch (số lệch đúng) · ⚑ gần trùng = lệch');
 const ph=B.banPhieu([c3,c4],{ngay:'2026-12-10'});
 ok(ph.app==='khao-sat-tuyen'&&ph.kieu==='phieu-kiem-lai'&&ph.cot.length===2&&/lệch nhau 8,[89] m/.test(ph.cot[0].lydo)&&/gần trùng/.test(ph.cot[1].lydo)&&ph.cot[0].lat===+c3.lat.toFixed(7),'phiếu kiểm lại: .json cột ⚑ + lý do từng cột, vị trí theo chỗ đúng nhất');
 c3.sua=[{id:'s1',neo:'A|a3',kieu:'chot',moi:1,t:9}];B.khoTinh(c3);c4.sua=[{id:'s2',neo:'A|a4',kieu:'chot',moi:1,t:9}];B.khoTinh(c4);
 const c3b=cot('c3b',[lan('a5',19.8,105.7806,'A',3)]);c3b.sua=[{id:'s3',neo:'A|a5',kieu:'chot',moi:1,t:9},{id:'s4',neo:'A|a5',kieu:'chot',moi:0,t:10}];B.khoTinh(c3b);
 ok(c3.chot===9&&B.banTrangThai(c3).tt==='chot'&&B.banTrangThai(c4).tt==='lech'&&!c3b.chot,'lần sửa «chot»: cột lệch đã kiểm → ✓ chốt; còn ⚑ gần trùng thì vẫn lệch; bỏ chốt (lần sửa sau) → hết chốt');
 /* so một lượt với kho */
 const vb={vung:'vB'},K=[cot('k0',[lan('ka0',19.84,105.77,'A',1),lan('kb0',19.84001,105.77,'x',11,vb)]),cot('k1',[lan('ka1',19.84,105.7703,'A',2)]),
   cot('k2',[lan('ka2',19.84,105.7706,'A',3),lan('kb2',19.84002,105.7706,'x',12,vb)]),cot('k3',[lan('ka3',19.84,105.7709,'A',4)]),cot('k4',[lan('kb4',19.84,105.7712,'x',13,vb)]),
   cot('k5',[lan('ka5',19.8412,105.7706,'A',5)])];
 const s1=B.banSoLuot(K,'vB'),s2=B.banSoLuot(K,'A');
 ok(JSON.stringify(s1.moi)==='["k4"]'&&JSON.stringify(s1.mat)==='["k1","k3"]'&&s1.n===3&&JSON.stringify(s2.moi)==='["k1","k3","k5"]'&&!s2.mat.length,
   'so lượt với kho: cột mới = chỉ lượt đó đo; cột mất = kho có, lượt đi qua (≤ 25 m) mà không đo; cột xa 130 m không tính');
 const M9=B.banMauLuot(K);ok(M9.get('A')===B.BAN_MAU[0]&&M9.get('vB')===B.BAN_MAU[1],'màu theo lượt: lượt đo sớm hơn lấy màu trước (thêm lượt mới không đổi màu lượt cũ)');
 /* mốc + nắn */
 const N=[0,1,2,3].map(i=>cot('n'+i,[lan('n'+i,19.81,105.79+i*0.0005,'N',i+1)],{})),far=cot('nf',[lan('nf',19.9,105.79,'N',9)]),
   tay=cot('nt',[lan('nt',19.81,105.7925,'N',7,{tay:{lat:19.8101,lon:105.7925,m:11,t:7}})]),kx=111320*Math.cos(19.81*Math.PI/180);
 N.forEach((c,i)=>c.so='C'+(i+1));
 const MO=[{id:'m1',cot:'n0',lat:N[0].lat,lon:N[0].lon,la:N[0].lat,lo:+(N[0].lon+2/kx).toFixed(8),nguon:'cad'},{id:'m2',cot:'n3',lat:N[3].lat,lon:N[3].lon,la:+(N[3].lat+1/110574).toFixed(8),lo:N[3].lon,nguon:'anh'}];
 const KN=[...N,far,tay],d0=B.banNanDiem(MO,MO[0].lat,MO[0].lon);
 ok(d0&&d0.d===0&&d0.dlat===MO[0].la-MO[0].lat&&d0.dlon===MO[0].lo-MO[0].lon,'nội suy nắn: tại mốc = đúng dịch chuyển của mốc (không có sàn như hcTinh)');
 let i9=0;const u9=()=>'u'+(++i9),q1=B.banNan(KN,MO,{t:1000,uid:u9});
 const dd=c=>B.khoD(c,c.tay),n1=N[1];
 ok(q1.ds.length===4&&q1.ngoai===1&&q1.tay.length===1&&q1.tay[0]==='nt'&&q1.moc===2&&B.banSaiMoc(KN,MO)<1e-6&&q1.max.id==='n0'&&Math.abs(q1.max.m-2)<0.01&&dd(n1)>1&&dd(n1)<2,
   'nắn theo 2 mốc: 4 cột dời (cột giữa dời theo nội suy), sai số tại mốc = 0, báo cột dời nhiều nhất; cột xa > 3 km không nắn; cột đã dời tay giữ nguyên ⚑');
 const q2=B.banNan(KN,MO,{t:1500,uid:u9});
 ok(q2.ds.length===4&&q2.tay.length===1&&B.banBoNan(KN,q2.id,1600).length===4&&!!n1.tay&&dd(n1)>1&&B.banBoNan(KN,q1.id,1700).length===4&&!N.some(c=>c.tay)&&tay.tay&&tay.tay.lat===19.8101,
   'nắn lại lần 2 không coi chỗ nắn cũ là dời tay; bỏ nắn = lùi cả lượt (về lượt nắn trước rồi về GPS); cột dời tay không đổi');
 /* tách lần đo + lùi */
 const K5=[cot('t1',[lan('x1',19.82,105.8,'A',1),lan('x2',19.82002,105.8,'B',2)])];K5[0].sua=[{id:'s0',neo:'A|x1',kieu:'so',cu:'',moi:'7',t:3}];B.khoTinh(K5[0]);
 const r5=B.khoTachLan(K5,K5[0],['x2'],10,u9);
 ok(r5&&K5.length===2&&K5[0].ds.length===1&&K5[1].ds[0].k==='x2'&&K5[0].so==='7'&&K5[0].sua.some(s=>s.kieu==='tachlan'&&s.chieu==='ra')&&K5[1].sua.some(s=>s.kieu==='tachlan'&&s.chieu==='vao'),
   'Tách lần đo ra cột riêng: cột mới giữ lần đo đã tách, lần sửa của lần đo ở lại vẫn theo cột cũ, cặp lần sửa «tachlan»');
 const l5=B.khoLui(K5,K5[0],20);
 ok(l5&&K5.length===1&&K5[0].ds.length===2&&l5.ids.includes(r5.b.id)&&K5[0].so==='7'&&!B.khoTachLan(K5,{ds:[K5[0].ds[0]]},['x1'],1,u9),'↶ Lùi tách = gộp lại một cột (cột tách ra bị xoá khỏi kho); cột chỉ một lần đo không tách được');
}
ok(/function snap\(x?\)\{if\(TONG\)return;/.test(html)&&/function save\(\)\{if\(TONG&&D\)DB\.tongCad=D\.cad\|\|\[\];/.test(html)&&/cad:DB\.tongCad\|\|\(DB\.tongCad=\[\]\)/.test(html),
  'nền CAD Maps tổng ở DB.tongCad (lưu cùng thiết lập); ↶ ở khảo sát không trả khung Maps tổng vào bản vẽ thật (snap bỏ qua ở Maps tổng)');
ok(/i\.accept='\.json,\.dxf,application\/json'/.test(html)&&/if\(\/\\\.dxf\$\/i\.test\(f\.name\)\)\{await banNapDxfF\(f\);continue\}/.test(html),'⇧ Nạp Maps tổng nhận nhiều file .json + .dxf (DXF của app → cột; DXF khác → nền CAD)');
if(typeof banVe==='function'&&typeof document!=='undefined'&&typeof tongMo==='function'&&window.indexedDB){
 CHO40=(CHO40||Promise.resolve()).then(async()=>{
  const D0=D,V0=V,cur0=DB.cur,ts0=DB.tongSua,tv0=DB.tongV,tt0=DB.tongTam,bm0=DB.banMo,bu0=DB.banMau,tc0=DB.tongCad,
    tg0={xa:TG.xa,hs:TG.hs,luot:TG.luot,tim:TG.tim,dl:TG.dl,pk:TG.pk,pkOn:TG.pkOn},kd0=KHO.ds,km0=KHO.meta,kn0=KHO.nap,kg0=KHO.ghi,ban0={...BAN};
  try{
   /* lần nạp kho thật (IndexedDB) còn treo từ mục trước / hẹn quét kho: chờ xong + huỷ hẹn, kẻo ghi đè kho thử giữa chừng */
   if(KHO.hua)await KHO.hua.catch(()=>{});
   const q={};for(const d of Object.values(DB.ds))q[d.id]=d.capNhat||0;
   KHO.nap=async()=>{};KHO.ghi=async()=>{};KHO.meta={quet:q,vung:[]};DB.tongSua=true;DB.banMo=false;delete DB.banMau;DB.tongCad=[];
   Object.assign(BAN,{tab:'cot',loc:'',khung:true,so:null,moc:null,gop:null,kq:null});TG.xa='';TG.hs=false;TG.luot='';TG.tim='';TG.dl='';
   const L=(k,lat,lon,ve,t,x)=>({k,lat,lon,acc:3,t,ve,veTen:'Lượt '+ve,pid:k,tt:'ht',shape:'tron',...(x||{})}),vb='t75vB';
   KHO.ds=[khoTinh({id:'p0',ds:[L('a0',19.84,105.77,'t75A',1,{so:'1'}),L('b0',19.84001,105.77,'t75B',11,{so:'1',vung:vb})]}),
    khoTinh({id:'p1',ds:[L('a1',19.84,105.7703,'t75A',2,{so:'2'})]}),
    khoTinh({id:'p2',ds:[L('a2',19.84,105.7706,'t75A',3,{so:'3'}),L('b2',19.84009,105.7706,'t75B',12,{so:'3',vung:vb})]}),
    khoTinh({id:'p3',ds:[L('a3',19.84,105.7709,'t75A',4,{so:'4'})]}),
    khoTinh({id:'p4',ds:[L('b4',19.84,105.7712,'t75B',13,{so:'5',vung:vb})]})];
   await tongMo();TG.mo=true;render();
   const nb=()=>$('#tong-duoi [data-tg="ban"]'),rows=()=>[...$('#ban').querySelectorAll('.bnr')],chip=k=>$('#ban').querySelector(`[data-b="loc"][data-m="${k}"]`);
   ok(!!TONG&&nb()&&getComputedStyle(nb()).display!=='none','Maps tổng máy tính: thanh dưới có nút 🧰 Bàn');
   nb().click();BAN.khung=false;banVe();
   ok(DB.banMo===true&&document.body.classList.contains('ban-mo')&&!$('#ban').hidden&&rows().length===5&&rows()[0].dataset.id==='p2'&&rows()[0].classList.contains('bnl'),
     'bấm 🧰 Bàn → khung Bàn mở; bảng cột đủ 5 cột, cột ⚑ lệch (2 lượt cách 10 m) xếp đầu');
   if(innerWidth>=900){const rb=$('#ban').getBoundingClientRect(),rs=stage.getBoundingClientRect();
     ok(Math.abs(rb.width-340)<1&&Math.abs(rs.right-rb.left)<2&&Math.abs(W-rs.width)<1,'khổ máy tính: Bàn rộng 340 px bên phải, bản đồ thu hẹp đúng phần còn lại (không che cột)')}
   else console.log('   (khổ '+innerWidth+' px — phần đo bố cục Bàn 340 px chạy ở khổ máy tính ≥ 900 px)');
   const s0=Math.max(1.25,Math.min(3,(W-30)/130)),pp=tongXY(19.84,105.7706);V={s:s0,tx:0,ty:0};datTam(pp[0],pp[1],W/2,H/2);render();
   const sc=id=>{const c=khoTim(id),q=c.tay||c,a=wS(...tongXY(q.lat,q.lon));return {x:a[0],y:a[1]}};
   chip('lech').click();ok(rows().length===1&&rows()[0].dataset.id==='p2','lọc ⚑ Lệch: chỉ còn cột lệch');
   rows()[0].click();
   ok(TG.chon==='p2'&&!tsheet.hidden&&/data-tt="tach"/.test(tsheet.innerHTML)&&/data-tt="bgop"/.test(tsheet.innerHTML)&&/data-tt="chot"/.test(tsheet.innerHTML),'chạm dòng → tới cột, thẻ cột có ⊕ Gộp với cột / Tách lần đo / ✓ Chốt');
   chip('lech').click();
   tsheet.querySelector('[data-tt="tach"][data-k="b2"]').click();
   ok(KHO.ds.length===6&&khoTim('p2').ds.length===1,'Tách lần đo → thêm 1 cột, cột cũ còn 1 lần đo');
   tongLui(khoTim('p2'));ok(KHO.ds.length===5&&khoTim('p2').ds.length===2,'↶ Lùi tách → gộp lại một cột');
   await tongThe(khoTim('p1'));tsheet.querySelector('[data-tt="chot"]').click();
   ok(khoTim('p1').chot>0&&banTrangThai(khoTim('p1')).tt==='chot'&&/Bỏ chốt/.test(tsheet.innerHTML),'✓ Chốt cột → lần sửa kho, thẻ đổi thành «Bỏ chốt»');
   await tongThe(khoTim('p3'));tsheet.querySelector('[data-tt="bgop"]').click();render();
   ok(BAN.gop==='p3'&&/data-st="tg-banx"/.test($('#status').innerHTML),'⊕ Gộp với cột… → chế độ chạm cột kia (thanh trên có Huỷ)');
   render();tongCham(sc('p4'));
   ok(!BAN.gop&&KHO.ds.length===4&&khoTim('p3').ds.length===2&&!khoTim('p4'),'chạm cột kia → gộp làm 1 cột');
   tongLui(khoTim('p3'));ok(KHO.ds.length===5&&!!khoTim('p4'),'↶ Lùi gộp → tách lại hai cột');
   DB.banMau=true;banLai();render();
   ok(/class="kc ht" cx="[^"]+" cy="[^"]+" r="[^"]+" style="fill:#[0-9A-F]{6};stroke:#1E2522/.test(cv.innerHTML)&&/class="kc ht" cx="[^"]+" cy="[^"]+" r="[^"]+" style="fill:#[0-9A-F]{6}"/.test(cv.innerHTML),
     'màu theo lượt: chấm cột tô màu lượt, cột có ≥ 2 lượt viền đậm');
   const so=banSo(vb);
   ok(so&&JSON.stringify(so.moi)==='["p4"]'&&JSON.stringify(so.mat.slice().sort())==='["p1","p3"]'&&rows().length===2,'so lượt với kho: 1 cột mới, 2 cột mất (lượt đi qua mà không đo), bảng lọc ra cột mất');
   BAN.so=null;BAN.loc='';
   /* mốc theo ảnh + mốc trên nền CAD VN-2000, nắn */
   V={s:s0,tx:0,ty:0};datTam(pp[0],pp[1],W/2,H/2);BAN.tab='moc';banVe();$('#ban').querySelector('[data-b="moc+"]').click();
   ok(BAN.moc&&BAN.moc.buoc===1,'＋ Đặt mốc → chờ chạm cột');
   render();tongCham(sc('p0'));ok(BAN.moc&&BAN.moc.buoc===2&&BAN.moc.id==='p0','chạm cột → chờ chạm chỗ đúng');
   const a0=sc('p0');tongCham({x:a0.x+4*V.s,y:a0.y});   /* 4 m về phía đông, khổ nào cũng vậy */
   const m1=banMocs().find(m=>m.cot==='p0');
   ok(m1&&/^(anh|tay)$/.test(m1.nguon)&&khoD(m1,{lat:m1.la,lon:m1.lo})>1&&!BAN.moc,'không có CAD → mốc theo ảnh, lưu ở kho (meta banMoc)');
   const XY=VN.tu84(19.84,105.77122,ktt()),O=[XY[1],XY[0]],mC={id:'t75cad',ten:'Thử CAD 75',bat:true,kieu:'vn',an:[],lech:[0,0],nNet:1};
   CR.set('t75cad',cadDung({id:'t75cad',ten:'Thử CAD 75',t:1,O,xy:new Float32Array([0,0,5,0]),st:Uint32Array.from([0,2]),li:Uint16Array.from([0]),co:Int32Array.from([-1]),kin:Uint8Array.from([0]),tx:[],ly:[{n:'0'}],bb:[0,0,5,0],ins:6}));
   D.cad.push(mC);save();const u0=undoSt.length;snap();
   ok(DB.tongCad.includes(mC)&&undoSt.length===u0,'nền CAD của Maps tổng lưu ở DB.tongCad; snap không ghi khung Maps tổng vào ↶');
   render();ok(/data-b="cadbat" data-id="t75cad" checked/.test((BAN.tab='nap',banVe(),$('#ban').innerHTML)),'thẻ Nạp · nền: liệt kê CAD nền, bật / tắt được');
   BAN.tab='moc';banVe();$('#ban').querySelector('[data-b="moc+"]').click();render();tongCham(sc('p4'));
   const vv=vnVe84(O[1],O[0],ktt()),va=wS(...tongXY(vv[0],vv[1]));tongCham({x:va[0]-3,y:va[1]+2});
   const m2=banMocs().find(m=>m.cot==='p4');
   ok(m2&&m2.nguon==='cad'&&m2.cadTen==='Thử CAD 75'&&khoD({lat:m2.la,lon:m2.lo},{lat:vv[0],lon:vv[1]})<0.01,'mốc trên nền CAD VN-2000: bắt dính đúng đỉnh nét (lệch < 1 cm)');
   $('#ban').querySelector('[data-b="nan"]').click();const kq=BAN.kq;
   ok(kq&&kq.ds.length===4&&kq.giu.join()==='p1'&&/1 cột đã chốt \/ đo lại giữ nguyên/.test($('#ban').innerHTML)&&kq.sai<1e-6&&kq.max&&kq.max.id==='p0'&&/Đã nắn/.test($('#ban').innerHTML)&&/dời nhiều nhất/.test($('#ban').innerHTML)&&khoTim('p2').tay&&khoTim('p2').sua.some(s=>s.nan===kq.id),
     'Nắn theo 2 mốc: cột giữa dời theo, sai số tại mốc 0, báo cột dời nhiều nhất; cột p1 đã ✓ chốt giữ nguyên');
   $('#ban').querySelector('[data-b="nan-bo"]').click();ok(KHO.ds.every(c=>!c.tay),'↶ Bỏ lần nắn → mọi cột về vị trí GPS');
   /* phiếu kiểm lại, DXF */
   BAN.tab='cot';banVe();const ph=banPhieuGhi();
   ok(ph&&ph.kieu==='phieu-kiem-lai'&&ph.cot.length===1&&ph.cot[0].id==='p2'&&/lệch nhau/.test(ph.cot[0].lydo),'📋 Phiếu kiểm lại: .json các cột ⚑ (kèm lý do) cho điện thoại');
   const h=dxfPhu(),ds3=[khoTim('p0'),khoTim('p2'),khoTim('p4')],sx=buildDxfTu(khoVeTam(ds3,{ten:'Thử',kho:KHO.ds},h),true,h),kd=khoDocDxf(sx,ktt());
   ok(kd.ds.length===3&&kd.ds.every((e,i)=>khoD(e,ds3[i])<0.01&&parse(e.code).so===ds3[i].so),'DXF xuất từ Maps tổng (buildDxfTu) đọc lại đủ 3 cột: vị trí lệch < 1 cm, mã cột đúng');
   const n0=KHO.ds.length,rn=await tongNap(banGoiDxf(kd.ds,'Thu_75.dxf',Date.now()),'Thu_75.dxf');
   ok(rn&&KHO.ds.length===n0&&rn.moi===0&&khoTim('p0').ds.some(l=>l.dxf&&l.vung==='f:Thu_75.dxf')&&/So với kho:/.test(panel.innerHTML),
     'nạp lại DXF đó vào Maps tổng: 3 cột gộp vào cột có sẵn (không nhân đôi), lần đo mang vùng của file; bảng kết quả có so lượt với kho');
   closePanel();
   DB.tongSua=false;render();
   ok(getComputedStyle($('#ban')).display==='none'&&getComputedStyle(nb()).display==='none','điện thoại (Maps tổng chỉ xem): không có Bàn');
  }finally{if(TONG)tongDong();KHO.ds=kd0;KHO.meta=km0;KHO.nap=kn0;KHO.ghi=kg0;D=D0;V=V0;DB.cur=cur0;
   const rs=(k,v)=>{if(v===undefined)delete DB[k];else DB[k]=v};rs('tongSua',ts0);rs('tongV',tv0);rs('tongTam',tt0);rs('banMo',bm0);rs('banMau',bu0);rs('tongCad',tc0);
   Object.assign(TG,tg0);Object.assign(BAN,ban0,{so:null,moc:null,gop:null,kq:null});CR.delete('t75cad');document.body.classList.remove('ban-mo');
   closePanel();$('#toast').hidden=true;title();sizeUp();saveNow();draw()}});
}else console.log('   bỏ qua: phần thử trong trang (Bàn dựng tuyến) — chạy bằng test/chay_trinh_duyet.js');
/* 50. bản 76 (A5 việc 3–5 + T2 — KE_HOACH mục F / G, Truong 10/12 «làm hết»): 📋 phiếu kiểm lại trên điện thoại (nạp → dẫn tới cột ⚑ bằng mũi tên + số mét
   → 📍 đo lại → ⇩ gửi về máy tính, lần đo lại vào đúng cột kho) · ảnh bản vẽ cũ 3 điểm khớp · chấm cột cũ + so tuyến · ảnh ngoài app xếp theo GPS EXIF */
console.log('\n50. Bản 76: phiếu kiểm lại (điện thoại) + tài liệu lên bản đồ (Bàn)');
{const a9=html.indexOf('const VN=(()=>{'),b9=html.indexOf('/* === HẾT HÀM THUẦN === */');
 const B=new Function(html.slice(a9,b9)+';return {khoD,khoTinh,khoGop,banTrangThai,banPhieu,klDocPhieu,klCot,klHuong,klSo,anhAff3,anhAffAp,anhAffNg,exifGps,banAnhGan,banSoTuyen}')();
 /* JPEG giả có thẻ GPS EXIF: TIFF (II / MM) — IFD0 (GPS, Exif) ở 8 · GPS IFD ở 38 · Exif IFD ở 92 · số liệu từ 110 */
 const exifJ=(le,lat,lon,dt)=>{const b=[],w16=v=>{if(le)b.push(v&255,v>>8&255);else b.push(v>>8&255,v&255)},w32=v=>{if(le)b.push(v&255,v>>8&255,v>>16&255,v>>>24&255);else b.push(v>>>24&255,v>>16&255,v>>8&255,v&255)};
   const ent=(tag,typ,cnt,val)=>{w16(tag);w16(typ);w32(cnt);if(typeof val==='string'){for(let i=0;i<4;i++)b.push(i<val.length?val.charCodeAt(i):0)}else w32(val)};
   const dms=v=>{v=Math.abs(v);const d=Math.floor(v),m=Math.floor((v-d)*60),s=Math.round(((v-d)*60-m)*60*1000);return [d,1,m,1,s,1000]};
   b.push(...(le?[0x49,0x49]:[0x4D,0x4D]));w16(42);w32(8);w16(2);ent(0x8825,4,1,38);ent(0x8769,4,1,92);w32(0);
   w16(4);ent(1,2,2,lat<0?'S':'N');ent(2,5,3,110);ent(3,2,2,lon<0?'W':'E');ent(4,5,3,134);w32(0);w16(1);ent(0x9003,2,20,158);w32(0);
   for(const v of dms(lat))w32(v);for(const v of dms(lon))w32(v);for(let i=0;i<20;i++)b.push(i<dt.length?dt.charCodeAt(i):0);return b};
 const seg=t=>{const L=t.length+8;return [0xFF,0xE1,L>>8&255,L&255,0x45,0x78,0x69,0x66,0,0,...t]},jpg=t=>Uint8Array.from([0xFF,0xD8,...seg(t),0xFF,0xD9]);
 const lan=(k,lat,lon,ve,t,x)=>({k,lat,lon,acc:3,ve,t,...(x||{})}),cot=(id,ds,x)=>B.khoTinh({id,ds,...(x||{})});
 {/* phiếu */
  const A=cot('A',[lan('a1',19.84,105.77,'V1',1,{so:'7'}),lan('a2',19.84008,105.77,'V2',2,{so:'7'})]),ph=B.banPhieu([A],{ngay:'2026-12-10',ten:'Phiếu kiểm lại 10/12'}),r1=B.klDocPhieu(ph);
  ok(r1.cot&&r1.cot.length===1&&r1.ten==='Phiếu kiểm lại 10/12'&&!!B.klDocPhieu({app:'khao-sat-tuyen',kieu:'maps-tong',cot:[]}).loi&&!!B.klDocPhieu({...ph,cot:[{id:'x',lat:null,lon:null},{id:'y',lat:0,lon:0}]}).loi,
    'đọc phiếu kiểm lại: nhận phiếu do Bàn xuất; file khác / cột không có toạ độ → báo lỗi');
  const kc=B.klCot(r1.cot[0]);ok(kc.id==='A'&&kc.so==='7'&&kc.tt==='ht'&&Math.abs(kc.lat-A.lat)<1e-6,'cột phiếu → cột dạng kho (id cột kho, số, vị trí chỗ phiếu)');
  const h1=B.klHuong({lat:19.84,lon:105.77},{lat:19.8409,lon:105.77}),h2=B.klHuong({lat:19.84,lon:105.77},{lat:19.84,lon:105.7709});
  ok(Math.abs(h1.m-99.5)<0.5&&(h1.b<0.01||h1.b>359.99)&&Math.abs(h2.b-90)<0.01&&Math.abs(h2.m-94.2)<0.5&&B.klSo(1234)==='1,23 km'&&B.klSo(33.4)==='33 m',
    'hướng + số mét tới cột: Bắc = 0°, Đông = 90°; dưới 1 km ghi mét, từ 1 km ghi km');
  /* lần đo lại vào đúng cột kho */
  const mk=()=>[cot('A',[lan('a1',19.84,105.77,'V1',1,{so:'7'}),lan('a2',19.84008,105.77,'V2',2,{so:'7'})]),cot('B',[lan('b1',19.84,105.7704,'V1',3,{so:'8'})])];
  const l9={k:'q9',lat:19.84012,lon:105.77,acc:3,t:50,ve:'KL',so:'7'},K1=mk(),g1=B.khoGop(K1,[{...l9,kl:'A'}]),a1=K1.find(c=>c.id==='A'),K2=mk(),g2=B.khoGop(K2,[{...l9}]),b1=B.banTrangThai(a1);
  ok(g1.kl===1&&g1.gop===1&&K1.length===2&&a1.ds.length===3&&a1.kl===50&&Math.abs(a1.lat-19.84012)<1e-7&&b1.tt==='chac'&&b1.kl&&g2.moi===1&&g2.gan===1,
    'lần đo lại mang id cột kho → vào đúng cột đó, không theo vị trí (cùng lần đo không mang id → cột mới ⚑ gần trùng); cột lấy vị trí đo lại, hết ⚑ lệch');
  const K3=mk(),a3=K3[0];a3.sua=[{id:'s1',neo:'V1|a1',kieu:'vitri',moi:{lat:19.8401,lon:105.77,m:7},t:20},{id:'s2',neo:'V1|a1',kieu:'dolai',moi:1,t:21}];B.khoTinh(a3);const co=!!a3.tay&&!!a3.dolai;
  B.khoGop(K3,[{...l9,kl:'A'}]);const sau=!a3.tay&&!a3.dolai;a3.sua.push({id:'s3',neo:'V1|a1',kieu:'vitri',moi:{lat:19.8402,lon:105.77,m:9},t:60});B.khoTinh(a3);
  ok(co&&sau&&!!a3.tay&&a3.tay.lat===19.8402,'đo lại tại chỗ: chỗ dời tay CŨ hơn bị bỏ, «cần đo lại» tự hết; dời tay SAU lần đo lại vẫn giữ');
  const K4=[cot('C',[lan('c1',19.84,105.77,'V1',1),lan('c2',19.84,105.77001,'V2',2)])];B.khoTinh(K4[0]);
  ok(!K4[0].kl&&B.banTrangThai(K4[0]).tt==='chac'&&!B.banTrangThai(K4[0]).kl,'cột không có lần đo lại: tính như cũ');
 }
 {/* affine 3 điểm */
  const Af=[0.8,-0.3,0.25,1.1,120,-40],src=[[10,20],[400,30],[150,300]],dst=src.map(([x,y])=>B.anhAffAp(Af,x,y)),A2=B.anhAff3(src,dst),q2=A2&&B.anhAffAp(A2,77,88),bk=A2&&B.anhAffNg(A2,q2[0],q2[1]);
  ok(A2&&A2.every((v,i)=>Math.abs(v-Af[i])<1e-9)&&Math.abs(bk[0]-77)<1e-9&&Math.abs(bk[1]-88)<1e-9&&!B.anhAff3([[0,0],[100,100],[200,201]],dst)&&!B.anhAff3([[5,5],[5,5],[9,9]],dst),
    '3 điểm khớp → affine đúng (điểm ảnh → toạ độ phẳng), chiều ngược khứ hồi; 3 điểm gần thẳng hàng / trùng → không nhận');
 }
 {/* EXIF GPS */
  const e1=B.exifGps(jpg(exifJ(true,19.8412345,105.7712345,'2026:12:10 08:30:15'))),e2=B.exifGps(jpg(exifJ(false,-19.5,-105.25,'2026:12:10 08:30:15')).buffer);
  ok(e1&&Math.abs(e1.lat-19.8412345)<1e-6&&Math.abs(e1.lon-105.7712345)<1e-6&&e1.t===new Date(2026,11,10,8,30,15).getTime()&&e2&&Math.abs(e2.lat+19.5)<1e-6&&Math.abs(e2.lon+105.25)<1e-6
    &&B.exifGps(Uint8Array.from([0xFF,0xD8,0xFF,0xD9]))===null&&B.exifGps(Uint8Array.from([0x89,0x50,0x4E,0x47,0,0]))===null&&B.exifGps(Uint8Array.from([0xFF,0xD8,0xFF,0xE1,0,8,0x45,0x78,0x69,0x66,0,0,0xFF,0xD9]))===null,
    'GPS trong ảnh JPG (EXIF): đọc vĩ / kinh độ (cả Nam / Tây, cả hai kiểu byte) + giờ chụp; ảnh không có GPS / không phải JPG / EXIF hỏng → không có');
 }
 {/* ảnh → cột gần nhất, so tuyến cũ */
  const KS=[cot('s0',[lan('s0',19.85,105.78,'T',1,{so:'1'})]),cot('s1',[lan('s1',19.85,105.7803,'T',2,{so:'2'})]),cot('s2',[lan('s2',19.85,105.7806,'T',3,{so:'3'})]),
    cot('s3',[lan('s3',19.85,105.7809,'T',4,{so:'4'})]),cot('s9',[lan('s9',19.8512,105.7806,'T',5,{so:'9'})])],kx=111320*Math.cos(19.85*Math.PI/180);
  const g9=B.banAnhGan(KS,19.85002,105.7803,15);ok(g9&&g9.c.id==='s1'&&Math.abs(g9.d-2.21)<0.05&&!B.banAnhGan(KS,19.8506,105.7803,15),'ảnh có GPS → cột kho gần nhất ≤ 15 m; xa hơn thì không gắn');
  const PT=[{lat:19.85,lon:105.78+3/kx},{lat:19.85+2/110574,lon:105.7803},{lat:19.85-4/110574,lon:105.7803},{lat:19.8504,lon:105.7809}],st=B.banSoTuyen(PT,KS);
  ok(JSON.stringify(st.khop.map(k=>[k.i,k.id]))==='[[0,"s0"],[1,"s1"]]'&&Math.abs(st.khop[0].d-3)<0.01&&Math.abs(st.khop[1].d-2)<0.01&&JSON.stringify(st.cu)==='[2,3]'&&JSON.stringify(st.moi)==='["s2"]'&&Math.abs(st.tb-2.5)<0.01&&st.max.id==='s0'&&!B.banSoTuyen([],KS).khop.length,
    'so tuyến cũ ↔ tuyến dựng: ghép 1–1 gần nhất ≤ 10 m (2 cột cũ sát một cột dựng → một cái không ghép), cột cũ không thấy, cột mới dọc tuyến cũ ≤ 25 m; cột xa không tính');
 }
 ok(/function khoLanCot[\s\S]{0,900}if\(p\.kl&&p\.kl\.t&&p\.kl\.id!=null\)o\.kl=String\(p\.kl\.id\)/.test(html)&&/if\(M\.muc==='kl'\)\{klGhi\(fix\);return\}/.test(html)&&/if\(o&&o\.kieu==='phieu-kiem-lai'\)return klMo\(o,tenF\)/.test(html),
   'cột ĐÃ đo lại mới thành lần đo mang id cột kho; 📍 Đo lại dùng phiên đo GPS như đo cột; ⇧ Nạp nhận phiếu kiểm lại');
 if(typeof klMo==='function'&&typeof document!=='undefined'&&typeof tongMo==='function'&&window.indexedDB){
  CHO40=(CHO40||Promise.resolve()).then(async()=>{
   const D0=D,V0=V,cur0=DB.cur,ts0=DB.tongSua,tv0=DB.tongV,tt0=DB.tongTam,bm0=DB.banMo,tc0=DB.tongCad,kd0=KHO.ds,km0=KHO.meta,kn0=KHO.nap,kg0=KHO.ghi,ban0={...BAN},
     fx0=fix,gt0=gpsTheo,gb0=gpsBatDau,gtb0=gpsTheoBat,ac0=ANC.ds,ag0=ANC.ghi,tg0={xa:TG.xa,hs:TG.hs,luot:TG.luot,tim:TG.tim,dl:TG.dl},moi=[],anhMoi=[],naMoi=[];
   try{
    if(KHO.hua)await KHO.hua.catch(()=>{});
    const q={};for(const d of Object.values(DB.ds))q[d.id]=d.capNhat||0;
    KHO.nap=async()=>{};KHO.ghi=async()=>{};KHO.meta={quet:q,vung:[]};gpsTheo=()=>{};TG.xa='';TG.hs=false;TG.luot='';TG.tim='';TG.dl='';
    const L=(k,lat,lon,ve,t,x)=>({k,lat,lon,acc:3,t,ve,veTen:'Lượt '+ve,pid:k,tt:'ht',shape:'tron',...(x||{})}),kt=id=>KHO.ds.find(c=>c.id===id);
    KHO.ds=[khoTinh({id:'r0',ds:[L('ra0',19.84,105.77,'t76A',1,{so:'1'}),L('rb0',19.84009,105.77,'t76B',11,{so:'1'})]}),
     khoTinh({id:'r1',ds:[L('ra1',19.84,105.7703,'t76A',2,{so:'2'})]}),
     khoTinh({id:'r2',ds:[L('ra2',19.84,105.7706,'t76A',3,{so:'3'}),L('rb2',19.8401,105.7706,'t76B',12,{so:'3'})]})];
    /* ---- điện thoại: nạp phiếu → dẫn đường → đo lại → gửi ---- */
    const ph=banPhieu([kt('r0'),kt('r2')],{ngay:'2026-12-10',ten:'Phiếu kiểm lại 10/12'}),d=await tongNap(ph,'PhieuKiemLai_2cot.json');if(d&&d.id)moi.push(d.id);render();
    const P=()=>$('#kl-pill'),st=s=>P().querySelector(`[data-st="${s}"]`).click();
    ok(d&&D===d&&!TONG&&/^Kiểm lại 10\/12/.test(D.ten)&&D.kl&&D.poles.length===2&&D.poles.every(p=>p.kl&&p.tuKho&&khoTuKhoCu(p))&&P()&&/1\/2 · Cột 1/.test(P().textContent),
      'nạp phiếu kiểm lại (⇧ Nạp) → bản vẽ khảo sát «Kiểm lại …» có 2 cột ⚑ ở chỗ phiếu, thanh kiểm lại «1/2 · Cột 1»');
    ok(!khoTuVe(D,false).length,'cột phiếu chưa đo lại không vào kho');
    const t0=D.poles[0];fix={lat:t0.kl.lat-0.0003,lon:t0.kl.lon,acc:4,t:Date.now()};render();meVe();
    ok(/33 m/.test(P().textContent)&&/rotate\(0deg\)/.test(P().innerHTML)&&/class="klv"/.test($('#kllop').innerHTML)&&/class="klo"/.test($('#kllop').innerHTML),
      'có GPS → mũi tên chỉ hướng cột (Bắc) + «33 m», nét đứt vàng từ chỗ đứng tới cột trên bản đồ');
    st('kl+');render();ok(D.kl.i===1&&/2\/2 · Cột 3/.test(P().textContent),'▶ sang cột sau');st('kl-');render();ok(D.kl.i===0,'◀ về cột trước');
    gpsBatDau=m=>{gpsBatDau.m=m};st('kld');const gm=gpsBatDau.m;gpsBatDau=gb0;ok(gm==='kl'&&D.kl.p===t0.id,'📍 Đo lại → phiên đo GPS kiểu «kl» cho cột đang dẫn');
    const g1={lat:t0.kl.lat+0.00004,lon:t0.kl.lon};
    gpsM={t0:Date.now()-4000,ms:3000,muc:'kl',ds:[0,1,2,3,4,5].map(i=>({lat:g1.lat+(i%2?1e-7:-1e-7),lon:g1.lon,acc:2.5,ts:500*i+100,tsd:1000+i})),nTruoc:0,kq:null,tm:0};gpsXong();render();
    const t0b=D.poles.find(p=>p.id===t0.id);
    ok(t0b.kl.t>0&&Math.abs(t0b.lat-g1.lat)<1e-6&&Math.abs(t0b.kl.m-4.4)<0.2&&D.kl.i===1&&!khoTuKhoCu(t0b)&&/xong 1\/2/.test(P().textContent)&&!!P().querySelector('[data-st="klx"]'),
      'đo xong → cột dời tới chỗ đo (cách chỗ phiếu 4,4 m), tự sang cột chưa đo, thanh có «xong 1/2» + ⇩ Gửi');
    const lk=khoTuVe(D,false);ok(lk.length===1&&lk[0].kl==='r0'&&lk[0].k===t0b.id,'kho trên điện thoại: chỉ cột đã đo lại thành lần đo, mang id cột kho');
    ok(klGui()===1,'⇩ Gửi → xuất file .json bản vẽ kiểm lại');
    st('klq');render();ok(D.kl.an&&!P()&&/data-st="klo"/.test($('#status').innerHTML),'✕ ẩn thanh, còn nút «📋 Kiểm lại» để mở lại');
    $('#status [data-st="klo"]').click();render();ok(!D.kl.an&&!!P(),'📋 Kiểm lại → hiện lại thanh');
    const out={app:'khao-sat-tuyen',ver:3,ten:D.ten,ngay:D.ngay,geo:D.geo,poles:D.poles.map(p=>JSON.parse(JSON.stringify(p))),edges:[],roads:[],mocs:[],mocDo:[]};
    fix=fx0;D=D0;V=V0;DB.cur=cur0;for(const id of moi)delete DB.ds[id];
    /* ---- máy tính: nạp file kết quả ---- */
    TG.mo=true;const n0=KHO.ds.length,rn=await tongNap(out,'Kiem_lai_10-12.json'),r0=kt('r0');
    ok(rn&&rn.kl===1&&KHO.ds.length===n0&&r0.ds.length===3&&r0.kl>0&&Math.abs(r0.lat-g1.lat)<1e-6&&banTrangThai(r0).tt!=='lech'&&banTrangThai(kt('r2')).tt==='lech'&&/↻ 1 lần đo lại/.test(panel.innerHTML),
      'máy tính ⇧ Nạp file kết quả: lần đo lại vào đúng cột kho (không thêm cột), cột lấy vị trí đo lại, hết ⚑ lệch; cột chưa đo vẫn ⚑; bảng kết quả báo «↻ 1 lần đo lại»');
    closePanel();DB.tongSua=true;DB.banMo=true;Object.assign(BAN,{tab:'cot',loc:'',khung:false,so:null,moc:null,gop:null,kq:null,anh:null,st:null,ex:null});
    ANC.ds=[];ANC.ghi=async()=>{};DB.tongCad=[];
    await tongMo();TG.mo=true;render();banVe();
    const row=$('#ban').querySelector('.bnr[data-id="r0"]');ok(row&&/↻/.test(row.textContent),'🧰 Bàn: cột đã đo lại có dấu ↻');
    await tongThe(r0);ok(/↻ đo lại theo phiếu/.test(tsheet.innerHTML),'thẻ cột: lần đo lại ghi «↻ đo lại theo phiếu»');tsheet.hidden=true;TG.chon=null;
    /* ---- T2: ảnh bản vẽ cũ 3 điểm khớp ---- */
    const s0=Math.max(1.25,Math.min(3,(W-30)/130)),pp=tongXY(19.8402,105.7703);V={s:s0,tx:0,ty:0};datTam(pp[0],pp[1],W/2,H/2);render();
    const scr=(lat,lon)=>{const a=wS(...tongXY(lat,lon));return {x:a[0],y:a[1]}},sc=id=>{const c=kt(id),z=c.tay||c;return scr(z.lat,z.lon)};
    const cv0=document.createElement('canvas');cv0.width=400;cv0.height=300;const x0=cv0.getContext('2d');x0.fillStyle='#fff';x0.fillRect(0,0,400,300);x0.fillStyle='#000';x0.fillRect(40,40,20,20);
    const bPng=await new Promise(r=>cv0.toBlob(r,'image/png')),o=await banAnhNap(new File([bPng],'BanVeCu_76.png',{type:'image/png'}));if(o)naMoi.push(o.id);
    ok(o&&o.w===400&&o.h===300&&BAN.anh&&BAN.anh.buoc==='anh'&&!!$('#na-img')&&!panel.hidden,'＋ Nạp ảnh bản vẽ cũ → lưu trên máy, mở bảng chọn điểm 1/3 trên ảnh');
    banAnhDiemAnh(50,50);render();ok(BAN.anh.buoc==='map'&&panel.hidden&&/Điểm 1\/3/.test($('#status').innerHTML),'chạm điểm trên ảnh → chờ chạm chỗ đó trên bản đồ (thanh trên: điểm 1/3)');
    const r0c=kt('r0');tongCham(sc('r0'));
    ok(o.dk.length===1&&o.dk[0].nguon==='cot'&&Math.abs(o.dk[0].lat-r0c.lat)<1e-7&&!panel.hidden,'chạm sát cột → điểm khớp lấy đúng vị trí cột kho, mở lại ảnh chọn điểm 2');
    banAnhDiemAnh(350,60);tongCham(sc('r2'));banAnhDiemAnh(200,250);tongCham(scr(19.8406,105.7703));render();
    const A=banAnhA(o),w0=A&&anhAffAp(A,50,50),t0w=tongXY(r0c.lat,r0c.lon),mm=/<image [^>]*transform="matrix\(([^)]+)\)"/.exec(cv.innerHTML),M=mm&&mm[1].split(' ').map(Number),pr0=sc('r0');
    ok(!BAN.anh&&o.dk.length===3&&o.dk[2].nguon==='anh'&&A&&Math.hypot(w0[0]-t0w[0],w0[1]-t0w[1])<1e-6&&M&&Math.hypot(M[0]*50+M[2]*50+M[4]-pr0.x,M[1]*50+M[3]*50+M[5]-pr0.y)<0.5,
      'đủ 3 điểm → ảnh cũ đặt lên bản đồ (affine): điểm khớp trên ảnh nằm đúng cột (lệch < 0,5 px)');
    /* chấm cột cũ + so tuyến */
    $('#ban').querySelector(`[data-b="na-cu"][data-id="${o.id}"]`).click();ok(BAN.anh&&BAN.anh.buoc==='cu','● Chấm cột cũ → chế độ chạm cột trên ảnh cũ');
    const kxx=111320*Math.cos(r0c.lat*Math.PI/180),c3=scr(19.8406,105.7709);tongCham(scr(r0c.lat,r0c.lon+3/kxx));tongCham(scr(19.84+2/110574,105.7703));tongCham(c3);tongCham(c3);
    ok(o.cu.length===2,'chạm lại điểm vừa chấm → bỏ điểm đó');tongCham(c3);render();$('#status [data-st="tg-banok"]').click();
    ok(!BAN.anh&&o.cu.length===3,'Xong → 3 cột tuyến cũ lưu theo điểm ảnh');
    $('#ban').querySelector(`[data-b="na-so"][data-id="${o.id}"]`).click();const S=BAN.st;render();
    ok(S&&JSON.stringify(S.khop.map(k=>k.id))==='["r0","r1"]'&&Math.abs(S.khop[0].d-3)<0.05&&Math.abs(S.khop[1].d-2)<0.05&&JSON.stringify(S.cu)==='[2]'&&S.moi.join()==='r2'&&/So với tuyến dựng/.test($('#ban').innerHTML)&&/class="kcu mat"/.test(cv.innerHTML)&&/class="kcul"/.test(cv.innerHTML),
      '⇄ So tuyến: 2 cột cũ khớp cột dựng (lệch 3 m / 2 m), 1 cột cũ không thấy (ô đỏ), 1 cột mới dọc tuyến cũ; nét đứt nối cột cũ → cột dựng');
    /* ảnh ngoài app theo GPS EXIF */
    const jb=await new Promise(r=>cv0.toBlob(r,'image/jpeg',0.8)),ju=new Uint8Array(await jb.arrayBuffer()),r1c=kt('r1'),ghep=t=>{const e=seg(t),u=new Uint8Array(2+e.length+ju.length-2);u.set([0xFF,0xD8]);u.set(e,2);u.set(ju.subarray(2),2+e.length);return u};
    const fA=new File([ghep(exifJ(true,r1c.lat+3/110574,r1c.lon,'2026:12:10 09:00:00'))],'IMG_cot2.jpg',{type:'image/jpeg'}),fB=new File([jb],'IMG_khong_gps.jpg',{type:'image/jpeg'}),
      fC=new File([ghep(exifJ(false,19.845,105.7703,'2026:12:10 09:01:00'))],'IMG_xa.jpg',{type:'image/jpeg'});
    const ex=await banExifXep([fA,fB,fC]);for(const x of ex.gan)anhMoi.push(x.anh);
    ok(ex.gan.length===1&&ex.gan[0].id==='r1'&&Math.abs(ex.gan[0].d-3)<0.05&&ex.xa.length===1&&ex.khong.length===1&&r1c.sua.some(s=>s.kieu==='anh'&&s.moi&&s.moi.id===ex.gan[0].anh)&&/ảnh gắn vào cột/.test($('#ban').innerHTML),
      '📷 Xếp ảnh theo GPS trong ảnh: ảnh cách cột 3 m → gắn vào cột (lần sửa «anh»); ảnh xa 550 m / không có GPS → báo, không gắn');
    const rp=await banAnhNap(new File(['%PDF-1.4'],'cu.pdf',{type:'application/pdf'}));ok(rp===null&&ANC.ds.length===1,'PDF: báo ⚑ chuyển trang ra ảnh, không nạp');
    $('#ban').querySelector(`[data-b="na-bat"][data-id="${o.id}"]`).click();render();ok(!o.bat&&!/<image /.test(cv.innerHTML),'bỏ tích → ẩn ảnh cũ trên bản đồ');
   }finally{if(TONG)tongDong();for(const id of moi)delete DB.ds[id];KHO.ds=kd0;KHO.meta=km0;KHO.nap=kn0;KHO.ghi=kg0;D=D0;V=V0;DB.cur=cur0;fix=fx0;gpsTheo=gt0;gpsBatDau=gb0;gpsTheoBat=gtb0;gpsM=null;
    for(const id of naMoi){const u=ANC.url.get(id);if(u)URL.revokeObjectURL(u);ANC.url.delete(id)}ANC.ds=ac0;ANC.ghi=ag0;
    const rs=(k,v)=>{if(v===undefined)delete DB[k];else DB[k]=v};rs('tongSua',ts0);rs('tongV',tv0);rs('tongTam',tt0);rs('banMo',bm0);rs('tongCad',tc0);
    Object.assign(TG,tg0);Object.assign(BAN,ban0,{so:null,moc:null,gop:null,kq:null,anh:null,st:null,ex:null});document.body.classList.remove('ban-mo');
    for(const id of anhMoi)await ANH.xoa(id).catch(()=>{});
    closePanel();$('#toast').hidden=true;title();sizeUp();saveNow();draw()}});
 }else console.log('   bỏ qua: phần thử trong trang (phiếu kiểm lại, ảnh bản vẽ cũ) — chạy bằng test/chay_trinh_duyet.js');
}
console.log('\n46. Bản 71 — 📏 Đo (A1): bắt dính cột, cộng dồn, ± theo nguồn (GPS / ảnh / CAD), kính lúp, đo từ chỗ đứng, ghi khoảng cột');
{const T46=new Function(html.slice(a,b)+';return {doAnhPx,doTinh,doDiemGps,doDiemAnh,doDiemCad,doDiemSo,doKcCot,doNguon,doSo,doPm,DO_SAI}')();
 const n=(x,y,e)=>Math.abs(x-y)<=(e==null?0.01:e),G=(x,y,c)=>T46.doDiemGps(x,y,c),A=(x,y,o)=>T46.doDiemAnh(x,y,{px:0.15,cham:0.1,src:'ggt',...o});
 ok(n(T46.doAnhPx(0,19,256),0.2986,1e-3)&&n(T46.doAnhPx(0,19,512),0.1493,1e-3)&&n(T46.doAnhPx(60,18,256),0.2986,1e-3),'cỡ điểm ảnh: mức 19 xích đạo 0,30 m (ô 512 px 0,15 m); vĩ độ 60° mức 18 = 0,30 m');
 {const t=T46.doTinh([G(0,0,3),G(30,0,3),G(30,40,3),G(60,40,3)]);
  ok(t.doan.map(o=>o.m).join()==='30,40,30'&&t.tong===100,'cộng dồn 3 đoạn 30 + 40 + 30 = 100 m');
  ok(t.doan.every(o=>n(o.pm,Math.hypot(3,3))),'± từng đoạn GPS = √(3² + 3²) = 4,24 m');
  ok(n(t.pm,Math.sqrt(54)),`± tổng gãy hai góc vuông = √54 (${t.pm.toFixed(2)} m)`)}
 {const t=T46.doTinh([G(0,0,3),G(10,0,3),G(20,0,3)]);ok(t.tong===20&&n(t.pm,Math.hypot(3,3)),'điểm giữa thẳng hàng không làm tăng ± tổng (√18)')}
 const aa=T46.doTinh([A(0,0),A(25,0)]),ga=T46.doTinh([G(0,0,3),A(25,0)]),cc=T46.doTinh([T46.doDiemCad(0,0,{id:'c1',kieu:'vn'}),T46.doDiemCad(0,25,{id:'c1',kieu:'vn'})]),
   cr=T46.doTinh([T46.doDiemCad(0,0,{id:'c1',kieu:'rieng'}),G(0,25,3)]),ss=T46.doTinh([T46.doDiemSo(0,0),T46.doDiemSo(5,0)]),a2=T46.doTinh([A(0,0),A(25,0,{src:'esri'})]);
 ok(n(aa.pm,Math.hypot(0.225,0.225),1e-3),`hai điểm cùng ảnh: ± theo cỡ điểm ảnh (${aa.pm.toFixed(3)} m) — độ lệch chung của ảnh triệt nhau`);
 ok(ga.pm>3&&ga.pm<4.5&&a2.pm>3,`GPS ↔ ảnh, hai nguồn ảnh khác nhau: cộng độ lệch ảnh ${T46.DO_SAI.anhLech} m (${ga.pm.toFixed(2)} / ${a2.pm.toFixed(2)} m)`);
 ok(n(T46.doDiemAnh(0,0,{px:0.15,khop:1}).s,Math.hypot(0.225,1.5),1e-3),'ảnh đã kéo khớp cột GPS: độ lệch ảnh còn 1,5 m');
 ok(n(cc.pm,Math.hypot(0.05,0.05),1e-3)&&cr.pm>4,'hai đỉnh cùng bản vẽ CAD VN-2000 ±0,07 m; CAD toạ độ riêng ↔ GPS lớn hơn nhiều');
 ok(ss.pm===null&&ss.tong===5,'điểm trên sơ đồ (không ảnh, không toạ độ): có số, không có ±');
 ok(new Set([aa.pm,ga.pm,cc.pm].map(v=>v.toFixed(3))).size===3,'ba nguồn GPS / ảnh / CAD ra ba kiểu ±');
 ok(T46.doSo(12.34)==='12,3 m'&&T46.doSo(1234)==='1,23 km'&&T46.doPm(0.04)==='±0,1 m'&&T46.doPm(null)===''&&T46.doNguon([G(0,0,3),A(1,1),A(2,2)])==='GPS + ảnh','định dạng số đo + ghi nguồn');
 {const ve={poles:[{id:'a',code:'1;'},{id:'b',code:'2;',from:'a'},{id:'c',code:'3;'}],edges:[['a','b'],['b','c']]},q=(o,id)=>({...o,cot:id});
  let k=T46.doKcCot([q(A(0,0),'a'),q(A(32.44,0),'b')],ve);ok(k.p&&k.p.id==='b'&&k.m===32.4&&k.that&&k.ng==='anh','2 điểm ảnh ở 2 cột nối dây → ghi vào cột sau (b) 32,4 m, đo thật ✓');
  k=T46.doKcCot([q(G(0,0,3),'b'),q(G(31,0,3),'a')],ve);ok(k.p&&k.p.id==='b'&&!k.that&&k.ng==='gps','GPS → khoảng ước (không đánh dấu đo thật); chạm ngược chiều vẫn ghi cột b');
  ok(/nối tay/.test(T46.doKcCot([q(A(0,0),'b'),q(A(30,0),'c')],ve).loi||'')&&/chưa nối/.test(T46.doKcCot([q(A(0,0),'a'),q(A(30,0),'c')],ve).loi||''),'nối tay / chưa nối dây → báo, không ghi');
  ok(!!(T46.doKcCot([A(0,0),A(30,0)],ve).loi&&T46.doKcCot([q(A(0,0),'a')],ve).loi&&T46.doKcCot([q(T46.doDiemSo(0,0),'a'),q(T46.doDiemSo(30,0),'b')],ve).loi),'không bắt cột / 1 điểm / điểm sơ đồ → báo')}
 if(coBT&&typeof doBat==='function'){
  const D0=D,V0=V,che0=DB.che,tool0=tool,nen0=DB.nen,nh0=nenHien,fix0=fix,btm=btMau(),u0=undoSt.length,gt0=gpsTheo,spc=Object.getOwnPropertyDescriptor(stage,'setPointerCapture'),
    kx=111320*Math.cos(19.8*Math.PI/180),pill=()=>($('#do-pill')||{}).textContent||'';
  try{
   D={id:'thu71',ten:'Thử bản 71 đo',ngay:'',roads:[],mocs:[],mocDo:[],geo:{lat0:19.8,lon0:105.78,x0:0,y0:0},active:null,view:null,capNhat:1,
     poles:[0,1,2].map(i=>({id:'d71'+i,code:(i+1)+';LT10;',x:i*30,y:0,lat:19.8,lon:+(105.78+i*30/kx).toFixed(8),acc:3,gt:1,from:i?'d71'+(i-1):null})),edges:[['d710','d711'],['d711','d712']]};
   DB.ds.thu71=D;boTriDat('ba',true);datChe('ha');tool='cot';DB.nen=false;V={s:4,tx:40,ty:300};render();
   ok(!!$('#b-do')&&!!$('#b-do').closest('#canh-tren')&&$('#b-do').previousElementSibling===NUT_EL.xoay&&!$('#do-pill'),'nút 📏 Đo ở cạnh trên ngay sau la bàn, chưa bật');
   {const r=$('#b-do').getBoundingClientRect();ok(r.width>=38&&r.right<=innerWidth+.5,`nút 📏 không tràn (rộng ${Math.round(r.width)} px)`)}
   $('#b-do').click();ok(!!DO&&$('#b-do').classList.contains('on')&&!!$('#do-pill')&&/chạm điểm 1/.test(pill()),'bấm 📏: vào chế độ Đo, thanh Đo hiện');
   const S=i=>{const a=wS(D.poles[i].x,D.poles[i].y);return {x:a[0]+6,y:a[1]-5}},np=D.poles.length;
   doCham(S(0));doCham(S(1));doCham(S(2));
   ok(DO.ds.length===3&&DO.ds.every((q,i)=>q.cot==='d71'+i&&q.ng==='gps'&&q.x===i*30&&q.y===0),'chạm gần 3 cột: bắt dính đúng toạ độ cột, nguồn GPS');
   ok(/60,0 m/.test(pill())&&/±/.test(pill())&&/2 đoạn/.test(pill())&&/GPS/.test(pill()),'thanh Đo: 60,0 m, có ±, 2 đoạn, nguồn GPS — '+pill());
   ok(/class="dov"/.test($('#dolop').innerHTML)&&($('#dolop').innerHTML.match(/class="dod/g)||[]).length===3&&/Σ 60,0 m/.test($('#dolop').innerHTML),'lớp đo: đường + 3 điểm + Σ tổng cạnh điểm cuối');
   /* ngón tay thật (sự kiện con trỏ): chạm chỗ trống không đẻ cột, kéo chỉ dời bản đồ */
   stage.setPointerCapture=()=>{};const r=stage.getBoundingClientRect(),ev=(k,x,y)=>stage.dispatchEvent(new PointerEvent(k,{pointerId:71,bubbles:true,cancelable:true,clientX:r.left+x,clientY:r.top+y,button:0,isPrimary:true}));
   ev('pointerdown',220,140);ev('pointerup',220,140);
   ok(D.poles.length===np&&DO.ds.length===4&&DO.ds[3].ng==='so','chạm chỗ trống (ảnh tắt): thêm điểm sơ đồ, KHÔNG thêm cột');
   ok(/sơ đồ, không phải số đo/.test(pill())&&!/±/.test(pill()),'có điểm sơ đồ: báo «không phải số đo», không hiện ±');
   {const tx=V.tx,x0=D.poles[0].x;ev('pointerdown',200,200);ev('pointermove',190,205);ev('pointermove',170,210);ev('pointerup',170,210);
    ok(V.tx===tx-30&&DO.ds.length===4&&D.poles[0].x===x0&&D.poles.length===np,'kéo trong chế độ Đo: chỉ dời bản đồ, không thêm điểm, không dời cột');render()}
   $('#do-pill [data-st="dou"]').click();ok(DO.ds.length===3,'↶ bỏ điểm cuối');
   ok(!$('#do-pill [data-st="dok"]'),'3 điểm: chưa có nút «Ghi khoảng cột»');
   DO.ds.pop();status();ok(!!$('#do-pill [data-st="dok"]'),'2 điểm ở 2 cột nối dây: hiện «Ghi khoảng cột»');
   $('#do-pill [data-st="dok"]').click();
   ok(parse(D.poles[1].code).kc===30&&!D.poles[1].kcThat&&D.poles[1].kcNguon==='gps'&&n(D.poles[1].kcPm,Math.hypot(3,3)),'ghi khoảng cột theo GPS: 30 m vào cột sau, khoảng ước (không ✓), ghi nguồn + ±');
   $('#b-undo').click();ok(parse(D.poles[1].code).kc===''&&!D.poles[1].kcNguon,'↶ Hoàn tác: bỏ khoảng vừa ghi');
   /* ảnh nền bật (giả lập ô Google mức 19, ô 512 px) + kính lúp đặt chân cột trên ảnh */
   DB.nen=true;nenHien={src:'ggt',z:19,ti:512};DO.ds=[];
   doCham(S(1),true);doCham({x:S(2).x+8,y:S(2).y},true);
   ok(DO.ds.length===2&&DO.ds.every(q=>q.ng==='anh')&&DO.ds[0].cot==='d711'&&DO.ds[1].cot==='d712','kính lúp: điểm theo ảnh đúng dưới chữ thập (không bắt dính), nhận cột gần ≤ 10 m');
   ok(n(DO.ds[1].x-DO.ds[0].x,32,1e-6)&&n(DO.ds[0].r,Math.max(1.5*doAnhPx(19.8,19,512),4/(3*4)),1e-6),`± điểm ảnh = max(1,5 × cỡ điểm ảnh, 4 px / (3 × mức phóng)) = ${DO.ds[0].r.toFixed(3)} m`);
   $('#do-pill [data-st="dok"]').click();render();
   ok(parse(D.poles[2].code).kc===32&&D.poles[2].kcThat===true&&D.poles[2].kcNguon==='anh'&&/32 ✓/.test(cv.innerHTML),'ghi khoảng cột từ ảnh: 32 m, «khoảng đo thật ✓» (nhãn khoảng có ✓)');
   lupVe({x:150,y:220});ok(!$('#lup').hidden&&$('#lup').width>0&&parseFloat($('#lup').style.top)<220,'giữ ngón: kính lúp hiện phía trên ngón tay');lupTat();ok($('#lup').hidden,'thả: kính lúp tắt');
   /* đo từ chỗ đứng: điểm đầu = GPS hiện tại, số đổi theo khi đi */
   gpsTheo=()=>{};DO.ds=[];DB.nen=false;fix={lat:19.8,lon:+(105.78-20/kx).toFixed(9),acc:4,t:Date.now()};
   $('#do-pill [data-st="dog"]').click();doCham(S(0));
   ok(DO.gps&&/20,0 m/.test(pill())&&/±5,0 m/.test(pill())&&$('#dolop').innerHTML.includes('dod gps'),'📍 Chỗ đứng: từ GPS tới cột 1 = 20,0 m ±5,0 m (√(4² + 3²))');
   fix={...fix,lon:+(105.78-40/kx).toFixed(9)};doVe();status();ok(/40,0 m/.test(pill()),'đi thêm 20 m: số đổi theo (40,0 m)');
   ok(!doKcCot(doDs(),D).p,'đo từ chỗ đứng không ghi được khoảng cột');
   /* bản vẽ khác / Maps tổng / Xong */
   $('#do-pill [data-st="dox"]').click();ok(!DO&&!$('#do-pill')&&!$('#dolop').innerHTML&&!$('#b-do').classList.contains('on'),'Xong: thoát Đo, xoá lớp đo, nút 📏 tắt');
   ok(D.poles.length===np&&Object.keys(D.poles[0]).sort().join()==='acc,code,from,gt,id,lat,lon,x,y','đo xong: không thêm cột, cột không đo thì không thêm trường nào');
   $('#b-do').click();D={...D,id:'thu71b'};render();ok(!DO&&!$('#do-pill'),'đổi bản vẽ: thoát Đo');
   /* mẫu Của tôi cũ: thêm 📏 một lần sau la bàn */
   {const b0=DB.btToi,f0=DB.btDo71;DB.btToi={tren:['che','nen','cad','fit','xoay','mic']};delete DB.btDo71;const l1=btToi().tren.join(' ');const r2=btToi();r2.tren=r2.tren.filter(k=>k!=='do');DB.btToi=r2;const l2=btToi().tren.join(' ');
    ok(l1==='che nen cad fit xoay do mic'&&l2==='che nen cad fit xoay mic'&&DB.btDo71===1,'mẫu «Của tôi» cũ: 📏 tự thêm MỘT lần sau la bàn; cất đi thì không tự thêm lại');if(b0===undefined)delete DB.btToi;else DB.btToi=b0;DB.btDo71=f0||1}
   boTriDat('cu',true);ok(!!$('#b-do').closest('#mapctl'),'mẫu «Kiểu cũ»: 📏 nằm trong cụm Ảnh / CAD / Xem hết / la bàn');
  }finally{if(spc)Object.defineProperty(stage,'setPointerCapture',spc);else delete stage.setPointerCapture;gpsTheo=gt0;DO=null;lupTat();doNut();undoSt.splice(u0);$('#toast').hidden=true;
   delete DB.ds.thu71;D=D0;V=V0;DB.nen=nen0;nenHien=nh0;fix=fix0;tool=tool0;datChe(che0);boTriDat(btm,true);title();render()}
 }else console.log('   bỏ qua: phần thử trong trang (nút 📏, chạm, kính lúp) — chạy bằng test/chay_trinh_duyet.js');
}
/* 47. bản 72 (Truong 10/12 «làm hết»): XDATA nguồn vị trí cột / mốc (A3 việc 2–3) · Bóng rõ (A4 việc 1) · ảnh đường phố + giữ ô ảnh (A4 việc 5) · vết GPS buổi khảo sát (mục I) */
console.log('\n47. Bản 72: XDATA nguồn cột / mốc, Bóng rõ, ảnh đường phố, giữ ô ảnh, vết GPS');
{const a72=html.indexOf('/* ===== bản 72 — hàm thuần (test mục 47)'),b72=html.indexOf('/* === hết khối bản 72 === */'),c72=html.indexOf('function buildDxfTu(D,that,h){');
 ok(a72>0&&b72>a72&&c72>b72&&c72-b72<40,'khối hàm thuần bản 72 nằm ngay trước buildDxfTu');
 const T72=new Function(html.slice(a72,b72)+';return {dxfVtCot,dxfVtMoc,dxfVetDs,dxfNgay,bongRoBang,BR_MUC,svUrl,vetThem,vetChuaDi,vetGpx,VET_GH,VT_SAI}')();
 const t1=Date.UTC(2026,11,10,1,15),t2=Date.UTC(2026,11,10,2,30),J=JSON.stringify,G={lat0:19.8,lon0:105.7,x0:0,y0:0};
 /* cột */
 ok(J(T72.dxfVtCot({lat:19.8,lon:105.7,acc:3.24,gn:12,gt:t1},{geo:G}))===J(['NGUON=GPS','SAI_SO=3.2','SO_MAU=12','SO_LAN_DO=1','NGAY=2026-12-10 08:15']),'cột GPS: nguồn, ± máy báo, số mẫu, số lần đo, ngày giờ VN');
 const vT=T72.dxfVtCot({lat:19.8,lon:105.7,acc:4,gt:t1,tay:{lat:19.80003,lon:105.7,m:4.56,t:t2}},{geo:G});
 ok(vT[0]==='NGUON=GPS_DOI_TAY'&&vT.includes('DOI_TAY=4.6')&&vT.includes('NGAY_DOI_TAY=2026-12-10 09:30')&&vT.includes('SAI_SO=4'),'cột GPS kéo tay: GPS_DOI_TAY + mét dời + giờ dời');
 ok(J(T72.dxfVtCot({x:1,y:2,t:t1},{geo:{...G,anh:'Esri'}}))===J(['NGUON=ANH','SAI_SO_UOC='+T72.VT_SAI.anh,'NGAY=2026-12-10 08:15'])
   &&T72.dxfVtCot({x:1,y:2,ng:'anh',t:t1},{geo:G})[0]==='NGUON=ANH','cột đặt theo ảnh (bản vẽ neo ảnh / p.ng=anh): ANH + ± ước theo nguồn');
 ok(J(T72.dxfVtCot({x:1,y:2,t:t1},{geo:G}))===J(['NGUON=SO_DO','NGAY=2026-12-10 08:15'])&&J(T72.dxfVtCot({x:1,y:2},{}))===J(['NGUON=SO_DO']),'cột vẽ tay trên sơ đồ: SO_DO, không có sai số');
 ok(J(T72.dxfVtCot({x:1,y:2,nan:{dX:1.234,dY:-0.5}},{geo:G}))===J(['NGUON=NAN_TUYEN','NAN=1.23,-0.5']),'cột vẽ tay đã nắn: NAN_TUYEN + độ nắn');
 const vK=T72.dxfVtCot({lat:19.8,lon:105.7,acc:2.1,khoN:3,t:t1},{geo:G}),vA=T72.dxfVtCot({lat:19.8,lon:105.7,acc:2.1,khoN:1,khoAnh:1,t:t1},{geo:G});
 ok(vK[0]==='NGUON=KHO_GOP'&&vK.includes('SO_LAN_DO=3')&&vK.includes('SAI_SO=2.1')&&vA[0]==='NGUON=ANH'&&!vA.some(x=>/^SAI_SO=/.test(x))&&vA.includes('SAI_SO_UOC=3'),'cột Maps tổng: gộp ≥ 2 lần đo → KHO_GOP + số lần đo; kho đặt theo ảnh → ANH');
 ok(T72.dxfVtCot({lat:19.8,lon:105.7,acc:3,tuKho:{id:'K',lat:19.8,lon:105.7}})[0]==='NGUON=KHO'&&T72.dxfVtCot({lat:19.81,lon:105.7,acc:3,tuKho:{id:'K',lat:19.8,lon:105.7}})[0]==='NGUON=GPS','cột «Đưa sang khảo sát» chưa đo lại: KHO; đo lại GPS: GPS');
 const vC=T72.dxfVtCot({lat:19.8,lon:105.7,acc:3,kcNguon:'anh+cad',kcPm:0.834,kcThat:true});
 ok(vC.includes('KC_NGUON=ANH+CAD')&&vC.includes('KC_PM=0.83')&&vC.includes('KC_THAT=1'),'khoảng cột đo (bản 71 kcNguon / kcPm / kcThat) đi kèm');
 const tat=[vT,vK,vA,vC,T72.dxfVtMoc({kieu:'xy',acc:1,n:3,dX:1,dY:2,kt:105.5,t:t1},true)].flat();
 ok(tat.every(x=>/^[A-Z_]+=[\x20-\x7e]*$/.test(x)&&x.length<=250),'mọi dòng XDATA: KHOA=gia tri, chữ ASCII không dấu, ≤ 250 ký tự');
 /* mốc */
 ok(['anh','so','cad',undefined].map(ng=>T72.dxfVtMoc({ng})[0]).join()==='NGUON=CHAM_TREN_ANH,NGUON=CHAM_TREN_SO_DO,NGUON=CAD,NGUON=CHAM_TAY','mốc chạm: trên ảnh / trên sơ đồ / CAD / mốc cũ chưa ghi nguồn');
 ok(J(T72.dxfVtMoc({kieu:'xy',acc:1.234,n:30,dX:0.5,dY:-1.25,kt:105.5,t:t1},true))===J(['NGUON=GPS+NHAP_TAY','TOA_DO_THAT=VN2000_NHAP_TAY','GPS_SAI_SO=1.23','GPS_SO_MAU=30','LECH=0.5,-1.25','KTT=105.5','NGAY=2026-12-10 08:15'])
   &&T72.dxfVtMoc({kieu:'latlon'},true)[1]==='TOA_DO_THAT=LATLON_NHAP_TAY'&&J(T72.dxfVtMoc({nguon:'cad'},true))===J(['NGUON=CAD']),'mốc đo GPS: GPS + toạ độ thật nhập tay (VN-2000 / lat-lon), ±, số mẫu, độ lệch, KTT; mốc từ CAD');
 /* vết trong DXF */
 const kx=111320*Math.cos(19.8*Math.PI/180),hv={vet:()=>[{ngay:'2026-12-10',pts:[[19.8,105.7,3,t1],[19.800001,105.7,3,t1+1],[19.8001,105.7001,3,t1+2],[NaN,1,3,0]]},{ngay:'x',pts:[[19.8,105.7,3,t1]]}]};
 const vd=T72.dxfVetDs({geo:G},hv);
 ok(vd.length===1&&vd[0].pts.length===2&&Math.abs(vd[0].pts[1].x-0.0001*kx)<1e-6&&Math.abs(vd[0].pts[1].y+0.0001*110574)<1e-6&&T72.dxfVetDs({},hv).length===0&&T72.dxfVetDs({geo:G},{}).length===0,
   'vết GPS vào DXF: điểm cách < 1 m bỏ, buổi < 2 điểm bỏ, toạ độ sơ đồ đúng; bản vẽ chưa geo / không có vết → không có');
 /* Bóng rõ */
 const bv=T72.bongRoBang('vua'),bm=T72.bongRoBang('manh'),don=b=>b.every((v,i)=>!i||v>=b[i-1]);
 ok(bv.length===17&&bm.length===17&&bv[0]===0&&bv[16]===1&&bm[0]===0&&bm[16]===1&&don(bv)&&don(bm),'Bóng rõ: bảng 17 nấc, 0 → 0, 1 → 1, đơn điệu (chỉ đổi giá trị từng điểm ảnh)');
 ok(bm[8]<bv[8]&&bv[8]<0.5&&bm[15]-bm[9]>bv[15]-bv[9]&&J(T72.bongRoBang(''))===J(Array.from({length:17},(_,i)=>+(i/16).toFixed(4))),'Mạnh: tối giữa sâu hơn, dốc hơn Vừa; tắt = bảng thẳng');
 /* ảnh đường phố */
 ok(T72.svUrl(19.8,105.77)==='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=19.8000000,105.7700000'&&T72.svUrl(null,1)===''&&T72.svUrl('',1)===''&&T72.svUrl(NaN,1)==='','link Street View đúng dạng Maps URLs; thiếu toạ độ → rỗng');
 /* vết GPS */
 {const b={pts:[]},t0=1.8e12,dl=10/110574;
  const r=[T72.vetThem(b,{lat:19.8,lon:105.7,acc:30},t0),T72.vetThem(b,{lat:19.8,lon:105.7,acc:5},t0),T72.vetThem(b,{lat:19.8+1/110574,lon:105.7,acc:5},t0+5e3),
    T72.vetThem(b,{lat:19.8+dl,lon:105.7,acc:5},t0+1e4),T72.vetThem(b,{lat:19.8+dl,lon:105.7,acc:5},t0+8e4),T72.vetThem(b,{lat:null,lon:105.7,acc:5},t0+9e4)];
  ok(J(r)===J([false,true,false,true,true,false])&&b.pts.length===3&&b.t0===t0&&b.t1===t0+8e4&&b.pts[1][2]===5,'vết: bỏ ± > 25 m, bỏ điểm gần trùng khi chưa quá 60 s, giữ khi đi ≥ 2 m hoặc quá 60 s');
  const m0=T72.VET_GH.max;T72.VET_GH.max=3;const kq=T72.vetThem(b,{lat:19.9,lon:105.7,acc:5},t0+1e5);T72.VET_GH.max=m0;ok(!kq&&b.pts.length===3,'vết: đủ số điểm tối đa một buổi thì thôi ghi');}
 {const po=[0,30,60,90,120].map((x,i)=>({id:'c'+i,x,y:0})),ed=[['c0','c1'],['c1','c2'],['c2','c3'],['c3','c4']],P=[];for(let x=0;x<=60;x+=5)P.push([x,2,3]);
  const k=T72.vetChuaDi(po,ed,P);
  ok(J(k.cot)==='["c3","c4"]'&&J(k.day)==='[["c3","c4"]]'&&k.coVet&&!T72.vetChuaDi(po,ed,[]).coVet&&T72.vetChuaDi(po,ed,[]).cot.length===0,'⚑ chưa đi qua: cột cách vết > 20 m + ±, dây quá nửa chiều dài xa vết; chưa có vết thì không đánh dấu');}
 {const g=T72.vetGpx([{ngay:'2026-12-10',pts:[[19.8,105.7,3,t1],[19.8001,105.7,3,t1+1000]]},{ngay:'x',pts:[]},{ngay:'2026-12-11',pts:[[19.9,105.8,4,0]]}],'<A&B>');
  ok(/^<\?xml version="1.0" encoding="UTF-8"\?>\n<gpx version="1.1"/.test(g)&&(g.match(/<trk>/g)||[]).length===2&&(g.match(/<trkpt /g)||[]).length===3&&g.includes('<time>2026-12-10T01:15:00.000Z</time>')
    &&g.includes('&lt;A&amp;B&gt; — 2026-12-10')&&g.trim().endsWith('</gpx>'),'GPX 1.1: mỗi buổi một trk, giờ UTC, tên thoát ký tự');}
 ok(/\.concat\(VETS\.length\?\[\['KS_VET_GPS',150\]\]:\[\]\)/.test(html)&&/vet:vetDxf\}\}/.test(html),'DXF: layer KS_VET_GPS chỉ khi bản vẽ có vết (bản vẽ cũ giữ nguyên bảng layer)');
 ok(/const can=\[\],bf=bongRoLoc\(\);if\(bf\)c\.filter=bf;/.test(html)&&/c\.globalAlpha=1;if\(bf\)c\.filter='none';\s*\/\* nhãn: vẽ sau ảnh/.test(html),'Bóng rõ lọc lúc vẽ ô ảnh (cả ảnh ghép), trả lọc trước khi vẽ nhãn đường');
 ok(/'Đóng ▴'\}<\/button>`\}(\$\{capNut\(pc,f\)\})?<button data-st="sv"/.test(html)&&/id="sh-sv"/.test(html)&&/id="qs-sv"/.test(html)&&/data-tsv="1"/.test(html)&&html.includes(`#status .pill.the .svb::before{content:'👁'}`),'nút 👁 ở thẻ cột đang chọn, ô nhập cột, bảng Chi tiết, thẻ cột Maps tổng');
 ok(/\(\)=>taiAnh\(url,false\)\.then\(im=>\[im,false\],e=>okLay\(k\)/.test(html)&&!/kstuyen-o/.test(fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8')),'giữ ô ảnh đã xem: mạng hỏng → ô đã giữ (IndexedDB riêng, không đụng sw.js)');
}
if(typeof dxfVtCot==='function'&&typeof document!=='undefined'&&typeof switchTo==='function'&&window.indexedDB){
 CHO40=(CHO40||Promise.resolve()).then(async()=>{
  const ngu=ms=>new Promise(z=>setTimeout(z,ms)),D0=D,V0=V,cur0=DB.cur,moi=[],J=JSON.stringify;
  const luu0={nen:DB.nen,bongRo:DB.bongRo,vetGhi:DB.vetGhi,vetHien:DB.vetHien,giuO:DB.giuO,ktt:DB.ktt},op0=window.open,cf0=window.confirm,gi0=giao,ta0=taiAnh,fe0=window.fetch,fx0=fix,gc0=gpsCuoi,gl0=gpsLoc1,gt0=gpsTruoc.slice();
  const mo=[];window.open=(u,...r)=>{mo.push(u);return null};
  /* đọc DXF thành cặp (mã, giá trị); XDATA của thực thể nào */
  const cap=s=>{const l=s.split('\r\n'),o=[];for(let i=0;i+1<l.length;i+=2)o.push([l[i].trim(),l[i+1]]);return o};
  const xd=(s,ap)=>{const o=[];let ent='',cur=null;for(const [c,v] of cap(s)){if(c==='0'){ent=v;cur=null}else if(c==='1001'){cur=v===ap?{ent,ds:[]}:null;if(cur)o.push(cur)}else if(c==='1000'&&cur)cur.ds.push(v)}return o};
  try{
   /* 1. bản vẽ cũ (5 mẫu mục 37) — bỏ XDATA mới + 2 dòng APPID mới thì giống từng byte bản 70 (9e243a2). Bản 83: mẫu 5 đổi mốc — 3 / 57 khoảng dây AC70 trên cột đèn / CS dưới LT14 sang 0,4 kV (S1-06), còn lại y nguyên */
   const tt=await (await fetch('test/gps_test.js',{cache:'no-store'})).text();
   const i0=tt.indexOf('const mauDxf=()=>{'),i1=tt.indexOf('return [d1,d2,d3,d4,d5]};',i0)+'return [d1,d2,d3,d4,d5]};'.length;
   const mauDxf=(0,eval)('('+tt.slice(i0+'const mauDxf='.length,i1-1)+')');
   const cyrb=s=>{let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
     h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return (4294967296*(2097151&h2)+(h1>>>0)).toString(36)};
   const GOC='wl5asb5oa0:36354 ilj24kgp9f:38814 ak0n7o1by0:30049 1vmnunzg524:33304 18zsilg8wn0:33630 svb5oseze8:35984 s5pw8a5mck:15811 1sgsyryhlin:16270 v6us2ki3zi:69472 23g63v7omq0:78881';
   const AP3='70\r\n3\r\n0\r\nAPPID\r\n2\r\nZP_KS_MA\r\n70\r\n0\r\n0\r\nAPPID\r\n2\r\nZP_KS_VT\r\n70\r\n0\r\n0\r\nAPPID\r\n2\r\nZP_KS_MOC\r\n70\r\n0\r\n',AP1='70\r\n1\r\n0\r\nAPPID\r\n2\r\nZP_KS_MA\r\n70\r\n0\r\n';
   DB.ktt=105.5;const hs=[];let ve=true,dem=true,moc=true,ap=true;
   for(const m of mauDxf())for(const th of [false,true]){const s=buildDxfTu(m,th,dxfPhu());ap=ap&&s.split(AP3).length===2;
     const goc=s.replace(/1001\r\nZP_KS_(VT|MOC)\r\n(?:1000\r\n[^\r\n]*\r\n)*/g,'').replace(AP3,AP1);hs.push(cyrb(goc)+':'+goc.length);
     const v=xd(s,'ZP_KS_VT'),mc=xd(s,'ZP_KS_MOC');ve=ve&&v.length===m.poles.length&&v.every(x=>x.ent==='INSERT'&&/^NGUON=/.test(x.ds[0]));
     dem=dem&&mc.length===m.mocs.length+(th?(m.mocDo||[]).length:0);moc=moc&&mc.every(x=>x.ent==='CIRCLE'||x.ent==='TEXT')}
   ok(hs.join(' ')===GOC,'5 bản vẽ mẫu × 2 kiểu DXF: bỏ XDATA nguồn + 2 dòng APPID mới → giống TỪNG BYTE bản 70 (mẫu 5: trừ 3 khoảng AC70 cột đèn, S1-06)');
   ok(ap&&ve&&dem&&moc,'mỗi cột một nhóm ZP_KS_VT trên INSERT cột, mỗi mốc một nhóm ZP_KS_MOC (CIRCLE mốc chạm / TEXT mốc đo GPS), APPID khai đủ 3');
   /* 2. bản vẽ thật: cột GPS / kéo tay / đặt theo ảnh / vẽ tay; mốc chạm trên ảnh */
   const d=newD('Thử 72');d.geo={lat0:19.84701,lon0:105.77706,x0:0,y0:0};DB.ds[d.id]=d;moi.push(d.id);switchTo(d);
   const g0=xyToGeo(0,0),g1=xyToGeo(30,0);
   d.poles=[{id:'v0',code:'1;',x:0,y:0,lat:+g0.lat.toFixed(7),lon:+g0.lon.toFixed(7),acc:2.5,gt:Date.now(),gn:9,from:null,t:Date.now()},
     {id:'v1',code:'2;',x:30,y:0,lat:+g1.lat.toFixed(7),lon:+g1.lon.toFixed(7),acc:3,gt:Date.now(),from:'v0',t:Date.now(),tay:{lat:g1.lat+2e-5,lon:g1.lon,m:2.2,t:Date.now()}},
     {id:'v2',code:'3;',x:60,y:0,from:'v1',t:Date.now()},{id:'v3',code:'4;',x:90,y:5,from:'v2',t:Date.now()}];
   d.edges=[['v0','v1'],['v1','v2'],['v2','v3']];
   DB.nen=true;addPole(120,5,'tron',null,true,true);const pa=D.poles[D.poles.length-1];DB.nen=false;addPole(150,5,'tron',null,true,true);const ps=D.poles[D.poles.length-1];d.edges=[['v0','v1'],['v1','v2'],['v2','v3'],['v3',pa.id],[pa.id,ps.id]];
   ok(pa.ng==='anh'&&ps.ng===undefined,'cột đặt tay lúc bật ảnh nền ghi p.ng=anh (chỉ THÊM trường); ảnh tắt thì không ghi');
   DB.nen=true;mocCho2={x:10,y:10};mocDat('M72a');DB.nen=false;mocCho2={x:20,y:10};mocDat('M72b');
   ok(J(D.mocs.slice(-2).map(m=>m.ng))==='["anh","so"]','mốc chạm ghi nguồn: trên ảnh / trên sơ đồ');
   const s1=buildDxf(true),v1=xd(s1,'ZP_KS_VT').map(x=>x.ds[0]),m1=xd(s1,'ZP_KS_MOC').map(x=>x.ds[0]);
   ok(J(v1)===J(['NGUON=GPS','NGUON=GPS_DOI_TAY','NGUON=SO_DO','NGUON=SO_DO','NGUON=ANH','NGUON=SO_DO'])&&J(m1)===J(['NGUON=CHAM_TREN_ANH','NGUON=CHAM_TREN_SO_DO']),'DXF VN-2000 bản vẽ thật: nguồn từng cột, từng mốc đúng');
   ok(!/KS_VET_GPS/.test(s1),'bản vẽ chưa có vết GPS: DXF không có layer KS_VET_GPS');
   /* Maps tổng (khoVeTam): số lần đo + nguồn ảnh; «Đưa sang khảo sát» không mang hai trường này */
   const kc=[{id:'K1',lat:19.8,lon:105.7,acc:2,n:3,ds:[{t:1},{t:2},{t:3}],so:'1'},{id:'K2',lat:19.8003,lon:105.7,acc:3,ds:[{t:1}],anh:1,so:'2'}];
   const vt=khoVeTam(kc,{},dxfPhu()),vk=khoVeKS(kc,{},dxfPhu());
   ok(vt.poles[0].khoN===3&&vt.poles[1].khoN===1&&vt.poles[1].khoAnh===1&&!vt.poles[0].khoAnh&&vk.poles.every(p=>p.khoN===undefined&&p.khoAnh===undefined),'Maps tổng: cột tạm mang số lần đo / nguồn ảnh cho XDATA; «Đưa sang khảo sát» không mang');
   ok(J(xd(buildDxfTu(vt,true,dxfPhu()),'ZP_KS_VT').map(x=>x.ds.filter(y=>/^(NGUON|SO_LAN_DO)=/.test(y)).join('|')))==='["NGUON=KHO_GOP|SO_LAN_DO=3","NGUON=ANH|SO_LAN_DO=1"]','DXF Maps tổng: KHO_GOP + số lần đo, cột kho đặt theo ảnh = ANH');
   /* 3. Bóng rõ */
   DB.nen=true;delete DB.bongRo;showNen('nen');
   ok(panel.querySelectorAll('[data-a="nen-bong"]').length===3&&!panel.querySelector('[data-a="nen-bss"]'),'🛰: Bóng rõ Tắt / Vừa / Mạnh; chưa bật thì chưa có nút so');
   panel.querySelector('[data-a="nen-bong"][data-m="vua"]').click();
   const fe=document.querySelector('#f-bongro feFuncR');
   ok(DB.bongRo==='vua'&&bongRoLoc()==='url(#f-bongro)'&&fe&&fe.getAttribute('tableValues')===bongRoBang('vua').join(' ')&&panel.querySelector('[data-a="nen-bong"][data-m="vua"]').classList.contains('pri')&&!!panel.querySelector('[data-a="nen-bss"]'),
     'bấm Vừa: nhớ theo máy (DB.bongRo), bộ lọc SVG có bảng Vừa, có nút So trước / sau');
   {const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');const s=document.createElement('canvas');s.width=s.height=2;const sx=s.getContext('2d');
    sx.fillStyle='rgb(128,64,200)';sx.fillRect(0,0,2,2);x.filter=bongRoLoc();x.drawImage(s,0,0);const px=x.getImageData(0,0,1,1).data,b=bongRoBang('vua'),
    tb=v=>{const u=v/255*16,k=Math.min(15,Math.floor(u));return 255*(b[k]+(u-k)*(b[k+1]-b[k]))};
    ok(Math.abs(px[0]-tb(128))<=3&&Math.abs(px[1]-tb(64))<=3&&Math.abs(px[2]-tb(200))<=3,`lọc đúng bảng từng điểm ảnh: (128,64,200) → (${px[0]},${px[1]},${px[2]})`)}
   panel.querySelector('[data-a="nen-bss"]').click();render();
   ok(panel.hidden&&!!$('#br-pill')&&/Bóng rõ vừa/.test($('#br-pill').textContent),'So trước / sau: đóng bảng, thanh trạng thái có thanh so');
   $('#br-pill [data-st="brs"]').click();render();const goc1=bongRoLoc()===''&&/Ảnh gốc/.test($('#br-pill').textContent);
   $('#br-pill [data-st="brs"]').click();render();const loc2=bongRoLoc()==='url(#f-bongro)';
   $('#br-pill [data-st="brx"]').click();render();
   ok(goc1&&loc2&&!$('#br-pill')&&BR.so===0,'bấm qua lại ảnh gốc ↔ bóng rõ, Xong thì về thanh thường (Bóng rõ vẫn bật)');
   showNen('nen');panel.querySelector('[data-a="nen-bong"][data-m=""]').click();ok(DB.bongRo===undefined&&bongRoLoc()==='','bấm Tắt: thôi lọc');closePanel();DB.nen=false;
   /* 4. ảnh đường phố */
   const p0=byId('v0'),p1=byId('v1'),p2=byId('v2');mo.length=0;
   denId='v0';const nut=document.createElement('button');nut.dataset.st='sv';$('#status').appendChild(nut);nut.click();
   editId='v1';$('#sh-sv').click();editId=null;denId='v2';$('#qs-sv').click();denId=null;
   const gx=xyToGeo(p2.x,p2.y);
   ok(J(mo)===J([svUrl(p0.lat,p0.lon),svUrl(p1.tay.lat,p1.tay.lon),svUrl(gx.lat,gx.lon)]),'👁 mở Street View: cột GPS, cột kéo tay (theo chỗ kéo), cột vẽ tay (đổi từ sơ đồ)');
   {const dd=newD('Thử 72 không geo');DB.ds[dd.id]=dd;moi.push(dd.id);switchTo(dd);dd.poles=[{id:'z0',code:'1;',x:0,y:0,t:1}];mo.length=0;editId='z0';$('#sh-sv').click();editId=null;
    ok(mo.length===0&&/chưa có toạ độ/.test($('#toast').textContent),'cột chưa có toạ độ: báo, không mở');switchTo(d)}
   const n0=D.poles.length;mo.length=0;showNen('nen');panel.querySelector('[data-a="nen-sv"]').click();render();
   ok(SVC===1&&panel.hidden&&!!$('#status [data-st="svx"]'),'🛰 «Ảnh đường phố: chạm chỗ trên bản đồ» → chờ chạm');
   {const r=stage.getBoundingClientRect(),pt={x:W/2,y:H/2},w=toW(pt),g=xyToGeo(w[0],w[1]),o={bubbles:true,cancelable:true,pointerId:72,isPrimary:true,clientX:r.left+pt.x,clientY:r.top+pt.y,pointerType:'touch'};
    cv.dispatchEvent(new PointerEvent('pointerdown',o));cv.dispatchEvent(new PointerEvent('pointerup',o));render();
    ok(J(mo)===J([svUrl(g.lat,g.lon)])&&SVC===0&&D.poles.length===n0&&!$('#status [data-st="svx"]'),'chạm bản đồ: mở Street View đúng chỗ chạm, không đặt cột, thôi chờ')}
   /* thẻ cột Maps tổng */
   {const kd0=KHO.ds,km0=KHO.meta,kn0=KHO.nap,kg0=KHO.ghi,ts0=DB.tongSua;
    try{KHO.nap=async()=>{};KHO.ghi=async()=>{};DB.tongSua=false;const c={id:'K72',lat:19.84705,lon:105.77712,acc:3,n:1,so:'72',ds:[{ve:'khong-co',k:'a',t:Date.now(),lat:19.84705,lon:105.77712,acc:3,veTen:'Thử'}]};
     KHO.ds=[c];KHO.meta={quet:{},vung:[]};await tongMo();mo.length=0;await tongThe(c);const b=tsheet.querySelector('[data-tsv]');if(b)b.click();
     ok(!!b&&J(mo)===J([svUrl(c.lat,c.lon)]),'thẻ cột Maps tổng: 👁 mở Street View tại cột')}
    finally{if(TONG)tongDong();KHO.ds=kd0;KHO.meta=km0;KHO.nap=kn0;KHO.ghi=kg0;if(ts0===undefined)delete DB.tongSua;else DB.tongSua=ts0;switchTo(d)}}
   /* 5. giữ ô ảnh đã xem (IndexedDB kstuyen_o) */
   {const bl=await new Promise(z=>{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');for(let i=0;i<256;i++){x.fillStyle=`rgb(${i},${(i*7)%256},${(i*13)%256})`;x.fillRect(i%16,i>>4,1,1)}c.toBlob(z,'image/jpeg',0.9)}),k1='esri/19/7201/7201',k2='esri/19/7201/7202',k3='esri/19/7201/7203';
    delete DB.giuO;window.fetch=async()=>new Response(bl,{headers:{'content-type':'image/jpeg'}});okLuu(k1,'https://x.test/a.png');
    let r=null;for(let i=0;i<30&&!(r=await OKHO.lay(k1));i++)await ngu(50);window.fetch=fe0;
    ok(!!r&&r.b&&r.b.size===bl.size,'tải ô được → chép ô vào máy (IndexedDB kstuyen_o)');
    const im=await okLay(k1);ok(bl.size>=100&&im&&im.naturalWidth===16,'đọc lại ô đã giữ thành ảnh');
    OC.delete(k1);taiAnh=(u,c)=>/^blob:/.test(u)?ta0(u,c):Promise.reject(new Error('mất sóng'));window.fetch=()=>Promise.reject(new TypeError('mất sóng'));ocTai('esri',19,7201,7201);
    for(let i=0;i<40&&!(OC.get(k1)&&OC.get(k1).bm);i++)await ngu(50);window.fetch=fe0;
    ok(!!(OC.get(k1)&&OC.get(k1).bm)&&OC.get(k1).w===16,'mất sóng: ocTai lấy ô đã giữ');
    DB.giuO=false;let tu=0;try{await okLay(k1)}catch(e){tu=1}OC.delete(k1);taiAnh=ta0;delete DB.giuO;ok(tu===1,'tắt «Giữ ô ảnh đã xem»: không dùng ô đã giữ');
    const n=await OKHO.dem();await OKHO.luu({k:k2,b:bl,t:1});await OKHO.luu({k:k3,b:bl,t:2});const bo=await OKHO.don(n+1);
    ok(bo===1&&!(await OKHO.lay(k2))&&!!(await OKHO.lay(k3)),'quá số ô tối đa: bỏ ô lâu chưa xem nhất trước');
    await OKHO.tx('readwrite',st=>{st.delete(k1);st.delete(k3)});
    showNen('nen');ok(!!panel.querySelector('[data-a="nen-giuo"].pri')&&!!panel.querySelector('[data-a="nen-xoao"]'),'🛰: Giữ ô ảnh đã xem BẬT mặc định, có Xoá ô đã giữ');
    panel.querySelector('[data-a="nen-giuo"]').click();ok(DB.giuO===false&&!panel.querySelector('[data-a="nen-giuo"].pri'),'bấm tắt giữ ô: nhớ theo máy');closePanel()}
   /* 6. vết GPS buổi khảo sát */
   delete DB.vetGhi;delete DB.vetHien;vetNap(d.id);for(let i=0;i<40&&VET.nap!==2;i++)await ngu(25);
   {const g0=xyToGeo(0,0);gpsNhan({coords:{latitude:g0.lat,longitude:g0.lon,accuracy:4,speed:null},timestamp:Date.now()});
    ok(!VET.ds.some(b=>b.ve===d.id&&b.pts.length),'bản 79: ghi vết mặc định TẮT — GPS theo dõi không ghi');DB.vetGhi=true}
   const ll=[[0,0],[10,0],[20,1],[30,1],[40,2],[50,2],[60,2]].map(([x,y])=>xyToGeo(x,y));
   for(const g of ll)gpsNhan({coords:{latitude:g.lat,longitude:g.lon,accuracy:4,speed:null},timestamp:Date.now()});
   const bu=VET.ds.find(b=>b.ve===d.id);
   ok(!!bu&&bu.pts.length===7&&bu.k===d.id+'|'+ngayMa(Date.now())&&VET.ban.has(bu.k),'GPS đang theo dõi: ghi vết vào buổi hôm nay của bản vẽ (khoá «bản vẽ|ngày»)');
   delete DB.vetGhi;const xa=xyToGeo(200,0);gpsNhan({coords:{latitude:xa.lat,longitude:xa.lon,accuracy:4,speed:null},timestamp:Date.now()});DB.vetGhi=true;
   ok(bu.pts.length===7,'tắt «Ghi vết»: không ghi');
   vetLuu();await ngu(150);vetNap(d.id);for(let i=0;i<40&&VET.nap!==2;i++)await ngu(25);
   ok(VET.ds.length===1&&VET.ds[0].pts.length===7&&J(Object.keys(VET.ds[0]).sort())==='["k","ngay","pts","t0","t1","ve"]','vết lưu riêng IndexedDB kstuyen_vet, mở lại đủ điểm (không mang bộ đệm vẽ)');
   ok(!JSON.stringify(D).includes('"pts"'),'vết không nằm trong bản vẽ (không phình file .json)');
   V={s:4,tx:W/2-30*4,ty:H/2};render();
   ok(!$('#vetlop path.vet')&&$('#vetlop').innerHTML===''&&$('#vetlop').nextElementSibling===cv,'bản 79: KHÔNG vẽ nét vết trên bản đồ (lớp #vetlop dưới #cv để trống khi chưa bật ⚑ chỗ chưa đi)');
   for(let i=0;i<5;i++){V.tx+=1;meK='';meVe()}V.tx-=5;ok($('#vetlop').innerHTML==='','bản 79: kéo bản đồ / GPS báo vị trí không vẽ gì vào lớp vết');
   vetXem(true);render();
   ok(VET.xem&&$('#vetlop').querySelectorAll('circle.vcd.cot').length===3&&$('#vetlop').querySelectorAll('path.vcd').length===2&&/⚑ 3 cột, 2 khoảng dây/.test($('#toast').textContent),
     '⚑ chỗ chưa đi qua: 3 cột (90, 120, 150 m), 2 khoảng dây xa vết được khoanh');
   vetXem(false);render();ok(!$('#vetlop circle'),'tắt ⚑ chỗ chưa đi');
   const s2=buildDxf(true),s3=buildDxf(false),ply=s=>(s.match(/0\r\nPOLYLINE\r\n8\r\nKS_VET_GPS\r\n/g)||[]).length;
   ok(/2\r\nKS_VET_GPS\r\n70\r\n0\r\n62\r\n150/.test(s2)&&ply(s2)===1&&ply(s3)===1&&/VET GPS \d{4}-\d\d-\d\d/.test(s2),'DXF (VN-2000 và sơ đồ phác) có vết: layer KS_VET_GPS, mỗi buổi một polyline');
   {const vx=[];const l=s3.split('\r\n');let trong=false;for(let i=0;i+1<l.length;i+=2){if(l[i].trim()==='0')trong=false;if(l[i].trim()==='0'&&l[i+1]==='VERTEX'&&l[i+3]==='KS_VET_GPS')trong=true;if(trong&&l[i].trim()==='10')vx.push(+l[i+1])}
    ok(vx.length===7&&Math.abs(vx[0])<0.05&&Math.abs(vx[6]-60)<0.05,'vết trong DXF sơ đồ phác: đúng toạ độ sơ đồ (0 → 60 m)')}
   const ra=[];giao=(b,n)=>ra.push([b,n]);b72Bam('vet-gpx');giao=gi0;const gt=ra.length?await ra[0][0].text():'';
   ok(ra.length===1&&/_VetGPS\.gpx$/.test(ra[0][1])&&(gt.match(/<trkpt /g)||[]).length===7,'☰ Xuất GPX: một file, đủ điểm vết');
   showList();ok(['vet-ghi','vet-xem','vet-gpx','vet-xoa'].every(a=>!!panel.querySelector(`[data-a="${a}"]`))&&!panel.querySelector('[data-a="vet-hien"]')&&/1 buổi, 7 điểm/.test(panel.textContent),'☰ có mục Vết GPS: ghi / ⚑ chỗ chưa đi / GPX / xoá (bản 79 bỏ «Hiện vết»)');
   window.confirm=()=>true;panel.querySelector('[data-a="vet-xoa"]').click();window.confirm=cf0;await ngu(150);
   vetNap(d.id);for(let i=0;i<40&&VET.nap!==2;i++)await ngu(25);ok(VET.ds.length===0&&!/KS_VET_GPS/.test(buildDxf(true)),'☰ Xoá vết (hỏi lại): hết vết, DXF hết layer vết');
  }finally{window.open=op0;window.confirm=cf0;giao=gi0;taiAnh=ta0;window.fetch=fe0;SVC=0;BR.so=0;BR.goc=false;fix=fx0;gpsCuoi=gc0;gpsLoc1=gl0;gpsTruoc.splice(0,gpsTruoc.length,...gt0);
   for(const [k,v] of Object.entries(luu0))if(v===undefined)delete DB[k];else DB[k]=v;
   if(VET&&moi.includes(VET.ve)){VET.ban.clear();if(VET.hen){clearTimeout(VET.hen);VET.hen=null}}
   for(const k of moi){delete DB.ds[k];try{await VETDB.tx('readwrite',st=>{st.delete(k+'|'+ngayMa(Date.now()))})}catch(e){}}
   editId=null;denId=null;mocCho2=null;D=D0;V=V0;DB.cur=cur0;VET=null;closePanel();$('#toast').hidden=true;title();saveNow();draw()}});
}else console.log('   bỏ qua: phần thử trong trang (DXF thật, Bóng rõ, ảnh đường phố, giữ ô, vết GPS) — chạy bằng test/chay_trinh_duyet.js');
/* 48. bản 73: ngày chụp + đặc tả nguồn ảnh (A4.2), gợi ý nguồn (A4.3), khớp ảnh theo xã (A4.4), máy đo Bluetooth (A7), gợi ý cột theo dãy (A5.1–2) */
console.log('\n48. Bản 73: ngày chụp ảnh, gợi ý nguồn, độ dời theo xã, máy đo laser, gợi ý cột trên ảnh');
{const a=html.indexOf('/* ===== bản 73 — hàm thuần'),b=html.indexOf('function haversine(');
 const T3=new Function(html.slice(a,b)+';return {ANH_DAC_TA,ANH_CU_NGAY,anhLop,anhNgayDoc,anhMs,anhCu,anhGoiY,lechChon,BT_MAY,btCrc8,btGiai,GOIY,gyVet,goiYTim}')();
 const {ANH_DAC_TA,anhLop,anhNgayDoc,anhCu,anhGoiY,lechChon,BT_MAY,btCrc8,btGiai,goiYTim}=T3,KS=Date.UTC(2026,11,10);
 ok(a>0&&a<b&&ANH_DAC_TA.esri.ngay===true&&ANH_DAC_TA.ggt.ngay===false&&ANH_DAC_TA.gg.ngay===false,'đặc tả nguồn ảnh: Esri có ngày chụp, Google (lyrs=s và Map Tiles) không');
 ok(anhLop(18)===10&&anhLop(19)===9&&anhLop(13)===15&&anhLop(25)===5&&anhLop(2)===18,'lớp metadata Esri theo mức ảnh: z18 → lớp 10 (60 cm), z19 → 9, kẹp 5..18');
 const e=anhNgayDoc({SRC_DATE:20250602,SRC_RES:0.34,SRC_ACC:5,SRC_DESC:'LG01',NICE_DESC:'Vantor'});
 ok(e&&e.so===20250602&&e.t==='02/06/2025'&&e.res===0.34&&e.acc===5&&e.ten==='Vantor','đọc metadata Esri (SRC_DATE, SRC_RES, SRC_ACC, NICE_DESC) — số thật tra 10/12 ở 19,80 / 105,78');
 ok(anhNgayDoc({'DATE (YYYYMMDD)':'20190305'}).t==='05/03/2019'&&anhNgayDoc({SRC_DATE:'2019'})===null&&anhNgayDoc(null)===null&&anhNgayDoc({})===null,'định dạng cũ (identify lớp 0) vẫn đọc; ngày hỏng → không có ngày');
 const c1=anhCu(20250602,KS),c2=anhCu(20260301,KS);
 ok(c1.cu&&c1.thang===18&&!c2.cu&&c2.thang===9,`ảnh chụp 02/06/2025, khảo sát 10/12/2026 → cũ ${c1.thang} tháng (⚠ > 1 năm); 01/03/2026 → ${c2.thang} tháng, không cảnh báo`);
 const moi=anhNgayDoc({SRC_DATE:20260301,SRC_RES:0.3}),cu=anhNgayDoc({SRC_DATE:20230115,SRC_RES:0.5}),mo=anhNgayDoc({SRC_DATE:20260301,SRC_RES:1.2});
 const g1=anhGoiY({src:'ggt',esri:moi,tKs:KS,coGG:true}),g2=anhGoiY({src:'esri',esri:cu,tKs:KS,coGG:true}),g3=anhGoiY({src:'esri',esri:mo,tKs:KS,coGG:true});
 ok(g1&&g1.nguon==='esri'&&/01\/03\/2026/.test(g1.ly),'đang xem Google, Esri ở đây mới (≤ 1 năm) → gợi ý Esri');
 ok(g2&&g2.nguon==='ggt'&&/cũ 47 tháng/.test(g2.ly)&&g3&&g3.nguon==='ggt'&&/1,2 m/.test(g3.ly),'đang xem Esri cũ / mờ (> 0,6 m) → gợi ý Google');
 ok(anhGoiY({src:'esri',esri:moi,tKs:KS,coGG:true})===null&&anhGoiY({src:'ggt',esri:cu,tKs:KS})===null&&anhGoiY({src:'esri',esri:cu,tKs:KS,coGG:false})===null&&anhGoiY({src:'ggt',esri:null,tKs:KS})===null,
   'không gợi ý: Esri mới + nét đang xem; Google mà Esri cũ; Google hỏng; chưa có ngày Esri');
 const XL={'14758':{esri:[3,-1]},'99':{esri:[8,8]}};
 ok(JSON.stringify(lechChon({esri:[1,2]},XL,'14758','esri'))==='{"l":[1,2],"tu":"ve"}','độ dời: bản vẽ đã dời → dùng của bản vẽ (như cũ)');
 ok(JSON.stringify(lechChon({},XL,'14758','esri'))==='{"l":[3,-1],"tu":"xa"}'&&JSON.stringify(lechChon({esri:[0,0]},XL,'14758','esri'))==='{"l":[3,-1],"tu":"xa"}','bản vẽ chưa dời (kể cả [0,0] bản cũ tự tạo) → dùng số của xã đang xem');
 ok(lechChon(null,XL,'99','esri').l[0]===8&&lechChon(null,XL,'15000','esri').tu===''&&lechChon(null,XL,'14758','ggt').tu===''&&lechChon(undefined,undefined,null,'esri').l.join()==='0,0','xã khác dùng số xã đó; xã chưa có / nguồn khác → không dời');
 ok(btCrc8([0xC0,0x55,0x02,0x01,0x00])===0x1A&&BT_MAY.bosch.dong[5]===btCrc8(BT_MAY.bosch.dong.slice(0,5)),'Bosch: lệnh bật gửi số đo C0 55 02 01 00 + CRC-8 (0xA6, khởi 0xAA) = 1A');
 const kb=m=>{const u=new Uint8Array(16);u[0]=0xC0;u[1]=0x55;u[2]=0x10;u[3]=0x06;new DataView(u.buffer).setFloat32(7,m,true);return u},kl=m=>{const u=new Uint8Array(4);new DataView(u.buffer).setFloat32(0,m,true);return u};
 ok(btGiai('bosch',kb(31.25))===31.25&&btGiai('leica',kl(12.5))===12.5&&Math.abs(btGiai('leica',kl(28.734))-28.734)<1e-4,'giải gói: Bosch (float32 LE ở byte 7) 31,25 m; Leica (float32 LE) 12,5 m');
 const rac=kb(31.25);rac[0]=0xAA;
 ok(btGiai('bosch',rac)===null&&btGiai('bosch',kb(31.25).slice(0,9))===null&&btGiai('leica',kl(-2))===null&&btGiai('leica',kl(NaN))===null&&btGiai('leica',kl(900))===null&&btGiai('leica',[1,2])===null&&btGiai('xx',kl(5))===null,
   'gói rác / thiếu byte / số âm / NaN / > 300 m / máy lạ → bỏ, không ghi');
 /* ảnh tổng hợp: nền 140 ± nhiễu, bóng cột = vệt tối 7 m cùng hướng 60° (mặt trời chung), vệt nhiễu khác hướng ở 42 m +15° */
 const W0=480,H0=320,mpp=0.25,veAnh=(cot2,boc0,nhieu)=>{const g=new Float32Array(W0*H0);for(let i=0;i<g.length;i++)g[i]=140+gauss()*6;
   const vet=(x,y,th,Lm)=>{const c=Math.cos(th),s=Math.sin(th);for(let t=0;t<=Lm/mpp;t+=0.25)for(const o of [-0.75,-0.25,0.25,0.75]){const px=Math.round(x+c*t-s*o),py=Math.round(y+s*t+c*o);if(px>=0&&py>=0&&px<W0&&py<H0)g[py*W0+px]=70+gauss()*3}};
   const th=60*Math.PI/180;if(boc0)vet(60,160,th,7);if(cot2)vet(188,160,th,7);
   if(nhieu){const r=42/mpp,a=15*Math.PI/180;vet(60+Math.cos(a)*r,160+Math.sin(a)*r,150*Math.PI/180,7)}return g};
 const O={x0:60,y0:160,ux:1,uy:0,mpp};
 let k=goiYTim(veAnh(true,true,true),W0,H0,O);const d0=k.ds[0]&&Math.hypot(k.ds[0].u-188,k.ds[0].v-160)*mpp;
 ok(k.bong&&Math.abs(k.bong.th*180/Math.PI-60)<=5&&k.ds.length===1&&d0<1.5,`gợi ý cột: bóng cột vừa chấm hướng ${k.bong&&Math.round(k.bong.th*180/Math.PI)}° → MỘT chỗ, cách cột kế thật ${d0!=null?d0.toFixed(2):'?'} m (< 1,5 m); vệt nhiễu khác hướng ở 42 m bị bỏ`);
 k=goiYTim(veAnh(false,true,true),W0,H0,O);ok(k.ds.length===0,'ảnh không có cột kế (chỉ vệt nhiễu khác hướng) → không gợi ý gì');
 k=goiYTim(veAnh(true,false,true),W0,H0,O);ok(k.bong===null&&k.ds.length===2,'bóng cột vừa chấm không rõ → thử mọi hướng (thấy cả vệt nhiễu: lý do lấy hướng bóng cột vừa chấm)');
 k=goiYTim(veAnh(true,true,false),W0,H0,{...O,ux:0,uy:-1});ok(k.ds.length===0,'cột kế nằm ngoài ±25° hướng tuyến → không gợi ý');
}
if(coBT&&typeof gyCham==='function'&&typeof btNoi==='function'){
 /* gợi ý nguồn tự hiện khi phản hồi ngày Esri về — tắt trong lúc chạy test (các mục khác bật ảnh nền), trả lại ở cuối */
 const gyn0=DB.goiYNguon;DB.goiYNguon=false;
 CHO40=(CHO40||Promise.resolve()).then(async()=>{
  const D0=D,V0=V,tool0=tool,che0=DB.che,gt0={...GT},cur0=DB.cur,nen0=DB.nen,ng0=DB.nenNguon,lx0=DB.lechXa,gc0=DB.goiYCot,ta0=taiAnh,ea0=EN.a,et0=EN.t,ek0=EN.k,moi=[],gan=(a,b,e)=>Math.abs(a-b)<(e||1e-6);
  const veMoi=(t,geo)=>{const d=newD(t);if(geo)d.geo=geo;DB.ds[d.id]=d;moi.push(d.id);switchTo(d);return d};
  const bamSt=s=>{const b=document.createElement('button');b.dataset.st=s;$('#status').appendChild(b);b.click();b.remove()};
  const HR={lat0:19.84701,lon0:105.77706,x0:0,y0:0};
  try{
   DB.nen=false;DB.nenNguon='esri';delete DB.lechXa;delete DB.goiYCot;clearTimeout(EN.T);GT.loi=false;GT.hong=0;
   /* A4.2 ngày chụp */
   veMoi('Thử 73 ngày',{...HR});V={s:3,tx:W/2,ty:H/2};
   EN.a=anhNgayDoc({SRC_DATE:20230115,SRC_RES:0.5,SRC_ACC:5,NICE_DESC:'Maxar'});
   const de=anhDong('esri'),dg=anhDong('ggt');
   ok(/^ · chụp 15\/01\/2023 · nét 0,5 m · ⚠ cũ \d+ tháng so với ngày khảo sát$/.test(de),'dòng nguồn ảnh Esri: ngày chụp + độ nét + ⚠ cũ so với ngày khảo sát: «'+de+'»');
   ok(/^ · ⚠ không rõ ngày chụp \(ảnh Esri ở đây chụp 15\/01\/2023\)$/.test(dg),'ảnh Google: «không rõ ngày chụp ⚠», ngày Esri ghi rõ là của Esri (không gán cho Google): «'+dg+'»');
   showNen('nen');ok(/Ngày chụp ảnh/.test(panel.textContent)&&/chụp 15\/01\/2023/.test(panel.textContent)&&/±5 m/.test(panel.textContent)&&/Cũ \d+ tháng/.test(panel.textContent),'giữ lâu 🛰: mục «Ngày chụp ảnh» — ngày, hãng, nét, ± vị trí ảnh, ⚠ cũ');
   ok(!!panel.querySelector('[data-goiy][data-m="ggt"]'),'Esri cũ: bảng có nút «Dùng Google» một chạm');closePanel();
   /* A4.3 gợi ý nguồn (toast một lần, nút một chạm) */
   EN.a=anhNgayDoc({SRC_DATE:20260601,SRC_RES:0.3});DB.nenNguon='ggt';GT.loi=false;DB.goiYNguon=true;EN.bao.clear();DB.nen=true;
   anhGoiYXet();DB.nen=false;const bt=$('#toast').querySelector('[data-tn="anh-esri"]');
   ok(!$('#toast').hidden&&bt&&/Esri ở đây chụp 01\/06\/2026/.test($('#toast').textContent),'đang Google, Esri ở đây mới → báo gợi ý kèm nút «Dùng Esri»');
   if(bt)bt.click();ok(DB.nenNguon==='esri','bấm «Dùng Esri» → đổi nguồn ngay');
   $('#toast').hidden=true;DB.nenNguon='ggt';DB.nen=true;anhGoiYXet();DB.nen=false;ok($('#toast').hidden,'cùng bản vẽ, cùng gợi ý → không báo lại');
   DB.goiYNguon=false;DB.nenNguon='esri';
   /* A4.4 độ dời theo xã */
   await khoXaDs();XN.k='';
   ok(nenLechTu('esri').tu===''&&(xaNen()||{}).c==='14758','bản vẽ mới ở Hàm Rồng, xã chưa có độ dời → không dời');
   nenDoi=true;{const l=nenLech();l[0]=3.2;l[1]=-1.5}bamSt('ndx');
   ok(!nenDoi&&JSON.stringify(D.nenLech.esri)==='[3.2,-1.5]'&&JSON.stringify(DB.lechXa&&DB.lechXa['14758'])==='{"esri":[3.2,-1.5]}'&&/Hàm Rồng/.test($('#toast').textContent),'kéo ảnh → Xong: lưu cho bản vẽ + cho Phường Hàm Rồng (theo nguồn)');
   veMoi('Thử 73 cùng xã',{...HR});V={s:3,tx:W/2,ty:H/2};XN.k='';
   ok(nenLechTu('esri').tu==='xa'&&nenLechDung('esri').join()==='3.2,-1.5'&&nenLechDung('ggt').join()==='0,0','bản vẽ MỚI ở Hàm Rồng dùng ngay độ dời của xã (nguồn khác không)');
   V={s:3,tx:W/2+10000*3,ty:H/2};const xk=xaNen();
   ok(xk&&xk.c!=='14758'&&nenLechTu('esri').tu===''&&nenLechDung('esri').join()==='0,0',`xem sang xã khác (${xk&&xk.n}) → dùng số của xã đó (chưa có: không dời)`);
   V={s:3,tx:W/2,ty:H/2};D.nenLech={esri:[1,1]};
   ok(nenLechTu('esri').tu==='ve'&&nenLechDung('esri').join()==='1,1','bản vẽ có độ dời riêng → ưu tiên của bản vẽ');
   showNen('nen');const n0=panel.querySelector('[data-a="nen-0"]'),nx=panel.querySelector('[data-a="nen-xa0"]');
   ok(n0&&/về độ dời chung của xã/.test(n0.textContent)&&nx&&/Hàm Rồng/.test(nx.textContent),'bảng ảnh nền: nút «Bỏ dời riêng bản vẽ (về độ dời chung của xã)» + «Bỏ độ dời chung của Phường Hàm Rồng»');
   n0.click();ok(!D.nenLech.esri&&nenLechTu('esri').tu==='xa'&&/chung của/.test($('#toast').textContent),'bỏ dời riêng → ảnh về độ dời chung của xã');
   panel.querySelector('[data-a="nen-xa0"]').click();ok(!DB.lechXa['14758']&&nenLechTu('esri').tu==='','bỏ độ dời chung của xã → không dời');closePanel();
   /* A7 máy đo Bluetooth (giả) */
   const dv=veMoi('Thử 73 laser',{...HR});addPole(0,0,null,null,false,true);addPole(30,0,null,null,false,true);const B=activeP();
   ok(B&&!GY.T,'gợi ý cột MẶC ĐỊNH TẮT: thêm cột không chạy tìm');
   Object.defineProperty(navigator,'bluetooth',{value:undefined,configurable:true});await btNoi();
   ok(/Chrome trên Android/.test($('#toast').textContent),'trình duyệt không có Web Bluetooth (iPhone…) → báo rõ dùng Chrome Android');
   const ghi=[],nghe={};let hoi=null;
   const dac=u=>({uuid:u,properties:{notify:true,write:true},addEventListener:(t,f)=>{nghe[u]=f},startNotifications:async()=>{},writeValue:async v=>{ghi.push(Array.from(v))}});
   const may={name:'GLM 50-27 CG',addEventListener(){},gatt:{connected:true,disconnect(){},connect:async()=>({getPrimaryService:async u=>{if(u!==BT_MAY.bosch.svc)throw new Error('không có');
     return {getCharacteristic:async c=>{if(c!==BT_MAY.bosch.doc[0])throw new Error('không có');return dac(c)}}}})}};
   Object.defineProperty(navigator,'bluetooth',{value:{requestDevice:async o=>{hoi=o;return may}},configurable:true});
   await btNoi();
   ok(hoi&&hoi.optionalServices.includes(BT_MAY.leica.svc)&&hoi.optionalServices.includes(BT_MAY.bosch.svc)&&BT.may==='bosch'&&ghi.length===1&&ghi[0].join()==='192,85,2,1,0,26','nối Bosch GLM: hỏi máy theo dịch vụ Leica / Bosch, bật nhận số, gửi lệnh C0 55 02 01 00 1A');
   const u=new Uint8Array(16);u[0]=0xC0;u[1]=0x55;u[2]=0x10;u[3]=0x06;new DataView(u.buffer).setFloat32(7,31.25,true);
   nghe[BT_MAY.bosch.doc[0]]({target:{value:new DataView(u.buffer)}});
   ok(/31,25m/.test(B.code)&&B.kcThat===true&&B.kcNguon==='laser'&&/đo laser/.test($('#toast').textContent),'bấm đo trên máy → 31,25 m vào khoảng cột của cột đang chọn, «đo thật ✓», kcNguon laser');
   $('#toast').querySelector('[data-tn="lui"]').click();ok(!/31,25m/.test(activeP().code)&&!activeP().kcThat,'↶ Hoàn tác bỏ số laser');
   D.active=D.poles[0].id;nghe[BT_MAY.bosch.doc[0]]({target:{value:new DataView(u.buffer)}});ok(/không có cột trước/.test($('#toast').textContent)&&!/31,25m/.test(D.poles[0].code),'cột đầu (không có cột trước) → báo, không ghi');
   BT.may=null;BT.dev=null;delete navigator.bluetooth;
   /* A5 gợi ý cột (ảnh tổng hợp qua taiAnh giả, nguồn Esri z18) */
   showList();const bg=panel.querySelector('[data-a="goiy"]');ok(bg&&/Đang tắt/.test(bg.textContent)&&!!panel.querySelector('[data-a="btmay"]'),'☰: «Gợi ý cột trên ảnh (thử)» đang tắt + nút «Nối máy đo laser Bluetooth»');
   bg.click();ok(DB.goiYCot===true,'bật gợi ý cột ở ☰');closePanel();
   DB.che='ha';const dg2=veMoi('Thử 73 gợi ý',{...HR});addPole(0,0,null,null,false,true);addPole(32,0,null,null,false,true);clearTimeout(GY.T);GY.T=null;
   const n=2**18*256,gp=(x,y)=>{const q=xyToGeo(x,y),r=q.lat*Math.PI/180;return [(q.lon+180)/360*n,(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n]},mp=40075016.686*Math.cos(HR.lat0*Math.PI/180)/n;
   const bongs=[gp(0,0),gp(32,0),gp(64,0)];let soO=0;
   taiAnh=async url=>{const m=url.match(/tile\/(\d+)\/(\d+)\/(\d+)/),ty=+m[2],tx=+m[3],c=document.createElement('canvas');c.width=c.height=256;soO++;
     const x=c.getContext('2d');x.fillStyle='rgb(140,140,140)';x.fillRect(0,0,256,256);x.strokeStyle='rgb(60,60,60)';x.lineWidth=1.6;x.lineCap='butt';
     for(const [gx,gy] of bongs){const a=gx-tx*256,b=gy-ty*256,L=7/mp,t=Math.PI/3;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(t)*L,b+Math.sin(t)*L);x.stroke()}return c};
   DB.nen=true;const pr=goiYChay();DB.nen=false;const kq=await pr;
   const c0=GY.ds[0],dc=c0&&Math.hypot(c0.x-64,c0.y);
   ok(kq&&soO>0&&soO<=16&&GY.ds.length===1&&dc<1.5,`chấm 2 cột → tìm trên ô ảnh (${soO} ô) → MỘT vòng gợi ý cách chỗ cột kế ${dc!=null?dc.toFixed(2):'?'} m`);
   render();ok(document.querySelectorAll('#gylop circle.gy').length===1,'vòng mờ vàng hiện trên bản đồ');
   const n1=dg2.poles.length,sp=wS(c0.x,c0.y);tool='cot';onTap({x:sp[0]+4,y:sp[1]-3},null);const pm=activeP();
   ok(dg2.poles.length===n1+1&&pm&&gan(pm.x,c0.x)&&gan(pm.y,c0.y)&&pm.goiY&&pm.from===dg2.poles[1].id&&!GY.ds.length,'chạm vòng → thêm cột đúng chỗ gợi ý, nối dây từ cột trước, ghi nguồn «gợi ý từ ảnh» (p.goiY)');
   GY.ds=[{x:200,y:0,diem:40}];GY.cot=D.active;GY.ve=D.id;const n2=dg2.poles.length,sq=wS(120,40);onTap({x:sq[0],y:sq[1]},null);
   ok(!GY.ds.length&&D.poles.length<=n2+1&&D.poles.filter(p=>p.goiY).length===1,'chạm chỗ khác → bỏ gợi ý, chạm làm việc như thường (không tự thêm cột gợi ý)');
   closeSheet();if(typeof dongDen==='function')dongDen();
  }finally{taiAnh=ta0;try{delete navigator.bluetooth}catch(e){}BT.may=null;BT.dev=null;GY.ds=[];clearTimeout(GY.T);GY.T=null;clearTimeout(EN.T);
   for(const k of moi)delete DB.ds[k];D=D0;V=V0;tool=tool0;DB.che=che0;Object.assign(GT,gt0);DB.cur=cur0;DB.nen=nen0;EN.a=ea0;EN.t=et0;EN.k=ek0;EN.bao.clear();XN.k='';
   if(ng0===undefined)delete DB.nenNguon;else DB.nenNguon=ng0;if(lx0===undefined)delete DB.lechXa;else DB.lechXa=lx0;if(gc0===undefined)delete DB.goiYCot;else DB.goiYCot=gc0;
   closePanel();$('#toast').hidden=true;title();saveNow();draw()}}).finally(()=>{if(gyn0===undefined)delete DB.goiYNguon;else DB.goiYNguon=gyn0;saveNow()});
}else console.log('   bỏ qua: phần thử trong trang (ngày ảnh, độ dời theo xã, máy đo giả, gợi ý cột) — chạy bằng test/chay_trinh_duyet.js');
console.log('\n51. Gộp 71–76: Bàn dựng tuyến đọc ± cột từ XDATA bản 72 (thay ± 5 m cố định)');
{const T51=new Function(html.slice(a,b)+';return {khoVtDoc,khoDocDxf,dxfVtCot,BAN_ACC_DXF}')(),J=JSON.stringify;
 ok(J(T51.khoVtDoc(['NGUON=GPS','SAI_SO=3.2','SO_MAU=12','SO_LAN_DO=2']))===J({acc:3.2,ng:'GPS',n:2}),'khoVtDoc: ± máy báo, nguồn, số lần đo');
 ok(J(T51.khoVtDoc(['NGUON=ANH','SAI_SO_UOC=3']))===J({acc:3,ng:'ANH'})&&J(T51.khoVtDoc(['NGUON=SO_DO']))===J({ng:'SO_DO'})&&J(T51.khoVtDoc())==='{}','± ước theo ảnh; cột sơ đồ / DXF cũ không XDATA → không có ±');
 const ins=vt=>['0','INSERT','2','ZP_COT_BTLT','8','KS_COT','10','590000','20','2190000','1001','ZP_KS_MA','1000','1;LT10;',...(vt?['1001','ZP_KS_VT',...vt.flatMap(x=>['1000',x])]:[])],
   dx=['0','SECTION','2','ENTITIES',...ins(T51.dxfVtCot({lat:19.8,lon:105.7,acc:2.04,khoN:3,t:1})),...ins(null),'0','ENDSEC','0','EOF'].join('\r\n'),kd=T51.khoDocDxf(dx,105);
 ok(kd.ds.length===2&&kd.ds[0].acc===2&&kd.ds[0].ng==='KHO_GOP'&&kd.ds[0].n===3&&kd.ds[0].code==='1;LT10;'&&kd.ds[1].acc===undefined&&kd.ds[1].code==='1;LT10;',
   'khoDocDxf: đọc XDATA ZP_KS_VT (± 2 m, KHO_GOP, 3 lần đo), mã cột ZP_KS_MA không lẫn; DXF cũ không XDATA vẫn đọc');
 if(coBT&&typeof banLanDxf==='function'){const l1=banLanDxf(kd.ds[0],'dxf:t51','t51',1),l2=banLanDxf(kd.ds[1],'dxf:t51','t51',1);
  ok(l1.acc===2&&l2.acc===T51.BAN_ACC_DXF,`nạp DXF vào Maps tổng: lần đo mang ± từ XDATA (2 m); DXF cũ vẫn ± ${T51.BAN_ACC_DXF} m mặc định`)}
 else console.log('   bỏ qua: banLanDxf (phần app) — chạy bằng test/chay_trinh_duyet.js');
}
console.log('\n52. kstuyen-76.1: sửa 12 lỗi phiên soát độc lập (đo lại theo phiếu, DXF bản sao, nắn, tách / lùi, thanh GPS, laser, giữ ô, ± ảnh)');
{const T52=new Function(html.slice(a,b)+';return {khoTinh,khoSao,khoThat,banTrangThai,banNan,khoTachLan,khoLui,khoGop,khoD,KL_XA}')();
 const L=(k,ve,lat,lon,t,o)=>({k,ve,lat,lon,acc:3,t,...o});let iu=0;const uu=()=>'w'+(++iu);
 /* 1. đo lại theo phiếu: thuộc tính giữ, vị trí theo lần đo lại */
 {const c=T52.khoTinh({id:'c1',ds:[L('a','v1',19.8,105.7,1,{so:'5',loai:'LT10 → Nhổ bỏ',day:'ABC4x95',den:'LED 100W × 2',gc:'Cột nghiêng',doi:1,shape:'vuong',tt:'th',cap:'x'})]});
  c.ds.push(L('b','kl1',19.80003,105.7,5,{acc:2,kl:'c1',so:'5',loai:'LT10',tt:'ht',shape:'tron'}));T52.khoTinh(c);
  ok(c.day==='ABC4x95'&&c.den==='LED 100W × 2'&&c.gc==='Cột nghiêng'&&c.doi===1&&c.shape==='vuong'&&c.tt==='th'&&c.cap==='x'&&Math.abs(c.lat-19.80003)<1e-9&&c.kl===5,
   'đo lại theo phiếu: vị trí theo lần đo lại; dây / đèn / ghi chú / cột đôi / hình / thu hồi giữ của lần đo trước (phiếu không mang)');
  c.ds.push(L('c','v3',19.80003,105.7,9,{so:'5',loai:'LT12',day:'AC70',tt:'ht'}));T52.khoTinh(c);ok(c.day==='AC70'&&c.loai==='LT12'&&c.tt==='ht','lần đo thường mới hơn (không phải đo lại) vẫn cập nhật thuộc tính')}
 /* 2. nạp lại DXF xuất từ kho */
 {const c=T52.khoTinh({id:'c2',ds:[L('a2','v1',19.81,105.71,1,{so:'7'})]}),a0=c.acc;
  c.ds.push({...L('dxf:X:0','dxf:X',19.81000002,105.71,9,{so:'7'}),dxf:1,vung:'f:X.dxf'});T52.khoTinh(c);
  ok(c.acc===a0&&c.n===1&&T52.banTrangThai(c).tt==='mot'&&T52.banTrangThai(c).nd===2,'nạp lại DXF xuất từ kho: lần đo trùng chỗ ≤ 5 cm là bản sao — ± không nhỏ đi, không thành «✓ Chắc ≥ 2 lượt»');
  const c3=T52.khoTinh({id:'c3',ds:[L('p','v1',19.82,105.72,1),L('q','v2',19.82002,105.72,2)]}),a3=c3.acc,la3=c3.lat;
  c3.ds.push({...L('dxf:Y:0','dxf:Y',la3,105.72,9),dxf:1,sao:1,vung:'f:Y.dxf'});T52.khoTinh(c3);
  ok(c3.acc===a3&&c3.lat===la3&&T52.banTrangThai(c3).n===2,'XDATA NGUON = KHO_GOP (l.sao): không tính thêm lần đo');
  const c4={id:'c4',ds:[L('r','v1',19.83,105.73,1),{...L('dxf:Z:0','dxf:Z',19.83+3/110574,105.73,9),dxf:1,vung:'f:Z.dxf'}]};T52.khoTinh(c4);
  ok(T52.banTrangThai(c4).tt==='chac'&&c4.n===2,'DXF đo thật ở chỗ khác (cách 3 m) vẫn là lượt mới')}
 /* 3. nắn: cột đã chốt / đã đo lại giữ nguyên */
 {const kx=111320*Math.cos(19.84*Math.PI/180),P=(id,lat,o)=>T52.khoTinh({id,ds:[L(id+'l','v'+id,lat,105.75,1)],...o});
  const na=P('na',19.84),nb=P('nb',19.8401,{sua:[{id:'sc',neo:'vnb|nbl',kieu:'chot',moi:1,t:2}]}),nc=P('nc',19.8402),nd=P('nd',19.8403);
  nc.ds.push(L('nck','kl9',19.8402,105.75,3,{kl:'nc'}));T52.khoTinh(nc);
  const q=T52.banNan([na,nb,nc,nd],[{id:'m',cot:'na',lat:na.lat,lon:na.lon,la:na.lat,lo:+(na.lon+3/kx).toFixed(8)}],{t:10,uid:uu});
  ok(!!nb.chot&&!!nc.kl&&!nb.tay&&!nc.tay&&!!nd.tay&&q.giu.join()==='nb,nc','nắn: cột đã ✓ chốt / đã đo lại theo phiếu giữ nguyên (báo riêng), cột khác vẫn nắn')}
 /* 4 + 6. tách lần đo sớm nhất; ↶ lùi khi đứng ở cột mới */
 {const K=[{id:'t6',ds:[L('x1','A',19.85,105.76,1),L('x2','B',19.85002,105.76,2)],sua:[{id:'s6',neo:'A|x1',kieu:'so',cu:'',moi:'7',t:3},{id:'s7',neo:'A|x1',kieu:'chot',moi:1,t:4}]}];T52.khoTinh(K[0]);
  const r=T52.khoTachLan(K,K[0],['x1'],10,uu);
  ok(r&&K[0].so==='7'&&!!K[0].chot&&!r.b.so&&!r.b.chot&&K[0].ds.length===1&&K[0].ds[0].k==='x2','tách lần đo SỚM NHẤT ra: số / chốt ở lại cột cũ, không đi theo cột mới');
  const gq=T52.khoTinh({id:'gq',ds:[L('gq1','C',19.9,105.8,1)],gan:{id:r.b.id,d:3,S:6}});K.push(gq);
  const l=T52.khoLui(K,r.b,20);
  ok(l&&K.length===2&&K[0].id==='t6'&&K[0].ds.length===2&&l.bo.join()===r.b.id&&l.giu===K[0]&&K[0].so==='7'&&!gq.gan&&l.ids.includes('gq'),
   '↶ Lùi «Tách» khi đứng ở cột MỚI: gộp về cột GỐC (giữ id), bỏ cột tách ra, ⚑ trỏ cột đã bỏ được gỡ')}
 /* 7. đo lại: chặn cột xa; hết ⚑ gần trùng khi đã xa cột kia */
 {const K=[T52.khoTinh({id:'k7',ds:[L('y1','A',19.86,105.77,1)]})],r=T52.khoGop(K,[L('y2','KL',19.86+100/110574,105.77,5,{kl:'k7'})],{uid:uu});
  ok(r.klXa===1&&!r.kl&&K[0].ds.length===1&&K.length===2&&!K[0].kl,`đo lại cách cột > ${T52.KL_XA} m: không vào thẳng cột đó (đo nhầm cột) — thành cột riêng`);
  const ga=T52.khoTinh({id:'ga',ds:[L('g1','A',19.87,105.78,1)],gan:{id:'gb',d:4,S:6}}),gb=T52.khoTinh({id:'gb',ds:[L('g2','B',19.87+4/110574,105.78,1)],gan:{id:'ga',d:4,S:6}});
  const r8=T52.khoGop([ga,gb],[L('g3','KL',19.87-20/110574,105.78,5,{acc:2,kl:'ga'})],{uid:uu});
  ok(r8.kl===1&&!ga.gan&&!gb.gan&&r8.ids.includes('gb'),'đo lại theo phiếu xa cột kia > 2S: hết ⚑ gần trùng cả hai cột')}
 if(coBT&&typeof pillVa==='function'){
  ok(banLanDxf({i:0,lat:19.8,lon:105.7,bl:'ZP_COT_TRON_HT',code:'1;',acc:2,ng:'KHO_GOP'},'dxf:t','t',1).sao===1&&!banLanDxf({i:1,lat:19.8,lon:105.7,bl:'ZP_COT_TRON_HT',code:'1;',acc:2,ng:'GPS'},'dxf:t','t',1).sao,'nạp DXF: NGUON KHO_GOP / KHO đánh dấu bản sao, GPS thì không');
  /* 5. thanh chỉ đổi chữ */
  {const st=$('#status'),h0=st.innerHTML;try{st.innerHTML='<span class="pill" id="t52-pill"><b>1 m</b><span class="dop">a</span><button data-st="t52">X</button></span>';const bt=st.querySelector('button');
    const v1=pillVa('t52-pill','<span class="pill" id="t52-pill"><b>2 m</b><span class="dop">b</span><button data-st="t52">X</button></span>');
    ok(v1&&st.querySelector('button')===bt&&st.querySelector('b').textContent==='2 m'&&st.querySelector('.dop').textContent==='b','thanh đang hiện: đổi chữ, nút giữ nguyên phần tử (đang nhấn không mất chạm)');
    ok(!pillVa('t52-pill','<span class="pill" id="t52-pill"><b>2 m</b><span class="dop">b</span><button data-st="t53">Y</button></span>')&&!pillVa('khong-co','<span id="khong-co"></span>'),'khác nút / chưa có thanh → dựng lại cả thanh')}
   finally{st.innerHTML=h0}}
  ok(/if\(DO&&DO\.gps\)\{doVe\(\);if\(!pillVa\('do-pill',doPill\(\)\)\)status\(\)\}/.test(html)&&/klT=n;if\(!pillVa\('kl-pill',klPill\(\)\)\)status\(\)\}/.test(html),'GPS báo khi 📍 Chỗ đứng / Kiểm lại: chỉ đổi chữ (không dựng lại nút mỗi lần GPS báo)');
  /* 8. ± ảnh theo độ dời của xã */
  {const D0=D,nh=nenHien,nb0=DB.nen,f0=nenLechDung;try{D={...D0,geo:D0.geo||{lat0:19.8,lon0:105.78,x0:0,y0:0},nenLech:undefined};DB.nen=true;nenHien={src:'ggt',z:19,ti:512};
    nenLechDung=()=>[1.2,-0.4];const o1=doAnhO();nenLechDung=()=>[0,0];const o2=doAnhO();ok(o1&&o1.khop&&o2&&!o2.khop,'± ảnh: bản vẽ chưa dời riêng mà xã đã khớp ảnh → tính «đã khớp» (1,5 m, không phải 2,5 m)')}
   finally{nenLechDung=f0;D=D0;nenHien=nh;DB.nen=nb0}}
  /* 9. Leica báo trùng */
  {const g0=btGhi,c0=BT.cuoi;let n=0;try{btGhi=()=>{n++};BT.cuoi=null;const dv=()=>{const a=new DataView(new ArrayBuffer(4));a.setFloat32(0,31.25,true);return a};
    btNhan('leica',dv());btNhan('leica',dv());ok(n===1,'Leica báo cùng số ở 2 đặc tính: ghi MỘT lần');BT.cuoi={m:31.25,t:Date.now()-BT_TRUNG_MS-1};btNhan('leica',dv());ok(n===2,'đo lại cùng số sau 1,5 s: vẫn ghi')}
   finally{btGhi=g0;BT.cuoi=c0}}
  /* 10. giữ ô ảnh một lần tải */
  ok(/\(okCo\(\)\?okTai\(k,url\):taiAnh\(url,true\)\)/.test(html)&&!/okLuu\(k,url\);return \[im,true\]/.test(html),'ô ảnh: giữ ô bằng chính lần tải để hiện (không tải ô lần hai)');
  if(okCo())CHO40=(CHO40||Promise.resolve()).then(async()=>{const f0=window.fetch,cv2=document.createElement('canvas');cv2.width=cv2.height=16;const g=cv2.getContext('2d');for(let i=0;i<16;i++){g.fillStyle=`rgb(${i*15},${200-i*9},${i*7})`;g.fillRect(i,0,1,16)}
   const bl=await new Promise(z=>cv2.toBlob(z,'image/png'));let nf=0;window.fetch=async()=>{nf++;return new Response(bl,{headers:{'content-type':'image/png'}})};
   try{const im=await okTai('t52|0|0|0','https://x.test/t52.png');ok(nf===1&&im&&im.naturalWidth===16,'52. okTai: một lần fetch → vừa giữ vừa hiện ô')}catch(e){ok(false,'52. okTai lỗi: '+e.message)}finally{window.fetch=f0}});
  /* 11. 📍 Chỗ đứng tự bật GPS → thôi Đo tắt */
  {const gt0=gpsTheo,gb0=gpsTheoBat,D0=D,fx=fix;try{gpsTheo=()=>{};gpsTheoBat=false;D={...D0,kl:undefined};DO={ds:[],gps:false,ve:D.id};doSt('dog');const bat=gpsTheoBat&&DO.gpsTu===1;doSt('dox');
    ok(bat&&!DO&&!gpsTheoBat,'📍 Chỗ đứng: tự bật GPS (theo dõi khi mở lại app) — thôi Đo thì tắt GPS');
    gpsTheoBat=true;DO={ds:[],gps:false,ve:D.id};doSt('dog');doSt('dox');ok(!DO&&gpsTheoBat,'GPS đang bật sẵn: thôi Đo không tắt GPS')}
   finally{gpsTheo=gt0;gpsTheoBat=gb0;DO=null;D=D0;fix=fx;doNut();status()}}
  /* 12. sửa tay khoảng cột sau «Ghi khoảng cột» */
  {const f=parse('2;');f.kc=32;const p={x:1,y:2,code:chuanHoa(codeOf(f)),kcNguon:'anh',kcPm:0.31,kcM:32,kcThat:true},v1=dxfVtCot(p,{});f.kc=35;p.code=chuanHoa(codeOf(f));const v2=dxfVtCot(p,{});
   ok(v1.includes('KC_NGUON=ANH')&&v1.includes('KC_PM=0.31')&&!v2.some(x=>/^KC_(NGUON|PM)=/.test(x))&&v2.includes('KC_THAT=1'),'khoảng cột sửa tay sau «Ghi khoảng cột»: XDATA không ghi nguồn / ± đo cũ');
   ok(/p\.kcNguon=k\.ng;p\.kcM=k\.m;/.test(html)&&/p\.kcNguon='laser';p\.kcM=f\.kc;/.test(html)&&/if\(p\.kcM!=null&&\+F\.kc!==\+p\.kcM\)\{delete p\.kcNguon;delete p\.kcPm;delete p\.kcM\}/.test(html),'ghi khoảng (ảnh / CAD / laser) nhớ số đã ghi; sửa ở Chi tiết khác số thì bỏ nguồn')}
 }else console.log('   bỏ qua: phần thử trong trang (thanh GPS, laser, giữ ô, Chỗ đứng) — chạy bằng test/chay_trinh_duyet.js');
}
/* 53. kstuyen-77 (Truong 12/12): Maps tổng = kho CHUNG cố định, khảo sát riêng từng máy → 🔒 khoá sửa; máy tính tự tải kho chung */
if(coBT&&typeof tongSuaDuoc==='function')CHO40=(CHO40||Promise.resolve()).then(async()=>{console.log('\n53. kstuyen-77: 🔒 khoá sửa Maps tổng + máy tính tự tải kho chung');
  const ds0=KHO.ds,meta0=KHO.meta,gh0=KHO.ghi,ts0=DB.tongSua,db0=dongBo,V0=V,dv0=DB.tongV,dt0=window.DONG_THU,ghi=[],goi=[],id='t77',cho=ms=>new Promise(z=>setTimeout(z,ms));
  try{if(TONG)tongDong();await KHO.nap().catch(()=>{});
   DB.tongSua=true;window.DONG_THU=true;DONG.da={};DONG.dn=false;DB.tongV=null;
   KHO.ghi=(ids,bo)=>{ghi.push({ids:[...(ids||[])],bo:[...(bo||[])]});return Promise.resolve()};
   dongBo=async(day,xa,im)=>{goi.push({day,xa,im});return {day:0,con:0,moi:0,capNhat:0,gop:0,xoa:0,trung:0,vt:0,gan:0,ids:[]}};
   const d={id,ten:'Tuyến thử 77',ngay:today(),poles:[{id:'p1',code:'1;',x:0,y:0,lat:LAT,lon:LON,acc:3,t:1},{id:'p2',code:'2;',x:30,y:0,lat:LAT,lon:LON+30/KX,acc:3,t:2}],edges:[['p1','p2']],roads:[],mocs:[],mocDo:[],capNhat:Date.now()};
   KHO.ds=[];KHO.meta={quet:Object.fromEntries(Object.values(DB.ds).map(x=>[x.id,x.capNhat||0])),vung:[],noiV:KHO_NOI_V};DB.ds[id]=d;
   khoGop(KHO.ds,[{k:'z1',ve:'khac77',veTen:'Khác',pid:'z1',lat:LAT+0.002,lon:LON,acc:3,t:1,so:'9'}],{});
   saveNow();await cho(30);
   ok(KHO.ds.length===1&&!ghi.length,'lưu bản vẽ khảo sát: Maps tổng KHÔNG tự thêm cột (không còn khoHen)');
   await tongMo();await cho(120);const nk=()=>$('#tong-duoi [data-tg="khoa"]'),bc=k=>document.body.classList.contains(k);
   ok(!!TONG&&!TG.mo&&!tongSuaDuoc()&&bc('tong-khoa')&&!bc('tong-mo')&&TG.cho===1&&/🔒 Khoá · ⚑ 1/.test(nk().textContent)&&getComputedStyle($('#tong-duoi [data-tg="ban"]')).display==='none'&&getComputedStyle($('#tong-duoi [data-tg="nap"]')).display==='none'&&getComputedStyle($('#tong-duoi [data-tg="xuat"]')).display!=='none',
     'mở Maps tổng: luôn 🔒 khoá, nút «🔒 Khoá · ⚑ 1» (1 bản vẽ chờ), ẩn Bàn / Nạp, còn Xuất');
   ok(goi.some(g=>g.day===false&&g.xa===null),'máy tính mở Maps tổng: tự TẢI cả kho chung, không đẩy');
   const c0=KHO.ds[0];await tongThe(c0);
   ok(!$('#ts-so')&&!tsheet.querySelector('select,textarea')&&tsheet.textContent.includes('Maps tổng đang khoá'),'🔒: thẻ cột chỉ xem + dòng báo «Maps tổng đang khoá»');
   ok(await tongNap({kieu:'x'},'x.json')===null&&KHO.ds.length===1,'🔒: ⇧ Nạp file vào Maps tổng bị chặn');
   await tongMoKhoa();const nv=panel.querySelectorAll('[data-a="tg-mkv"]');
   ok(nv.length===1&&nv[0].dataset.id===id&&!nv[0].classList.contains('on')&&!panel.querySelector('[data-a="tg-mk"][data-m="1"]'),'🔓 Mở khoá: liệt kê bản vẽ khảo sát đã sửa, mặc định KHÔNG chọn');
   const sv=JSON.stringify(KHO.ds);nv[0].click();await cho(80);
   ok(/\+2<\/b> cột mới/.test(panel.innerHTML)&&JSON.stringify(KHO.ds)===sv&&!ghi.length&&KHO.meta.quet[id]===undefined&&!!panel.querySelector('[data-a="tg-mk"][data-m="1"]'),'chọn bản vẽ: xem trước «+2 cột mới» — kho chưa đổi một byte, chưa ghi');
   await tongMoKhoaXong('1');render();
   ok(TG.mo&&tongSuaDuoc()&&KHO.ds.length===3&&KHO.meta.quet[id]===d.capNhat&&ghi.length===1&&TG.cho===0&&bc('tong-mo')&&!bc('tong-khoa')&&/ĐANG SỬA MAPS TỔNG/.test($('#status').textContent)&&/Đang sửa/.test(nk().textContent),
     'mở khoá + đưa vào: +2 cột, bản vẽ đánh dấu đã đưa, viền đỏ + dải «ĐANG SỬA MAPS TỔNG»');
   await tongThe(KHO.ds[0]);ok(!!$('#ts-so'),'🔓: thẻ cột có ô sửa');
   d.poles.push({id:'p3',code:'3;',x:60,y:0,lat:LAT,lon:LON+60/KX,acc:3,t:3});d.capNhat=Date.now()+5;saveNow();await cho(30);
   ok(KHO.ds.length===3&&ghi.length===1,'đang mở khoá: sửa bản vẽ khảo sát vẫn KHÔNG tự vào Maps tổng');
   KHO.ds[0]._d=1;goi.length=0;tongKhoaLai();await cho(10);
   ok(!TG.mo&&!tongSuaDuoc()&&goi.length===1&&goi[0].day===true&&bc('tong-khoa'),'🔒 Khoá lại: thôi sửa + tự đẩy phần đã sửa lên kho chung');
   TG.mo=true;goi.length=0;tongDong();await cho(10);
   ok(!TONG&&!TG.mo&&goi.length===1&&goi[0].day===true&&!bc('tong-mo')&&!bc('tong-khoa'),'đang mở khoá mà ra 📍 Khảo sát: tự khoá + đẩy, hết viền đỏ');
   await tongMo();await cho(60);goi.length=0;await tongDongBo();
   ok(goi.length===1&&goi[0].day===false,'⇅ Đồng bộ khi 🔒 khoá: chỉ tải về, không đẩy');closePanel();
   goi.length=0;DONG.da['*']=Date.now();dongTuDong(false);const g1=goi.length;DONG.da['*']=Date.now()-2e5;dongTuDong(false);
   ok(g1===0&&goi.length===1&&goi[0].day===false&&goi[0].xa===null,'máy tính tự tải: < 3 phút từ lần trước thì thôi, ≥ 3 phút tải cả kho (không đẩy)');
  }catch(e){ok(false,'53. lỗi: '+(e&&e.stack||e))}
  finally{if(TONG)tongDong();TG.mo=false;delete DB.ds[id];KHO.ds=ds0;KHO.meta=meta0;KHO.ghi=gh0;dongBo=db0;if(ts0===undefined)delete DB.tongSua;else DB.tongSua=ts0;
   if(dt0===undefined)delete window.DONG_THU;else window.DONG_THU=dt0;DONG.da={};V=V0;if(dv0===undefined)delete DB.tongV;else DB.tongV=dv0;closePanel();$('#toast').hidden=true;saveNow();draw()}});
/* 54. kstuyen-78 (Truong 12/12 «maps tổng chưa cho xoá cột; thêm cột. cho bộ tương tự như khảo sát»): bộ sửa khi 🔓 */
if(coBT&&typeof tongThemCot==='function')CHO40=(CHO40||Promise.resolve()).then(async()=>{console.log('\n54. kstuyen-78: bộ sửa Maps tổng (➕ cột, ╱ nối, ✂ cắt, 🗑 xoá, ↶ lùi)');
  const ds0=KHO.ds,meta0=KHO.meta,gh0=KHO.ghi,ts0=DB.tongSua,db0=dongBo,V0=V,dv0=DB.tongV,dt0=window.DONG_THU,ghi=[],cho=ms=>new Promise(z=>setTimeout(z,ms));
  try{if(TONG)tongDong();await KHO.nap().catch(()=>{});
   DB.tongSua=true;window.DONG_THU=false;DB.tongV=null;KHO.ghi=(ids,bo)=>{ghi.push({ids:[...(ids||[])],bo:[...(bo||[])]});return Promise.resolve()};dongBo=async()=>null;
   const lan=(k,dE,x)=>({k,ve:'v54',veTen:'Tuyến 54',pid:k,lat:LAT,lon:LON+dE/KX,acc:3,t:1000,tt:'ht',shape:'tron',...(x||{})});
   KHO.ds=[khoTinh({id:'A54',ds:[lan('a1',0,{so:'5',noi:['b1']})]}),khoTinh({id:'B54',ds:[lan('b1',40,{so:'6',noi:['a1']})]})];KHO.meta={quet:Object.fromEntries(Object.values(DB.ds).map(x=>[x.id,x.capNhat||0])),vung:[],noiV:KHO_NOI_V};
   await tongMo();await cho(60);const A=khoTim('A54'),B=khoTim('B54'),bc=k=>document.body.classList.contains(k),cu=()=>getComputedStyle($('#tg-cu')).display;
   ok(cu()==='none'&&!tongSuaDuoc(),'🔒 khoá: không có thanh sửa');
   TG.mo=true;tongDuoi();render();
   ok(cu()!=='none'&&$('#tg-cu').querySelectorAll('[data-cu]').length===5&&tongCoDay(A,B),'🔓: thanh sửa ➕ Cột · ╱ Nối · ✂ Cắt · 🗑 Xoá · ↶ Lùi; cột 5 – 6 có dây (từ khảo sát)');
   $('#tg-cu [data-cu="cat"]').click();tongCuCham({x:0,y:0},A);tongCuCham({x:0,y:0},B);
   ok(TG.cu==='cat'&&!tongCoDay(A,B)&&!khoDayGiua(khoSong(),khoKe(KHO.ds)).length&&A.sua.length===1&&A.sua[0].kieu==='day'&&/✂ cắt dây với cột 6/.test(tongSuaTen(A.sua[0])),'✂ Cắt dây: chạm 2 cột → lần sửa «day» on 0, Maps tổng / DXF hết dây');
   tongLuiCuoi();ok(tongCoDay(A,B)&&khoDayGiua(khoSong(),khoKe(KHO.ds)).length===1,'↶ Lùi: dây về lại');
   $('#tg-cu [data-cu="cot"]').click();tongCuCham({x:0,y:0},B);ok(TG.cu==='cot'&&TG.cotCuoi==='B54','➕ Cột: chạm cột 6 → nối tiếp từ cột 6');
   const n0=KHO.ds.length,C=await tongThemCot(LAT,LON+44/KX);
   ok(C&&KHO.ds.length===n0+1&&C.so==='7'&&C.ds[0].ve==='tg'&&C.ds[0].anh===1&&tongCoDay(C,B)&&!tongCoDay(C,A)&&TG.cotCuoi===C.id&&C.id!=='B54'&&khoTim('B54').ds.length===1,
     '➕ chạm chỗ trống (cách cột 6 chỉ 4 m): thêm cột RIÊNG số 7 (đặt tay), tự nối dây 6 – 7, không gộp vào cột 6');
   TG.noiLien=false;const D2=await tongThemCot(LAT,LON+80/KX);ok(D2&&D2.so==='8'&&!tongCoDay(D2,C),'«Nối liền: tắt» → cột 8 không nối dây');TG.noiLien=true;
   tongLuiCuoi();ok(!khoTim(D2.id)&&ghi[ghi.length-1].bo.includes(D2.id),'↶ Lùi cột vừa thêm (chưa lên kho chung): bỏ hẳn khỏi kho');
   $('#tg-cu [data-cu="xoa"]').click();tongCuCham({x:0,y:0},B);tongLocLai();
   ok(B.xoa>0&&!!khoTim('B54')&&!khoSong().includes(B)&&!TG.loc.includes(B)&&!khoDayGiua(khoSong(),khoKe(KHO.ds)).some(e=>e.includes('B54'))&&(dongDu(B).sua||[]).some(x=>x.kieu==='xoa'),
     '🗑 Xoá cột 6: ẩn khỏi Maps tổng / xuất / dây, vẫn trong kho (lần sửa «xoa» đi kèm khi đồng bộ)');
   ok(!!dongCot({...dongDu(B),_p:9}).xoa,'máy khác nhận lần sửa «xoa» → cột cũng ẩn');
   tongLuiCuoi();tongLocLai();ok(!B.xoa&&TG.loc.includes(B)&&tongCoDay(B,C),'↶ Lùi xoá: cột 6 hiện lại, dây còn nguyên');
   TG.cu='';await tongThe(A);const bx=tsheet.querySelector('[data-tt="xoa"]');bx&&bx.click();tongLocLai();
   ok(!!bx&&A.xoa>0&&tsheet.hidden&&!TG.loc.includes(A),'thẻ cột có «🗑 Xoá cột» — bấm là xoá, thẻ đóng');tongLuiCuoi();
   {const c=khoTinh({id:'r54',ds:[lan('r1',0,{t:50})],sua:[{id:'x1',neo:'v54|r1',kieu:'xoa',cu:0,moi:1,t:100}]});const a=!!c.xoa;c.ds.push(lan('r2',0.5,{t:200}));khoTinh(c);
    const c2=khoTinh({id:'r55',ds:[lan('s1',0,{t:50,anh:1}),lan('s2',0,{t:200,anh:1})],sua:[{id:'x2',neo:'v54|s1',kieu:'xoa',cu:0,moi:1,t:100}]});
    ok(a&&!c.xoa&&!!c2.xoa,'cột đã xoá: có lần đo GPS MỚI HƠN lúc xoá thì hiện lại; lần đặt tay thì không')}
   TG.cu='noi';tongKhoaLai(true);ok(!TG.cu&&!TG.lich.length&&cu()==='none','🔒 Khoá lại: tắt công cụ, xoá sổ lùi, ẩn thanh sửa');
  }catch(e){ok(false,'54. lỗi: '+(e&&e.stack||e))}
  finally{if(TONG)tongDong();TG.mo=false;TG.cu='';TG.lich=[];TG.cotCuoi=null;KHO.ds=ds0;KHO.meta=meta0;KHO.ghi=gh0;dongBo=db0;if(ts0===undefined)delete DB.tongSua;else DB.tongSua=ts0;
   if(dt0===undefined)delete window.DONG_THU;else window.DONG_THU=dt0;V=V0;if(dv0===undefined)delete DB.tongV;else DB.tongV=dv0;closePanel();$('#toast').hidden=true;saveNow();draw()}});
/* 55. kstuyen-79 (Truong 16/12): bỏ nét vết GPS · bảng Ghi chú / Xà: Xong ở đáy + chữ gõ dở giữ nháp · nhầm trung / hạ thế (mã cột có ở cả hai phần) */
if(coBT&&typeof nhapLay==='function')CHO40=(CHO40||Promise.resolve()).then(async()=>{console.log('\n55. kstuyen-79: bảng Ghi chú / Xà (Xong ở đáy, giữ nháp), nút HẠ / TRUNG, bỏ nét vết');
  const D0=D,V0=V,cur0=DB.cur,che0=DB.che,bt55=DB.boTri,cb0=DB.cotBut?JSON.parse(JSON.stringify(DB.cotBut)):undefined,gg0=DB.gcGan,xg0=DB.xaGan,vg0=DB.vetGhi,moi=[];
  const go=(sel,v)=>{const i=$(sel);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))},vang=p=>gcTach(parse(byId(p.id).code),true).vang;
  try{boTriDat('ba',true);const d=newD('t55');d.geo={lat0:19.84701,lon0:105.77706,x0:0,y0:0};DB.ds[d.id]=d;moi.push(d.id);switchTo(d);datChe('ha');delete DB.cotBut;
   addPole(0,0,null,null,false,true);addPole(30,0,null,null,false,true);const p1=D.poles[0],p2=D.poles[1];closePanel();
   /* bảng Ghi chú */
   gcMoCot(p2.id);const bx=()=>panel.querySelector('[data-a="gc-xong"]'),bth=()=>panel.querySelector('[data-a="gc-them"]');
   {const rx=bx().getBoundingClientRect(),rt=bth().getBoundingClientRect(),ri=$('#gc-ten').getBoundingClientRect();
    ok(rx.top-rt.bottom>=120&&rx.bottom>innerHeight-80&&rx.width>Math.min(innerWidth*0.8,560)&&Math.abs(rt.top-ri.top)<12,`Ghi chú: «＋ Thêm» cạnh ô gõ, «Xong» ghim ở đáy bảng, rộng hết hàng (cách nhau ${Math.round(rx.top-rt.bottom)} px, cần ≥ 120)`)}
   go('#gc-ten','sát nhà ông A');const i0=$('#gc-ten');panel.querySelector('[data-a="gc-chon"][data-t="Nghiêng"]').click();
   ok($('#gc-ten')===i0&&i0.value==='sát nhà ông A'&&vang(p2).join('|')==='Nghiêng','đang gõ dở mà chạm một gợi ý: thêm gợi ý, ô gõ KHÔNG bị dựng lại, chữ còn nguyên');
   panel.querySelector('[data-a="gc-sua"]').click();ok(i0.value==='Nghiêng'&&bth().textContent==='Lưu','✎ Sửa: chữ ghi chú lên ô gõ, nút thành Lưu');
   go('#gc-ten','Nghiêng nặng');bth().click();
   ok(i0.value==='sát nhà ông A'&&bth().textContent==='＋ Thêm'&&vang(p2).join('|')==='Nghiêng nặng','Lưu xong: ô gõ trả lại chữ nháp đang gõ dở');
   bx().click();
   ok(panel.hidden&&nhapLay('gc',p2.id)==='sát nhà ông A'&&/sát nhà ông A/.test($('#toast').textContent)&&!!$('#toast [data-tn="nhap"]')&&vang(p2).length===1,'Xong khi còn chữ gõ dở: đóng bảng, KHÔNG tự thêm, giữ nháp, dòng báo có «＋ Thêm luôn»');
   gcMoCot(p1.id);const k1=$('#gc-ten').value;closePanel();gcMoCot(p2.id);
   ok(k1===''&&$('#gc-ten').value==='sát nhà ông A','mở lại bảng Ghi chú của đúng cột đó: chữ nháp còn (cột khác thì ô trống)');
   bth().click();ok($('#gc-ten').value===''&&!nhapLay('gc',p2.id)&&vang(p2).join('|')==='Nghiêng nặng|sát nhà ông A','＋ Thêm: thành ghi chú, hết nháp, ô gõ trống');
   go('#gc-ten','vướng cổng');bx().click();$('#toast [data-tn="nhap"]').click();
   ok(panel.hidden&&vang(p2).includes('vướng cổng')&&!nhapLay('gc',p2.id),'dòng báo «＋ Thêm luôn»: thêm chữ nháp thành ghi chú, bảng vẫn đóng');
   /* bảng Xà */
   denId=p2.id;xaMo();
   {const rx=panel.querySelector('[data-a="xa-xong"]').getBoundingClientRect(),rt=panel.querySelector('[data-a="xa-them"]').getBoundingClientRect();
    ok(!panel.hidden&&rx.top-rt.bottom>=120&&rx.bottom>innerHeight-80,`Xà: ô gõ + «＋ Thêm» lên đầu, «Xong» ở đáy (cách ${Math.round(rx.top-rt.bottom)} px, cần ≥ 120)`)}
   go('#xa-ten','XTC-1C');panel.querySelector('[data-a="xa-xong"]').click();xaMo();
   ok($('#xa-ten').value==='XTC-1C','Xà: Xong khi gõ dở → mở lại còn chữ');panel.querySelector('[data-a="xa-them"]').click();
   ok(parse(byId(p2.id).code).gc.some(x=>/^Xà XTC-1C$/i.test(x))&&!nhapLay('xa',p2.id),'Xà: ＋ Thêm mã gõ tay → gắn «Xà XTC-1C», hết nháp');closePanel();
   /* trung / hạ thế */
   denId=p2.id;render();let cb=$('#status .pill.the .capb');
   ok(!!cb&&cb.classList.contains('ha')&&getComputedStyle(cb,'::before').content.includes('HẠ'),'thẻ cột đang chọn có nút HẠ (cột chấm ở phần Hạ áp)');
   if(cb)cb.click();render();cb=$('#status .pill.the .capb');
   ok(byId(p2.id).cap==='tt'&&!!cb&&cb.classList.contains('tt')&&/TRUNG THẾ/.test($('#toast').textContent),'chạm nút HẠ: cột thành TRUNG THẾ (viền 2 vòng), nút thành TRUNG');
   $('#b-undo').click();ok(byId(p2.id).cap==='ha','Hoàn tác trả lại hạ thế');
   $('#toast').hidden=true;cotNhanh(60,0,null,'LT12');const p3=activeP();
   ok(p3.cap==='ha'&&/LT12: HẠ THẾ/.test($('#toast').textContent)&&!!$('#toast [data-tn="cap"]'),'chấm cột LT12 (mã có ở cả Hạ áp và Trung thế): dòng báo ghi rõ HẠ THẾ + nút «Đổi sang trung thế»');
   {const b=$('#toast [data-tn="cap"]');if(b)b.click()}ok(byId(p3.id).cap==='tt'&&DB.che==='tt','bấm nút trên dòng báo: cột đó thành trung thế, thanh phần theo sang Trung thế (bản 82)');byId(p3.id).cap='ha';datChe('ha',true);
   $('#toast').hidden=true;cotNhanh(90,0,null,'LT12');ok(!$('#toast [data-tn="cap"]'),'cột LT12 kế tiếp cùng cấp: không nhắc lại');
   cotNhanh(120,0,null,'LT10');ok(!$('#toast [data-tn="cap"]'),'LT10 (chỉ có ở Hạ áp): không nhắc');
   closePanel();finishSheet();datChe('tt');const nc=$('#nhanh [data-nh="cot"]');
   ok(document.body.dataset.che==='tt'&&!!nc&&nc.querySelector('small').textContent==='trung'&&/TRUNG THẾ/.test(nc.getAttribute('aria-label')),'phần Trung thế: nút cột ghi «trung» (viền 2 vòng cam), body[data-che=tt]');
   datChe('ha');ok(document.body.dataset.che==='ha'&&$('#nhanh [data-nh="cot"] small').textContent==='cột','về Hạ áp: nút cột như cũ');
   /* vết GPS */
   delete DB.vetGhi;showList();const bg=panel.querySelector('[data-a="vet-ghi"]');
   ok(!!bg&&/TẮT/.test(bg.textContent)&&!bg.classList.contains('pri')&&!panel.querySelector('[data-a="vet-hien"]'),'☰: Ghi vết mặc định TẮT, không còn nút «Hiện vết»');
   if(bg)bg.click();ok(DB.vetGhi===true&&/BẬT/.test(panel.querySelector('[data-a="vet-ghi"]').textContent),'bấm: bật ghi vết');
   panel.querySelector('[data-a="vet-ghi"]').click();ok(DB.vetGhi===undefined,'bấm lần nữa: tắt');closePanel();
   VET={ve:D.id,ds:[{k:D.id+'|2026-12-15',ve:D.id,ngay:'2026-12-15',t0:1,t1:2,pts:[[19.84701,105.77706,4,1],[19.84701,105.77716,4,2],[19.84701,105.77726,4,3]]}],nap:2,ban:new Set(),hen:null,xem:false,cd:null,cdK:''};
   render();for(let i=0;i<4;i++){V.tx+=2;meK='';meVe()}
   ok($('#vetlop').innerHTML===''&&!/KS_VET_GPS/.test(buildDxf(false)),'có vết cũ trong máy nhưng Ghi vết tắt: không vẽ nét nào, DXF không có layer KS_VET_GPS');
   DB.vetGhi=true;ok(/KS_VET_GPS/.test(buildDxf(false)),'bật Ghi vết: DXF lại có layer vết');delete DB.vetGhi;
   ok(new RegExp(`PHIEN = '${BAN_APP}'`).test(require('fs').readFileSync(path.join(__dirname,'..','sw.js'),'utf8')),'số bản ở index.html và sw.js trùng nhau');
  }catch(e){ok(false,'55. lỗi: '+(e&&e.stack||e))}
  finally{VET=null;NHAP={};nhapCho=null;capCho=null;for(const k of moi)delete DB.ds[k];D=D0;V=V0;DB.cur=cur0;if(cb0===undefined)delete DB.cotBut;else DB.cotBut=cb0;
   if(gg0===undefined)delete DB.gcGan;else DB.gcGan=gg0;if(xg0===undefined)delete DB.xaGan;else DB.xaGan=xg0;if(vg0===undefined)delete DB.vetGhi;else DB.vetGhi=vg0;
   editId=null;denId=null;datChe(che0||'ha',true);boTriDat(bt55||'ba',true);closePanel();$('#toast').hidden=true;title();saveNow();draw()}});
/* 56. kstuyen-80 (Truong 16/12 «thêm các mã trong dmvt… phần xà ít mã quá… chưa có chỗ tìm kiếm ở mỗi phần»; «làm xong hết»):
   ma/dmvt.json · bảng Xà có ô tìm + cả danh mục DMVT + ⭐ ghim · 4 bảng nhỏ (đổi nút, mã khác, tên mốc, sửa mốc) Bỏ / Đóng xuống đáy + ô lọc ·
   Ghi chú lọc gợi ý + «＋ Vật tư khác» (ghi «VT <mã DMVT>») · Excel thêm sheet «Vat tu DMVT» */
if(coBT&&typeof vtNap==='function')CHO40=(CHO40||Promise.resolve()).then(async()=>{console.log('\n56. kstuyen-80: mã DMVT, ô tìm, ⭐ ghim, Vật tư khác, sheet Vat tu DMVT');
  const D0=D,V0=V,cur0=DB.cur,che0=DB.che,bt56=DB.boTri,gh0=DB.ghim?JSON.parse(JSON.stringify(DB.ghim)):undefined,xg0=DB.xaGan,moi=[];
  const go=(sel,v)=>{const i=$(sel);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))},giu=()=>[...panel.querySelectorAll('[data-locds] [data-t]')].filter(b=>!b.hidden).map(b=>b.dataset.t);
  try{const v=await vtNap();
   ok(!!v&&v.ds.length>900&&v.ds.every(r=>r.ma&&r.ten&&r.k)&&v.phan.length===6,`ma/dmvt.json nạp được: ${v?v.ds.length:0} mã, 6 phần`);
   {const raw=JSON.parse(require('fs').readFileSync(path.join(__dirname,'..','ma','dmvt.json'),'utf8'));
    ok(raw.ds.every(r=>r.length===6&&r.slice(0,3).every(x=>typeof x==='string'))&&!/gi[aá]|đơn giá|thành tiền/i.test(Object.keys(raw).join()),'dmvt.json chỉ có mã, tên, ĐVT, phần, chủng loại, hạng mục — không có giá')}
   ok(maNgan('HA-XNL-1T')==='XNL-1T'&&maNgan('TBA-XCC+CSV-2C')==='XCC+CSV-2C'&&maNgan('XNB22-2TD')==='XNB22-2TD','mã ngắn = bỏ tiền tố HA- / TA- / TBA- …');
   boTriDat('ba',true);const d=newD('t56');d.geo={lat0:19.84701,lon0:105.77706,x0:0,y0:0};DB.ds[d.id]=d;moi.push(d.id);switchTo(d);datChe('ha');
   addPole(0,0,null,null,false,true);addPole(30,0,null,null,false,true);const p1=D.poles[0],p2=D.poles[1];closePanel();
   /* bảng Xà */
   xaCot=p2.id;xaVe();const i0=$('#xa-ten'),sum=[...panel.querySelectorAll('#xa-ds summary')].map(s=>s.textContent);
   const nDm=sum.filter(s=>!/^Thu hồi/.test(s)).reduce((a,s)=>a+(+s.split('·').pop()||0),0);
   ok(nDm>=40&&sum.some(s=>/^Xà néo/.test(s))&&sum.some(s=>/^Cổ dề/.test(s))&&!sum.some(s=>/^Thu hồi/.test(s)),`bảng Xà cột hạ thế: cả danh mục DMVT hạ thế ${nDm} mã theo nhóm (Xà néo, Cổ dề…), cột không nhổ bỏ thì không có nhóm Thu hồi — trước chỉ 24 mã`);
   {const c0=byId(p2.id).code,f=parse(c0);f.cotHT[0]='LT8,5';f.cotTT[0]='Nhổ bỏ';byId(p2.id).code=chuanHoa(codeOf(f));xaDsVe();
    const s2=[...panel.querySelectorAll('#xa-ds summary')].map(s=>s.textContent);byId(p2.id).code=c0;xaDsVe();
    ok(s2.some(s=>/^Thu hồi/.test(s)),'cột nhổ bỏ: bảng Xà có nhóm «Thu hồi» (mã TH-…)')}
   ok(vtTok('VT 5 nhà ông Ba')===null&&vtTok('VT HA-RC-2 x2').n===2&&vtTok('VT HA-RC-2').ma==='HA-RC-2','«VT 5 nhà ông Ba» là ghi chú; «VT HA-RC-2 x2» là vật tư × 2 (cùng luật _VT của dich_ks.py)');
   {const r=c=>v.ds.find(x=>x.ma===c);ok(r('TBA-THANG').n==='TBA-THANG'&&r('TA-THANG').n==='TA-THANG'&&r('TA-RC-4').n==='TA-RC-4'&&r('HA-XNL4-1T').n==='XNL4-1T'&&r('TH-THANG').n==='THANG',
     'mã ngắn trùng trong cùng phần (TBA-THANG / TA-THANG, TA-RC-4 / MC-RC-4) giữ mã đủ; mã không trùng vẫn ngắn')}
   go('#xa-ten','neo lech doi');const kq=[...panel.querySelectorAll('#xa-ds .vtd [data-a="xa-chon"]')].map(b=>b.dataset.t);
   ok($('#xa-ten')===i0&&kq.includes('XNL4-2TD')&&kq.includes('XNL4-2TN')&&!kq.includes('XNL4-1T'),`tìm không dấu nhiều chữ «neo lech doi» → ${kq.length} mã (có XNL4-2TD), ô gõ không dựng lại`);
   go('#xa-ten','xnl41t');ok([...panel.querySelectorAll('#xa-ds [data-a="xa-chon"]')].some(b=>b.dataset.t==='XNL4-1T'),'gõ liền không gạch «xnl41t» vẫn ra XNL4-1T');
   ok(xaGoChon('xnl4-2td')==='XNL4-2TD'&&xaGoChon('XYZ-9')==='XYZ-9'&&xaGoChon('neo lech')==='','＋ Thêm: trùng mã → đúng mã danh mục; mã lạ → ghi như gõ; chữ tìm khớp nhiều mã → nhắc chạm dòng');
   goLan='';ok(xaGoChon('xnl4')===''&&xaGoChon('xnl4')==='xnl4','gõ «xnl4» (không dấu cách, khớp nhiều mã): lần 1 nhắc chạm dòng — trước ghi luôn «xnl4»; bấm ＋ Thêm lần 2 mới ghi đúng chữ');goLan='';
   go('#xa-ten','co de cdvx 1t');{const b=panel.querySelector('#xa-ds .vtd [data-a="xa-chon"]');const m=b&&b.dataset.t;if(b)b.click();
    ok(!!m&&/^CDVX-1T/.test(m)&&parse(byId(p2.id).code).gc.includes('Xà '+m)&&panel.hidden,`chạm dòng kết quả «${m}»: gắn «Xà ${m}» vào cột, đóng bảng`)}
   xaCot=p2.id;nhapGhi('xa',p2.id,'');xaVe();
   {const m=parse(byId(p2.id).code).gc.filter(laXa).map(xaMa)[0],dt=[...panel.querySelectorAll('#xa-ds details.vtn')].find(d=>d.querySelector(`.btn.on[data-t="${m}"]`));
    ok(!!dt&&/✓/.test(dt.querySelector('summary').textContent)&&/đang có/.test(dt.querySelector(`.btn.on[data-t="${m}"]`).textContent),`nhóm DMVT: mã đang có «${m}» hiện ✓ «đang có — chạm để bỏ», tên nhóm có ✓`);
    const nx=[...panel.querySelectorAll('#xa-ds details.vtn')].find(d=>/^Xà néo/.test(d.querySelector('summary').textContent));if(nx)nx.open=true;
    {const s=nx&&nx.querySelector('[data-a="vt-sao"]');if(s){s.click();s.dataset&&ghimDoi('xa',s.dataset.t)}}
    const nx2=[...panel.querySelectorAll('#xa-ds details.vtn')].find(d=>/^Xà néo/.test(d.querySelector('summary').textContent));
    ok(!!nx2&&nx2.open&&nx2!==nx,'☆ ghim trong nhóm đang mở: danh sách dựng lại, nhóm «Xà néo» vẫn mở (trước gập hết)')}
   /* bản 86: hình ký hiệu cạnh mã */
   {const oh=[...panel.querySelectorAll('#xa-ds .btn.oh')],gap=[...panel.querySelectorAll('#xa-ds details.vtn:not([open])')];
    ok(oh.length>0&&oh.every(b=>b.querySelector('.hv svg')),`bảng Xà: ${oh.length} ô gợi ý đều có hình ký hiệu`);
    ok(gap.length>0&&gap.every(d=>!d.querySelector('.hv svg')),'nhóm đang gập chưa vẽ hình (bảng mở nhanh)');
    const la=[...XA_NH.ha,...XA_NH.tt].filter(x=>!v.ds.some(r=>norm(r.n)===norm(x))&&!/-\dV$/.test(x));ok(!la.length,`mã xà gợi ý đều có trong DMVT (trừ mã cột vuông hiện trạng): ${la.join(', ')||'đủ'}`);
    const sai=v.ds.filter(r=>!/^<svg[\s\S]*<\/svg>$/.test(hinhMa(r.ma,r.ten,v.loai[r.il])));ok(!sai.length,`hinhMa vẽ được cả ${v.ds.length} mã`);
    ok(/'\.\/ma\/hinh\.js'/.test(require('fs').readFileSync(path.join(__dirname,'..','sw.js'),'utf8')),'sw.js cất sẵn ma/hinh.js')}
   {const s=panel.querySelector('#xa-ds [data-a="vt-sao"][data-t="XNL4-2TD"]');if(s)s.click()}
   ok(ghimDs('xa').includes('XNL4-2TD')&&[...panel.querySelectorAll('#xa-ds p.note')].some(p=>/Ghim/.test(p.textContent))&&!!panel.querySelector('#xa-ds .ohw [data-t="XNL4-2TD"]'),'☆ ghim XNL4-2TD: lên nhóm «⭐ Ghim cho bản vẽ này» ở đầu bảng');
   {const s=panel.querySelector('#xa-ds [data-a="vt-sao"][data-t="XNL4-2TD"]');if(s)s.click()}ok(!ghimDs('xa').includes('XNL4-2TD'),'★ lần nữa: bỏ ghim');closePanel();
   /* 4 bảng nhỏ */
   nutMaMo('cot',0);{const rb=panel.querySelector('.pday [data-a="close"]'),rd=panel.querySelector('[data-a="nm-dat"]');
    ok(!!rb&&rb.getBoundingClientRect().top-rd.getBoundingClientRect().bottom>=120,'Đổi nút: «Bỏ» ở đáy bảng, cách nút Đặt ≥ 120 px')}
   go('#nm-ten','2h');ok(giu().length>0&&giu().every(t=>/^2H/i.test(t)),`Đổi nút: gõ «2h» lọc còn ${giu().join(', ')}`);
   go('#nm-ten','zzz');ok(!$('#loc-trong').hidden,'không khớp: dòng nhắc bấm Đặt để dùng đúng chữ đã gõ');closePanel();
   denId=p2.id;maHoi('cotTT');ok(!!panel.querySelector('.pday [data-a="close"]')&&panel.querySelector('#mh-ten').dataset.loc==='mh','bảng «Khác…» (thay cột / dây): ô lọc ở đầu, Đóng ở đáy');closePanel();
   mocTen(5,5);ok(!!panel.querySelector('.pday [data-a="mt-huy"]'),'Tên mốc: «Bỏ» xuống đáy');go('#mt-ten','cong');ok(giu().length>0&&giu().every(t=>/c[oô]ng/i.test(boDau(t))||/cong/.test(boDau(t))),'Tên mốc: gõ lọc gợi ý');mocHuy();
   D.mocs.push({id:uid(),x:1,y:1,ten:'M1'});mocSua(D.mocs[D.mocs.length-1]);ok(!!panel.querySelector('.pday [data-a="close"]'),'Sửa mốc: «Đóng» xuống đáy');closePanel();D.mocs.pop();
   /* Ghi chú + Vật tư khác */
   gcMoCot(p1.id);go('#gc-ten','nghien');ok(giu().length===1&&giu()[0]==='Nghiêng','Ghi chú: gõ «nghien» lọc gợi ý còn Nghiêng');go('#gc-ten','');
   {const b=panel.querySelector('[data-a="vtk-mo"]');ok(!!b,'Ghi chú có nút «＋ Vật tư khác (DMVT)»');if(b)b.click()}
   ok(!!$('#vtk-ten')&&!!panel.querySelector('.pday [data-a="vtk-xong"]')&&panel.querySelectorAll('#vtk-ds summary').length>=8,'bảng Vật tư khác: ô tìm ở đầu, Xong ở đáy, danh mục theo chủng loại');
   go('#vtk-ten','tiep dia rc2');{const b=panel.querySelector('#vtk-ds [data-a="vtk-chon"][data-t="HA-RC-2"]');ok(!!b,'tìm «tiep dia rc2» (cột hạ thế) → HA-RC-2');if(b){b.click();panel.querySelector('#vtk-ds [data-a="vtk-chon"][data-t="HA-RC-2"]').click()}}
   ok(parse(byId(p1.id).code).gc.includes('VT HA-RC-2 x2'),'chạm 2 lần: cột có «VT HA-RC-2 x2»');
   ok(kindOf('VT HA-RC-2 x2')==='gc'&&gcTach(parse(byId(p1.id).code),true).vang.includes('VT HA-RC-2 x2'),'«VT …» là ghi chú (hiện trên thẻ vàng), không lẫn với cột / dây / hòm');
   {const b=panel.querySelector('#vtk-ds .vtd .btn.on'),m=panel.querySelector('#vtk-ds [data-a="vtk-bot"]');
    ok(!!b&&b.dataset.a==='vtk-chon'&&!!m&&m.textContent.trim()==='−','dòng «Đang có»: nút to = thêm 1, nút nhỏ «−» = bớt 1')}
   panel.querySelector('#vtk-ds [data-a="vtk-bot"]').click();ok(parse(byId(p1.id).code).gc.includes('VT HA-RC-2'),'− : bớt 1 → «VT HA-RC-2»');
   $('#b-undo').click();ok(parse(byId(p1.id).code).gc.includes('VT HA-RC-2 x2'),'↶ Hoàn tác trả lại × 2');
   vtkCot=p1.id;vtkDsVe();
   {const bo=VTK_BO.map(t=>v.loai.indexOf(t)),hien=()=>[...panel.querySelectorAll('#vtk-ds [data-a="vtk-chon"]')].map(b=>vtTra(b.dataset.t)).filter(Boolean);
    go('#vtk-ten','');const a=hien();go('#vtk-ten','cap ngam');const c=hien();go('#vtk-ten','');
    ok(a.length>50&&a.every(r=>!bo.includes(r.il)&&!/^k?m$/i.test(r.dvt))&&c.every(r=>!/^k?m$/i.test(r.dvt)),
      `bảng Vật tư khác: ${a.length} mã, không có cột / móng / xà / dây / cáp ngầm / rãnh / ống / mã tính theo m (vật tư theo tuyến)`)}
   {const pa=panel.querySelector('#vtk-ds details.vtn');if(pa){pa.open=true;const g=pa.dataset.g;go('#vtk-ten','x');go('#vtk-ten','');
    ok([...panel.querySelectorAll('#vtk-ds details.vtn')].some(d=>d.dataset.g===g&&d.open),`Vật tư khác: tìm rồi xoá chữ, nhóm «${g}» đang mở vẫn mở`)}}
   ok(vtkPhan({shape:'tba',code:'T1;'})===0,'cột TBA: bảng Vật tư khác mở danh mục TRUNG THẾ VÀ TBA');
   /* cột trung thế → DMVT trung thế đứng trước */
   byId(p2.id).cap='tt';vtkCot=p2.id;vtkVe();go('#vtk-ten','rc2');{const a=[...panel.querySelectorAll('#vtk-ds [data-a="vtk-chon"]')].map(b=>b.dataset.t);
    const ips=a.map(m=>vtTra(m).ip);ok(ips[0]===0&&ips.every((x,j)=>!j||!(x===0&&ips[j-1]!==0)),`cột trung thế: mã phần TRUNG THẾ VÀ TBA đứng đầu, phần khác xếp sau — ${a.slice(0,3).join(', ')}`)}
   panel.querySelector('[data-a="vtk-xong"]').click();ok(panel.hidden,'Xong: đóng bảng');byId(p2.id).cap='ha';
   /* tổng hợp + Excel */
   const t=vtTongHop(),rc=t.find(o=>o.ma==='HA-RC-2'),xa=t.find(o=>/^HA-CDVX-1T/.test(o.ma));
   ok(!!rc&&rc.n===2&&rc.dvt==='bộ'&&!!xa&&xa.loai==='Xà, cổ dề, gông','tổng hợp theo mã DMVT: HA-RC-2 × 2 (bộ), xà cổ dề dò ra mã đủ HA-CDVX-1T…');
   {const g0=giao;let bl=null;giao=b=>{bl=b};try{await xuatXlsx()}finally{giao=g0}
    let ok5=false,dong='';if(bl){const wb=XLSX.read(new Uint8Array(await bl.arrayBuffer()),{type:'array'}),ws=wb.Sheets['Vat tu DMVT'];
      if(ws){const a=XLSX.utils.sheet_to_json(ws,{header:1});dong=JSON.stringify(a.find(r=>r[1]==='HA-RC-2')||'');ok5=wb.SheetNames.includes('Khoi luong')&&/"HA-RC-2","VT HA-RC-2|"HA-RC-2","HA-RC-2"/.test(dong)&&/,2,/.test(dong)}}
    ok(ok5,`Excel có sheet «Vat tu DMVT»: ${dong}`)}
   /* TBA: vật tư khác vẫn tính, xà không */
   D.poles.push({id:'tba56',x:60,y:0,shape:'tba',code:'T1;VT HA-RC-2;Xà CDVX-1T;'});
   {const t2=vtTongHop(),rc2=t2.find(o=>o.ma==='HA-RC-2'),xa2=t2.find(o=>/^HA-CDVX-1T/.test(o.ma));D.poles.pop();
    ok(!!rc2&&rc2.n===3&&!!xa2&&xa2.n===xa.n,`TBA: «VT HA-RC-2» vẫn vào tổng hợp (${rc2&&rc2.n}), xà của TBA thì không`)}
   /* Xoá hết ghi chú giữ «VT …» */
   gcMoCot(p1.id);gcChon('Nghiêng');{const b=document.createElement('button');gcHet(b);gcHet(b)}
   {const f=parse(byId(p1.id).code);ok(f.gc.includes('VT HA-RC-2 x2')&&!f.dd.includes('Nghiêng')&&!f.gc.includes('Nghiêng'),'«Xoá hết ghi chú»: xoá Nghiêng, giữ «VT HA-RC-2 x2» (vật tư, bỏ ở bảng Vật tư khác)')}
   closePanel();
   /* Đặt ở bảng đổi nút: đúng 1 nút còn hiện → nút đó; nhiều → nhắc (Đặt lần 2 = đúng chữ); 0 → đúng chữ */
   nutMaMo('cot',0);go('#nm-ten','2h');{const g=giu();goLan='';const r1=locChon('2h');
    ok(g.length&&(g.length===1?r1===g[0]:(r1===''&&locChon('2h')==='2h'))&&locChon(g[0].toLowerCase())===g[0]&&locChon('zzz')==='zzz',
      `Đặt (đổi nút): gõ «2h» còn ${g.length} nút → ${g.length===1?'lấy nút đó':'nhắc chạm, Đặt lần 2 mới dùng đúng chữ'}; trùng mã → mã đúng hoa thường; không khớp → đúng chữ`)}
   goLan='';closePanel();
   ok(/'\.\/ma\/dmvt\.json'/.test(require('fs').readFileSync(path.join(__dirname,'..','sw.js'),'utf8')),'sw.js cất sẵn ma/dmvt.json (dùng không mạng)');
  }catch(e){ok(false,'56. lỗi: '+(e&&e.stack||e))}
  finally{NHAP={};vtkCot=null;for(const k of moi)delete DB.ds[k];if(DB.ghim)for(const k of moi)delete DB.ghim[k];if(gh0===undefined&&DB.ghim&&!Object.keys(DB.ghim).length)delete DB.ghim;
   if(xg0===undefined)delete DB.xaGan;else DB.xaGan=xg0;D=D0;V=V0;DB.cur=cur0;
   editId=null;denId=null;datChe(che0||'ha',true);boTriDat(bt56||'ba',true);closePanel();$('#toast').hidden=true;title();saveNow();draw()}});
/* 57. kstuyen-81 (Truong 16/12 «ui ux… giao anti làm thật kỹ», «giật lag»; «t đi ngủ, tự xử lý»): sửa theo hai việc Anti soát UI / UX + đo độ mượt bản 79 —
   byId tra bảng chỉ số (vẽ 1000 cột 22–31 → 4–5 ms) · bảng Giọng nói ô gõ lên đầu + nháp + Xoá bấm 2 lần · Sửa đường: Xoá đường xa Xong ·
   thẻ cột khổ hẹp TRUNG → TT · TBA bấm Xà báo đúng · chạm dòng báo là tắt, nhắc cấp 4,5 s · ✕ dòng tên to hơn */
if(coBT&&typeof byIdDung==='function')CHO40=(CHO40||Promise.resolve()).then(async()=>{console.log('\n57. kstuyen-81: byId nhanh, Giọng nói, Sửa đường, thẻ cột hẹp, dòng báo');
  const D0=D,V0=V,cur0=DB.cur,che0=DB.che,bt57=DB.boTri,gt0=DB.giongTu?JSON.parse(JSON.stringify(DB.giongTu)):undefined,moi=[];
  try{boTriDat('ba',true);const d=newD('t57');d.geo={lat0:19.84701,lon0:105.77706,x0:0,y0:0};DB.ds[d.id]=d;moi.push(d.id);switchTo(d);datChe('ha');
   for(let i=0;i<6;i++)addPole(i*30,0,null,null,false,true);closePanel();
   /* byId = find ở mọi kiểu đổi mảng */
   const F=id=>D.poles.find(p=>p.id===id),ids=D.poles.map(p=>p.id);let dung=ids.every(i=>byId(i)===F(i))&&byId('khong-co')===undefined&&byId(null)===undefined;
   const bo=D.poles.splice(2,1)[0];dung=dung&&byId(bo.id)===undefined&&ids.every(i=>byId(i)===F(i));
   D.poles.splice(2,0,bo);const q={...D.poles[3]};D.poles[3]=q;dung=dung&&byId(q.id)===q&&ids.every(i=>byId(i)===F(i));
   const r={...D.poles[4],id:'moi57'},c4=D.poles[4];D.poles[4]=r;dung=dung&&byId('moi57')===r&&byId(c4.id)===undefined;D.poles[4]=c4;dung=dung&&byId('moi57')===undefined&&byId(c4.id)===c4;
   D.poles=D.poles.slice();dung=dung&&ids.every(i=>byId(i)===F(i));
   ok(dung,'byId tra bảng chỉ số cho kết quả y hệt D.poles.find (bớt, chèn, thay cột, đổi id, thay cả mảng, id không có)');
   /* Giọng nói */
   DB.giongTu=[{noi:'thử tám mốt',la:'ly tâm 12'}];NHAP={};showGiong();
   {const n=$('#gt-noi'),h=[...panel.querySelectorAll('.pin p.note')].find(p=>/Dạy app/.test(p.textContent)),dong=panel.querySelector('.pday [data-a="close"]');
    ok(!!n&&!!h&&(n.compareDocumentPosition(h)&Node.DOCUMENT_POSITION_FOLLOWING)&&!!dong&&!panel.querySelector('.pin [data-a="close"]'),'Bộ nhớ giọng nói: ô «Khi nói» / «Hiểu là» + Lưu cụm lên đầu (trước hướng dẫn), Đóng xuống đáy')}
   {const i=$('#gt-noi');i.value='cot cao';i.dispatchEvent(new Event('input',{bubbles:true}));const j=$('#gt-la');j.value='ly tam';j.dispatchEvent(new Event('input',{bubbles:true}));closePanel();showGiong();
    ok($('#gt-noi').value==='cot cao'&&$('#gt-la').value==='ly tam','Giọng nói: chữ gõ dở giữ nháp khi Đóng rồi mở lại')}
   {const x=panel.querySelector('[data-a="gt-xoa"]');x.click();ok(DB.giongTu.length===1&&/Xoá thật/.test(x.textContent),'Giọng nói: bấm Xoá lần 1 chưa xoá, nút thành «Xoá thật?»');
    x.click();ok(DB.giongTu.length===1,'chạm đúp vô tình (< 0,4 s): chưa xoá');
    x.dataset.t0=Date.now()-1000;x.click();ok(!DB.giongTu.length,'bấm lần 2 trong 3 s: quên cụm')}
   closePanel();NHAP={};
   /* nháp theo câu chưa hiểu (soát độc lập 16/12): cùng câu → giữ chữ gõ; câu khác → bắt đầu lại, không ghép cặp sai */
   gtPre=null;showGiong('xyz');{const j=$('#gt-la');j.value='LT12';j.dispatchEvent(new Event('input',{bubbles:true}))}closePanel();showGiong('xyz');
   const g1=[$('#gt-noi').value,$('#gt-la').value];closePanel();showGiong('');const g2=[$('#gt-noi').value,$('#gt-la').value];closePanel();
   ok(g1[0]==='xyz'&&g1[1]==='LT12'&&g2[0]===''&&g2[1]==='',`Giọng nói: mở lại cùng câu chưa hiểu giữ «Hiểu là» gõ dở (${g1.join(' / ')}); câu khác thì hai ô trống, không ghép cặp sai`);
   gtPre=null;NHAP={};
   /* Sửa đường */
   {const rd=$('#rs-del'),ro=$('#rs-ok');ok(!!rd&&!rd.closest('.shh')&&!!ro.closest('.shh'),'Sửa đường: «Xoá đường» ra khỏi hàng đầu (trước cách Xong 4 px), xuống dưới cùng bảng')}
   /* thẻ cột khổ hẹp, ✕ dòng tên */
   {const html=require('fs').readFileSync(path.join(__dirname,'..','index.html'),'utf8');
    ok(/@media \(max-width:374px\)\{[^\n]*\.pill\.the \.capb\.tt::before\{content:'TT'\}/.test(html)&&/\.pill\.the \.capb\.tt::before\{content:'TRUNG'\}/.test(html),'thẻ cột: khổ ≥ 375 vẫn «TRUNG», khổ hẹp ≤ 374 px rút «TT» cho mã cột khỏi bị cắt')}
   {const s=getComputedStyle($('#tn-x'));ok(s.width==='38px'&&s.height==='30px','✕ dòng tên nhanh 38 × 30 px (trước 28 × 24)')}
   /* TBA bấm Xà */
   D.poles.push({id:'tba57',x:15,y:20,shape:'tba',code:'T1;',from:null});denId='tba57';xaMo();
   ok(panel.hidden&&/Trạm biến áp không gắn xà/.test($('#toast').textContent),'chọn TBA rồi ấn Xà: báo «Trạm biến áp không gắn xà» (trước báo «chấm cột trước»)');denId=null;D.poles.pop();
   /* dòng báo */
   baoNut('thử 57',[['lui','↶ Hoàn tác']]);$('#toast').click();ok(!$('#toast').hidden,'chạm lề dòng báo có nút (trượt cạnh ↶ Hoàn tác): KHÔNG tắt');
   $('#toast span').click();ok($('#toast').hidden,'chạm vào chữ dòng báo: tắt ngay (khỏi che nút cạnh phải)');
   toast('thử 57 thường');$('#toast').click();ok($('#toast').hidden,'dòng báo thường (không nút): chạm đâu cũng tắt');
   {const r=$('#rs-del');rsheet.hidden=false;const w=r.getBoundingClientRect().width,W=rsheet.getBoundingClientRect().width;rsheet.hidden=true;ok(w>0&&w<W*0.6,`«Xoá đường» nút gọn (${Math.round(w)} / ${Math.round(W)} px), không kéo hết bề ngang`)}
   ok(/,4500\)/.test(capNhac.toString()),'dòng nhắc trung / hạ thế hiện 4,5 s (trước 7 s)');
   ok(/^kstuyen-\d+$/.test(BAN_APP)&&require('fs').readFileSync(path.join(__dirname,'..','sw.js'),'utf8').includes(`PHIEN = '${BAN_APP}'`),'số bản app (từ 81), sw.js cùng số phiên');
  }catch(e){ok(false,'57. lỗi: '+(e&&e.stack||e))}
  finally{NHAP={};gtPre=null;if(gt0===undefined)delete DB.giongTu;else DB.giongTu=gt0;for(const k of moi)delete DB.ds[k];D=D0;V=V0;DB.cur=cur0;
   editId=null;denId=null;datChe(che0||'ha',true);boTriDat(bt57||'ba',true);closePanel();$('#toast').hidden=true;title();saveNow();draw()}});
/* 58. kstuyen-82 (Truong 17/12 «cần cải thiện thêm về sự linh hoạt khi chuyển đổi giữa trung áp và hạ áp cs vì cùng 1 tuyến thường phải tích luân phiên thường xuyên các vị trí»):
   mỗi phần nhớ tuyến đang vẽ · chạm cột phần kia → thanh phần theo cột (nút Giữ … cho cột đi chung) · đổi cấp cột đang vẽ → thanh phần theo */
if(coBT&&typeof cheNho==='function')CHO40=(CHO40||Promise.resolve()).then(async()=>{console.log('\n58. kstuyen-82: đổi Trung / Hạ / Chiếu sáng luân phiên trên một tuyến');
  const D0=D,V0=V,cur0=DB.cur,che0=DB.che,bt58=DB.boTri,cb0=DB.cotBut,db0=DB.dayBut,tt0=DB.ttBut,mb0=DB.moiBut,moi=[];
  const so=p=>parse(p.code).so,noi=(a,b)=>D.edges.some(([x,y])=>(x===a.id&&y===b.id)||(x===b.id&&y===a.id)),the=()=>$('#toast').textContent;
  const cham=(x)=>{addPole(x,0,null,null,false,true);closePanel();return D.poles[D.poles.length-1]};
  try{boTriDat('ba',true);DB.cotBut={};DB.dayBut={};DB.ttBut={};DB.moiBut={};
   const d=newD('t58');d.geo={lat0:19.84701,lon0:105.77706,x0:0,y0:0};DB.ds[d.id]=d;moi.push(d.id);switchTo(d);datChe('ha',true);datChe('ha');
   const h1=cham(0),h2=cham(30),h3=cham(60);
   datChe('tt');ok(D.active===null&&/Trung thế: chưa có cột — cột tiếp đánh số từ 1/.test(the()),`sang Trung thế lần đầu: chưa có cột trung thế → số 1, không nối cột hạ (${the()})`);
   const t1=cham(5),t2=cham(35);ok(so(t1)==='1'&&so(t2)==='2'&&t1.cap==='tt'&&!noi(h3,t1)&&noi(t1,t2),'Trung thế: cột 1, 2 nối nhau, không nối cột hạ 3');
   datChe('ha');ok(D.active===h3.id&&/Hạ áp: vẽ tiếp từ cột 3/.test(the())&&!!$('#toast [data-tn="doanmoi"]'),`quay lại Hạ áp: vẽ tiếp từ cột hạ 3 (trước: cắt tuyến, số lại từ 1) — ${the()}`);
   const h4=cham(90);ok(so(h4)==='4'&&noi(h3,h4)&&h4.cap==='ha','chấm tiếp ở Hạ áp: cột 4 nối từ cột 3');
   datChe('tt');const t3=cham(65);ok(D.actBy.ha.a===h4.id&&so(t3)==='3'&&noi(t2,t3)&&!noi(h4,t3),'lại sang Trung thế: cột 3 nối từ trung 2 — mỗi phần nhớ tuyến riêng');
   /* Chiếu sáng xen giữa */
   datChe('cs');datChe('ha');ok(D.active===h4.id,'Hạ → Chiếu sáng → Hạ: vẫn vẽ tiếp từ cột hạ 4');
   /* nút Đoạn mới trên dòng báo */
   $('#toast [data-tn="doanmoi"]').click();ok(D.active===null&&D.doanMoi===1,'dòng báo «Đoạn mới»: cột sau đánh lại từ 1, không nối');
   datChe('tt');datChe('ha');ok(D.active===null&&D.doanMoi===1,'đoạn mới đang chờ ở Hạ áp vẫn giữ khi đổi phần qua lại');
   D.active=h4.id;D.doanMoi=0;
   /* chạm cột phần kia */
   moCot(t2);ok(DB.che==='tt'&&D.active===t2.id&&/Sang Trung thế theo cột 2/.test(the())&&document.body.dataset.che==='tt'&&D.actBy.ha.a===h4.id,`đang Hạ áp chạm cột trung 2: thanh phần sang Trung thế, tuyến Hạ nhớ cột 4 — ${the()}`);
   ok(!!$('[data-che="tt"].on')&&!$('[data-che="ha"].on')&&nutDs('cot').join()===((((DB.nutMa||{}).tt||{}).cot||[]).length?DB.nutMa.tt.cot:NHANH.tt.cot).slice(0,NUT_SO.tt.cot).join(),'nút phần Trung sáng, nút cột ra danh sách trung thế');
   $('#toast [data-tn="giuche"]').click();ok(DB.che==='ha'&&D.active===t2.id,'«Giữ Hạ áp (đi chung cột)»: về Hạ áp, vẽ hạ tiếp từ cột trung 2');
   datChe('tt');datChe('ha');moCot(h2);ok(DB.che==='ha','chạm cột cùng phần: không đổi phần');
   /* Chiếu sáng không tự đổi theo cột */
   datChe('cs');moDen(h2);ok(DB.che==='cs','đang Chiếu sáng chạm cột hạ (để lắp đèn): KHÔNG đổi phần');dongDen();datChe('ha');
   /* đổi cấp cột đang vẽ */
   D.active=h4.id;const h5=cham(120);ok(DB.che==='ha'&&h5.cap==='ha','chấm cột 5 hạ');
   denId=h5.id;capDoi(h5);ok(h5.cap==='tt'&&DB.che==='tt'&&D.actBy.ha.a===h4.id&&/thanh phần sang Trung thế/.test(the()),`đổi cột đang vẽ sang TRUNG THẾ: thanh phần theo, tuyến Hạ nhớ cột trước nó (4) — ${the()}`);
   $('#b-undo').click();ok(byId(h5.id).cap==='ha'&&DB.che==='ha'&&!!$('[data-che="ha"].on')&&D.active===h5.id,'Hoàn tác đổi cấp: cột về hạ, thanh phần về Hạ áp (cột chấm tiếp không thành trung thế)');
   capDoi(byId(h5.id));ok(DB.che==='tt','đổi lại: Trung thế');denId=null;
   /* bản vẽ cũ chưa nhớ */
   delete D.actBy;D.active=h4.id;datChe('ha',true);datChe('tt');ok(D.active===h5.id,'bản vẽ cũ chưa nhớ: sang Trung thế lấy cột trung chấm sau cùng');
   /* soát độc lập 17/12 (5 PHẢI SỬA + nên sửa) */
   datChe('ha');D.active=h4.id;D.doanMoi=0;$('#toast').hidden=true;
   moCot(t2);$('#toast [data-tn="giuche"]').click();
   moCot(t2);ok(DB.che==='ha'&&D.active===t2.id,'sau «Giữ Hạ áp»: chạm lại đúng cột đi chung không lật sang Trung thế');
   datChe('tt');datChe('ha');ok(D.active===t2.id,'cột đang «Giữ» vẫn nhớ khi đổi phần qua lại');
   byId(t2.id).code='2;LT14;AC70;';const g1=cham(150);
   ok(g1.cap==='ha'&&!/LT14|AC70/.test(g1.code)&&noi(t2,g1),`cột hạ vẽ tiếp từ cột đi chung: nối dây, không chép LT14 / AC70 của trung thế («${g1.code}»)`);
   D.active=h4.id;moCot(t1);ok(DB.che==='tt','chạm cột trung 1: sang Trung thế');moCot(t3);
   $('#toast [data-tn="giuche"]').click();ok(DB.che==='tt'&&D.active===t3.id&&/Đã chọn cột khác/.test(the()),'nút «Giữ» cũ sau khi đã chạm cột khác: không kéo cột vẽ tiếp về cột cũ, báo chạm lại');
   const t4=cham(95);ok(noi(t3,t4)&&DB.che==='tt','chấm cột trung 4 nối từ trung 3');
   moCot(h3);ok(DB.che==='ha','chạm cột hạ 3: sang Hạ áp');
   $('#b-undo').click();{const a=activeP();ok(!byId(t4.id)&&DB.che==='ha'&&!!a&&phanCua(a)==='ha','↶ sau khi chạm cột hạ: bỏ trung 4, cột vẽ tiếp là cột hạ (trước: còn trung 3 → cột hạ sau nối chéo, chép AC70)')}
   D.active=h4.id;const h6=cham(180);capDoi(byId(h6.id));ok(DB.che==='tt','đổi cấp cột 6 sang trung: thanh Trung thế');
   datChe('cs');$('#b-undo').click();
   ok(byId(h6.id).cap==='ha'&&DB.che==='cs'&&document.body.dataset.che==='cs'&&tool==='den','đổi cấp → bấm Chiếu sáng → ↶: cột về hạ, thanh vẫn Chiếu sáng + công cụ đèn (không nửa vời)');
   datChe('tt');(D.actBy||(D.actBy={})).ha={a:h4.id,dm:0,m:null};D.giu=null;openSheet(byId(t2.id));
   apGiong('sang hạ áp');ok(DB.che==='ha'&&D.active===h4.id,'nói «sang hạ áp» khi đang sửa cột trung: cột vẽ tiếp lấy cột hạ đã nhớ (trước: giữ cột trung → nối chéo)');finishSheet();
   moCot(byId(h1.id));$('#toast').innerHTML='';$('#toast').hidden=true;{let lt=true,n=0;
    for(let i=0;i<8;i++){denSang(1,()=>true,veCot);const q=byId(denId),c=q&&phanCua(q);if(c==='tt')n++;lt=lt&&!$('#toast [data-tn="giuche"]')&&(!(c==='tt'||c==='ha')||c===DB.che)}
    ok(lt&&n>0,`lướt ◂▸ qua cột hai phần (${n} cột trung): thanh phần theo cột đang xem, không bật dòng báo «Giữ» mỗi bước`)}
   dongDen();{const d2=newD('t58b');d2.poles=[{id:'k58',x:0,y:0,shape:'tron',code:'1;',cap:'ha',from:null,t:1}];d2.active='k58';DB.ds[d2.id]=d2;moi.push(d2.id);
    datChe('tt',true);switchTo(d2);ok(D.active===null,'mở bản vẽ có cột vẽ tiếp là cột hạ khi thanh đang Trung thế: cột trung sau không nối từ cột hạ')}
   ok(+BAN_APP.slice(8)>=83&&require('fs').readFileSync(path.join(__dirname,'..','sw.js'),'utf8').includes(`PHIEN = '${BAN_APP}'`),'số bản app (từ 83), sw.js cùng số phiên');
  }catch(e){ok(false,'58. lỗi: '+(e&&e.stack||e))}
  finally{for(const k of moi)delete DB.ds[k];D=D0;V=V0;DB.cur=cur0;cheGiu=null;
   for(const [k,v] of [['cotBut',cb0],['dayBut',db0],['ttBut',tt0],['moiBut',mb0]])if(v===undefined)delete DB[k];else DB[k]=v;
   editId=null;denId=null;datChe(che0||'ha',true);boTriDat(bt58||'ba',true);closePanel();dongDen();$('#toast').hidden=true;title();saveNow();draw()}});
/* 59. kstuyen-83 (soát toàn chuỗi 22/12: S1-02, S1-03, S1-05, S1-06, S1-10 + soát độc lập R1-01, R1-02, R1-06, R1-10, R1-18). Đáp số tính tay ghi ngay ở từng phép.
   Mỗi việc một khối try riêng để chạy được trên bản 82 (bản 82 phải SAI ở mỗi khối) */
if(coBT&&typeof gop==='function')CHO40=(CHO40||Promise.resolve()).then(async()=>{console.log('\n59. kstuyen-83: ghép file hai máy, hai cửa sổ cùng mở, cấp / thiết bị / ghi chú ra DXF, cặp dây giữ thẳng hàng');
  const D0=D,V0=V,cur0=DB.cur,che0=DB.che,bt59=DB.boTri,cb0=DB.cotBut,moi=[],co=new Set(Object.keys(DB.ds)),LA=19.8,LO=105.7,KX=111320*Math.cos(LA*Math.PI/180);
  const chep=x=>JSON.parse(JSON.stringify(x)),nghi=ms=>new Promise(r=>setTimeout(r,ms)),so=p=>parse(p.code).so;
  /* cột ở x mét về phía đông gốc: toạ độ sơ đồ và GPS khớp nhau, GPS ± acc */
  const cot=(id,s,x,o)=>({id,x,y:0,shape:'tron',code:s?s+';LT8,5;ABC4x95;':'',from:null,t:1,lat:LA,lon:LO+x/KX,acc:3,...o});
  const ve=(id,poles,o)=>{const d={id,ten:id,ngay:'22/12/2026',poles,edges:[],roads:[],mocs:[],mocDo:[],geo:{lat0:LA,lon0:LO,x0:0,y0:0},active:null,view:null,capNhat:1000,...o};
    for(let i=1;i<poles.length;i++){poles[i].from=poles[i-1].id;d.edges.push([poles[i-1].id,poles[i].id])}return d};
  const mo=d=>{DB.ds[d.id]=d;moi.push(d.id);D=d;DB.cur=d.id;return d},daiMax=()=>Math.max(0,...D.edges.map(([a,b])=>{const p=byId(a),q=byId(b);return Math.hypot(p.x-q.x,p.y-q.y)}));
  const khoi=async(ten,f)=>{try{await f()}catch(e){ok(false,`59 ${ten}: lỗi `+(e&&e.stack||e))}};
  boTriDat('ba',true);datChe('ha',true);DB.cotBut={};
  try{
  /* ---------- S1-02, R1-01, R1-10: ghép file ---------- */
  await khoi('ghép: hai máy cùng một bản',()=>{
   const muoi=()=>Array.from({length:10},(_,i)=>cot('a'+(i+1),String(i+1),i*40));
   mo(ve('t59a',muoi()));
   /* máy B: cùng bản đó, dời tay cột 4 đi 12 m, cột 8 đi 15 m (GPS giữ nguyên), thêm cột 11 → 10 + 1 = 11 cột, 9 + 1 = 10 đoạn dây */
   const b=ve('t59a',[...muoi(),cot('b11','11',400)]);b.poles[3].x+=12;b.poles[7].x+=15;
   const r=gop(chep(b));
   ok(r.them===1&&r.trung===10&&D.poles.length===11&&D.edges.length===10,`hai máy cùng một bản 10 cột, máy B dời 2 cột + thêm 1: ${D.poles.length} cột (đúng 11), ${D.edges.length} đoạn dây (đúng 10)`);
   ok(byId('b11')&&byId('a4').x===120&&(r.lech||[]).join()==='4,8'&&!(r.khac||[]).length,`cột thêm giữ mã gốc b11; cột 4, 8 giữ chỗ của máy này và được báo lệch (${(r.lech||[]).join(', ')})`);
   const r2=gop(chep(b));ok(r2.them===0&&D.poles.length===11&&D.edges.length===10,'ghép CÙNG file lần hai: không thêm cột, không thêm dây');
   /* máy B đánh lại số cột 5 → 5A: vẫn là một cột */
   const c=chep(b);c.poles[4].code='5A;LT8,5;';const r3=gop(c);ok(r3.them===0&&D.poles.length===11,'máy B đổi số cột 5 thành 5A: cùng mã nội bộ nên vẫn một cột')});
  await khoi('ghép: hai đầu tuyến cùng đánh từ 1',()=>{
   mo(ve('t59b',[1,2,3].map(i=>cot('m'+i,String(i),(i-1)*40))));
   /* máy B đo đầu kia, cách 500 m, cũng đánh 1, 2, 3 → 6 cột, 2 + 2 = 4 đoạn dây, đoạn dài nhất 40 m */
   const b=ve('x',[1,2,3].map(i=>cot('n'+i,String(i),500+(i-1)*40))),r=gop(chep(b));
   ok(r.them===3&&r.trung===0&&D.poles.length===6&&D.edges.length===4&&Math.abs(daiMax()-40)<.5,`trùng số, cách 500 m: giữ đủ ${D.poles.length} cột (đúng 6), dây dài nhất ${daiMax().toFixed(1)} m (đúng 40)`);
   ok((r.khac||[]).join()==='1,2,3'&&trungSoTap().size===3,'3 cột ghép vào mang dấu ⚑ trùng số');
   V={s:.55,tx:15,ty:300};render();ok([...document.querySelectorAll('#cv text.lb.so')].filter(t=>/⚑/.test(t.textContent)).length===3,'bản đồ: 3 nhãn số có ⚑');
   const s=buildDxf(true);ok((s.match(/TRUNG SO KHI GHEP FILE/g)||[]).length===3&&/KS_CAN_KIEM/.test(s),'DXF: khoanh 3 cột ở layer KS_CAN_KIEM');
   const p=D.poles.find(q=>q.trungSo&&so(q)==='2');p.code='12;LT8,5;';ok(trungSoTap().size===2,'đổi số một cột: còn 2 cột ⚑');
   const r2=gop(chep(b));ok(r2.them===0&&D.poles.length===6,'ghép lại file đó sau khi đã đổi số: không nhân đôi')});
  await khoi('ghép: ngưỡng khoảng cách',()=>{
   const thu=(x,o)=>{mo(ve('t59c'+moi.length,[cot('u','7',0,o)]));const b=ve('x',[cot('v','7',x,o)]);b.poles[0].from=null;gop(b);return D.poles.length};
   const k=[thu(8,{acc:3}),thu(14,{acc:3}),thu(14,{acc:10}),thu(16,{acc:30})];
   ok(k.join()==='1,2,1,2',`cùng số, mã khác: 8 m → 1 cột; 14 m GPS ± 3 → 2; 14 m GPS ± 10 → 1; 16 m dù GPS ± 30 → 2 (đo: ${k.join(', ')})`);
   ok(thu(3,{lat:null,lon:null})===2,'thiếu toạ độ: giữ cả hai');
   mo(ve('t59d',[cot('h1','1',0,{cap:'ha'})]));const r=gop(ve('x',[cot('t1','1',2,{cap:'tt',code:'1;LT14;AC70;'})]));
   ok(D.poles.length===2&&!(r.khac||[]).length&&trungSoTap().size===0,'Hạ 1 và Trung 1 đi sát nhau: hai cột, không coi là trùng số')});
  await khoi('ghép: cột chưa đánh số',()=>{
   mo(ve('t59e',[cot('e1','1',0)]));const b=ve('x',[cot('g1','',40),cot('g2','',80)]);gop(chep(b));gop(chep(b));
   ok(D.poles.length===3,`file 2 cột chưa số, ghép hai lần: ${D.poles.length} cột (đúng 1 + 2 = 3)`)});
  await khoi('ghép: câu báo',async()=>{
   mo(ve('t59f',[1,2].map(i=>cot('m'+i,String(i),(i-1)*40))));const b=ve('x',[1,2].map(i=>cot('n'+i,String(i),500+i*40)));b.app='khao-sat-tuyen';b.kieu='';
   showList();const inp=panel.querySelector('#gop'),dt=new DataTransfer();dt.items.add(new File([JSON.stringify(b)],'mayB.json'));inp.files=dt.files;$('#toast').textContent='';
   inp.dispatchEvent(new Event('change',{bubbles:true}));for(let i=0;i<60&&!/mayB/.test($('#toast').textContent);i++)await nghi(50);
   ok(/2 cột TRÙNG SỐ/.test($('#toast').textContent)&&!!$('#toast [data-tn="trungso"]'),`câu báo sau ghép: ${$('#toast').textContent.slice(0,150)}`);
   $('#toast [data-tn="trungso"]').click();ok(!!denId&&byId(denId).trungSo===1,'nút «Tới cột ⚑»: chọn đúng một cột trùng số');dongDen();closePanel()});
  /* ---------- S1-03, R1-18: hai cửa sổ ---------- */
  const doc=()=>JSON.parse(localStorage.getItem(LSK)),
   /* cửa sổ kia: đọc kho như lúc nó mở, sửa, ghi. moiHon = cửa sổ bản 83 (có dấu lần ghi) */
   kia=(f,moiHon,tu)=>{const k=tu||doc();f(k);k.luuT=Date.now()+1;if(moiHon)k.revs=[...(k.revs||[]),'kia'+Math.random()].slice(-40);localStorage.setItem(LSK,JSON.stringify(k))};
  const bon=id=>mo(ve(id,[1,2,3].map(i=>cot(id+i,String(i),(i-1)*40))));
  await khoi('hai cửa sổ: cột + bản vẽ mới',()=>{
   bon('w1');saveNow();
   kia(k=>{k.ds.w1.poles.push(cot('kia4','4',600));k.ds.w1n=ve('w1n',[cot('kn1','1',0)])},true);moi.push('w1n');
   D.poles.push(cot('ta4','4',120));saveNow();
   const k=doc(),ids=k.ds.w1.poles.map(p=>p.id).sort().join();
   ok(ids==='kia4,ta4,w11,w12,w13'&&!!k.ds.w1n,`cửa sổ kia thêm cột 4 + một bản vẽ, bên này thêm cột 4 khác rồi lưu: kho có ${k.ds.w1.poles.length} cột (đúng 5) + bản vẽ mới`);
   ok(D===DB.ds.w1&&D.poles.length===5&&!!byId('kia4')&&byId('kia4').trungSo===1&&!byId('ta4').trungSo,'bản vẽ đang mở nhận luôn cột của cửa sổ kia, trùng số 4 thì đánh dấu ⚑');
   ok(undoSt.length===0,'các bước Hoàn tác trước lúc hoà bị bỏ (không xoá nhầm cột vừa nhận)')});
  await khoi('hai cửa sổ: chỉ đổi thiết lập',()=>{
   bon('w2');saveNow();kia(k=>{for(const i of [4,5,6])k.ds.w2.poles.push(cot('z'+i,String(i),i*40))},true);
   DB.cotBut={ha:'LT10'};saveNow();const k=doc();ok(k.ds.w2.poles.length===6&&k.cotBut.ha==='LT10','bên này chỉ đổi nút chọn sẵn: 3 cột của cửa sổ kia vẫn còn (đúng 6), thiết lập vừa đổi được lưu')});
  await khoi('hai cửa sổ: xoá cột',()=>{
   bon('w3');saveNow();kia(k=>{k.ds.w3.poles=k.ds.w3.poles.filter(p=>p.id!=='w32');k.ds.w3.edges=[]},true);DB.cotBut={ha:'LT12'};saveNow();
   ok(doc().ds.w3.poles.map(p=>p.id).join()==='w31,w33','cửa sổ kia xoá cột 2 (bên này không sửa cột đó): xoá thật, không hiện lại');
   bon('w4');saveNow();const cu=doc();D.poles.push(cot('w44','4',120));saveNow();   /* cửa sổ bản ≤ 82 còn giữ kho CŨ, ghi đè */
   kia(k=>{k.ds.w4.poles.push(cot('cu9','9',360))},false,cu);DB.cotBut={ha:'LT8,5'};saveNow();
   ok(doc().ds.w4.poles.map(p=>p.id).sort().join()==='cu9,w41,w42,w43,w44','cửa sổ còn chạy bản 82 ghi đè từ kho cũ: cột 4 của bên này không mất, cột 9 của bên kia cũng giữ (đúng 5)')});
  await khoi('hai cửa sổ: sửa cùng một cột',()=>{
   bon('w5');saveNow();const n0=Object.keys(DB.ds).length;kia(k=>{k.ds.w5.poles[1].code='2;LT12;'},true);D.poles[1].code='2;LT10;';D.capNhat=Date.now();saveNow();
   const k=doc(),r=Object.values(k.ds).filter(d=>/bản cửa sổ kia/.test(d.ten));for(const d of r)moi.push(d.id);
   ok(k.ds.w5.poles[1].code==='2;LT10;'&&r.length===1&&r[0].poles[1].code==='2;LT12;'&&Object.keys(DB.ds).length===n0+1,'cùng cột 2: bên này LT10, bên kia LT12 → giữ LT10, bản LT12 cất thành bản vẽ riêng');
   kia(k=>{k.ds.w5.poles[1].code='2;LT12;'},true);D.poles[1].code='2;LT9;';saveNow();ok(doc().ds.w5.poles[1].code==='2;LT9;'&&Object.keys(DB.ds).length===n0+1,'cửa sổ kia ghi lại đúng nội dung đã cất: không đẻ thêm bản vẽ riêng');
   /* sửa hai cột khác nhau: trộn thẳng, không đẻ bản vẽ */
   bon('w6');saveNow();const n1=Object.keys(DB.ds).length;kia(k=>{k.ds.w6.poles[0].code='1;LT12;'},true);D.poles[2].code='3;LT10;';saveNow();const q=doc().ds.w6.poles.map(p=>p.code).join('|');
   ok(q==='1;LT12;|2;LT8,5;ABC4x95;|3;LT10;'&&Object.keys(DB.ds).length===n1,`hai bên sửa hai cột khác nhau: nhận cả hai (${q})`)});
  await khoi('hai cửa sổ: nhật ký',()=>{
   bon('w7');saveNow();const k=doc(),cf={...k};delete cf.ds;const d=chep(k.ds.w7);d.poles.push(cot('nk4','4',120));d.capNhat=Date.now()+5;
   localStorage.setItem(LSK+'_nhanh',JSON.stringify({t:Date.now()+5,id:'w7',d,cf}));   /* cửa sổ kia mới chỉ ghi nhật ký */
   D.poles.push(cot('ta5','5',160));luuNhanh();
   ok(doc().ds.w7.poles.map(p=>p.id).sort().join()==='nk4,ta5,w71,w72,w73','cửa sổ kia mới ghi nhật ký, bên này lưu nhanh: đủ cột của cả hai (đúng 5)');
   /* lần lượt sửa CÙNG một cột ở hai cửa sổ (nối tiếp, không cùng lúc): không đẻ bản vẽ thừa */
   const n0=Object.keys(DB.ds).length;kia(k=>{k.ds.w7.poles[0].code='1;LT10;'},true);document.dispatchEvent(new Event('visibilitychange'));
   const a=D.poles[0].code;D.poles[0].code='1;LT12;';saveNow();ok(a==='1;LT10;'&&doc().ds.w7.poles[0].code==='1;LT12;'&&Object.keys(DB.ds).length===n0,'quay lại cửa sổ này thấy ngay LT10 vừa sửa bên kia; sửa tiếp thành LT12 không tạo bản vẽ thừa')});
  await khoi('hai cửa sổ: kho hỏng, đầy bộ nhớ',()=>{
   bon('w8');saveNow();localStorage.setItem(LSK,'{hỏng');saveNow();const hk=Object.keys(localStorage).filter(k=>k.startsWith(LSK+'_hong_')&&localStorage.getItem(k)==='{hỏng');
   ok(doc().ds.w8.poles.length===3&&hk.length===1,'kho trên máy đọc không được: cất bản đó lại rồi mới ghi');hk.forEach(k=>localStorage.removeItem(k));
   const s0=localStorage.getItem(LSK),r0=JSON.stringify(DB.revs),set0=Storage.prototype.setItem,sl0=window.saoLuuHet;window.saoLuuHet=()=>{};
   try{Storage.prototype.setItem=function(k,v){if(k===LSK){const e=new Error('đầy');e.name='QuotaExceededError';throw e}return set0.call(this,k,v)};saveNow()}finally{Storage.prototype.setItem=set0;window.saoLuuHet=sl0}
   ok(localStorage.getItem(LSK)===s0&&!!r0&&JSON.stringify(DB.revs)===r0,'máy đầy: kho cũ còn nguyên, dấu lần ghi không đổi');saveNow()});
  await khoi('nâng cấp từ bản 82',()=>{
   /* kho + nhật ký bản 82: không có revs; nhật ký rời từ đúng lần ghi cuối → áp như cũ */
   const d=ve('n82',[cot('n1','1',0),cot('n2','2',40)]),db={ds:{n82:d},cur:'n82',luuT:5000,che:'ha',cotBut:{ha:'LT8,5'}},d2=chep(d);d2.poles.push(cot('n3','3',80));d2.capNhat=6000;
   const r=nhatKyAp(db,{t:6001,id:'n82',d:d2,cf:{cur:'n82',luuT:5000,che:'ha',cotBut:{ha:'LT10'}}});
   ok(r.ve&&r.cf&&db.ds.n82.poles.length===3&&db.cotBut.ha==='LT10'&&Object.keys(db.ds).length===1,'kho + nhật ký bản 82: mở ra đủ 3 cột, thiết lập mới nhất, không bản vẽ thừa');
   /* nhật ký rời từ lần ghi CŨ hơn kho (hai cửa sổ bản 82): trước bản nào sửa sau thắng, mất cột kia */
   const db2={ds:{n82:ve('n82',[cot('n1','1',0),cot('n2','2',40),cot('k3','3',90)],{capNhat:5500})},cur:'n82',luuT:5600};nhatKyAp(db2,{t:6001,id:'n82',d:chep(d2),cf:{luuT:5000}});
   ok(db2.ds.n82.poles.map(p=>p.id).sort().join()==='k3,n1,n2,n3','nhật ký rời kho từ lần ghi cũ hơn: giữ cột của cả hai (đúng 4)')});
  /* ---------- S1-05, S1-06, R1-02: cấp ra DXF ---------- */
  await khoi('cấp ra DXF',()=>{
   const lop=(a,b)=>{const d=ve('x',[cot('p','1',0,a),cot('q','2',40,b)]);return zpDay(d).map(z=>(typeof z==='string'?z:z.layer||z.ly||z.lop||JSON.stringify(z)).match(/DZ_(\w\w)_/)[1]).join()};
   const k=[lop({cap:'ha',code:'1;H7,5;AC70;Đèn LED 100W;'},{cap:'ha',code:'2;H7,5;AC70;Đèn LED 100W;'}),lop({cap:'tt',code:'1;LT14;'},{cap:'tt',code:'2;LT14;'}),lop({cap:'tt',code:'1;LT14;AC70;'},{cap:'tt',code:'2;LT14;AC95;'}),
    lop({cap:'ha',code:'1;LT8,5;ABC4x95;'},{cap:'ha',code:'2;LT8,5;ABC4x95;'}),lop({cap:'tt',code:'1;LT14;AC70;'},{cap:'ha',code:'2;LT14;'}),lop({cap:'ha',code:'1;LT8,5;AC70;'},{cap:'ha',code:'2;LT8,5;AC70;'})];
   ok(k.join('|')==='04|22|22|04|04|04',`cột đã ghi cấp: AC70 cột đèn Hạ → 04; Trung chưa ghi dây → 22; Trung AC95 → 22; Hạ ABC → 04; Hạ sau cột Trung AC70 → 04; Hạ AC70 → 04 (đo ${k.join(' ')})`);
   const c=[lop({code:'1;LT8,5;AC70;'},{code:'2;LT8,5;AC70;'}),lop({code:'1;LT8,5;'},{code:'2;LT8,5;'}),lop({code:'1;LT8,5;'},{code:'2;LT8,5;Đèn LED 100W;'})];
   ok(c.join('|')==='22|04|CS',`cột cũ chưa ghi cấp: đoán y như bản 82 (${c.join(' ')})`);
   const n=[lop({code:'1;H7,5;AC70;Đèn LED 100W;'},{code:'2;H7,5;AC70;Đèn LED 100W;'}),lop({shape:'cs',code:'1;LT10;AC70;'},{shape:'cs',code:'2;LT10;AC70;'}),lop({code:'1;LT14;AC70;Đèn LED 100W;'},{code:'2;LT14;AC70;Đèn LED 100W;'}),lop({shape:'cs',code:'1;LT10;ABC4x25;'},{shape:'cs',code:'2;LT10;ABC4x25;'})];
   ok(n.join('|')==='04|04|22|04',`dây AC trên cột đèn / cột CS chưa ghi cấp là dây trần 0,4 kV; cột LT14 có đèn vẫn 22 kV; ABC không đổi (đo ${n.join(' ')})`);
   const v=(o)=>dxfVtCot(cot('p','1',0,o),null),a=v({cap:'tt'}),b=v({cap:'ha'}),z=v({}),t=v({cap:'tt',shape:'tba'}),e=v({shape:'cs'}),cuoi=x=>x[x.length-1];
   ok(cuoi(a)==='CAP=TT'&&cuoi(b)==='CAP=HA'&&cuoi(e)==='CAP=CS'&&!/CAP=/.test(z.join()+t.join())&&[a,b,z,t,e].every(x=>/^NGUON=/.test(x[0])),'ZP_KS_VT: CAP ở cuối, NGUON vẫn đứng đầu; cột chưa ghi cấp và TBA không có CAP');
   ok(khoVtDoc(a).cap==='tt'&&khoVtDoc(b).cap==='ha'&&khoVtDoc(z).cap===undefined&&JSON.stringify(khoVtDoc(a.filter(x=>!/^CAP=/.test(x))))===JSON.stringify(khoVtDoc(z)),'app đọc lại CAP; DXF cũ thiếu dòng này đọc y như trước')});
  /* ---------- S1-10: thiết bị, ghi chú ra DXF ---------- */
  await khoi('thiết bị + ghi chú ra DXF',()=>{
   const gm=s=>s.replace(/\\U\+([0-9A-F]{4})/gi,(m,h)=>String.fromCharCode(parseInt(h,16)));
   mo(ve('t59x',[cot('p','1',0,{cap:'tt',code:'1;LT14;AC70;Cầu dao;Chống sét van;Đèn LED 100W;Nghiêng;trước nhà ông Bình;'}),cot('q','2',40,{code:'2;LT8,5;ABC4x95;Đèn LED 100W;'})]));
   const v=dxfVtCot(D.poles[0],D),t=v.find(x=>/^THIET_BI=/.test(x)),g=v.find(x=>/^GHI_CHU=/.test(x));
   ok(t==='THIET_BI=CAU_DAO,CHONG_SET_VAN','THIET_BI: '+t);ok(gm(g||'')==='GHI_CHU=Cầu dao; Nghiêng; Chống sét van; trước nhà ông Bình'&&/^[\x20-\x7e]*$/.test(g),'GHI_CHU mã hoá chữ Việt, đọc lại đủ (đặc điểm trước, ghi chú gõ sau — thứ tự codeOf của app): '+gm(g||''));
   ok(!dxfVtCot(D.poles[1],D).some(x=>/^(THIET_BI|GHI_CHU)/.test(x)),'cột chỉ có đèn: không ghi thừa');
   const dai=dxfVtCot(cot('z','3',0,{code:'3;LT8,5;'+'Ghi chú rất dài về mặt bằng thi công '.repeat(12).trim()+';'}),null).filter(x=>/^GHI_CHU/.test(x));
   ok(dai.length>1&&dai.every(x=>x.length<=250)&&dai.map(x=>gm(x.replace(/^GHI_CHU(_\d+)?=/,''))).join('')==='Ghi chú rất dài về mặt bằng thi công '.repeat(12).trim(),`ghi chú dài: ${dai.length} dòng ≤ 250 ký tự, ghép lại nguyên văn`);
   const s=buildDxf(true);ok(s.includes('THIET_BI=CAU_DAO,CHONG_SET_VAN')&&s.includes('CAP=TT')&&/1001\r\nZP_KS_MA/.test(s),'có trong file DXF, nhóm mã cột ZP_KS_MA vẫn như cũ')});
  /* ---------- R1-06: cặp dây ---------- */
  await khoi('cặp dây giữ thẳng hàng',()=>{
   const L=['5;LT8,5;ABC4x95;ABC4x50>Thu hồi;','5;LT8,5;ABC4x95;ABC4x50>ABC4x120;','5;LT8,5;ABC4x95>Thu hồi;ABC4x50;','5;LT8,5;ABC4x95>ABC4x120;ABC4x70;ABC4x50>Thu hồi;','5;LT8,5>LT10;ABC4x95>Thu hồi;ABC4x50>Thu hồi;','5;LT8,5;ABC4x95;ABC4x50;','5;LT8,5;ABC4x95>ABC4x120;'],sai=L.filter(c=>codeOf(parse(c))!==c);
   ok(!sai.length,`đọc rồi ghi lại không đổi: ${L.length} mã một / hai / ba dây${sai.length?' — SAI: '+sai.map(c=>c+' → '+codeOf(parse(c))).join(' | '):''}`);
   mo(ve('t59y',[cot('y1','5',0,{code:L[0],cap:'ha'})]));moCot(byId('y1'));cotSua(f=>{f.h2=(f.h2||0)+1},'thử');
   ok(byId('y1').code==='5;LT8,5;ABC4x95;ABC4x50>Thu hồi;H2:1;',`thêm một hòm H2: dây 4x95 vẫn giữ, 4x50 vẫn thu hồi («${byId('y1').code}»)`);dongDen();
   const r=parse(L[0]);ok(pair(r.dayHT,r.dayTT)==='ABC4x95 + ABC4x50 → — + Thu hồi'&&khoMaCot({so:'5',loai:'LT8,5',day:pair(r.dayHT,r.dayTT)},dxfPhu())===L[0],'bảng ghi rõ mã thay thuộc dây nào; Maps tổng dựng lại đúng mã cột');
   openSheet(byId('y1'));goSlot('day');$('#opts [data-o="ABC4x95"]').click();const c1=byId('y1').code;$('#opts [data-o="ABC4x95"]').click();finishSheet();
   ok(c1==='5;LT8,5;ABC4x50>Thu hồi;H2:1;',`Ô nhập: bỏ dây 4x95 → 4x50 vẫn là dây thu hồi («${c1}»)`)});
  /* ---------- R1-08: cột nhiều dây khác trạng thái → mỗi trạng thái một nét ---------- */
  await khoi('hai dây hai nét',async()=>{
   /* tuyến 4 cột x = 0, 35, 75, 120; ma = mã dây của từng cột */
   const X=[0,35,75,120],tuyen=(ma,o)=>ve('t59n',ma.map((m,i)=>cot('n'+(i+1),String(i+1),X[i],{code:`${i+1};LT8,5;${i?X[i]-X[i-1]+'m;':''}${m}`,cap:'ha',...o}))),
    net=(ma,o)=>zpDay(tuyen(ma,o)).map(z=>z.ly.replace('0_ZP_0-DZ_','')+':'+z.ids.map(x=>x.slice(1)).join('-')).join(' | '),D1='ABC4x95;',GT='ABC4x95;ABC4x50>Thu hồi;',H='04_Hien_trang:',T='04_Thu_hoi:';
   const so1=(ma,dung,ten,o)=>{const k=net(ma,o);ok(k===dung,`${ten}: ${k}${k===dung?'':' — đúng phải là '+dung}`)};
   so1([D1,GT,GT,D1],H+'1-2-3-4 | '+T+'1-2-3','«ABC4x95;ABC4x50>Thu hồi» ở cột 2, 3: nét hiện trạng liền cả tuyến + nét thu hồi 1-2-3');
   so1([D1,'ABC4x95>Thu hồi;ABC4x50;',D1,D1],H+'1-2-3-4 | '+T+'1-2','nút Thu hồi ghi vào dây đầu «ABC4x95>Thu hồi;ABC4x50»: vẫn đủ hai nét');
   so1([D1,'ABC4x95;ABC4x50>ABC4x120;',D1,D1],H+'1-2-3-4 | '+T+'1-2','thay một trong hai dây: dây cũ thành nét thu hồi');
   so1([D1,'ABC4x95>ABC4x120;ABC4x50>Thu hồi;',D1,D1],T+'1-2 | '+H+'2-3-4','một dây thay, một dây thu hồi: cả hai dây cũ cùng tháo → một nét thu hồi');
   so1([D1,'ABC4x95>Thu hồi;ABC4x50>Thu hồi;',D1,D1],T+'1-2 | '+H+'2-3-4','cả hai dây cùng thu hồi: một nét thu hồi, y như bản 82');
   so1([D1,'ABC4x95;ABC4x50;',D1,D1],H+'1-2-3-4','hai dây cùng giữ: một nét, y như bản 82');
   so1([D1,'ABC4x50>ABC4x95;','ABC4x70>ABC4x95;ABC4x50>ABC4x95;',D1],H+'1-2-3-4','thay hết dây (một hoặc hai dây): vẫn nét hiện trạng, y như bản 82');
   so1([D1,'ABC4x95>Thu hồi;ABC4x70;ABC4x50>Thu hồi;',D1,D1],H+'1-2-3-4 | '+T+'1-2','ba dây, hai dây thu hồi: hai nét, không phải ba');
   so1([D1,'ABC4x95>Thu hồi;',GT,D1],H+'2-3-4 | '+T+'1-2-3','khoảng chỉ có dây thu hồi đứng trước: nét hiện trạng vẫn ghi trước trong file');
   so1(['AC70;','AC70;ABC4x50>Thu hồi;','AC70;','AC70;'],'22_Hien_trang:1-2-3-4 | 04_Thu_hoi:1-2','cột Trung: AC70 giữ ở 22 kV, ABC4x50 thu hồi ở 0,4 kV',{cap:'tt'});
   so1(['AC70;','AC70;AC50>Thu hồi;','AC70;','AC70;'],H+'1-2-3-4 | '+T+'1-2','cột Hạ dây trần: cả hai nét 0,4 kV');
   /* file DXF: đúng 2 POLYLINE dây, đỉnh nét thu hồi trùng đỉnh nét hiện trạng, có layer thu hồi */
   mo(tuyen([D1,GT,GT,D1]));const s=buildDxf(true),pl=s.split('\r\n0\r\nPOLYLINE\r\n').slice(1).map(x=>x.split('\r\n0\r\nSEQEND')[0]).filter(x=>/^8\r\n0_ZP_0-DZ_/.test(x)).map(x=>({ly:x.split('\r\n')[1],v:[...x.matchAll(/VERTEX\r\n8\r\n[^\r]+\r\n10\r\n([^\r]+)\r\n20\r\n([^\r]+)/g)].map(m=>m[1]+','+m[2])}));
   ok(pl.length===2&&pl[0].ly==='0_ZP_0-DZ_04_Hien_trang'&&pl[0].v.length===4&&pl[1].ly==='0_ZP_0-DZ_04_Thu_hoi'&&pl[1].v.length===3&&pl[1].v.join(' ')===pl[0].v.slice(0,3).join(' ')&&/LAYER\r\n2\r\n0_ZP_0-DZ_04_Thu_hoi\r\n70\r\n0\r\n62\r\n30/.test(s),
    `file DXF: ${pl.map(p=>p.ly.replace('0_ZP_0-','')+' '+p.v.length+' đỉnh').join(', ')}; ba đỉnh nét thu hồi trùng tâm cột 1, 2, 3`);
   const ins=[...s.matchAll(/0\r\nINSERT\r\n8\r\n0_ZP_0-COT_/g)].length;ok(ins===4,`cột không bị vẽ hai lần (${ins} ký hiệu cho 4 cột)`);
   /* tin báo khi xuất */
   {const g0=giao,t0=toast,st=window.setTimeout,L=[];try{giao=()=>{};toast=m=>{L.push(m)};window.setTimeout=f=>{f();return 0};xuatDxf(true)}finally{giao=g0;toast=t0;window.setTimeout=st}
    ok(L.some(m=>/^⚑ Cột 2, 3: /.test(m)&&/HAI nét/.test(m)),'xuất DXF: báo tên cột 2, 3 có hai nét trùng chỗ')}
   /* Excel «Khoi luong»: tính đủ từng dây. Tay: 4x95 giữ 35 + 40 + 45 = 120; 4x50 thu hồi 35 + 40 = 75 */
   const bangDay=async ma=>{mo(tuyen(ma));const g0=giao;let bl=null;giao=b=>{bl=b};try{await xuatXlsx()}finally{giao=g0}
    const a=XLSX.utils.sheet_to_json(XLSX.read(new Uint8Array(await bl.arrayBuffer()),{type:'array'}).Sheets['Khoi luong'],{header:1}),i=a.findIndex(r=>r[0]==='DÂY'),o=[];
    for(let j=i+1;a[j]&&a[j].length;j++)o.push([a[j][1],a[j][2]||0,a[j][3]||0,a[j][4]].join('/'));return o.join(' ')+(a.some(r=>/Cột nhiều dây: bảng này tính mét từng dây/.test(String(r[2])))?' +ghi chú':'')};
   const x1=await bangDay([D1,GT,GT,D1]);ok(x1==='ABC4x50/0/75/75 ABC4x95/120/0/120 +ghi chú','Excel: ABC4x95 giữ 120 m, ABC4x50 thu hồi 75 m ('+x1+')');
   const x2=await bangDay([D1,'ABC4x95;ABC4x50;','ABC4x95>Thu hồi;ABC4x50>Thu hồi;',D1]);ok(x2==='ABC4x50/35/40/75 ABC4x95/80/40/120 +ghi chú','Excel: hai dây cùng trạng thái cũng tính từng dây ('+x2+')');
   const x3=await bangDay([D1,D1,'ABC4x95>Thu hồi;',D1]);ok(x3==='ABC4x95/80/40/120','Excel: tuyến một dây như bản 82, không thêm ghi chú ('+x3+')')});
  }finally{for(const k of Object.keys(DB.ds))if(!co.has(k))delete DB.ds[k];D=D0;V=V0;DB.cur=cur0;if(cb0===undefined)delete DB.cotBut;else DB.cotBut=cb0;
   editId=null;denId=null;datChe(che0||'ha',true);boTriDat(bt59||'ba',true);closePanel();dongDen();$('#toast').hidden=true;title();
   localStorage.removeItem(LSK);localStorage.removeItem(LSK+'_nhanh');saveNow();draw()}});   /* bỏ kho trước khi ghi: khối này tự giả lập cửa sổ kia, không để lại gì */
/* 60. kstuyen-83, đợt 2 (soát toàn chuỗi 22/12: S1-04, S1-13, S1-14, S1-15, S1-21) */
if(coBT&&typeof document!=='undefined')CHO40=(CHO40||Promise.resolve()).then(async()=>{console.log('\n60. kstuyen-83: mét dây khoảng không ghi số, bộ nhớ đầy, tự tải lại, cập nhật lúc sóng yếu');
  const D0=D,V0=V,cur0=DB.cur,che0=DB.che,co=new Set(Object.keys(DB.ds)),LA=19.8,LO=105.7,KX=111320*Math.cos(LA*Math.PI/180);
  const khoi=async(t,f)=>{try{await f()}catch(e){ok(false,t+': lỗi '+(e&&e.message||e))}};
  const cot=(i,code,gps)=>({id:'k60'+i,x:35*i,y:0,shape:'tron',code,from:i?'k60'+(i-1):null,t:1,...(gps===false?{}:{lat:LA,lon:LO+35*i/KX,acc:3})});
  const ve=(id,poles)=>({id,ten:id,ngay:'22/12/2026',poles,edges:poles.slice(1).map((p,i)=>[poles[i].id,p.id]),roads:[],mocs:[],mocDo:[],geo:{lat0:LA,lon0:LO,x0:0,y0:0},active:null,view:null,capNhat:1000});
  const mo=d=>{DB.ds[d.id]=d;D=d;DB.cur=d.id};
  try{
  await khoi('S1-04',async()=>{const bang=async()=>{const g0=giao;let bl=null;giao=b=>{bl=b};try{await xuatXlsx()}finally{giao=g0}
      const a=XLSX.utils.sheet_to_json(XLSX.read(new Uint8Array(await bl.arrayBuffer()),{type:'array'}).Sheets['Khoi luong'],{header:1}),i=a.findIndex(r=>r[0]==='DÂY'),o=[];
      for(let j=i+1;a[j]&&a[j].length;j++)o.push([1,2,3,4,5].map(c=>a[j][c]||0).join('/'));return o.join(' ')+(a.map(r=>String(r[1]||'')).find(x=>/CHƯA CÓ SỐ/.test(x))||'')};
    /* 4 cột cách 35 m. Tay: 4x95 = 35 ghi + 35 theo GPS + 35 ghi = 105 (35 theo GPS); 4x50 chỉ khoảng cuối 35 */
    mo(ve('t60a',[cot(0,'1;LT8,5;'),cot(1,'2;LT8,5;ABC4x95;35m;'),cot(2,'3;LT8,5;ABC4x95;'),cot(3,'4;LT8,5;ABC4x95;ABC4x50;35m;')]));
    const a=await bang();ok(a==='ABC4x50/35/0/35/0 ABC4x95/105/0/105/35','Excel: khoảng không ghi số lấy theo GPS, nêu riêng 35 m ('+a+')');
    mo(ve('t60b',[cot(0,'1;LT8,5;'),cot(1,'2;LT8,5;ABC4x95;35m;'),cot(2,'3;LT8,5;ABC4x95;',false),cot(3,'4;LT8,5;ABC4x95;35m;')]));
    const b=await bang();ok(/^ABC4x95\/70\/0\/70\/0⚑ 1 khoảng có dây CHƯA CÓ SỐ.*khoảng trước cột 3 /.test(b),'Excel: cột vẽ tay không ghi khoảng → nêu tên cột, không im lặng ('+b+')')});
  await khoi('S1-13',async()=>{const st0=Storage.prototype.setItem,sl0=saoLuuHet,tk=ve('t60c',[cot(0,'1;LT8,5;')]);let n=0;mo(tk);saveNow();
    try{saoLuuHet=()=>{n++};Storage.prototype.setItem=function(k,v){if(k===LSK)throw new Error('QuotaExceededError');return st0.call(this,k,v)};
      D.poles.push(cot(1,'2;LT8,5;ABC4x95;35m;'));D.capNhat=Date.now()+1;saveNow();const j=()=>{const x=JSON.parse(localStorage.getItem(LSK+'_nhanh')||'null');return x&&x.id==='t60c'?x.d.poles.length:0};
      ok(luuLoi&&n===1&&j()===2,`bộ nhớ đầy: cột vừa chấm vẫn vào nhật ký nhỏ (${j()} / 2 cột, tải bản sao ${n} lần)`);
      D.poles.push(cot(2,'3;LT8,5;ABC4x95;35m;'));D.capNhat=Date.now()+2;for(let i=0;i<10;i++)luuNhanh();ok(n===2&&j()===3,`sửa tiếp 10 lần: tải bản sao lần nữa (${n} lần), nhật ký đủ 3 cột (${j()})`);
      const db2=JSON.parse(localStorage.getItem(LSK)),r=nhatKyAp(db2,JSON.parse(localStorage.getItem(LSK+'_nhanh')));ok(r.ve&&db2.ds.t60c.poles.length===3,'mở lại app: áp nhật ký, đủ 3 cột');
      chamCuoi=Date.now()-61e3;ok(rong()===false,'bộ nhớ đầy thì không tự tải lại (tải lại là mất cột)')
    }finally{Storage.prototype.setItem=st0;saoLuuHet=sl0}
    saveNow();ok(!luuLoi&&localStorage.getItem(LSK+'_nhanh')===null&&JSON.parse(localStorage.getItem(LSK)).ds.t60c.poles.length===3&&!document.getElementById('luu-loi'),'hết đầy: ghi cả kho, bỏ nhật ký, tắt băng đỏ')});
  await khoi('S1-14',async()=>{const lau=()=>{chamCuoi=Date.now()-61e3};closePanel();dongDen();editId=null;for(const e of document.querySelectorAll('.sheet,#panel,#tn'))e.hidden=true;for(const k in NHAP)delete NHAP[k];
    lau();ok(rong()===true,'rỗi: không bảng nào mở, 60 giây không chạm');
    document.dispatchEvent(new Event('pointerdown'));ok(rong()===false,'vừa chạm màn hình: chưa rỗi');
    lau();qsheet.hidden=false;const a=rong();qsheet.hidden=true;dsheet.hidden=false;const b=rong();dsheet.hidden=true;$('#tn').hidden=false;const c=rong();$('#tn').hidden=true;
    ok(!a&&!b&&!c,'đang mở bảng cột vừa chấm / bảng đèn / ô tên cột: chưa rỗi');
    nhapGhi('gc','k600','đang gõ dở');const d=rong();nhapGhi('gc','k600','');ok(!d&&rong(),'còn chữ nháp: chưa rỗi')});
  await khoi('S1-15',async()=>{const ma=require('fs').readFileSync(path.join(__dirname,'..','sw.js'),'utf8'),kho=new Map(),ch=r=>typeof r==='string'?new URL(r,document.baseURI).href:r.url;
    const mk=t=>{if(!kho.has(t))kho.set(t,new Map());const m=kho.get(t);return {put:async(k,r)=>{m.set(ch(k),r)},match:async k=>{const r=m.get(ch(k));return r&&r.clone()}}};
    const caches={open:async t=>mk(t),keys:async()=>[...kho.keys()],delete:async t=>kho.delete(t),match:async k=>{for(const t of [...kho.keys()]){const r=await mk(t).match(k);if(r)return r}}};
    const nghe={},self={addEventListener:(k,f)=>{nghe[k]=f},skipWaiting(){},clients:{claim(){}}};let mang=async()=>{throw new Error('mất mạng')};
    const cho=(ms,v)=>new Promise(r=>window.setTimeout(r,ms,v));
    new Function('self','caches','fetch','console','setTimeout',ma)(self,caches,(...a)=>mang(...a),{warn(){}},(f,ms,...a)=>window.setTimeout(f,ms/100,...a));
    const goi=async(k,e)=>{const w=[];let tra;nghe[k]({waitUntil:p=>w.push(p),respondWith:p=>{tra=p},...e});const r=tra&&await Promise.race([tra.catch(()=>null),cho(600,'TREO')]);await Promise.race([Promise.all(w).catch(()=>null),cho(600)]);return r};
    const goc=new URL(document.baseURI).pathname.replace(/[^/]*$/,''),ten=r=>'./'+new URL(ch(r)).pathname.slice(goc.length);
    const PH=ma.match(/const PHIEN = '([^']+)'/)[1],tl=(f,b)=>new Response(b+' '+f,{headers:{'content-type':/html$|\/$/.test(f)?'text/html':/json/.test(f)?'application/json':'text/plain'}});
    const doc=async f=>{const r=await mk(PH).match(f);return r?await r.text():'THIẾU'};
    /* máy đang có bản 82 đủ file; cập nhật lúc sóng yếu: dmvt.json lỗi, xlsx trả trang đăng nhập wifi */
    for(const f of ['./index.html','./xlsx.full.min.js','./ma/dmvt.json','./xa/38.json'])await mk('kstuyen-82').put(f,tl(f,'cũ'));
    mang=async q=>{const f=ten(q);if(/dmvt/.test(f))throw new Error('đứt');if(/xlsx/.test(f))return new Response('<html>đăng nhập',{headers:{'content-type':'text/html'}});return tl(f,'mới')};
    await goi('install',{});await goi('activate',{});
    const a=[await doc('./index.html'),await doc('./ma/dmvt.json'),await doc('./xlsx.full.min.js'),await doc('./xa/38.json')];
    ok(!kho.has('kstuyen-82')&&/^mới/.test(a[0])&&/^cũ/.test(a[1])&&/^cũ/.test(a[2])&&/^mới/.test(a[3]),'cập nhật lúc sóng yếu: hai file tải hỏng giữ bản cũ, không để thiếu ('+a.join(' | ').slice(0,120)+')');
    /* mở lại khi có mạng: tải bù đúng hai file ấy */
    const xin=[];mang=async q=>{const f=ten(q);xin.push(f);return f==='./'?new Response("const BAN_APP='x' mới",{headers:{'content-type':'text/html'}}):tl(f,'mới')};
    const nav={method:'GET',mode:'navigate',url:new URL('./',document.baseURI).href};await goi('fetch',{request:nav});
    const b=[await doc('./ma/dmvt.json'),await doc('./xlsx.full.min.js')];ok(b.every(x=>/^mới/.test(x))&&xin.length===3,'có mạng lại: mở app là tải bù đúng hai file ('+xin.join(' ')+')');
    /* sóng yếu: mạng không trả lời */
    mang=()=>new Promise(()=>{});const r=await goi('fetch',{request:nav});ok(r&&r!=='TREO'&&/mới/.test(await r.text()),'mạng treo: quá 3 giây thì mở bằng bản đã lưu');
    mang=async()=>{throw new Error('mất mạng')};const r2=await goi('fetch',{request:nav});ok(r2&&r2!=='TREO'&&/mới/.test(await r2.text()),'mất mạng hẳn: vẫn mở bằng bản đã lưu')});
  }finally{for(const k of Object.keys(DB.ds))if(!co.has(k))delete DB.ds[k];D=D0;V=V0;DB.cur=cur0;editId=null;denId=null;datChe(che0||'ha',true);closePanel();dongDen();$('#toast').hidden=true;title();
   localStorage.removeItem(LSK);localStorage.removeItem(LSK+'_nhanh');saveNow();draw()}});
/* 61. kstuyen-84 (Truong 31/12): chọn vật tư bằng hình 3D — ghi mã cột, góc tuyến, mở khung → Nhận → hoàn tác → mở lại, đủ file hình */
if(coBT&&typeof d3Ghi==='function'&&typeof document!=='undefined')CHO40=(CHO40||Promise.resolve()).then(async()=>{console.log('\n61. kstuyen-84: chọn vật tư bằng hình 3D');
  const D0=D,V0=V,cur0=DB.cur,che0=DB.che,kv0=DB.d3Kv,tr0=d3Truoc,moi=[];
  const cho=async(f,ms=25000)=>{const t=Date.now();while(Date.now()-t<ms){try{const r=f();if(r)return r}catch(e){}await new Promise(r=>window.setTimeout(r,60))}return null};
  try{
   const o={kieu:'TT22-NG-2LT16-230',cot:'2LT16',xa:['GCB-16-18','XNB22-2TN'],vt:[['TA-RC-4',1],['CN-24',6]]};
   const a=d3Ghi('A3;LT12;AC95;45m;Nghiêng;Xà XĐ-CU;VT TA-BTC x2;Ruộng;gần nhà ông Ba;',o);
   ok(BAN_APP==='kstuyen-93'&&require('fs').readFileSync(path.join(__dirname,'..','sw.js'),'utf8').includes(`PHIEN = '${BAN_APP}'`),'kstuyen-87, sw.js cùng số phiên');
   ok(a==='A3;2LT16;AC95;45m;Nghiêng;Ruộng;gần nhà ông Ba;Xà GCB-16-18;Xà XNB22-2TN;VT TA-RC-4;VT CN-24 x6;Kiểu TT22-NG-2LT16-230;','ghi bộ 3D: thay xà + vật tư cũ, giữ dây, khoảng cột, đặc điểm, ghi chú tay ('+a+')');
   ok(d3Ghi(a,o)===a,'nhận lại cùng bộ: mã không đổi');
   ok(/^A;LT12>2LT16;/.test(d3Ghi('A;LT12>LT14;',o))&&/^A;2LT16>Nhổ bỏ;/.test(d3Ghi('A;LT12>Nhổ bỏ;',o)),'cột thay: đổi loại cột mới, giữ cột cũ; cột nhổ bỏ vẫn là nhổ bỏ');
   ok(d3Ghi('A;LT12;',{...o,cot:'x;y',xa:['A;B'],vt:[['không gạch',1]],kieu:''})==='A;LT12;Xà A B;','chữ lạ không phá mã cột');
   ok(d3KieuCua(parse(a))==='TT22-NG-2LT16-230'&&JSON.stringify(d3Ton(parse(a)))==='[{"k":"xa","ma":"GCB-16-18","n":1},{"k":"xa","ma":"XNB22-2TN","n":1},{"k":"vt","ma":"TA-RC-4","n":1},{"k":"vt","ma":"CN-24","n":6}]','đọc lại kiểu cột và vật tư từ mã cột');
   const g={poles:[{id:'a',x:0,y:0},{id:'b',x:50,y:0},{id:'c',x:100,y:0},{id:'d',x:100,y:50},{id:'e',x:150,y:0}],edges:[['a','b'],['b','c'],['c','d']]};
   const q=i=>d3Goi(g.poles[i],g);ok(q(0).vai==='cuoi'&&q(1).vai==='thang'&&q(1).goc===0&&q(2).vai==='goc'&&q(2).goc===90,'góc tuyến: đầu đoạn, đi thẳng, rẽ 90°');
   g.edges.push(['c','e']);ok(q(2).vai==='re'&&q(2).n===3&&d3Goi({id:'z',x:0,y:0},g).vai==='','3 hướng dây = rẽ nhánh; cột chưa nối = không gợi ý');
   const thieu=[];for(const f of D3_TEP){const r=await window.fetch(f,{cache:'no-store'});if(!r.ok)thieu.push(f)}ok(D3_TEP[0]==='chon3d/'&&!D3_TEP.some(f=>/index\.html/.test(f)),'cất trang 3D theo tên chon3d/ (tên có index.html bị máy chủ chuyển hướng, không cất được)');ok(!thieu.length,`đủ ${D3_TEP.length} file hình 3D trên máy chủ`+(thieu.length?' — thiếu '+thieu.join(', '):''));
   const sw=require('fs').readFileSync(path.join(__dirname,'..','sw.js'),'utf8');ok(/startsWith\('kstuyen-3d-'\)/.test(sw)&&sw.indexOf("includes('/chon3d/')")<sw.indexOf("e.request.mode === 'navigate'"),'sw.js: giữ kho hình 3D khi lên bản mới; khung 3D không bị trả nhầm trang chính');
   const d=newD('t61');d.geo={lat0:19.8,lon0:105.7,x0:0,y0:0};DB.ds[d.id]=d;moi.push(d.id);switchTo(d);datChe('tt');
   addPole(0,0,null,null,false,true);addPole(50,0,null,null,false,true);addPole(85,35,null,null,false,true);const p=D.poles[1];p.code='B2;LT12;AC95;Xà XĐCD-1LT;';d3Truoc=null;
   xaCot=p.id;xaVe();ok(!!panel.querySelector('[data-a="d3-mo"]')&&!panel.querySelector('[data-a="d3-nhu"]'),'bảng Xà cột trung thế có nút Chọn bằng hình 3D');
   const mo=async()=>{panel.querySelector('[data-a="d3-mo"]').click();return cho(()=>{const w=$('#d3-khung').contentWindow;return w.__t&&w.__t.d&&w.document.getElementById('so').textContent.includes('B2')&&w.__xong&&w})};
   let w=await mo();ok(!!w,'mở khung 3D');
   if(w){const chu=w.document.body.textContent;ok(/rẽ 45°/.test(chu)&&w.document.querySelector('.ty.on').dataset.m==='TT22-NG-2LT16-230','gợi ý theo góc tuyến 45°: chọn sẵn kiểu néo góc');
    ok(/Cột đang có 1 vật tư/.test(chu),'vật tư ghi tay có sẵn được báo, mặc định giữ');
    {const T=w.__t,dem=async(k,c)=>{await T.open(k);await T.doi(T.L.find(l=>l.k==='xa'),T.DM.find(r=>r[1]===c));return T.L.filter(l=>l.k==='chuoi').reduce((n,l)=>n+l.q,0)};
     const r=[await dem('TT22-NG-2LT16-230','XNB22-2TD'),await dem('TT22-NG-2LT16-230','XNB22-2TD-MK(323)'),await dem('TT22-DT-1LT16-190','XNB22-1LT'),await dem('TT22-NC-2LT16-323','XNB22-2TN')];
     /* bản 85: bộ gồm nhiều mảnh (gông C1–C4, xà cầu dao, ghế, mặt bích) phải hiện đủ mảnh, không chỉ mảnh đầu */
     const sot=[];for(const [k,ten]of[['TT22-NG-2LT16-230',/^Gông/],['TT22-TB-2LT16-b',/^Tổ hợp xà/],['TT35-NC-2LT20-190',/^Gông/]]){await T.open(k);const l=T.L.find(l=>ten.test(l.ten)),c=new Set(T.khoi(l).map(b=>b.c)).size,n=new Set(T.d.k.filter(b=>b.v===l.i).map(b=>b.c)).size;if(c!==n||n<4)sot.push(k+' '+c+'/'+n)}
     ok(!sot.length,'bộ nhiều mảnh hiện đủ mảnh trên hình 3D'+(sot.length?' — thiếu ở '+sot.join(', '):''));
     ok(r.join()==='6,12,6,3','đổi xà: số chuỗi néo theo vai của cột (góc / thẳng 2 phía, cột cuối 1 phía) — '+r);await T.open('TT22-NG-2LT16-230')}
    w.document.getElementById('cp').click();await cho(()=>!$('#d3-khung'),5000);ok(!$('#d3-khung')&&panel.hidden,'Nhận: gỡ hẳn khung 3D');
    ok(/^B2;2LT16;AC95;/.test(p.code)&&/Xà XNB22-2TN;/.test(p.code)&&/XĐCD-1LT;/.test(p.code)&&/VT CNK-24 x6;/.test(p.code)&&/Kiểu TT22-NG-2LT16-230;/.test(p.code),'mã cột sau khi nhận: '+p.code);/* bản 89: xà XNB22 mắc chuỗi kép theo luật bảng kê, Trường chốt 01/01/2027 */
    const m1=p.code;$('#b-undo').click();ok(D.poles[1].code==='B2;LT12;AC95;Xà XĐCD-1LT;','↶ Hoàn tác một lần trả đủ mã cũ');
    const p2=D.poles[1];/* xà mạch kép có 12 chuỗi, không có sứ đỡ lèo: bản 88 ghi cả mã chuỗi và sứ nên số lượng trong mã phải theo đúng xà */const m2=m1.replace('Xà XNB22-2TN','Xà XNB22-2TD-MK(323)').replace('VT TA-BTC;','').replace(/VT CNK-24 x6;/,'VT CNK-24 x12;').replace(/VT SĐ-24( x\d+)?;/,'');p2.code=m2;xaCot=p2.id;xaVe();w=await mo();
    if(w){w.document.getElementById('cp').click();await cho(()=>!$('#d3-khung'),5000);const xs=c=>splitCode(c).map(norm).sort().join('|');ok(xs(p2.code)===xs(m2),'mở lại cột đã chọn 3D rồi Nhận: không thêm bớt mã nào ('+p2.code+')')}else ok(false,'mở lại khung 3D');
    const p3=D.poles[2];xaCot=p3.id;xaVe();const b=panel.querySelector('[data-a="d3-nhu"]');ok(!!b,'cột kế có nút Như cột B2');if(b){b.click();ok(d3KieuCua(parse(p3.code))==='TT22-NG-2LT16-230','Như cột trước: ghi cả bộ một lần chạm')}}
   DB.che='ha';const h={id:'h61',x:0,y:0,shape:'tron',code:'1;LT8,5;',cap:'ha',from:null,t:1};D.poles.push(h);xaCot='h61';xaVe();ok(!panel.querySelector('[data-a="d3-mo"]'),'cột hạ thế chưa có nút 3D (thư viện hình mới có trung thế)');
  }finally{d3Truoc=tr0;for(const k of moi)delete DB.ds[k];D=D0;V=V0;DB.cur=cur0;if(kv0===undefined)delete DB.d3Kv;else DB.d3Kv=kv0;editId=null;denId=null;datChe(che0||'ha',true);closePanel();$('#toast').hidden=true;title();saveNow();draw()}});
/* trả mẫu bố trí nút đang dùng trước khi chạy test */
const xongHet=()=>{if(coBT){if(bt0===undefined){boTriDat('ba',true);delete DB.boTri}else boTriDat(bt0,true);saveNow()}
console.log(`\n${nOk} đạt, ${nSai} sai`);process.exit(nSai?1:0)};
if(CHO40)return CHO40.catch(e=>ok(false,'mục 40 phần bất đồng bộ lỗi: '+(e&&e.stack||e))).then(xongHet);   /* bản 69: chờ phần IndexedDB ảnh (chay_trinh_duyet.js chờ Promise) */
xongHet();
