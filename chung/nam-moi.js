/* Giao diện Năm mới 2027 cho các trang PKD02: pháo hoa, kim tuyến vàng rơi, dải đèn vàng đỏ,
   lời chúc hiện giữa màn hình vài giây khi mở trang (tự mờ, không chiếm chỗ).
   Chỉ bật đến hết 15/01/2027 (giờ Việt Nam), sau đó tự tắt, trang trở lại như cũ.
   Chỉ trang trí màn hình, không ảnh hưởng báo giá, hợp đồng xuất ra. Thêm ?namoi=0 vào link để tắt. */
(function () {
  const HET_HAN = Date.UTC(2027, 0, 15, 17, 0, 0); // 16/01/2027 00:00 giờ Việt Nam
  if (Date.now() >= HET_HAN || typeof document === 'undefined') return;
  if (/[?&]namoi=0/.test(location.search)) return;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = innerWidth <= 760;

  const css = `
  .nm-lights{position:fixed;top:0;left:0;right:0;height:20px;z-index:950;pointer-events:none;display:flex;justify-content:space-around;overflow:hidden}
  .nm-lights::before{content:"";position:absolute;top:-10px;left:-2%;right:-2%;height:20px;border-bottom:2px solid #c9a227;border-radius:0 0 50% 50%/0 0 100% 100%}
  .nm-lights i{position:relative;top:7px;width:8px;height:8px;border-radius:50%;background:var(--c);box-shadow:0 0 8px 2px var(--c);animation:nmBlink 1.6s ease-in-out infinite;animation-delay:var(--d)}
  @keyframes nmBlink{0%,100%{opacity:1}50%{opacity:.3;box-shadow:none}}
  .nm-sky{position:fixed;inset:0;z-index:940;pointer-events:none}
  .nm-wish{position:fixed;left:50%;top:38%;z-index:960;pointer-events:none;transform:translate(-50%,-50%) scale(.8);opacity:0;text-align:center;
    width:min(94vw,1100px);padding:22px 10px;border-radius:28px;background:radial-gradient(ellipse at center,rgba(8,12,40,.78) 0%,rgba(8,12,40,.55) 55%,rgba(8,12,40,0) 75%);
    font:800 clamp(30px,6vw,64px)/1.1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:.5px;animation:nmWish 4.2s ease-out forwards}
  .nm-wish b,.nm-wish small{display:block;background:linear-gradient(90deg,#ffe27a,#ffb627,#ff6b3d,#ffe27a);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:nmShine 2.4s linear infinite}
  .nm-wish b{font-weight:800;filter:drop-shadow(0 3px 10px rgba(0,0,0,.4))}
  .nm-wish small{margin-top:8px;font-size:.36em;font-weight:700;letter-spacing:3px}
  @keyframes nmWish{0%{opacity:0;transform:translate(-50%,-50%) scale(.8)}15%{opacity:1;transform:translate(-50%,-50%) scale(1)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-60%) scale(1.02)}}
  @keyframes nmShine{to{background-position:300% 0}}
  @media(max-width:960px){.nm-lights{height:16px}.nm-wish{font-size:clamp(30px,10vw,44px);top:34%}.nm-wish small{font-size:.42em;letter-spacing:2px}}
  @media print{.nm-lights,.nm-sky,.nm-wish{display:none!important}}
  @media(prefers-reduced-motion:reduce){.nm-lights i{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // dải đèn vàng đỏ
  const lights = document.createElement('div'); lights.className = 'nm-lights'; lights.setAttribute('aria-hidden', 'true');
  const LC = ['#ffd23b', '#ff3b3b', '#ffb627', '#ff7a45', '#fff1a8'];
  const n = Math.max(12, Math.min(40, Math.round(innerWidth / 48)));
  for (let k = 0; k < n; k++) { const i = document.createElement('i'); i.style.setProperty('--c', LC[k % LC.length]); i.style.setProperty('--d', (k % 5) * 0.3 + 's'); lights.appendChild(i); }
  document.body.appendChild(lights);

  // lời chúc: hiện 1 lần mỗi phiên, tự mờ sau ~4 giây
  let seen = false; try { seen = sessionStorage.getItem('nmWish') === '1'; sessionStorage.setItem('nmWish', '1'); } catch (e) {}
  if (!seen && !reduce) {
    const w = document.createElement('div'); w.className = 'nm-wish'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = '<b>Chúc mừng năm mới 2027</b><small>PKD02 · BỨT PHÁ DOANH SỐ</small>';
    document.body.appendChild(w); setTimeout(() => w.remove(), 4500);
  }
  if (reduce) return;

  // pháo hoa + kim tuyến (1 canvas, dừng khi ẩn tab)
  const cv = document.createElement('canvas'); cv.className = 'nm-sky'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  function size() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);

  const FC = ['#ffd23b', '#ff4d4d', '#ff9f1c', '#4dd4ff', '#b06bff', '#5dff8a', '#ffffff', '#ff6ec7'];
  const rockets = [], sparks = [], confetti = [];
  const MAX_SPARKS = mobile ? 220 : 520;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function launch() {
    const x = rnd(W * 0.12, W * 0.88);
    rockets.push({ x, y: H + 10, vx: rnd(-0.6, 0.6), vy: -rnd(H * 0.011, H * 0.0145) - 5, c: FC[(Math.random() * FC.length) | 0], ty: rnd(H * 0.12, H * 0.42) });
  }
  function burst(r) {
    const cnt = Math.min(mobile ? 45 : 80, MAX_SPARKS - sparks.length); if (cnt <= 0) return;
    const two = Math.random() < 0.4, c2 = FC[(Math.random() * FC.length) | 0];
    const ring = Math.random() < 0.3;
    for (let k = 0; k < cnt; k++) {
      const a = (k / cnt) * Math.PI * 2 + rnd(-0.05, 0.05), s = ring ? 3.4 : rnd(1, 4.2);
      sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, fade: rnd(0.011, 0.018), c: two && k % 2 ? c2 : r.c, px: r.x, py: r.y });
    }
  }
  const CC = ['#ffd23b', '#ffb627', '#fff1a8', '#ff6b3d', '#e8c25a'];
  const nConf = mobile ? 22 : 45;
  for (let k = 0; k < nConf; k++) confetti.push({ x: rnd(0, W), y: rnd(-H, H), w: rnd(4, 8), h: rnd(2, 4), vy: rnd(0.4, 1.1), sway: rnd(0, 6.28), rot: rnd(0, 6.28), vr: rnd(-0.05, 0.05), c: CC[k % CC.length] });

  let next = 0, opening = 4, last = performance.now();
  function frame(t) {
    const dt = Math.min(3, (t - last) / 16.7); last = t;
    ctx.clearRect(0, 0, W, H);
    if (t > next) { launch(); if (opening > 0) { opening--; next = t + 350; } else next = t + rnd(1800, 3800); }
    // tên lửa
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]; r.x += r.vx * dt; r.y += r.vy * dt; r.vy += 0.12 * dt;
      ctx.fillStyle = r.c; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(r.x, r.y, 2, 0, 6.283); ctx.fill();
      ctx.globalAlpha = 0.35; ctx.fillRect(r.x - 0.75, r.y, 1.5, 14);
      if (r.y <= r.ty || r.vy >= -0.5) { burst(r); rockets.splice(i, 1); }
    }
    // tia pháo
    ctx.lineCap = 'round';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]; p.px = p.x; p.py = p.y;
      p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.045 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.fade * dt;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = p.life; ctx.strokeStyle = p.c; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    // kim tuyến
    ctx.globalAlpha = 0.85;
    for (const f of confetti) {
      f.y += f.vy * dt; f.sway += 0.02 * dt; f.rot += f.vr * dt; f.x += Math.sin(f.sway) * 0.4;
      if (f.y > H + 10) { f.y = -10; f.x = rnd(0, W); }
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.scale(1, Math.cos(f.sway * 2)); ctx.fillStyle = f.c; ctx.fillRect(-f.w / 2, -f.h / 2, f.w, f.h); ctx.restore();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }
  let raf = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf); else { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
})();
