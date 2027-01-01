/* hinh.js — HÌNH KÝ HIỆU cho mọi mã vật tư DMVT (01/01/2027, Trường: «thiếu hình ảnh minh họa để nhanh chóng lựa chọn đúng mã»).
   hinhMa(mã, tên, chủng loại) → chuỗi <svg>. Vẽ từ MÃ + TÊN, không cần tải ảnh nên dùng được lúc mất mạng; mã mới thêm vào DMVT tự có hình.
   Xà: bên trái nhìn dọc tuyến (cột, xà, sứ), ô bên phải nhìn từ trên xuống (cột đơn / đôi dọc / đôi ngang / vuông, dây chạy đứng).
   Hình chỉ để NHẬN LOẠI, không đúng tỷ lệ, không dùng làm bản vẽ. Chạy được cả ở trình duyệt lẫn node (sinh PNG cho tab Vị trí). */
(function(goc){
const M={th:'#3b6ea5',bt:'#c9ced4',vien:'#5b6572',su:'#a4552a',day:'#222',cu:'#d98324',dat:'#a98b64',bd:'#3a4250',do:'#d33',nh:'#8a93a0',xl:'#2f8f5b'};
const so=v=>Math.round(v*10)/10;
const L=(a,b,c,d,m=M.vien,w=1.6,x='')=>`<line x1="${so(a)}" y1="${so(b)}" x2="${so(c)}" y2="${so(d)}" stroke="${m}" stroke-width="${w}" ${x}/>`;
const R=(x,y,w,h,f='none',s=M.vien,k=1.3,r=0)=>`<rect x="${so(x)}" y="${so(y)}" width="${so(w)}" height="${so(h)}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;
const C=(x,y,r,f='none',s=M.vien,k=1.3)=>`<circle cx="${so(x)}" cy="${so(y)}" r="${so(r)}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;
const P=(d,f='none',s=M.vien,k=1.4)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${k}" stroke-linejoin="round" stroke-linecap="round"/>`;
const X=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const T=(x,y,t,c=10,f=M.bd,a='middle',b=700)=>`<text x="${x}" y="${y}" font-size="${c}" fill="${f}" text-anchor="${a}" font-weight="${b}">${X(t)}</text>`;
const bo=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const nhan=(t,x=118,y=77,c=11)=>t?T(x,y,t,String(t).length>9?c*9/String(t).length+1:c,M.bd,'end'):'';
/* cấp điện áp: chỉ nhận số đi kèm «kV» (35mm2 không phải 35 kV), hoặc số trong mã xà / sứ (XNB35, SĐ-24) */
function kvSo(u,t){const h=(t+' '+u).match(/(22|35)\((22|35)\)/);if(h)return h[0];const m=t.match(/(\d+(?:,\d)?)(?:\((\d+)\))? ?kv(?!a)/)||u.match(/(\d+(?:,\d)?)(?:\((\d+)\))?KV(?!A)/)||u.match(/(?:X[A-Z]{1,5}|SD|CNK?|CDK?|SI|CSV|CDPT|CDCL|DCAP)-?(22|24|35)(?!\d)/);if(!m)return '';
  const q=v=>({'24':'22','36':'35','38,5':'35','40,5':'35'})[v]||v;return m[2]?q(m[1])+'('+q(m[2])+')':q(m[1])}
const kvChu=(u,t)=>{const k=kvSo(u,t);return k?k+' kV':''};
/* ---- mảnh dùng lại ---- */
const suDung=(x,y,c=1)=>L(x,y,x,y-3*c,M.vien,1.5)+P(`M${x-3.6*c} ${y-3*c}h${7.2*c}l${-1.2*c} ${-2.4*c}h${-4.8*c}zM${x-2.8*c} ${y-5.6*c}h${5.6*c}l${-1*c} ${-3*c}h${-3.6*c}z`,M.su,M.su,.6);
const chuoi=(x,y,dx,dy,n=3)=>{let s=L(x,y,x+dx*(n+1),y+dy*(n+1),M.vien,1);for(let i=1;i<=n;i++){const a=x+dx*i,b=y+dy*i,q=Math.hypot(dx,dy)||1;s+=L(a-dy/q*3.4,b+dx/q*3.4,a+dy/q*3.4,b-dx/q*3.4,M.su,2.4)}return s};
const cot=(x,y0,y1,w=7)=>P(`M${x-w*.36} ${y0}h${w*.72}L${x+w/2} ${y1}h${-w}z`,M.bt,M.vien,1.1);
const cotV=(x,y0,y1,w=9)=>{let s=R(x-w/2,y0,w,y1-y0,M.bt,M.vien,1.1);for(let y=y0+6;y<y1-5;y+=9)s+=R(x-w/2+2.6,y,w-5.2,5,'#fff',M.nh,.7);return s};
const dat=(y,x0=2,x1=118)=>{let s=L(x0,y,x1,y,M.dat,1.6);for(let x=x0+3;x<x1;x+=8)s+=L(x,y,x-3,y+3.4,M.dat,.9);return s};
/* ô nhìn từ trên: k = {n, v (vuông), ngang, doc, neo, lech, re} */
function bang(k){if(k.xa2)return '';const x=97,y=33,s=[R(77,9,40,48,'#f4f7fa','#c5ced8',.8,3)],r=3.6;
  const o=(a,b)=>k.v?R(a-r,b-r,2*r,2*r,M.bt,M.vien,1):C(a,b,r,M.bt,M.vien,1);
  const x0=k.lech?x-4:x-15,x1=x+15,ds=k.lech?[x+1,x+7,x+13]:[x-13,x+(k.n===1||k.doc?0:0),x+13];
  for(const a of ds)s.push(L(a,11,a,55,'#8fa3b8',.9));
  s.push(L(x0,y-(k.neo?2.4:0),x1,y-(k.neo?2.4:0),M.th,2));if(k.neo)s.push(L(x0,y+2.4,x1,y+2.4,M.th,2));
  if(k.neo)for(const a of ds)s.push(L(a,y-4,a,y-12,M.su,3,'stroke-dasharray="2 1.2"'),L(a,y+4,a,y+12,M.su,3,'stroke-dasharray="2 1.2"'));
  else for(const a of ds)s.push(C(a,y,1.9,M.su,M.su,.5));
  if(k.re)s.push(L(x,y+7,x+19,y+7,M.cu,1.4),L(x+4,y+7,x+13,y+7,M.su,3,'stroke-dasharray="2 1.2"'));
  if(k.n===2&&k.ngang)s.push(o(x-4.5,y),o(x+4.5,y));else if(k.n===2)s.push(o(x,y-4.5),o(x,y+4.5));else s.push(o(x,y));
  return s.join('')}
const kieuCot=(u,t)=>{const m=u.match(/-(\d)(LT|T|V|L)?\/?-?([DN])?/)||[],n=/cot doi|cot dup|2lt|hai cot|2 cot/.test(t)||m[1]==='2'||/-5L|-3LD|-3LN/.test(u)?2:1,
    ng=/ngang/.test(t)||/(2(LT)?[TV]?\/?N|5LN)/.test(u),v=/vuong/.test(t)||/-\dV/.test(u);return {n,v,xa2:/tram 2 cot|hinh ii|2 cot tram/.test(t)||/XNII|XTG|-2C$/.test(u),ngang:n===2&&ng,doc:n===2&&!ng}};
function khungCot(k,y0=14,y1=80){const f=k.v?cotV:cot;return k.xa2?f(14,y0,y1)+f(60,y0,y1):k.ngang?f(31,y0,y1)+f(43,y0,y1):k.n===2?f(39.5,y0+1,y1)+f(36,y0,y1):f(37,y0,y1)}
/* ---- XÀ ---- */
function xa(u,t){const k=kieuCot(u,t),ha=/^HA|^CS/.test(u)||/(XN|XD|XK|XNL|XDL)[24]-/.test(u)||/ha the|ha ap|ha an/.test(t),s=[];
  const vx=/VX/.test(u)||/van xoan/.test(t),cap=kvChu(u,t)||(ha||vx?'0,4 kV':'');
  k.neo=/^xa neo|neo/.test(t)||!t&&/^([A-Z]+-)?X(N|RN)/.test(u);k.pin=/su dung/.test(t)||/-SD$/.test(u);k.lech=/lech/.test(t)||/X[ND]L/.test(u);k.re=/re nhanh|xa re|xrn/.test(t)||/XRN/.test(u);
  const tang=/3 tang/.test(t)||/3T/.test(u),mk=/mach kep/.test(t)||/MK|XNK/.test(u),vuot=/vuot/.test(t),n4=u.match(/X[NDK]L?([24])-/),
    tb=/cau dao/.test(t)?'cd':/cau chi|fco|\bsi\b/.test(t)?'cc':/may bien ap|\bmba\b/.test(t)?'mba':/bien dien ap|\btu\b/.test(t)?'tu':/bien dong/.test(t)?'ti':/recloser|may cat/.test(t)?'rec':/dau cap/.test(t)?'dc':/chong set/.test(t)?'csv':/thanh dan|thanh cai/.test(t)?'td':/ghe/.test(t)?'ghe':/tu bu/.test(t)?'tb':'';
  s.push(khungCot(k));
  const tay=(y,x0,x1,w=3.4)=>s.push(L(x0,y,x1,y,M.th,w)),x0=k.lech?31:8,x1=k.lech?72:66;
  const gan=(y,a0,a1,n)=>{for(let i=0;i<n;i++){const x=n===1?(a0+a1)/2:a0+(a1-a0)*i/(n-1);s.push(k.neo&&!vx&&!k.pin?C(x,y+5.5,3.6,'#fff',M.su,1.6)+C(x,y+5.5,1.3,M.su,M.su,.5):suDung(x,y-1.5,.92))}};
  if(vx){tay(26,k.lech?31:22,k.lech?66:52);const a=k.lech?58:37;s.push(P(`M${a} 28v5a3 3 0 0 0 6 0`,'none',M.vien,1.6));for(const [p,q] of [[0,0],[5,0],[0,5],[5,5]])s.push(C(a+p,41+q,2.8,M.day,M.day,.5))}
  else if(tb&&!/^xa neo/.test(t)){tay(40,10,64);if(k.n===1)s.push(L(18,40,35,54,M.th,1.6),L(56,40,39,54,M.th,1.6));s.push(thietBi(tb,37,38))}
  else if(tang){for(const y of [22,38,54]){tay(y,k.lech?34:20,k.lech?66:54,3);gan(y,k.lech?61:24,k.lech?61:50,k.lech?1:2)}}
  else if(mk){tay(22,8,66);tay(42,8,66);gan(22,11,63,2);gan(42,11,63,4)}
  else{const y=vuot?30:26;tay(y,x0,x1);if(vuot){tay(y-4,x0,x1,1.6);s.push(L(12,y,34,y+20,M.th,2),L(62,y,40,y+20,M.th,2))}
    else if(k.lech)s.push(L(66,y,40,y+18,M.th,1.8));else s.push(L(16,y,34,y+13,M.th,1.6),L(58,y,40,y+13,M.th,1.6));
    const n=n4?+n4[1]:3;if(k.lech)gan(y,n===4?44:48,69,n);else if(n===3){s.push(k.neo&&!k.pin?'':suDung(37,15,.92));if(k.neo&&!k.pin){gan(y,11,63,2);s.push(C(37,20,3.6,'#fff',M.su,1.6))}else gan(y,11,63,2)}else gan(y,11,63,n)}
  s.push(bang(k));if(cap)s.push(nhan(cap));const ph=tb&&tb!=='csv'&&/chong set|csv/.test(t)?'+ CSV':/day chong set/.test(t)?'+ dây CS':(u.match(/\((230|323)\)/)||[])[1]?'ngọn '+RegExp.$1:k.pin&&k.neo?'sứ đứng':/su chuoi/.test(t)?'sứ chuỗi':'';if(ph)s.push(T(118,67,ph,8.5,M.cu,'end'));return s.join('')}
/* ---- thiết bị nhỏ đặt tại (x, y đáy) ---- */
function thietBi(l,x,y){const b=(a,w,h,f)=>R(x+a-w/2,y-h,w,h,f||'#dfe6ee',M.vien,1.2,1);
  switch(l){
  case 'cd':return [-18,0,18].map(a=>suDung(x+a-4,y,.7)+suDung(x+a+4,y,.7)+L(x+a-4,y-7,x+a+3,y-15,M.cu,2)).join('');
  case 'cc':return [-18,0,18].map(a=>L(x+a,y,x+a,y+4)+suDung(x+a,y+1,.6)+L(x+a-3,y-7,x+a+4,y-19,M.cu,2.6)+C(x+a+4,y-19,1.6,M.cu,M.cu)).join('');
  case 'csv':return [-18,0,18].map(a=>R(x+a-2.4,y-15,4.8,15,M.su,M.su,.8,2)+L(x+a-4,y-4,x+a+4,y-4,M.su,1.6)+L(x+a-4,y-8,x+a+4,y-8,M.su,1.6)+L(x+a-4,y-12,x+a+4,y-12,M.su,1.6)).join('');
  case 'dc':return [-14,0,14].map(a=>P(`M${x} ${y+30}L${x+a} ${y+8}V${y-8}`,'none',M.day,2)+P(`M${x+a-3.4} ${y+4}h6.8l-1.6 -5h-3.6zM${x+a-3.4} ${y-1}h6.8l-1.6 -5h-3.6z`,M.su,M.su,.5)).join('');
  case 'mba':return b(0,26,17,'#b8c7d6')+[-8,0,8].map(a=>suDung(x+a,y-17,.7)).join('')+[-9,-3,3,9].map(a=>L(x+a,y-14,x+a,y-3,M.nh,1)).join('');
  case 'tu':return b(0,20,12)+suDung(x-6,y-12,.8)+suDung(x+6,y-12,.8)+T(x,y-2.5,'TU',8);
  case 'ti':return [-16,0,16].map(a=>R(x+a-5,y-9,10,9,'#dfe6ee',M.vien,1,1)+suDung(x+a,y-9,.7)).join('')+T(x,y-1.4,'TI',7);
  case 'rec':return b(0,40,13,'#b8c7d6')+[-14,0,14].map(a=>suDung(x+a-3,y-13,.6)+suDung(x+a+4,y-13,.6)).join('')+T(x,y-3,'REC',8);
  case 'tb':return [-14,0,14].map(a=>R(x+a-5,y-16,10,16,'#dfe6ee',M.vien,1,1)+L(x+a-3,y-16,x+a-3,y-21)+L(x+a+3,y-16,x+a+3,y-21)).join('');
  case 'td':return [-18,0,18].map(a=>suDung(x+a,y)).join('')+[-18,0,18].map(a=>L(x+a-7,y-10,x+a+7,y-10,M.cu,2.2)).join('');
  case 'ghe':return ghe(x,y)}
  return ''}
const ghe=(x,y)=>L(x-22,y,x+22,y,M.th,3)+L(x-22,y,x-22,y-18,M.th,1.6)+L(x+22,y,x+22,y-18,M.th,1.6)+L(x-22,y-18,x+22,y-18,M.th,1.6)+L(x-22,y-9,x+22,y-9,M.th,1)+[-16,-8,0,8,16].map(a=>L(x+a,y,x+a+3,y,'#fff',1)).join('');
function thang(x,y0,y1){let s=L(x-7,y0,x-7,y1,M.th,2)+L(x+7,y0,x+7,y1,M.th,2);for(let y=y0+5;y<y1;y+=8)s+=L(x-7,y,x+7,y,M.th,1.6);return s}
function phuCot(u,t){const k=kieuCot(u,t),s=[];   /* gông, ghế, thang, cổ dề, công son, đôn, giá */
  if(/^bo truyen dong/.test(t))return L(40,8,40,74,M.th,3)+R(33,20,14,9,'#dfe6ee')+L(40,62,64,54,M.cu,3)+C(66,53,3,M.cu,M.cu);
  if(/day neo|da neo/.test(t))return khac(u,t);
  if(/^cong son/.test(t))return khungCot(k)+bang(k)+L(k.ngang?45:40,40,72,40,M.th,3.4)+L(70,40,k.ngang?45:40,62,M.th,2);
  if(/^gong/.test(t)&&!/treo|tu /.test(t)){const n=+((t.match(/(\d) gong/)||[])[1]||3),h=(u.match(/-(\d\d)\b/)||[])[1];s.push(cot(47,6,80,9),cot(61,6,80,9));for(let i=0;i<n;i++){const y=14+i*56/Math.max(1,n-1);s.push(R(38,y-2.5,32,5,M.th,M.th,.8,1),C(37,y,1.8,M.cu,M.cu),C(71,y,1.8,M.cu,M.cu))}return s.join('')+nhan(h?h+' m':/d8/i.test(u)?'dày 8':'')}
  if(/^thang/.test(t))return cot(44,4,80,9)+thang(62,6,78)+nhan((t.match(/([\d,]+) ?m\b/)||[])[0]||'');
  if(/^ghe/.test(t))return khungCot(k)+ghe(37,52)+bang(k)+nhan(kvChu(u,t));
  if(/^don cot/.test(t)||/don cot/.test(t))return cot(60,46,80,10)+P('M52 46L55 6h10l3 40zM53 36h14M54 26h12M54.5 16h11M53 36l13 -10M54 26l11 -10','none',M.th,1.8)+nhan((t.match(/([\d,]+) ?m\b/)||[])[0]||'');
  if(/^co de|^colie|^bo colie/.test(t)){const v=/vuong/.test(t)||/-\dV/.test(u),n=k.n,o=(x)=>v?R(x-13,27,26,26,M.bt,M.vien,1.2):C(x,40,13,M.bt,M.vien,1.2);
    s.push(n===2?(k.ngang?o(44)+o(72):C(58,28,11,M.bt)+C(58,52,11,M.bt)):o(58));
    s.push(n===2?(k.ngang?R(27,23,62,34,'none',M.th,3.2,16):R(43,13,30,54,'none',M.th,3.2,14)):v?R(42,24,32,32,'none',M.th,3.2,3):C(58,40,16,'none',M.th,3.2));
    const e=n===2&&k.ngang?89:74;s.push(L(e,37,e+12,37,M.th,3),L(e,43,e+12,43,M.th,3),C(e+8,40,2,M.cu,M.cu));if(/neo/.test(t))s.push(chuoi(e+10,40,3.6,0,2));if(/van xoan|cdvx/.test(t+bo(u)))for(const [p,q] of [[0,0],[5,0],[0,5],[5,5]])s.push(C(e+14+p,45+q+3,2.7,M.day,M.day,.5));if(/den/.test(t))s.push(P(`M${e+10} 37q10 -24 18 -22`,'none',M.vien,2));return s.join('')}
  if(/mba|may bien ap|mat may/.test(t))return L(22,58,98,58,M.th,4)+L(30,58,30,76,M.th,3)+L(90,58,90,76,M.th,3)+thietBi('mba',60,56);
  return khungCot({n:1})+L(40,34,76,34,M.th,3.4)+L(74,34,40,54,M.th,2)}
/* ---- CỘT ---- */
function cotVe(u,t){const s=[],h=(t.match(/(?:lt|ltmb|h|cao|k)\s*=?\s*(\d+(?:,\d)?)/)||t.match(/(\d+(?:,\d)?) ?m\b/)||[])[1],hh=h?parseFloat(h.replace(',','.')):10,y0=Math.max(4,70-hh*3.2),
    luc=(u.match(/PC\.?(\d+(?:\.\d)?)/)||[])[1],ng=(t.match(/ngon (\d+)/)||u.match(/-(190|230|323)$/)||[])[1];
  if(/thep|den|bat giac|tron con|da giac/.test(t)&&!/be tong/.test(t)){const doi=/doi/.test(t),pha=/pha/.test(t);s.push(P(`M38 ${y0+8}h4l2 ${62-y0}h-8z`,'#dfe6ee',M.th,1.4));
    if(pha)s.push(L(26,y0+8,54,y0+8,M.th,2),...[27,36,45,53].map(x=>R(x-3.5,y0+1,7,6,'#ffd95e',M.vien,1)));
    else{s.push(P(`M40 ${y0+8}q2 -9 18 -10`,'none',M.th,2.4),P(`M56 ${y0-4}h12l-2 5h-10z`,'#ffd95e',M.vien,1));if(doi)s.push(P(`M40 ${y0+8}q-2 -9 -18 -10`,'none',M.th,2.4),P(`M24 ${y0-4}h-12l2 5h10z`,'#ffd95e',M.vien,1))}
    s.push(R(33,68,14,4,M.th))}
  else if(/go\b/.test(t))s.push(P(`M37 ${y0}h6l2 ${70-y0}h-10z`,'#c79a63'));
  else if(/^h\d| h\d|vuong|chu h|bttd/.test(t)||/-H\d/.test(u))s.push(cotV(40,y0,70,13));
  else{const w=ng==='323'?17:ng==='230'?14:11;s.push(P(`M${40-w*.34} ${y0}h${w*.68}L${40+w/2} 70h${-w}z`,M.bt,M.vien,1.3),P(`M${40-w*.34} ${y0}a${w*.34} 1.6 0 0 1 ${w*.68} 0`,'#e9edf1',M.vien,1))}
  s.push(dat(70,8,72));if(h)s.push(T(92,30,h+' m',17));if(luc)s.push(T(92,47,'lực '+luc.replace('.',','),10.5,M.cu));if(ng)s.push(T(92,61,'ngọn '+ng,10.5,M.th));return s.join('')}
/* ---- MÓNG ---- */
function mong(u,t){if(/kiosk/.test(t)&&/tram/.test(t))return dat(26)+R(16,20,88,34,M.bt,M.vien,1.5)+R(24,28,34,26,'#fff')+R(64,28,32,26,'#55606e')+R(12,54,96,5,M.bt)+R(8,59,104,4,'#e2d8c6',M.dat,.9)+T(41,45,'CÁP',8,M.cu)+T(80,45,'DẦU',8,'#fff')+nhan('KIOSK');const s=[],sau=(t.match(/sau (\d+(?:,\d+)?) ?m/)||[])[1],k2=/cot doi|2lt|2c\b/.test(t)||/MTK|MT-2C|MV-2C/.test(u);
  const nen=dat(28,6,114);
  if(/bien phap|cu larsen|quay mong/.test(t)){for(let x=28;x<=92;x+=8)s.push(L(x,16,x,70,x%16?M.th:M.cu,3.4));return s.join('')+dat(28,2,26)+dat(28,95,118)+P('M34 66h52','none',M.dat,2)+nhan((u.match(/MTK?-?\d+\w?/)||[])[0],114,78)}
  if(/ke da/.test(t))return dat(28)+[[30,40],[48,38],[66,41],[84,39],[38,54],[57,55],[76,54],[30,67],[48,69],[67,68],[86,67]].map(a=>P(`M${a[0]-8} ${a[1]}l4 -6h9l4 7 -5 6h-9z`,M.bt)).join('')+T(60,16,'KÈ ĐÁ',10);
  if(/tu |tu$|cong to|rmu|mba|lien khoi/.test(t)&&!/cot (?!tram)/.test(t)){const g=(t.match(/0?(\d+) cong to/)||[])[1],c=(t.match(/(\d{3,4}x\d{3,4})/)||[])[1];if(g||c)s.push(T(118,12,g?g+' CT':c,g?13:8,M.bd,'end'));s.push(R(42,4,36,24,'#dfe6ee',M.nh,1,2),nen,R(36,26,48,34,M.bt),R(30,60,60,6,'#e2d8c6'),...[46,74].map(x=>L(x,20,x,42,M.cu,1.8)))}
  else if(/cot den|den|trang tri|chieu sang/.test(t)||/^CS-M/.test(u))s.push(P('M57 4h6l1 20h-8z','#dfe6ee',M.nh),nen,R(40,27,40,42,M.bt),...[48,56,64,72].map(x=>P(`M${x} 20v34h4`,'none',M.cu,1.8)),R(45,23,30,3,M.th,M.th,.5));
  else{const v=/vuong/.test(t)||/MV/.test(u),f=(x,w)=>v?cotV(x,3,58,w):cot(x,3,58,w+1);
    s.push(nen,k2?P('M30 34h60v14h12v18h-84v-18h12z',M.bt):P('M44 34h32v14h13v18h-58v-18h13z',M.bt),R(k2?15:28,66,k2?90:64,4,'#e2d8c6',M.dat,.9));s.push(k2?f(49,11)+f(71,11):f(60,12));
    if(/cot thep|long cot/.test(t)||/BTCT|DB/.test(u))s.push(P(k2?'M22 62h76M22 62v-9M98 62v-9':'M35 62h50M35 62v-9M85 62v-9','none',M.cu,1.8));
    if(/ngap nuoc|-nn/.test(t+bo(u)))s.push(P('M4 20q5 -4 10 0t10 0 10 0M86 20q5 -4 10 0t10 0 10 0','none','#2b8fd0',2))}
  if(sau)s.push(L(8,28,8,66,M.do,1.2),L(5,28,11,28,M.do,1.2),L(5,66,11,66,M.do,1.2),T(10,80,'sâu '+sau+' m',10,M.do,'start'));
  return s.join('')+nhan((u.match(/M[TV]K?-?\d+(?:[DĐ]B|\w)?/)||[])[0]||'',118,80)}
/* ---- CÁCH ĐIỆN ---- */
function suVe(u,t){const kv=kvChu(u,t)||(/a[23]0|ha the/.test(t+bo(u))?'0,4 kV':''),kep=/kep/.test(t),n=kv==='35 kV'?5:4;let s='';
  if(/neo/.test(t)||/CN/.test(u)){for(const y of kep?[32,48]:[40])s+=chuoi(14,y,11,0,n).replace(/stroke-width="2.4"/g,'stroke-width="6"');s+=kep?P('M14 32v16M'+(14+11*(n+1))+' 32v16','none',M.th,3):'';s+=L(14+11*(n+1),40,116,40,M.day,/boc/.test(t)?5:2.2);s+=T(36,16,'NÉO'+(kep?' KÉP':''),10,M.th)}
  else if(/chuoi|do/.test(t)&&!/dung/.test(t)&&/CD/.test(u)){for(const x of kep?[44,64]:[54])s+=chuoi(x,6,0,10,n).replace(/stroke-width="2.4"/g,'stroke-width="6"');s+=L(20,6+10*(n+1),88,6+10*(n+1),M.day,3)+T(98,20,'ĐỠ'+(kep?' KÉP':''),10,M.th)}
  else if(/bat thuy tinh/.test(t))s=P('M34 34q26 -26 52 0l-6 8h-40z','#a8d5c6')+R(56,42,8,16,M.bt)+R(54,10,12,10,M.bt);
  else s=suDung(58,68,5.4);
  return s+nhan(kv)}
/* ---- DÂY, CÁP ---- */
function dayVe(u,t,ngam){const q=t.replace(/\s+/g,' '),bc=/boc|xlpe|pvc|asx|\bav/.test(t),kv=kvChu(u,t),m=q.match(/(\d)\s*x\s*(\d+(?:,\d+)?)(?:\s*\+\s*(\d)\s*x\s*(\d+(?:,\d+)?))?/)||[],n=+m[1]||1,cs=m[2]||(q.match(/(?:ac|av|asxv|asxe\/s|as|tk|m|cu)[ -]*(\d+)/)||[])[1]||(q.match(/(\d+)\s*(?:\/\d+|mm2)/)||[])[1]||'',vx=/van xoan|abc/.test(t),cu=/\bcu\b|dong/.test(t)||/CU/.test(u),lo=cu?M.cu:'#aeb6c0',s=[];
  const r=Math.min(9,4+Math.sqrt(parseFloat(String(cs).replace(',','.'))||25)*.42),x=36,y=40,nn=n+(+m[3]||0);
  const loi=(a,b,c)=>C(a,b,c+2.2,M.day,M.day,.8)+C(a,b,c,lo,'#fff',.6);
  if(vx){const d=r+2.2;(nn>=4?[[-d,-d],[d,-d],[-d,d],[d,d]]:nn===3?[[0,-d],[-d,d*.7],[d,d*.7]]:[[-d,0],[d,0]]).forEach(p=>s.push(loi(x+p[0],y+p[1],r)))}
  else if(ngam||n>1){const d=n===1?0:r+2,ro=d*1.45+r+4;if(ngam)s.push(C(x,y,ro+3.4,M.day,M.day,1),C(x,y,ro+1,'#9fb0c0','#e7edf3',1.6));else s.push(C(x,y,ro+1,M.day,M.day,1));s.push(C(x,y,ro-1,'#e9e2d3','#e9e2d3',.5));
    (nn>=5?[0,1,2,3,4]:nn===4?[0,1,2,3]:nn===3?[0,1,2]:nn===2?[0,1]:[0]).forEach((i,_,a)=>{const g=-Math.PI/2+i*2*Math.PI/a.length,c=m[4]&&i===a.length-1?r*.62:r*.9;s.push(a.length===1?loi(x,y,r):loi(x+Math.cos(g)*d*1.15,y+Math.sin(g)*d*1.15,c))})}
  else{if(bc)s.push(C(x,y,21,M.day,M.day,1));const a=[[0,0]];for(let i=0;i<6;i++)a.push([Math.cos(i*Math.PI/3)*10.4,Math.sin(i*Math.PI/3)*10.4]);a.forEach((p,i)=>s.push(C(x+p[0],y+p[1],5.2,!i&&/loi thep|ac-|as/.test(t)?'#5b6572':lo,'#fff',.8)))}
  const ch=m[1]?`${m[1]}x${m[2]}`:cs;s.push(T(95,m[3]?34:42,ch,ch.length>6?11:ch.length>4?13.5:17));if(m[3])s.push(T(92,50,`+${m[3]}x${m[4]}`,13));
  s.push(T(92,64,vx?'vặn xoắn':ngam?'ngầm':bc&&n===1?'bọc':n>1?(cu?'đồng':'nhôm'):'trần',9.5,M.th));if(kv||ngam)s.push(T(92,76,kv||'0,4 kV',9.5,M.cu));return s.join('')}
/* ---- RÃNH, ỐNG ---- */
function ranh(u,t){const n=+((t.match(/(\d+) ?(?:cap|ong|soi)/)||u.match(/(\d+)[CO]\b/)||[])[1]||1),dv=(t.match(/\d+ ?(cap|ong|soi)/)||[])[1]||(/\dO\b/.test(u)?'ong':'cap'),
    /* nền: lấy chữ ĐỨNG TRƯỚC NHẤT trong tên («nền đường bê tông …, ống nhựa xoắn» là bê tông) */
    lo=[[/duong nhua|nen nhua|be tong nhua/,'#4a4f57','ĐƯỜNG NHỰA'],[/be tong(?! nhua)/,'#aeb6c0','BÊ TÔNG'],[/gach|block|lat da|terrazzo/,'#d08a5a','VỈA HÈ GẠCH'],[/via he dat/,'#a98b64','VỈA HÈ ĐẤT'],[/via he(?! (dat|be tong|lat|gach|block))/,'#d8b48a','VỈA HÈ'],[/nen da\b/,'#8a93a0','NỀN ĐÁ'],[/ke da/,'#8a93a0','KÈ ĐÁ HỘC'],[/nen dat|duong dat/,'#a98b64','NỀN ĐẤT'],[/qua duong/,'#4a4f57','QUA ĐƯỜNG']].map(x=>[t.search(x[0]),x[1],x[2]]).filter(x=>x[0]>=0).sort((p,q)=>p[0]-q[0]).map(x=>[x[1],x[2]])[0]||['#a98b64','HÀO CÁP'],s=[R(2,14,116,62,'#ece2d0','#ece2d0',0)];
  s.push(R(2,14,116,6,lo[0],lo[0],0));if(/GẠCH/.test(lo[1]))for(let x=10;x<118;x+=9)s.push(L(x,14,x,20,'#fff',1));
  s.push(P('M34 14L42 74h36L86 14z','#f8f3e8',M.dat,1.4),R(34,14,52,6,lo[0],'#fff',.8),L(40,40,80,40,M.do,1.6,'stroke-dasharray="4 2"'),P('M41.5 70l-.9 -16h38.8l-.9 16z','#ead9a8','none',0));
  const m=Math.min(n,8),h=m>4?2:1,c=Math.ceil(m/h),b=Math.min(4.6,16/c+.8);for(let i=0;i<m;i++){const q=Math.floor(i/c),k=Math.min(c,m-q*c);s.push(C(60+((i%c)-(k-1)/2)*(b*2+1),h>1?66-q*9:64,b,'#e06a2c',M.vien,1),C(60+((i%c)-(k-1)/2)*(b*2+1),h>1?66-q*9:64,b*.5,M.day,M.day,.5))}
  s.push(T(60,10,lo[1],8.5));s.push(T(16,50,n,20),T(16,61,dv==='ong'?'ống':'cáp',9));const kv=(t.match(/(22|35|0,4) ?kv/)||[])[1]||(/chieu sang/.test(t)?'CS':'');if(kv)s.push(T(103,50,kv,kv.length>2?13:17),kv!=='CS'?T(103,61,'kV',9):'');return s.join('')}
function ong(u,t){if(/khoan/.test(t))return R(2,20,116,7,'#4a4f57','#4a4f57',0)+dat(27)+P('M4 46Q60 74 116 46','none',M.th,8)+P('M4 46Q60 74 116 46','none','#fff',3)+T(60,15,'KHOAN NGẦM',9);
  const nh=/hdpe|pvc|nhua/.test(t),m=nh?'#e06a2c':M.th,d=(t.match(/[ød]\s*(\d+(?:,\d+)?(?:\/\d+)?)/)||u.match(/(\d+(?:[,/]\d+)?)/)||[])[1]||'',s=[P('M30 24h46a5 16 0 0 1 0 32h-46','#fff',m,2)];
  if(nh&&!/pvc/.test(t))for(let x=38;x<76;x+=6)s.push(P(`M${x} 24a5 16 0 0 1 0 32`,'none',m,1.6));if(/goi/.test(t))s.push(R(40,54,26,12,M.bt));s.push(`<ellipse cx="30" cy="40" rx="6" ry="16" fill="#3a4250" stroke="${m}" stroke-width="3"/>`);if(/qua muong|cau/.test(t))s.push(P('M10 70q8 -5 16 0t16 0 16 0 16 0 16 0','none','#2b8fd0',2));
  return s.join('')+(d?T(84,15,'Ø'+d,d.length>6?11:14):'')+T(98,64,nh?(/pvc/.test(t)?'PVC':'HDPE'):'thép',10,m)}
/* ---- PHỤ KIỆN, ĐẦU CÁP ---- */
function dauCap(u,t){const c=(t.match(/(\d)x(\d+)/)||[])[0]||'',kv=kvChu(u,t)||(/^HA|^CS/.test(u)?'0,4 kV':'');
  if(/hop noi/.test(t))return L(4,40,116,40,M.day,7)+R(34,28,52,24,'#55606e',M.vien,1.4,10)+T(60,20,c,14)+nhan(kv);
  if(/t-plug|tplug|elbow/.test(t))return [26,50,74].map(x=>P(`M${x} 74V38h-7v-10h20v10h-7v36`,'#55606e',M.day,1)).join('')+T(102,30,c,12)+nhan(kv);
  return P('M42 78V58','none',M.day,9)+[18,42,66].map(x=>P(`M42 60L${x} 44V10`,'none',M.su,4)+(kv==='0,4 kV'?'':[18,26,34].map(y=>P(`M${x-6} ${y+4}h12l-3 -5h-6z`,M.su,M.su,.5)).join(''))+C(x,8,2.6,M.cu,M.cu)).join('')+T(97,34,c,14)+nhan(kv)}
function phuKien(u,t){const cs=(t.match(/(\d+x\(?[\d,]+(?:-\d+)?\)?(?:mm2)?|\(?\d+(?:,\d)?-\d+\)?)/)||t.match(/(?:cot|noi|kep)[^\d]*(?:am-?|m|al-?)?(\d+)/)||t.match(/(\d+)/)||[]),c=(cs[1]||cs[0]||'').replace('mm2','');
  if(/dau cot/.test(t)){const dn=/dong nhom/.test(t),f=dn||/nhom/.test(t)?'#aeb6c0':M.cu;return P('M14 32h40v16h-40z',f)+P('M54 32l8 -6h26a8 8 0 0 1 8 8v12a8 8 0 0 1 -8 8h-26l-8 -6z',dn?M.cu:f)+C(82,40,6,'#fff')+T(40,18,c,15)+T(78,72,dn?'ĐỒNG NHÔM':/nhom/.test(t)?'NHÔM':'ĐỒNG',9.5,M.cu)}
  if(/ong noi/.test(t))return L(4,40,116,40,M.day,5)+R(34,31,52,18,/dong/.test(t)?M.cu:'#aeb6c0',M.vien,1.4,3)+T(60,22,c,14);
  if(/ghip|ipc/.test(t)){const b=+((t.match(/(\d) ?(?:bl|bu ?long)/)||[])[1]||1),c=(t.replace(/\d ?(bl|bu ?long)/,'').match(/\d+(?:-\d+)?/)||[])[0]||'',s=[L(6,30,114,30,M.day,7),L(6,52,114,52,M.day,5),R(34,21,52,40,'#55606e',M.vien,1.4,4)];for(let i=0;i<b;i++)s.push(R(60+(i-(b-1)/2)*16-4,12,8,10,M.cu,M.vien,1));return s.join('')+T(60,76,b+' bu lông'+(c?' · '+c.replace(/[()]/g,''):''),10)}
  if(/kep (ham|siet|treo|do)|moc treo|treo cap/.test(t)){const tr=/treo|do/.test(t);return (tr?P('M58 6v16M58 22q-12 2 -12 14h24q0 -12 -12 -14','none',M.vien,3)+R(44,36,28,12,'#55606e',M.vien,1.2,3)+L(4,46,112,46,M.day,6):P('M8 40h20M28 40l16 -12h34l10 12 -10 12h-34z','#55606e',M.vien,2)+C(12,40,5,'none',M.th,2.6)+L(76,40,118,40,M.day,7))+T(88,20,tr?'TREO':'HÃM',10,M.th)+nhan(c.replace(/[()]/g,''),116,74,13)}
  if(/tam bat|tam op/.test(t))return R(26,18,68,42,'#dfe6ee',M.th,2,3)+[36,84].map(x=>C(x,39,3.4,'#fff',M.th)).join('')+P('M60 30v10a5 5 0 0 0 10 0','none',M.vien,3)+T(60,74,/dai/.test(t)?'DÀI':/ngan/.test(t)?'NGẮN':'',10);
  if(/dai thep|khoa dai|dai inox|dai /.test(t))return C(54,40,26,M.bt)+C(54,40,28,'none',M.th,4)+R(78,33,12,14,M.cu);
  if(/bang dinh/.test(t))return C(60,40,24,M.day)+C(60,40,11,'#fff');
  if(/moc|ma ni|khoa|cap thep|coc kep/.test(t))return P('M42 62V34a18 18 0 0 1 36 0v28M36 54h48','none',M.th,5);
  if(/nap chup|chup/.test(t))return P('M44 64v-26q0 -22 16 -22t16 22v26z',M.su)+P('M36 64h48','none',M.su,5);
  if(/bu ?long|o[cô]c|bulong/.test(t))return P('M30 28h12v24h-12zM42 34h52v12h-52z','#aeb6c0')+[70,76,82,88].map(x=>L(x,34,x-3,46)).join('');
  return ''}
/* ---- TIẾP ĐỊA, TỦ, CÔNG TƠ, THIẾT BỊ, ĐÈN, BIỂN ---- */
function tiepDia(u,t){const c=(t.match(/(\d+) coc/)||[])[1],m=(u.match(/R(?:C[A-Z]*)?-?(\d+)/)||[])[1],n=Math.min(12,+(c||m)||0),s=[cot(18,4,30,8),dat(30),L(23,8,23,44,M.cu,2.2),L(23,44,112,44,M.cu,2.4)];
  if(!n)return cot(36,4,40,12)+dat(40)+P('M44 10H78V52','none',M.cu,2.6)+L(62,52,94,52,M.cu,3)+L(68,59,88,59,M.cu,3)+L(74,66,82,66,M.cu,3);
  for(let i=0;i<n;i++){const x=n===1?66:32+i*78/(n-1);s.push(L(x,42,x,70,M.th,n>8?2:3))}if(/gieng/.test(t))s.push(R(104,40,9,42,'#fff',M.cu,2));
  return s.join('')+T(72,20,c?c+' cọc'+(/gieng/.test(t)?' + giếng':''):(u.match(/RC?[A-Z]*-?\d+[A-Z]?/)||[''])[0]+(/CD/.test(u)?' CD':/RMU/.test(u)?' RMU':''),c&&/gieng/.test(t)?11:14)}
function congTo(x,y,c=1){return R(x-7*c,y-8*c,14*c,16*c,'#fff',M.vien,1.1,2)+C(x,y-1.5*c,4*c,'#eaf2fb',M.th,1)+L(x-4*c,y+5*c,x+4*c,y+5*c,M.do,1.4)}
function tu(u,t){if(/rmu/.test(t))return (/3 ngan/.test(t)?[32,52,72]:[22,42,62,82]).map(x=>R(x,14,18,56,'#dfe6ee')+C(x+9,30,4.5,'#fff',M.th)+L(x+4,52,x+14,52,M.cu,2)).join('')+nhan('RMU');
  const n=+((t.match(/0?(\d+)(?:-\d+)? cong to/)||u.match(/(\d+)CT/)||[])[1]||0),s=[R(28,6,64,n>6?64:58,'#dfe6ee',M.vien,1.6,2)];
  if(n){const c=n>6?4:n===4?2:n>3?3:n,h=Math.ceil(n/c),k=Math.min(.95,2.9/h*.62,1);for(let i=0;i<n;i++)s.push(congTo(60+(i%c-(c-1)/2)*15.5,h===1?34:20+Math.floor(i/c)*(40/Math.max(1,h-1))*(h>2?.95:.8),k))}
  else if(/chieu sang|dkcs/.test(t))s.push(P('M60 16a12 12 0 0 1 6 22v6h-12v-6a12 12 0 0 1 6 -22z','#ffd95e'));else if(/tu bu/.test(t))s.push(L(54,22,54,48,M.th,4),L(66,22,66,48,M.th,4),L(40,35,54,35),L(66,35,80,35));
  else s.push(R(40,16,40,16,'#fff'),[46,60,74].map(x=>L(x,40,x,56,M.cu,3)).join(''));
  if(/dat be|-db/.test(t+bo(u)))s.push(R(24,n>6?70:64,72,10,M.bt));return s.join('')+T(106,16,n?n+'CT':'',12)+T(106,76,(t.match(/(\d+) ?a\b/)||[])[0]?RegExp.$1+'A':'',11)}
function ctVe(u,t){if(/^day thep/.test(t))return P('M4 30q56 26 112 0','none',M.nh,4)+P('M4 36q56 26 112 0','none',M.day,2.4)+T(60,24,(t.match(/[fø]\d+/)||['Φ4'])[0],13);if(/ap to ?mat|aptomat|^ap/.test(t)){const p=/3 ?pha/.test(t)?3:/2 ?cuc/.test(t)?2:1,a=(t.match(/(\d+)a\b/)||[])[1]||'';let s='';for(let i=0;i<p;i++)s+=R(40+i*16-(p-1)*8,14,15,50,'#fff')+R(44+i*16-(p-1)*8,30,7,12,M.day,M.day);return s+T(98,40,a+'A',16)+T(98,56,p+' pha',10)}
  if(/day|cap/.test(t)&&/\dx\d/.test(t))return dayVe(u,t,false);if(/ghip/.test(t))return phuKien(u,t);
  const n=/h4/.test(t)||/H4/.test(u)?4:/h2/.test(t)||/H2/.test(u)?2:1,p3=/3 ?pha|3f|3p|h3/.test(t+bo(u));
  if(/hom|hop|cong to/.test(t)){const s=[R(26,10,58,58,'#dfe6ee',M.vien,1.6,4)];if(p3)s.push(congTo(55,38,2.2));else if(n===1)s.push(congTo(55,38,1.9));else if(n===2)s.push(congTo(41,38,1.5),congTo(69,38,1.5));else s.push(...[[41,25],[69,25],[41,53],[69,53]].map(a=>congTo(a[0],a[1],1.15)));
    return s.join('')+T(103,42,p3?'3 pha':/cau dau|hcd/.test(t+bo(u))?'HCĐ':'H'+n,p3?10.5:/cau dau|hcd/.test(t+bo(u))?12:17)}
  return phuKien(u,t)}
function tbVe(u,t){if(/^mong/.test(t))return mong(u,t);const l=/may bien ap|mba/.test(t)?'mba':/cau dao|dao cach ly/.test(t)?'cd':/cau chi|fco/.test(t)||/SI-/.test(u)?'cc':/chong set/.test(t)?'csv':/tu dieu khien|tu dien/.test(t)?'tu_':/recloser|may cat/.test(t)?'rec':/bien dien ap/.test(t)?'tu':/bien dong/.test(t)?'ti':/tu bu/.test(t)?'tb':/den|bong/.test(t)?'den':'';
  if(!l)return '';if(l==='tu_')return tu(u,t);if(l==='den')return den(u,t);
  const ca=l==='mba'&&t.match(/(22|35)(\(\d+\))? ?(?:kv)?\/0,4 ?kv/),kv=ca?ca[1]+(ca[2]||'')+'/0,4 kV':kvChu(u,t),c=(t.match(/(\d+) ?kva/)||[])[1],g=(t.match(/(\d+) ?a\b/)||[])[1];
  return `<g transform="translate(${52-37*1.75} ${60-38*1.75}) scale(1.75)">`+thietBi(l,37,38)+'</g>'+(l==='mba'?'':L(12,61,92,61,M.th,4))+(c?T(100,18,c,16)+T(100,29,'kVA',9):g?T(102,20,g+'A',12):'')+nhan(kv)}
function den(u,t){const w=(t.match(/(\d+) ?w\b/)||[])[1],s=[];
  if(/pin|nang luong/.test(t))s.push(P('M24 50l10 -32h52l-10 32z','#2b5fa0'),L(50,50,58,18,'#fff',1),L(37,34,82,34,'#fff',1),P('M50 50v20','none',M.vien,3));
  else if(/ac quy/.test(t))s.push(R(30,24,56,38,'#55606e'),R(38,18,8,6,M.do),R(70,18,8,6,M.day));
  else if(/long den/.test(t))s.push(C(58,40,24,'none',M.th,4),...[[34,40],[82,40],[58,16],[58,64]].map(a=>R(a[0]-6,a[1]-5,12,10,'#ffd95e')));
  else if(/pha/.test(t))s.push(R(36,16,46,30,'#ffd95e',M.vien,2,3),P('M46 46l13 12 13 -12M59 58v10','none',M.vien,3));
  else if(/trang tri|cau d/.test(t)){const n=/5 bong/.test(t)?5:/2 bong/.test(t)?2:1;for(let i=0;i<n;i++)s.push(C(58+(i-(n-1)/2)*18,26+(n>2?Math.abs(i-2)*5:0),8,'#ffd95e'));s.push(P('M58 34v38','none',M.vien,4))}
  else s.push(P('M18 46l12 -14h48q12 2 14 12z','#dfe6ee',M.vien,2),P('M34 46h52l-6 6h-40z','#ffd95e'),P('M18 46L8 52','none',M.vien,5));
  return s.join('')+(w?T(100,74,w+'W',13):'')}
function can(u,t){const c=(t.match(/cao ([\d,]+)/)||[])[1],v=(t.match(/vuon ([\d,]+)/)||[])[1],d=/doi/.test(t);return cot(46,32,80,10)+(/chup/.test(t)?R(40,26,12,14,M.th):R(39,42,14,4,M.th)+R(39,54,14,4,M.th))+P('M46 46V26q2 -14 26 -16','none',M.th,3)+P('M70 7h14l-3 6h-11z','#ffd95e')+(d?P('M46 26q-2 -14 -26 -16','none',M.th,3)+P('M22 7h-14l3 6h11z','#ffd95e'):'')+(c?T(118,44,'cao '+c,10,M.bd,'end'):'')+(v?T(118,58,'vươn '+v,10,M.th,'end'):'')}
function bien(u,t){if(/moc/.test(t))return dat(58)+P('M48 74V22l12 -10 12 10v52z',M.bt)+T(60,40,'CÁP',9,M.do)+P('M60 44v10m-4 -4l4 4 4 -4','none',M.do,1.8);
  const ten=/ten cot|dan ten/.test(t),an=/an toan|bao/.test(t);return cot(60,2,80,12)+R(30,18,60,40,an&&!ten?'#ffe27a':'#fff',M.vien,1.8,2)+(an&&!ten?P('M62 22l-9 17h7l-3 14 11 -19h-7l4 -12z',M.do,M.do,.5):T(60,ten?44:42,ten?'15':/tram/.test(t)?'TBA':/cau dao/.test(t)?'CD':/lo ra/.test(t)?'LỘ 1':'TÊN',ten?22:15))}
function hoGa(u,t){const d=(u.match(/(\d{3,4})(?:x(\d{3,4}))?/i)||[])[0];return dat(20)+R(26,18,68,54,M.bt,M.vien,1.6)+R(36,26,48,38,'#fff')+R(22,13,76,7,'#8a93a0')+C(36,50,4.5,'#e06a2c')+C(84,50,4.5,'#e06a2c')+P('M40 50q20 14 40 0','none',M.day,3)+(d?T(60,40,d.toLowerCase(),d.length>5?9:12):'')}
function khac(u,t){if(/do dien|dong ho|thi nghiem|^tn|kiem tra|hieu chinh/.test(t))return C(60,42,27,'#fff',M.vien,2.4)+P('M40 48a21 21 0 0 1 40 0','none',M.th,3)+L(60,48,72,30,M.do,2.4)+C(60,48,3,M.do,M.do);
  if(/van chuyen|di chuyen/.test(t))return R(12,26,58,28,'#dfe6ee')+P('M70 34h18l10 10v10h-28z',M.cu)+C(30,58,7,M.day)+C(84,58,7,M.day);
  if(/hotline/.test(t))return P('M66 6L34 44h20l-8 30 36 -42h-22z','#ffd95e',M.do,2);
  if(/^(bo )?bien (bao|ten|phap an toan)/.test(t))return /phap/.test(t)?'':bien(u,t);
  if(/\bhao\b|\branh\b/.test(t))return ranh(u,t);if(/ho ga|ho du phong|ho the/.test(t))return hoGa(u,t);if(/mong/.test(t))return mong(u,t);if(/chong set|cau dao|may bien ap|mba/.test(t))return tbVe(u,t);if(/colie|co de/.test(t))return phuCot(u,t);
  if(/^vo tram kiosk/.test(t))return dat(68)+P('M14 20L60 8 106 20z',M.th)+R(18,20,84,48,'#dfe6ee',M.vien,1.6)+[22,49,76].map(x=>R(x,26,22,38,'#fff',M.vien,1.1)).join('')+[30,35].map(y=>L(26,y,40,y,M.nh,1.6)+L(80,y,94,y,M.nh,1.6)).join('')+P('M62 32l-7 12h5l-2 9 8 -13h-5l3 -8z','#ffd95e',M.do,1)+T(60,79,(u.match(/T\d$/)||['KIOSK'])[0],10);
  if(/recloser|may cat|bien dien ap|bien dong/.test(t))return tbVe(u,t)+(/cap nguon/.test(t)?T(118,18,'cấp nguồn',9,M.cu,'end'):'');
  if(/rmu|vo tu|tu dien/.test(t))return tu(u,t);if(/cot\b/.test(t)&&/den/.test(t))return cotVe(u,t);if(/an toan giao thong|atgt/.test(t+bo(u)))return P('M60 8l16 54h-32z',M.cu)+P('M53 32h14M49 46h22','none','#fff',5)+R(38,62,44,6,M.cu);
  if(/da neo|day neo/.test(t))return cot(28,6,70,8)+L(30,14,92,68,M.vien,2)+R(84,64,20,9,M.th)+dat(70);if(/coc/.test(t))return dat(40)+R(54,10,12,62,'#aeb6c0');
  return ''}
function trong(u){const m=u.replace(/^(TA|HA|TBA|MC|TH|CS|TT|TB|CL)-/,'');return R(18,16,84,46,'#eef2f6',M.nh,1.4,5)+T(60,44,m.slice(0,14),m.length>12?8.5:m.length>9?10.5:14)}
function hinhMa(ma,ten,loai){const u=bo(ma).toUpperCase(),t0=bo(ten),th=/thu hoi|^th-/.test(t0+' ')||/^TH-/.test(u),cl=/^cang lai/.test(t0),t=t0.replace(/^(cang lai|thao ha,? ?(lap lai|thu hoi)?|thu hoi|lam moi|lap moi|lap dat|di chuyen)\s*/,'').replace(/\s*thu hoi.*$/,'').trim(),l=bo(loai).replace(' thu hoi','');
  let s='';const x=/^(xa\b|x[nd]|dau xa)/.test(t)||/^(HA|TA|TBA|MC|TH|TB|TT)?-?X[NDKR]/.test(u);
  try{
    if(/^xa,/.test(l))s=x||/^xa/.test(t)?xa(u,t):phuCot(u,t);else if(l==='cot')s=cotVe(u,t);else if(l==='mong')s=mong(u,t);else if(l==='cach dien')s=suVe(u,t)
    else if(l==='day dan'||l==='day len den'||cl)s=/ghip/.test(t)?phuKien(u,t):dayVe(u,t,false);else if(l==='cap ngam')s=/colie|co de/.test(t)?phuCot(u,t):dayVe(u,t,true)
    else if(l==='dau cap'||l==='hop noi')s=dauCap(u,t);else if(/^ong |qua muong/.test(l))s=/cap /.test(t)&&/gia bat/.test(t)?phuCot(u,t):ong(u,t);else if(l==='ranh cap')s=/^ranh tiep dia/.test(t)?tiepDia(u,t):ranh(u,t);else if(l==='ho ga')s=hoGa(u,t)
    else if(l==='tiep dia')s=tiepDia(u,t);else if(l==='tu')s=/^mong/.test(t)?mong(u,t):tu(u,t);else if(l==='cong to')s=ctVe(u,t);else if(l==='thiet bi')s=tbVe(u,t);else if(l==='den')s=den(u,t);else if(l==='can den')s=can(u,t)
    else if(l==='bien'||/^moc/.test(l))s=bien(u,t);else if(l==='phu kien')s=phuKien(u,t)||khac(u,t);else s=khac(u,t);
    if(!s&&l!=='khac')s=khac(u,t);
  }catch(e){s=''}
  const chung=!s;if(!s)s=trong(u);
  if(th)s+=L(6,6,114,78,M.do,2.2,'opacity=".55"')+L(114,6,6,78,M.do,2.2,'opacity=".55"');if(cl)s+=P('M30 74H8m5 -4l-5 4 5 4M90 74h22m-5 -4l5 4 -5 4','none',M.do,2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 84" class="hvt" font-family="Arial,sans-serif" aria-hidden="true"${chung?' data-chung="1"':''}>${s}</svg>`}
goc.hinhMa=hinhMa;if(typeof module!=='undefined'&&module.exports)module.exports={hinhMa};
})(typeof globalThis!=='undefined'?globalThis:this);
