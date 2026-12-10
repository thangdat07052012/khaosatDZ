/* Bộ thử máy chủ đồng bộ Maps tổng (functions/api/kho/[[duong]].js) — D1 giả bằng SQLite thật (node:sqlite).
   Chạy (máy không cài Node: dùng Node trong VS Code):
     ELECTRON_RUN_AS_NODE=1 "<VS Code>/Code.exe" test/dong_bo_test.mjs
   In từng mục ĐÚNG / SAI, dòng cuối «dong_bo: x/y», mã thoát 1 khi có SAI. */
import { DatabaseSync } from 'node:sqlite';
import { onRequest } from '../functions/api/kho/[[duong]].js';
import { readFileSync } from 'node:fs';

function d1Gia() {
  const db = new DatabaseSync(':memory:');
  const lam = (sql, ts) => {
    const st = db.prepare(sql);
    if (/^\s*(SELECT|WITH)\b/i.test(sql)) return { success: true, results: st.all(...ts), meta: { changes: 0 } };
    const r = st.run(...ts);
    return { success: true, results: [], meta: { changes: Number(r.changes) } };
  };
  const cau = (sql, ts = []) => ({
    bind: (...a) => {
      for (const v of a) if (v !== null && !['number', 'string'].includes(typeof v)) throw new Error('D1 không nhận kiểu ' + typeof v);
      return cau(sql, a);
    },
    all: async () => lam(sql, ts),
    run: async () => lam(sql, ts),
    first: async () => lam(sql, ts).results[0] ?? null,
    _lam: () => lam(sql, ts),
  });
  return {
    _db: db,
    prepare: (sql) => cau(sql),
    tg: 0,   // ms nằm trong SQLite (trên Cloudflare là D1 — chờ I/O, không tính CPU hàm)
    batch: async function (ds) {
      const t0 = performance.now();
      db.exec('BEGIN');
      try {
        const kq = ds.map((s) => s._lam());
        db.exec('COMMIT');
        this.tg += performance.now() - t0;
        return kq;
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
  };
}

const MIEN = 'kho.thu';
async function goi(env, duong, o = {}) {
  const h = new Headers(o.headers || {});
  if (o.email !== null) h.set('Cf-Access-Authenticated-User-Email', o.email || 'may.tinh@zp.vn');
  const req = new Request('https://' + (o.mien || MIEN) + '/api/kho/' + duong, {
    method: o.body ? 'POST' : o.method || 'GET', headers: h, body: o.body ? JSON.stringify(o.body) : undefined,
  });
  const r = await onRequest({ request: req, env, params: {} });
  return { ma: r.status, o: await r.json(), cache: r.headers.get('Cache-Control') };
}

let dung = 0, tong = 0;
function kiem(ten, dk, them) {
  tong++;
  if (dk) dung++;
  console.log((dk ? 'ĐÚNG ' : 'SAI  ') + ten + (dk ? '' : '  → ' + JSON.stringify(them)));
}
const cot = (id, xaMa, lat, lon, them = {}) => ({ id, lat, lon, acc: 3, xa: 'Xã ' + xaMa, xaMa, n: 1,
  ds: [{ k: 'k-' + id, lat, lon, acc: 3, t: 1765300000000, ve: 'v1', veTen: 'Tuyến thử Đông Quang' }], so: 'C' + id, ...them });

const env = { KHO: d1Gia(), TEN_MIEN: MIEN };

// 1. quyền, tên miền, chưa gắn D1
kiem('chưa gắn D1 → 503', (await goi({ TEN_MIEN: MIEN }, 'trang-thai')).ma === 503);
kiem('sai tên miền → 403', (await goi(env, 'trang-thai', { mien: 'abc123.khaosatdz.pages.dev' })).ma === 403);
kiem('tên miền mặc định nhận khaosatdz.pages.dev', (await goi({ KHO: env.KHO }, 'trang-thai', { mien: 'khaosatdz.pages.dev' })).ma === 200);
kiem('chưa đăng nhập → 401', (await goi(env, 'trang-thai', { email: null })).ma === 401);
const tai = Buffer.from(JSON.stringify({ email: 'Dien.Thoai@zp.vn', aud: ['x'] })).toString('base64url');
const jwt = (await goi(env, 'trang-thai', { email: null, headers: { Cookie: 'a=1; CF_Authorization=h.' + tai + '.k' } }));
kiem('không có header email → đọc email từ cookie JWT Access', jwt.ma === 200, jwt);
kiem('lệnh lạ → 404', (await goi(env, 'xoa-het')).ma === 404);
kiem('ghi bằng GET → 405', (await goi(env, 'ghi')).ma === 405);

// 2. kho rỗng
let tt = await goi(env, 'trang-thai');
kiem('kho rỗng: phiên 0, 0 cột, không lưu đệm', tt.ma === 200 && tt.o.phien === 0 && tt.o.n === 0 && tt.cache === 'no-store', tt);

// 3. ghi 3 cột mới
const A = cot('a', '15001', 19.81, 105.77, { tay: { lat: 19.81001, lon: 105.77002, m: 1.9, t: 1 }, gc: 'Cột nghiêng — «đo lại»' });
const B = cot('b', '15001', 19.82, 105.78), C = cot('c', '15002', 19.9, 105.9);
let g = await goi(env, 'ghi', { body: { cot: [A, B, C].map((d) => ({ id: d.id, goc: 0, du: d })) } });
kiem('ghi 3 cột mới: 3 ghi, 0 vướng, phiên 3', g.ma === 200 && g.o.ghi.length === 3 && !g.o.vuong.length && g.o.phien === 3, g);
kiem('phiên từng cột 1, 2, 3 theo thứ tự gửi', JSON.stringify(g.o.ghi.map((x) => x._p)) === '[1,2,3]', g.o.ghi);

// 4. tải toàn bộ
let d = await goi(env, 'doi?tu=0');
const a1 = d.o.cot.find((x) => x.id === 'a');
kiem('tải từ 0: đủ 3 cột, hết trang', d.o.cot.length === 3 && d.o.tiep === null && d.o.phien === 3, d.o);
kiem('nội dung giữ nguyên (lần đo, tay, chữ Việt, số lẻ)', a1 && JSON.stringify({ ...a1, _p: undefined }) === JSON.stringify({ ...A, _p: undefined }), a1);

// 5. sửa có điều kiện: máy 1 sửa đúng goc; máy 2 còn goc cũ → vướng
const A2 = { ...A, so: 'C12', ds: [...A.ds, { k: 'k-a2', lat: 19.81002, lon: 105.77001, acc: 2, t: 1765400000000, ve: 'v2' }] };
g = await goi(env, 'ghi', { body: { cot: [{ id: 'a', goc: 1, du: A2 }] } });
kiem('máy 1 sửa cột a (goc 1) → ghi, phiên 4', g.o.ghi.length === 1 && g.o.ghi[0]._p === 4 && g.o.phien === 4, g.o);
g = await goi(env, 'ghi', { email: 'may.tinh.2@zp.vn', body: { cot: [{ id: 'a', goc: 1, du: { ...A, so: 'C99' } }, { id: 'd', goc: 0, du: cot('d', '15002', 19.91, 105.91) }] } });
kiem('máy 2 goc cũ: cột a VƯỚNG (trả bản máy 1), cột d mới vẫn ghi', g.o.vuong.length === 1 && g.o.vuong[0].so === 'C12' && g.o.vuong[0]._p === 4
  && g.o.ghi.length === 1 && g.o.ghi[0].id === 'd', g.o);
d = await goi(env, 'doi?tu=0');
kiem('sau vướng: cột a vẫn là C12 của máy 1', d.o.cot.find((x) => x.id === 'a').so === 'C12');
kiem('cột mới «goc 0» trùng id đã có → vướng, không đè', (await goi(env, 'ghi', { body: { cot: [{ id: 'b', goc: 0, du: { ...B, so: 'X' } }] } })).o.vuong.length === 1);

// 6. tải phần đổi + lọc
d = await goi(env, 'doi?tu=3');
kiem('tải từ phiên 3: chỉ cột a (4) và d', JSON.stringify(d.o.cot.map((x) => x.id).sort()) === '["a","d"]', d.o.cot.map((x) => x.id));
d = await goi(env, 'doi?tu=0&xa=15002');
kiem('lọc xã 15002: c, d', JSON.stringify(d.o.cot.map((x) => x.id).sort()) === '["c","d"]', d.o.cot.map((x) => x.id));
d = await goi(env, 'doi?tu=0&hop=19.85,105.79,19.80,105.76');
kiem('lọc khung (đảo góc vẫn nhận): a, b', JSON.stringify(d.o.cot.map((x) => x.id).sort()) === '["a","b"]', d.o.cot.map((x) => x.id));
kiem('khung sai → 400', (await goi(env, 'doi?hop=1,2,3')).ma === 400);

// 7. bản cũ
let cu = await goi(env, 'cu?id=a');
kiem('bản cũ cột a: 1 bản (phiên 1, số Ca)', cu.o.ban.length === 1 && cu.o.ban[0].phien === 1 && cu.o.ban[0].du.so === 'Ca', cu.o);

// 8. xoá (gộp vào cột khác) → máy tải vẫn biết
const ph = (await goi(env, 'trang-thai')).o.phien;
g = await goi(env, 'ghi', { body: { cot: [{ id: 'b', goc: 2, xoa: 1, du: { ...B, vao: 'a' } }] } });
d = await goi(env, 'doi?tu=' + ph + '&xa=15001');
kiem('xoá cột b: tải phần đổi theo xã vẫn thấy _xoa', d.o.cot.length === 1 && d.o.cot[0].id === 'b' && d.o.cot[0]._xoa === 1 && d.o.cot[0].vao === 'a', d.o);
tt = await goi(env, 'trang-thai');
kiem('trạng thái: 3 cột còn (a, c, d), xã 15001 còn 1', tt.o.n === 3 && tt.o.xa.find((x) => x.xa === '15001').n === 1, tt.o);

// 9. kiểm đầu vào
const bad = async (body) => (await goi(env, 'ghi', { body })).ma;
kiem('ghi rỗng → 400', (await bad({ cot: [] })) === 400);
kiem('trùng id trong một lần → 400', (await bad({ cot: [{ id: 'x', du: { id: 'x' } }, { id: 'x', du: { id: 'x' } }] })) === 400);
kiem('du.id khác id → 400', (await bad({ cot: [{ id: 'x', du: { id: 'y' } }] })) === 400);
kiem('thiếu du → 400', (await bad({ cot: [{ id: 'x' }] })) === 400);
kiem('quá 300 cột → 413', (await bad({ cot: Array.from({ length: 301 }, (_, i) => ({ id: 'q' + i, du: { id: 'q' + i } })) })) === 413);
const truoc = (await goi(env, 'trang-thai')).o.phien;
kiem('ghi lỗi không làm tăng phiên', truoc === (await goi(env, 'trang-thai')).o.phien && truoc === ph + 1);

// 10. NGUOI_GHI: tài khoản khác chỉ xem
const env2 = { ...env, NGUOI_GHI: 'May.Tinh@zp.vn, khac@zp.vn' };
kiem('NGUOI_GHI: điện thoại ghi → 403', (await goi(env2, 'ghi', { email: 'dien.thoai@zp.vn', body: { cot: [{ id: 'e', du: { id: 'e' } }] } })).ma === 403);
kiem('NGUOI_GHI: điện thoại vẫn tải được', (await goi(env2, 'doi?tu=0', { email: 'dien.thoai@zp.vn' })).ma === 200);
kiem('NGUOI_GHI: máy tính (khác hoa thường) ghi được', (await goi(env2, 'ghi', { email: 'may.tinh@ZP.vn', body: { cot: [{ id: 'e', du: { id: 'e' } }] } })).o.ghi.length === 1);

// 11. phân trang 2.500 cột (3 lần ghi) → tải 2 trang, đủ, không trùng
const env3 = { KHO: d1Gia(), TEN_MIEN: MIEN };
const nhieu = Array.from({ length: 2500 }, (_, i) => cot('n' + i, i % 2 ? '15001' : '15002', 19.8 + i * 1e-5, 105.7 + i * 1e-5));
for (let i = 0; i < nhieu.length; i += 300) {
  const r = await goi(env3, 'ghi', { body: { cot: nhieu.slice(i, i + 300).map((c) => ({ id: c.id, goc: 0, du: c })) } });
  if (r.ma !== 200) kiem('ghi lô ' + i, false, r.o);
}
let tu = 0, lay = [], vong = 0, p1;
for (;;) {
  const r = await goi(env3, 'doi?tu=' + tu);
  lay.push(...r.o.cot);
  vong++;
  if (vong === 1) p1 = r.o;
  if (r.o.tiep === null) { tu = r.o.phien; break; }
  tu = r.o.tiep;
}
kiem('phân trang: trang 1 = 2000, có tiep', p1.cot.length === 2000 && p1.tiep === 2000, { n: p1.cot.length, tiep: p1.tiep });
kiem('phân trang: 2 vòng, đủ 2.500, không trùng, phiên cuối 2500', vong === 2 && lay.length === 2500 && new Set(lay.map((c) => c.id)).size === 2500 && tu === 2500);
/* đo thời gian cả máy chủ + SQLite (trên Cloudflare chỉ phần JS tính CPU; D1 là chờ I/O) — phải < 10 ms để an toàn gói miễn phí */
const nang = (c) => ({ ...c, ds: Array.from({ length: 4 }, (_, j) => ({ ...c.ds[0], k: c.id + '-' + j, t: 1765300000000 + j, veTen: 'Tuyến thử đường Nguyễn Mộng Tuân nhánh ' + j })) });
const lo = nhieu.slice(0, 300).map((c, i) => ({ id: c.id, goc: i + 1, du: { ...nang(c), so: 'S' } }));
let ms = 1e9;
for (let v = 0; v < 3; v++) {   // lấy lần nhanh nhất (bỏ lần JIT khởi động)
  const env5 = { KHO: d1Gia(), TEN_MIEN: MIEN };
  await goi(env5, 'ghi', { body: { cot: lo.map((c) => ({ ...c, goc: 0 })) } });
  const t0 = performance.now(), s0 = env5.KHO.tg;
  await goi(env5, 'ghi', { body: { cot: lo.map((c, i) => ({ ...c, goc: i + 1 })) } });
  ms = Math.min(ms, performance.now() - t0 - (env5.KHO.tg - s0));
}
kiem('ghi 300 cột nặng (4 lần đo / cột, ' + Math.round(JSON.stringify(lo).length / 1024) + ' KB): phần JS ' + ms.toFixed(1) + ' ms < 10 (cả bộ thử dựng yêu cầu)', ms < 10);
let ms2 = 1e9;
for (let v = 0; v < 3; v++) { const t0 = performance.now(), s0 = env3.KHO.tg; await goi(env3, 'doi?tu=0'); ms2 = Math.min(ms2, performance.now() - t0 - (env3.KHO.tg - s0)); }
kiem('tải 2.000 cột một trang: phần JS ' + ms2.toFixed(1) + ' ms < 10 (cả bộ thử đọc trả lời)', ms2 < 10);
await goi(env3, 'ghi', { body: { cot: nhieu.slice(0, 300).map((c, i) => ({ id: c.id, goc: i + 1, du: { ...c, so: 'S' } })) } });
kiem('sửa lại 300 cột một lần: đủ, có bản cũ', (await goi(env3, 'doi?tu=2500')).o.cot.length === 300
  && (await goi(env3, 'cu?id=n5')).o.ban.length === 1);

// 12. hai máy ghi cùng lúc cùng goc → đúng một máy thắng
const env4 = { KHO: d1Gia(), TEN_MIEN: MIEN };
await goi(env4, 'ghi', { body: { cot: [{ id: 'z', goc: 0, du: cot('z', '15001', 19.8, 105.7) }] } });
const [x1, x2] = await Promise.all([
  goi(env4, 'ghi', { email: 'm1@zp.vn', body: { cot: [{ id: 'z', goc: 1, du: { ...cot('z', '15001', 19.8, 105.7), so: 'M1' } }] } }),
  goi(env4, 'ghi', { email: 'm2@zp.vn', body: { cot: [{ id: 'z', goc: 1, du: { ...cot('z', '15001', 19.8, 105.7), so: 'M2' } }] } }),
]);
kiem('ghi cùng lúc: một ghi, một vướng', x1.o.ghi.length + x2.o.ghi.length === 1 && x1.o.vuong.length + x2.o.vuong.length === 1, [x1.o, x2.o]);

// 13. APP ↔ MÁY CHỦ (bản 70): hàm đồng bộ của index.html (dongChay / dongAp) chạy với máy chủ thật + SQLite
//     — 2 máy tính có kho riêng từ trước (A, B) + 1 điện thoại (P, chỉ kéo theo xã)
{
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ia = html.indexOf('const VN=(()=>{'), ib = html.indexOf('/* === HẾT HÀM THUẦN === */');
  const T = new Function(html.slice(ia, ib) + ';return {dongChay,dongXet,dongTuGop,khoGop,khoQuyet,khoTinh}')();
  const envK = { KHO: d1Gia(), TEN_MIEN: MIEN };
  let nU = 0, nT = 0;
  const may = (ten, ves) => ({ ten, ds: [], p: new Map(), xoa: new Map(), meta: {}, ves: new Set(ves), uid: () => ten + '-' + (++nU) });
  const KY = 110574, KX = 111320 * Math.cos(19.8 * Math.PI / 180);
  const lan = (k, ve, dN, dE, x = {}) => ({ k, ve, veTen: 'Tuyến ' + ve, pid: k, lat: 19.8 + dN / KY, lon: 105.78 + dE / KX, acc: 3, t: 1765300000000 + (++nT), ...x });
  /* như KHO.ghi của app: cột đổi → _d (chờ đẩy); cột không còn mà đã lên kho chung → bia chờ đẩy xoá */
  const ghiM = (m, ids, bo = []) => {
    const by = new Map(m.ds.map((c) => [c.id, c]));
    for (const id of [...ids, ...bo]) {
      const c = by.get(id);
      if (c) c._d = (c._d | 0) + 1;
      else { const q = m.p.get(id); if (q) m.xoa.set(id, { id, _xoa: 1, _d: 1, _p: q[0], lat: q[1], lon: q[2], xaMa: q[3] }); }
    }
  };
  const nhan = (m, L) => { const r = T.khoGop(m.ds, L, { uid: m.uid }); for (const c of m.ds) { c.xa = 'Xã Thử'; c.xaMa = '15009'; } ghiM(m, r.ids, r.bo); return r; };
  const goiM = (m, env = envK) => async (duong, than) => {
    const r = await goi(env, duong, { body: than, email: m.ten + '@zp.vn' });
    const x = T.dongXet({ status: r.ma, json: r.o });
    if (!x.ok) throw Object.assign(new Error(x.loi), x);
    return x.o;
  };
  const chay = (m, o = {}) => T.dongChay(m, o.goi || goiM(m), { day: o.day !== false, xa: o.xa, may: (ve) => m.ves.has(ve), uid: m.uid });
  const tim = (m, k) => m.ds.find((c) => c.ds.some((l) => l.k === k));
  const sA = (m, k, kieu, moi) => { const c = tim(m, k); (c.sua || (c.sua = [])).push({ id: m.uid(), neo: '', kieu, cu: null, moi, t: 1765400000000 + (++nT) }); T.khoTinh(c); ghiM(m, [c.id]); return c; };
  const nKho = async () => (await goi(envK, 'trang-thai')).o;

  const A = may('A', ['vA']), B = may('B', ['vB']), P = may('P', ['vP']);
  nhan(A, [lan('a1', 'vA', 0, 0, { so: '1' }), lan('a2', 'vA', 0, 40, { so: '2' }), lan('a3', 'vA', 0, 80, { so: '3' })]);
  let k = await chay(A);
  kiem('app: máy tính A lần đầu đẩy 3 cột, kho chung 3 cột, A hết chờ đẩy, phiên đã có = 3', k.day === 3 && (await nKho()).n === 3
    && A.ds.every((c) => c._p && !c._d) && A.meta.dong.phien === 3, k);
  // B có kho riêng từ trước: đã nạp file bản vẽ của A (lần đo a2, nhãn vùng nạp), cột tự chấm sát a1 (1 m, khác bản vẽ), một cột xa
  nhan(B, [lan('a2', 'vA', 0, 40, { vung: 'f:A.json', so: '2' }), lan('b1', 'vB', 1, 0, { so: 'B1' }), lan('b2', 'vB', 0, 300, { so: 'B2' })]);
  k = await chay(B);
  const b1 = tim(B, 'b1');
  kiem('app: B lần đầu — cột trùng lần đo a2 nhập vào cột kho chung (một cột, giữ nhãn vùng trên máy B)', k.trung === 1
    && B.ds.filter((c) => c.ds.some((l) => l.k === 'a2')).length === 1 && tim(B, 'a2').id === tim(A, 'a2').id
    && tim(B, 'a2').ds[0].vung === 'f:A.json', k);
  kiem('app: B lần đầu — cột b1 sát a1 (1 m ≤ tổng ±) tự gộp theo vị trí, có lần sửa gop tu:dong (⚑ lùi được)', k.vt === 1 && b1 === tim(B, 'a1')
    && T.dongTuGop(b1) && b1.ds.length === 2, { vt: k.vt });
  kiem('app: B còn 4 cột, chỉ đẩy cột a1 (đổi) + b2 (mới) — a2 không đổi nội dung thì không đẩy; kho chung 4 cột', B.ds.length === 4 && k.day === 2
    && (await nKho()).n === 4, { n: B.ds.length, day: k.day });
  const du = (await goi(envK, 'doi?tu=0')).o.cot.find((c) => c.id === tim(A, 'a2').id);
  kiem('app: nhãn vùng nạp (vung) không lên kho chung; không có trường _ của máy', du && du.ds.every((l) => !('vung' in l)) && !('_d' in du) && du._p > 0, du);
  k = await chay(A);
  kiem('app: A kéo — cột a1 có b1 (⚑ tự gộp), cột b2 mới, 4 cột; A không phải đẩy gì', A.ds.length === 4 && T.dongTuGop(tim(A, 'a1'))
    && tim(A, 'b1') === tim(A, 'a1') && k.day === 0 && k.moi === 1 && k.capNhat === 1, k);

  // hai máy cùng sửa một cột giữa hai lần đồng bộ → gộp, không mất bên nào
  sA(A, 'a3', 'so', '33'); sA(B, 'a3', 'gc', 'Nghiêng');
  await chay(A); k = await chay(B);
  kiem('app: hai máy cùng sửa cột a3 — B kéo về gộp (số của A + ghi chú của B) rồi đẩy', k.gop === 1 && tim(B, 'a3').so === '33'
    && tim(B, 'a3').gc === 'Nghiêng' && k.day === 1, k);
  await chay(A);
  kiem('app: A kéo lại — cột a3 có cả số 33 lẫn ghi chú «Nghiêng» (2 lần sửa)', tim(A, 'a3').so === '33' && tim(A, 'a3').gc === 'Nghiêng'
    && tim(A, 'a3').sua.length === 2);

  // VƯỚNG thật: B đang đẩy thì A ghi xen cùng cột → B nhận vuong, gộp, đẩy lại vòng 2
  sA(B, 'a2', 'gc', 'B sửa'); sA(A, 'a2', 'so', 'A2');
  let xen = false;
  const gB = goiM(B);
  k = await chay(B, { goi: async (duong, than) => { if (than && !xen) { xen = true; await chay(A); } return gB(duong, than); } });
  kiem('app: vướng — A ghi xen lúc B đẩy → B nhận vuong, gộp, đẩy lại, hết chờ', xen && k.vuong === 1 && k.con === 0 && tim(B, 'a2').so === 'A2'
    && tim(B, 'a2').gc === 'B sửa' && !tim(B, 'a2')._d, k);
  await chay(A);
  kiem('app: A kéo lại sau vướng — cột a2 đủ hai lần sửa', tim(A, 'a2').so === 'A2' && tim(A, 'a2').gc === 'B sửa');

  // điện thoại: chỉ kéo theo xã, không đẩy; cột riêng (chấm tại máy) sát cột kho chung → gộp trên điện thoại, kho chung không đổi
  nhan(P, [lan('p1', 'vP', 0.5, 80.5, { so: 'P1' })]);
  const n0 = await nKho();
  k = await chay(P, { day: false, xa: ['15009'] });
  const n1 = await nKho();
  kiem('app: điện thoại kéo theo xã 15009 — đủ 4 cột, p1 gộp vào cột a3 trên máy, KHÔNG đẩy (phiên kho chung không đổi)', k.day === 0
    && P.ds.length === 4 && tim(P, 'p1') === tim(P, 'a3') && n1.phien === n0.phien && P.meta.dong.xa['15009'] === n0.phien && !P.meta.dong.phien, { k, n: P.ds.length });
  // máy tính quyết định ⚑ «Gộp»: b2 nhập vào a3 → bia b2 → điện thoại lọc theo xã vẫn nhận lệnh xoá
  { const a = tim(A, 'a3'), b = tim(A, 'b2'), q = T.khoQuyet(A.ds, a, b, 'gop', 1765500000000, A.uid); ghiM(A, q.ids, q.bo); }
  k = await chay(A);
  kiem('app: A gộp b2 vào a3 rồi đồng bộ — đẩy cột a3 + bia xoá b2, kho chung còn 3 cột', k.day === 2 && !A.xoa.size && (await nKho()).n === 3, k);
  k = await chay(P, { day: false, xa: ['15009'] });
  kiem('app: điện thoại kéo lại theo xã — b2 bị xoá, cột a3 có lần đo b2 + p1 của điện thoại', k.xoa === 1 && P.ds.length === 3
    && tim(P, 'b2') === tim(P, 'a3') && tim(P, 'p1') === tim(P, 'a3'), { k, n: P.ds.length });
  k = await chay(B);
  kiem('app: B kéo lại — b2 (cột B tự chấm) nằm trong a3, không mọc lại cột riêng, không đẩy gì', !k.day && B.ds.length === 3 && tim(B, 'b2') === tim(B, 'a3'), k);

  // đăng nhập hết hạn: máy chủ trả 401 → dongXet báo «mở lại app», cờ dn
  const r401 = await goi(envK, 'doi?tu=0', { email: null });
  const x401 = T.dongXet({ status: r401.ma, json: r401.o });
  kiem('app: chưa đăng nhập (401) → báo hết phiên, mở lại app để đăng nhập', !x401.ok && x401.dn === 1 && /đăng nhập/.test(x401.loi), x401);

  // kho chung tạo lại (D1 mới, rỗng): máy tính thấy phiên máy chủ nhỏ hơn → quên phiên cũ, đẩy lại cả kho
  const env6 = { KHO: d1Gia(), TEN_MIEN: MIEN };
  k = await T.dongChay(A, goiM(A, env6), { day: true, may: (ve) => A.ves.has(ve), uid: A.uid });
  kiem('app: kho chung mới (tạo lại D1) — A đẩy lại đủ ' + A.ds.length + ' cột', k.khoMoi === 1 && k.day === A.ds.length
    && (await goi(env6, 'trang-thai')).o.n === A.ds.length, k);
}

console.log('dong_bo: ' + dung + '/' + tong);
process.exitCode = dung === tong ? 0 : 1;
