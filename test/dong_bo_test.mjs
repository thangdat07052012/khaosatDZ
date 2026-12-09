/* Bộ thử máy chủ đồng bộ Maps tổng (functions/api/kho/[[duong]].js) — D1 giả bằng SQLite thật (node:sqlite).
   Chạy (máy không cài Node: dùng Node trong VS Code):
     ELECTRON_RUN_AS_NODE=1 "<VS Code>/Code.exe" test/dong_bo_test.mjs
   In từng mục ĐÚNG / SAI, dòng cuối «dong_bo: x/y», mã thoát 1 khi có SAI. */
import { DatabaseSync } from 'node:sqlite';
import { onRequest } from '../functions/api/kho/[[duong]].js';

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

console.log('dong_bo: ' + dung + '/' + tong);
process.exitCode = dung === tong ? 0 : 1;
