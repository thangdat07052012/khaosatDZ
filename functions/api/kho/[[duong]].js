/* ĐỒNG BỘ MAPS TỔNG (bản 70) — Cloudflare Pages Function, dữ liệu ở D1 (gắn tên biến KHO).
   · Máy tính ghi (POST /api/kho/ghi), mọi máy đọc (GET /api/kho/doi). Mỗi cột một dòng; số PHIÊN tăng dần cả kho
     → máy chỉ tải phần đổi kể từ phiên đã thấy (?tu=), lọc theo xã (?xa=) hoặc khung (?hop=).
   · Ghi có điều kiện: mỗi cột gửi kèm goc = phiên máy đã thấy của cột đó. Máy khác đã ghi sau goc → cột đó «vuong»,
     trả bản trên máy chủ để máy gộp (gộp lần đo / lần sửa) rồi ghi lại. Cả lần ghi là MỘT giao dịch D1.
   · Bản trước mỗi lần ghi đè cất ở bảng cu (GET /api/kho/cu?id=) — khôi phục được, không mất sửa tay.
   · Chỉ nhận ở tên miền sau cổng Cloudflare Access (TEN_MIEN, mặc định 2 tên dưới); biết ai ghi qua email Access.
     NGUOI_GHI (tuỳ chọn, «a@x,b@y») = chỉ những tài khoản này được ghi, còn lại chỉ xem.
   Bảng tạo tự động ở lần gọi đầu. Không có ảnh — ảnh cột để bước sau (R2). */
const MIEN_MAC_DINH = ['khaosatdz.pages.dev', 'nang-cap.khaosatdz.pages.dev'];
const GIOI_DOI = 2000;          // số cột tối đa mỗi lần tải; còn nữa thì trả tiep
const GIOI_GHI = 300;           // số cột tối đa mỗi lần ghi (gói miễn phí: ~10 ms CPU mỗi yêu cầu → máy chia lô)
const GIOI_BYTE = 1800000;      // D1: một chuỗi tham số ≤ 2 000 000 byte

const TAO = [
  `CREATE TABLE IF NOT EXISTS cot(id TEXT PRIMARY KEY, xa TEXT, lat REAL, lon REAL, phien INTEGER NOT NULL,
     xoa INTEGER NOT NULL DEFAULT 0, t INTEGER, ai TEXT, du TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS cot_phien ON cot(phien)`,
  `CREATE INDEX IF NOT EXISTS cot_xa ON cot(xa, phien)`,
  `CREATE TABLE IF NOT EXISTS cu(id TEXT NOT NULL, phien INTEGER NOT NULL, t INTEGER, ai TEXT, xoa INTEGER, du TEXT,
     PRIMARY KEY(id, phien))`,
  `CREATE TABLE IF NOT EXISTS so(k TEXT PRIMARY KEY, v INTEGER NOT NULL)`,
  `INSERT INTO so(k, v) VALUES('phien', 0) ON CONFLICT(k) DO NOTHING`,
];
const SO_PHIEN = `SELECT v AS phien FROM so WHERE k = 'phien'`;
const J = (f) => `json_extract(j.value, '$.${f}')`;
/* ?1 = mảng JSON [{id, goc, xa, lat, lon, xoa, du}], ?2 = số cột N, ?3 = giờ, ?4 = ai.
   Phiên cột thứ i = (phiên kho sau khi cộng N) − N + i + 1 → mỗi cột một số riêng, tăng dần. */
const GHI = [
  `UPDATE so SET v = v + ?2 WHERE k = 'phien'`,
  `INSERT OR IGNORE INTO cu(id, phien, t, ai, xoa, du)
     SELECT c.id, c.phien, c.t, c.ai, c.xoa, c.du FROM json_each(?1) j JOIN cot c ON c.id = ${J('id')}
     WHERE c.phien <= ${J('goc')}`,
  `INSERT INTO cot(id, xa, lat, lon, phien, xoa, t, ai, du)
     SELECT ${J('id')}, ${J('xa')}, ${J('lat')}, ${J('lon')}, (SELECT v FROM so WHERE k = 'phien') - ?2 + j.key + 1,
            ${J('xoa')}, ?3, ?4, ${J('du')}
     FROM json_each(?1) j LEFT JOIN cot c ON c.id = ${J('id')}
     WHERE c.id IS NULL OR c.phien <= ${J('goc')}
     ON CONFLICT(id) DO UPDATE SET xa = excluded.xa, lat = excluded.lat, lon = excluded.lon, phien = excluded.phien,
       xoa = excluded.xoa, t = excluded.t, ai = excluded.ai, du = excluded.du`,
  `SELECT c.id, c.phien, c.xoa, c.du FROM json_each(?1) j JOIN cot c ON c.id = ${J('id')}
     WHERE c.phien <> (SELECT v FROM so WHERE k = 'phien') - ?2 + j.key + 1`,
  SO_PHIEN,
];

const daTao = new WeakSet();
async function tao(db) {
  if (daTao.has(db)) return;
  await db.batch(TAO.map((s) => db.prepare(s)));
  daTao.add(db);
}

function tra(ma, o) {
  return new Response(JSON.stringify(o), {
    status: ma,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
const loi = (ma, s) => tra(ma, { ok: false, loi: s });

/* email người dùng: header Access, không có thì đọc phần thân JWT Access (header hoặc cookie CF_Authorization).
   Không kiểm chữ ký: tên miền đã bị giới hạn vào miền sau cổng Access nên JWT do Access cấp. */
function emailTu(request) {
  const h = request.headers.get('Cf-Access-Authenticated-User-Email');
  if (h) return h.trim().toLowerCase();
  let jwt = request.headers.get('Cf-Access-Jwt-Assertion') || '';
  if (!jwt) {
    const m = /(?:^|;\s*)CF_Authorization=([^;]+)/.exec(request.headers.get('Cookie') || '');
    if (m) jwt = m[1];
  }
  const p = jwt.split('.')[1];
  if (!p) return '';
  try {
    const s = atob(p.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((p.length + 3) % 4));
    const o = JSON.parse(decodeURIComponent(escape(s)));
    return String(o.email || '').trim().toLowerCase();
  } catch (_) {
    return '';
  }
}
const dsChu = (s) => String(s || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);

function kiemQuyen(request, env, ghi) {
  const mien = env.TEN_MIEN ? dsChu(env.TEN_MIEN) : MIEN_MAC_DINH;
  if (!mien.includes(new URL(request.url).hostname.toLowerCase())) return { ma: 403, loi: 'Tên miền này không dùng kho chung' };
  const ai = emailTu(request);
  if (!ai) return { ma: 401, loi: 'Chưa đăng nhập (Cloudflare Access) — mở lại app để đăng nhập' };
  if (ghi && env.NGUOI_GHI && !dsChu(env.NGUOI_GHI).includes(ai)) return { ma: 403, loi: 'Tài khoản ' + ai + ' chỉ được xem Maps tổng' };
  return { ai };
}

const soNguyen = (v, md) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 ? n : md;
};
const soThuc = (v) => (typeof v === 'number' && isFinite(v) ? v : null);
const docCot = (r) => {
  const c = JSON.parse(r.du);
  c._p = r.phien;
  if (r.xoa) c._xoa = 1;
  return c;
};

async function trangThai(db) {
  const [p, xa, n] = await db.batch([
    db.prepare(SO_PHIEN),
    db.prepare(`SELECT xa, COUNT(*) AS n, MAX(phien) AS phien FROM cot WHERE xoa = 0 GROUP BY xa ORDER BY xa`),
    db.prepare(`SELECT COUNT(*) AS n FROM cot WHERE xoa = 0`),
  ]);
  return tra(200, { ok: true, phien: p.results[0].phien, n: n.results[0].n, xa: xa.results });
}

async function doi(db, url) {
  const q = url.searchParams, tu = soNguyen(q.get('tu'), 0);
  const gioi = Math.min(soNguyen(q.get('gioi'), GIOI_DOI) || GIOI_DOI, GIOI_DOI);
  const dk = ['phien > ?'], ts = [tu];
  const xa = dsChu(q.get('xa'));
  if (xa.length) {
    dk.push('xa IN (SELECT value FROM json_each(?))');
    ts.push(JSON.stringify(xa));
  }
  if (q.get('hop')) {
    const h = q.get('hop').split(',').map(Number);
    if (h.length !== 4 || h.some((x) => !isFinite(x))) return loi(400, 'hop phải là «Nam,Tây,Bắc,Đông»');
    dk.push('lat BETWEEN ? AND ? AND lon BETWEEN ? AND ?');
    ts.push(Math.min(h[0], h[2]), Math.max(h[0], h[2]), Math.min(h[1], h[3]), Math.max(h[1], h[3]));
  }
  ts.push(gioi + 1);
  const [p, rs] = await db.batch([
    db.prepare(SO_PHIEN),
    db.prepare(`SELECT id, phien, xoa, du FROM cot WHERE ${dk.join(' AND ')} ORDER BY phien LIMIT ?`).bind(...ts),
  ]);
  const ds = rs.results, con = ds.length > gioi;
  if (con) ds.length = gioi;
  /* ghép chuỗi thẳng từ du (JSON gọn do SQLite trả) — không JSON.parse / stringify từng cột cho nhẹ CPU */
  const cot = ds.map((r) => (r.du.length > 2 ? r.du.slice(0, -1) + ',' : '{') + '"_p":' + r.phien + (r.xoa ? ',"_xoa":1}' : '}'));
  const dau = { ok: true, phien: p.results[0].phien, tiep: con ? ds[ds.length - 1].phien : null };
  return new Response(JSON.stringify(dau).slice(0, -1) + ',"cot":[' + cot.join(',') + ']}', {
    status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function ghi(db, request, ai) {
  let o;
  try {
    o = JSON.parse(await request.text());
  } catch (_) {
    return loi(400, 'Thân yêu cầu không phải JSON');
  }
  const ds = o && Array.isArray(o.cot) ? o.cot : null;
  if (!ds || !ds.length) return loi(400, 'Không có cột nào để ghi');
  if (ds.length > GIOI_GHI) return loi(413, 'Mỗi lần ghi tối đa ' + GIOI_GHI + ' cột — chia nhỏ');
  const thay = new Set(), goi = [];
  for (const c of ds) {
    const id = c && typeof c.id === 'string' ? c.id : '';
    if (!id || id.length > 100) return loi(400, 'Cột thiếu id hoặc id quá dài');
    if (thay.has(id)) return loi(400, 'Trùng id trong một lần ghi: ' + id);
    thay.add(id);
    const du = c.du;
    if (!du || typeof du !== 'object' || Array.isArray(du)) return loi(400, 'Cột ' + id + ' thiếu nội dung (du)');
    if (du.id !== id) return loi(400, 'Cột ' + id + ': du.id khác id');
    goi.push({
      id, goc: soNguyen(c.goc, 0), xoa: c.xoa ? 1 : 0, du,
      xa: typeof du.xaMa === 'string' || typeof du.xaMa === 'number' ? String(du.xaMa) : null,
      lat: soThuc(du.lat), lon: soThuc(du.lon),
    });
  }
  const chuoi = JSON.stringify(goi);
  if (new TextEncoder().encode(chuoi).length > GIOI_BYTE) return loi(413, 'Gói ghi quá lớn — chia nhỏ');
  const N = goi.length, t = Date.now();
  const kq = await db.batch(GHI.map((s) => db.prepare(s).bind(...ts(s))));
  function ts(s) {   // chỉ truyền tham số câu lệnh có dùng (D1 báo lỗi khi thừa tham số)
    const a = [];
    for (const [i, v] of [[1, chuoi], [2, N], [3, t], [4, ai]]) if (s.includes('?' + i)) a[i - 1] = v;
    return a.length ? Array.from(a, (v) => (v === undefined ? null : v)) : [];
  }
  const vuong = kq[3].results.map(docCot), top = kq[4].results[0].phien;
  const bi = new Set(vuong.map((c) => c.id));
  const da = goi.map((c, i) => ({ id: c.id, _p: top - N + i + 1 })).filter((c) => !bi.has(c.id));
  return tra(200, { ok: true, phien: top, ghi: da, vuong });
}

async function banCu(db, url) {
  const id = url.searchParams.get('id') || '';
  if (!id) return loi(400, 'Thiếu id');
  const rs = await db.prepare(`SELECT phien, t, ai, xoa, du FROM cu WHERE id = ? ORDER BY phien DESC LIMIT 20`).bind(id).all();
  return tra(200, { ok: true, id, ban: rs.results.map((r) => ({ phien: r.phien, t: r.t, ai: r.ai, xoa: r.xoa, du: JSON.parse(r.du) })) });
}

export async function onRequest(context) {
  const { request, env } = context;
  try {
    const url = new URL(request.url);
    const duong = Array.isArray(context.params && context.params.duong)
      ? context.params.duong.join('/')
      : url.pathname.replace(/^\/api\/kho\/?/, '').replace(/\/$/, '');
    const viec = duong || 'trang-thai', laGhi = viec === 'ghi';
    const q = kiemQuyen(request, env, laGhi);
    if (q.ma) return loi(q.ma, q.loi);
    if (!env.KHO) return loi(503, 'Chưa gắn cơ sở dữ liệu kho chung (D1, tên biến KHO) cho bản này');
    const can = laGhi ? 'POST' : 'GET';
    if (request.method !== can) return loi(405, viec + ' chỉ nhận ' + can);
    const db = env.KHO;
    await tao(db);
    if (viec === 'trang-thai') return await trangThai(db);
    if (viec === 'doi') return await doi(db, url);
    if (viec === 'ghi') return await ghi(db, request, q.ai);
    if (viec === 'cu') return await banCu(db, url);
    return loi(404, 'Không có lệnh ' + viec);
  } catch (e) {
    return loi(500, 'Lỗi máy chủ kho chung: ' + ((e && e.message) || e));
  }
}
