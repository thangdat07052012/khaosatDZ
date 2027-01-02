// Đổi PHIEN mỗi lần cập nhật app để máy tải bản mới.
const PHIEN = 'kstuyen-92';
// Bản 80: ma/dmvt.json = mã + tên vật tư theo Danh_muc_vat_tu_chung.xlsx (không giá) cho bảng Xà, Vật tư khác — cất sẵn để dùng không mạng.
const FILES = ['./', './index.html', './xlsx.full.min.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './xa/38.json', './ma/dmvt.json', './ma/hinh.js'];

// Bản 83 (S1-15): file phụ tải lỗi lúc cập nhật thì giữ bản của lần cập nhật trước (đánh dấu x-ban-cu), không để thiếu rồi ra vùng mất sóng
// mới biết hết xuất Excel / mã vật tư; lần mở app sau có mạng thì tải bù file thiếu và file còn mang dấu.
const tai = f => fetch(new Request(f, {cache: 'reload'})).then(r => {
  if (!r.ok) throw new Error(f + ' ' + r.status);
  if (!f.endsWith('/') && !f.endsWith('.html') && (r.headers.get('content-type') || '').includes('text/html')) throw new Error(f + ': máy chủ trả trang web, không phải file');
  return r;
});
const giuCu = (c, f) => f === './' ? null : caches.match(f).then(r => r && r.blob().then(b =>
  c.put(f, new Response(b, {headers: {'Content-Type': r.headers.get('content-type') || '', 'x-ban-cu': '1'}}))));
let dangBu = null;
const buDu = () => dangBu || (dangBu = caches.open(PHIEN).then(c => Promise.all(FILES.filter(f => f !== './' && f !== './index.html').map(f =>
  c.match(f).then(r => r && !r.headers.get('x-ban-cu') ? null : tai(f).then(m => c.put(f, m)).catch(() => {}))))).catch(() => {}).then(() => { dangBu = null; }));

// Bản 48: cất TỪNG file (một file phụ lỗi không làm hỏng cả lần cập nhật), hỏi thẳng máy chủ (không lấy bản HTTP cache cũ).
// Trang chính không cất được thì báo lỗi để máy giữ bản app cũ đang chạy tốt.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(PHIEN).then(c => Promise.all(FILES.map(f =>
    tai(f).then(r => c.put(f, r))
      .catch(err => { if (f === './index.html') throw err; console.warn('sw: bỏ qua', f, err); return giuCu(c, f); })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== PHIEN && !k.startsWith('kstuyen-3d-')).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Ảnh nền vệ tinh (máy chủ ngoài): để trình duyệt tự tải, không lưu vào bộ nhớ app.
  if (new URL(e.request.url).origin !== location.origin) return;
  // Kiểm bản quyền (sw.js?kq=…): luôn hỏi thẳng máy chủ, không trả bản đã lưu.
  if (new URL(e.request.url).searchParams.has('kq')) return;
  // Kho chung Maps tổng (/api/kho/…, bản 70): luôn hỏi thẳng máy chủ, không bao giờ trả bản đã lưu.
  if (new URL(e.request.url).pathname.includes('/api/')) return;
  // Bản 84: trang chọn vật tư 3D (chon3d/) mở trong khung riêng, KHÔNG phải trang chính — có trong kho kstuyen-3d-* thì dùng, thiếu thì hỏi máy chủ.
  // ?d3= là lượt app tải hình vào kho: đi thẳng máy chủ.
  if (new URL(e.request.url).searchParams.has('d3')) return;
  if (new URL(e.request.url).pathname.includes('/chon3d/')) {
    e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
    return;
  }
  // Trang chính: có mạng thì lấy bản mới, mất mạng thì dùng bản đã lưu. Bản 83 (S1-21): sóng yếu quá 3 giây cũng dùng bản đã lưu, bản mới tải tiếp ở nền.
  // cache:'no-cache' = hỏi lại máy chủ mỗi lần mở, không dùng bản HTTP cache 10 phút của GitHub Pages.
  if (e.request.mode === 'navigate') {
    let q; try { q = new Request(e.request, {cache: 'no-cache'}); } catch (_) { q = e.request; }
    const mang = fetch(q).then(r => {
      // Chỉ cất khi đúng trang app (có BAN_APP) — wifi quán / khách sạn trả trang đăng nhập 200 thì không cất nhầm (bản 48).
      if (r.ok && (r.headers.get('content-type') || '').includes('text/html')) {
        r.clone().text().then(t => { if (t.includes('const BAN_APP=')) return caches.open(PHIEN).then(c => c.put('./index.html', new Response(t, {headers: {'Content-Type': 'text/html; charset=utf-8'}}))); }).catch(() => {});
      }
      return r;
    });
    e.respondWith(Promise.race([mang, new Promise(ok => setTimeout(ok, 3000, null))]).catch(() => null)
      .then(r => r || caches.match('./index.html').then(l => l || mang)));
    e.waitUntil(mang.then(buDu, () => {}));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
