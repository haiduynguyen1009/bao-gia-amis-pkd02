/* Service worker: cho cài như app và dùng được khi mất mạng.
   - Trang HTML và chung/*.js: lấy bản mới từ mạng trước, mất mạng thì dùng bản đã lưu.
   - Thư viện (bao-gia/lib), font/logo (bao-gia/assets), icon: lưu lâu dài, chỉ tải 1 lần.
     Nếu thay file trong lib/ hoặc assets/, tăng STATIC_V lên để máy nhân viên tải lại. */
const BUILD = '__BUILD__';
const STATIC_V = 'pkd02-static-v2';
const APP_V = 'pkd02-app-' + BUILD;
const FONT_V = 'pkd02-fonts-v1';

const APP_FILES = ['./', 'bao-gia/', 'hop-dong/', 'chung/du-lieu-amis.js', 'chung/tinh-gia-amis.js', 'chung/chot-phuong-an.js', 'chung/de-nghi-tt.js', 'chung/giao-dien.css', 'chung/gop-y.js', 'chung/xuat-sheet.js', 'manifest.webmanifest'];
const STATIC_FILES = [
  'bao-gia/lib/pdf-lib.min.js', 'bao-gia/lib/fontkit.umd.min.js', 'bao-gia/lib/pdf.min.js', 'bao-gia/lib/pdf.worker.min.js',
  'bao-gia/lib/jszip.min.js', 'bao-gia/lib/docx.umd.js',
  'bao-gia/assets/LiberationSerif-Regular.ttf', 'bao-gia/assets/LiberationSerif-Bold.ttf', 'bao-gia/assets/LiberationSerif-Italic.ttf',
  'bao-gia/assets/LiberationSerif-BoldItalic.ttf', 'bao-gia/assets/NotoSansSC-subset.ttf', 'bao-gia/assets/logo_misa.png', 'bao-gia/assets/logo_amis.png',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];
const isStatic = p => /\/(bao-gia\/(lib|assets)|icons)\//.test(p);

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const app = await caches.open(APP_V);
    await app.addAll(APP_FILES.map(u => new Request(u, { cache: 'reload' })));
    const st = await caches.open(STATIC_V);
    for (const u of STATIC_FILES) { if (!(await st.match(u))) { try { await st.add(new Request(u, { cache: 'reload' })); } catch (err) {} } }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keep = [APP_V, STATIC_V, FONT_V];
    for (const k of await caches.keys()) if (k.startsWith('pkd02-') && !keep.includes(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (isStatic(url.pathname)) {
      e.respondWith(caches.open(STATIC_V).then(async c => (await c.match(req, { ignoreSearch: true })) || fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; })));
      return;
    }
    e.respondWith((async () => {
      const c = await caches.open(APP_V);
      try { const r = await fetch(req, { cache: 'no-cache' }); if (r.ok) c.put(req, r.clone()); return r; }
      catch (err) { return (await c.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? c.match('./') : Response.error()); }
    })());
    return;
  }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONT_V).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
