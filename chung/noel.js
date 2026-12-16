/* Giao diện Giáng sinh cho các trang PKD02: tuyết rơi, dây đèn, lời chúc.
   Chỉ bật đến hết 31/12/2026 (giờ Việt Nam); từ 01/01/2027 tự tắt, trang trở lại như cũ.
   Chỉ trang trí màn hình, không ảnh hưởng báo giá, hợp đồng xuất ra. */
(function () {
  const HET_HAN = Date.UTC(2026, 11, 31, 17, 0, 0); // 01/01/2027 00:00 giờ Việt Nam
  if (Date.now() >= HET_HAN || typeof document === 'undefined') return;
  if (/[?&]noel=0/.test(location.search)) return;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const css = `
  .noel-lights{position:fixed;top:0;left:0;right:0;height:22px;z-index:950;pointer-events:none;display:flex;justify-content:space-around;overflow:hidden}
  .noel-lights::before{content:"";position:absolute;top:-10px;left:-2%;right:-2%;height:20px;border-bottom:2px solid #2f5d3a;border-radius:0 0 50% 50%/0 0 100% 100%}
  .noel-lights i{position:relative;top:7px;width:8px;height:12px;border-radius:50% 50% 45% 45%;background:var(--c);box-shadow:0 0 8px 2px var(--c);animation:noelBlink 1.8s ease-in-out infinite;animation-delay:var(--d)}
  .noel-lights i::before{content:"";position:absolute;top:-3px;left:2px;width:4px;height:4px;background:#3b3b3b;border-radius:1px}
  @keyframes noelBlink{0%,100%{opacity:1}50%{opacity:.35;box-shadow:none}}
  .noel-snow{position:fixed;inset:0;z-index:940;pointer-events:none}
  .noel-badge{position:fixed;left:14px;bottom:14px;z-index:930;display:flex;align-items:center;gap:8px;padding:8px 14px 8px 10px;border-radius:999px;
    background:linear-gradient(135deg,#b3122e,#e0344f);color:#fff;font:700 14px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 10px 26px -10px rgba(120,10,30,.7);cursor:pointer;user-select:none}
  .noel-badge svg{width:26px;height:26px;flex:none}
  .noel-badge.hide{display:none}
  @media(max-width:960px){.noel-badge{bottom:calc(150px + env(safe-area-inset-bottom));left:10px;font-size:12.5px;padding:6px 12px 6px 8px}.noel-badge svg{width:22px;height:22px}.noel-lights{height:18px}}
  @media print{.noel-lights,.noel-snow,.noel-badge{display:none!important}}
  @media(prefers-reduced-motion:reduce){.noel-lights i{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // dây đèn
  const lights = document.createElement('div'); lights.className = 'noel-lights'; lights.setAttribute('aria-hidden', 'true');
  const COLORS = ['#ff3b3b', '#ffd23b', '#3bd16f', '#3bb5ff', '#ff7ad9'];
  const n = Math.max(12, Math.min(40, Math.round(innerWidth / 48)));
  for (let k = 0; k < n; k++) { const i = document.createElement('i'); i.style.setProperty('--c', COLORS[k % COLORS.length]); i.style.setProperty('--d', (k % 5) * 0.35 + 's'); lights.appendChild(i); }
  document.body.appendChild(lights);

  // lời chúc (bấm để ẩn trong phiên làm việc)
  let hidden = false; try { hidden = sessionStorage.getItem('noelBadge') === '0'; } catch (e) {}
  const badge = document.createElement('div'); badge.className = 'noel-badge' + (hidden ? ' hide' : ''); badge.title = 'Bấm để ẩn';
  badge.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3l3 5h-2l4 6h-2.5l5 7H8.5l5-7H11l4-6h-2z" fill="#2fbf5b" stroke="#fff" stroke-width="1"/><rect x="14" y="21" width="4" height="5" rx="1" fill="#8b5a2b"/><circle cx="16" cy="3.5" r="2" fill="#ffd23b"/><circle cx="13" cy="12" r="1.2" fill="#ff3b3b"/><circle cx="19" cy="16" r="1.2" fill="#3bb5ff"/><circle cx="12" cy="19" r="1.2" fill="#ffd23b"/></svg><span>Giáng sinh an lành – PKD02</span>';
  badge.addEventListener('click', () => { badge.classList.add('hide'); try { sessionStorage.setItem('noelBadge', '0'); } catch (e) {} });
  document.body.appendChild(badge);

  if (reduce) return;
  // tuyết rơi: canvas nhẹ, dừng khi tab ẩn
  const cv = document.createElement('canvas'); cv.className = 'noel-snow'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  const ctx = cv.getContext('2d'); let W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), flakes = [];
  function size() {
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const want = Math.round(Math.min(90, W * H / 16000));
    while (flakes.length < want) flakes.push(mk(true)); flakes.length = want;
  }
  function mk(any) { return { x: Math.random() * W, y: any ? Math.random() * H : -10, r: 1 + Math.random() * 2.6, v: 0.35 + Math.random() * 0.9, w: Math.random() * Math.PI * 2, s: 0.4 + Math.random() * 0.8, a: 0.55 + Math.random() * 0.4 }; }
  size(); addEventListener('resize', size);
  let last = 0, run = true;
  function tick(t) {
    if (!run) return;
    const dt = Math.min(50, t - (last || t)) / 16.7; last = t;
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.v * dt; f.w += 0.02 * dt; f.x += Math.sin(f.w) * f.s * 0.5 * dt;
      if (f.y > H + 6) Object.assign(f, mk(false));
      ctx.globalAlpha = f.a; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      ctx.globalAlpha = f.a * 0.35; ctx.strokeStyle = '#9fc6d8'; ctx.lineWidth = 0.6; ctx.stroke();
    }
    requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) { last = 0; requestAnimationFrame(tick); } });
  requestAnimationFrame(tick);
})();
