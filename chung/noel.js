/* Giao diện Giáng sinh cho các trang PKD02: tuyết rơi, dây đèn, cây thông, người tuyết, ông già Noel, lời chúc.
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
  // 24/12/2026: anh Hải bỏ nút lời chúc vì chiếm chỗ trên điện thoại


  // cảnh Noel: cây thông, người tuyết, quà, ông già Noel cưỡi xe tuần lộc bay ngang
  const TREE = '<g><rect x="72" y="196" width="16" height="22" rx="2" fill="#7a4a24"/><path d="M80 40 L130 120 H108 L142 170 H116 L150 204 H10 L44 170 H18 L52 120 H30 Z" fill="#1f8f4a"/><path d="M80 40 L130 120 H108 L142 170 H116 L150 204 H80 Z" fill="#17763c"/><path d="M38 132 Q80 150 122 128" stroke="#ffd23b" stroke-width="3" fill="none"/><path d="M28 182 Q80 202 132 178" stroke="#ffd23b" stroke-width="3" fill="none"/><g class="nb"><circle cx="64" cy="108" r="5" fill="#ff3b3b"/><circle cx="98" cy="100" r="5" fill="#3bb5ff"/><circle cx="56" cy="160" r="6" fill="#ffd23b"/><circle cx="104" cy="150" r="6" fill="#ff7ad9"/><circle cx="84" cy="132" r="5" fill="#ffffff"/><circle cx="122" cy="188" r="6" fill="#ff3b3b"/><circle cx="40" cy="192" r="6" fill="#3bb5ff"/><circle cx="82" cy="176" r="5" fill="#ff3b3b"/></g></g>';
  const SNOWMAN = '<g><circle cx="270" cy="182" r="34" fill="#fff" stroke="#cfe3ec" stroke-width="2"/><circle cx="270" cy="128" r="24" fill="#fff" stroke="#cfe3ec" stroke-width="2"/><rect x="250" y="88" width="40" height="8" rx="2" fill="#222"/><rect x="257" y="66" width="26" height="26" rx="3" fill="#222"/><rect x="257" y="84" width="26" height="5" fill="#c8102e"/><circle cx="262" cy="124" r="2.6" fill="#222"/><circle cx="278" cy="124" r="2.6" fill="#222"/><path d="M270 130 l16 4 -16 3z" fill="#ff8a1f"/><path d="M261 139 q9 6 18 0" stroke="#222" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M248 148 q22 10 44 0 v9 q-22 9 -44 0z" fill="#c8102e"/><path d="M284 152 l10 26 h-9 l-6 -22z" fill="#c8102e"/><circle cx="270" cy="170" r="3" fill="#222"/><circle cx="270" cy="186" r="3" fill="#222"/><path d="M240 160 l-26 -20 M218 143 l-6 -8 M218 143 l-9 1" stroke="#7a4a24" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M300 160 l26 -18 M322 145 l6 -8 M322 145 l9 2" stroke="#7a4a24" stroke-width="3" stroke-linecap="round" fill="none"/></g>';
  const GIFTS = '<g><rect x="150" y="190" width="34" height="28" rx="3" fill="#c8102e"/><rect x="163" y="190" width="8" height="28" fill="#ffd23b"/><rect x="150" y="200" width="34" height="7" fill="#ffd23b"/><path d="M167 190 q-12 -14 -14 -2 q2 4 14 2 q12 -14 14 -2 q-2 4 -14 2" fill="#ffd23b"/><rect x="190" y="198" width="28" height="20" rx="3" fill="#2a7de1"/><rect x="200" y="198" width="7" height="20" fill="#fff"/><rect x="190" y="205" width="28" height="6" fill="#fff"/></g>';
  const GROUND = '<ellipse cx="180" cy="226" rx="176" ry="22" fill="#eaf5fa"/><ellipse cx="180" cy="220" rx="168" ry="18" fill="#ffffff"/><ellipse cx="110" cy="214" rx="60" ry="9" fill="#ffffff"/><ellipse cx="260" cy="214" rx="70" ry="10" fill="#ffffff"/>';
  const SANTA = '<svg viewBox="0 0 260 80" aria-hidden="true"><g fill="#7a4a24"><path d="M14 44 q10 -8 26 -4 l10 -10 4 3 -8 10 q8 4 8 12 l-6 14 h-4 l3 -12 q-12 4 -22 0 l-6 12 h-4 l4 -14 q-8 -2 -5 -11z"/><path d="M40 30 l-4 -10 M44 29 l2 -10 M40 22 l-6 -4 M45 21 l5 -5" stroke="#7a4a24" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M74 44 q10 -8 26 -4 l10 -10 4 3 -8 10 q8 4 8 12 l-6 14 h-4 l3 -12 q-12 4 -22 0 l-6 12 h-4 l4 -14 q-8 -2 -5 -11z"/><path d="M100 30 l-4 -10 M104 29 l2 -10 M100 22 l-6 -4 M105 21 l5 -5" stroke="#7a4a24" stroke-width="2.2" stroke-linecap="round" fill="none"/></g><circle cx="113" cy="34" r="3" fill="#ff3b3b"/><path d="M52 50 L76 50 M112 48 L150 52" stroke="#d9b45a" stroke-width="1.6" fill="none"/><path d="M146 40 h70 q14 0 16 -14 l6 2 q-2 26 -22 28 h-62 q-10 0 -12 -10z" fill="#c8102e"/><path d="M140 66 h86 q10 0 14 -8" stroke="#d9b45a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M152 58 l-4 8 M214 58 l4 8" stroke="#d9b45a" stroke-width="3"/><circle cx="186" cy="20" r="9" fill="#f6c9a8"/><path d="M176 18 q10 -16 22 -2 l6 -6 2 4 -6 4z" fill="#c8102e"/><circle cx="206" cy="12" r="3" fill="#fff"/><path d="M176 18 h22" stroke="#fff" stroke-width="3"/><path d="M178 22 q8 16 16 0 q-2 10 -8 12 q-6 -2 -8 -12z" fill="#fff"/><rect x="176" y="30" width="22" height="14" rx="4" fill="#c8102e"/><rect x="152" y="30" width="20" height="12" rx="2" fill="#2a7de1"/><rect x="160" y="30" width="4" height="12" fill="#ffd23b"/></svg>';
  const sceneCss = document.createElement('style');
  sceneCss.textContent = `.noel-scene{position:absolute;z-index:5;pointer-events:none;perspective:900px}
  .noel-scene .n3d{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .25s ease-out;animation:noelSway 9s ease-in-out infinite}
  .noel-scene .ly{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 10px 12px rgba(0,0,0,.28))}
  @keyframes noelSway{0%,100%{transform:rotateY(-8deg)}50%{transform:rotateY(8deg)}}
  .noel-scene .star3d{position:absolute;width:13%;aspect-ratio:1;left:15.7%;top:5.5%;transform:translateZ(14px);filter:drop-shadow(0 0 10px #ffd23b)}
  .noel-scene .star3d svg{width:100%;height:100%;animation:noelSpin 4s linear infinite}
  @keyframes noelSpin{to{transform:rotateY(360deg)}}
  .noel-scene .nb circle{animation:noelBlink 1.6s ease-in-out infinite}.noel-scene .nb circle:nth-child(2n){animation-delay:.8s}
  .noel-santa{position:fixed;z-index:945;pointer-events:none;width:230px;top:70px;left:-260px;animation:noelFly 26s linear infinite;animation-delay:3s}
  @keyframes noelFly{0%{transform:translate(0,30px) scale(.45);opacity:.6}12%{transform:translate(calc(50vw + 130px),-10px) scale(1.15);opacity:1}24%{transform:translate(calc(100vw + 280px),40px) scale(.5);opacity:.7}100%{transform:translate(calc(100vw + 280px),40px) scale(.5);opacity:0}}
  .noel-santa{transform-origin:center;filter:drop-shadow(0 12px 10px rgba(0,0,0,.35))}
  @media(max-width:760px){.noel-scene{display:none}.noel-santa{width:150px;top:64px}}
  @media print{.noel-scene,.noel-santa{display:none!important}}`;
  document.head.appendChild(sceneCss);
  const path = location.pathname;
  const cfg = /\/bao-gia\//.test(path) ? { top: 96, right: 70, h: 270 } : /\/hop-dong\//.test(path) ? { top: 150, right: 360, h: 108 } : { top: 120, right: 70, h: 250 };
  const sc = document.createElement('div'); sc.className = 'noel-scene'; sc.setAttribute('aria-hidden', 'true');
  sc.style.cssText = 'top:' + cfg.top + 'px;right:' + cfg.right + 'px;height:' + cfg.h + 'px;width:' + Math.round(cfg.h * 360 / 260) + 'px';
  const L = (g, z) => '<svg class="ly" viewBox="0 0 360 260" style="transform:translateZ(' + z + 'px)">' + g + '</svg>';
  sc.innerHTML = '<div class="n3d">' + L(GROUND, -30) + L(TREE, 10) + L(SNOWMAN, 40) + L(GIFTS, 80) +
    '<div class="star3d"><svg viewBox="0 0 24 24"><path d="M12 1l3.1 6.6 7.2.8-5.4 4.9 1.5 7.1L12 16.8 5.6 20.4l1.5-7.1L1.7 8.4l7.2-.8z" fill="#ffd23b" stroke="#fff3b0" stroke-width=".8"/></svg></div></div>';
  // nghiêng cảnh 3D theo chuột
  const n3d = sc.querySelector('.n3d'); let tilt = null;
  const setTilt = (rx, ry) => { if (tilt) return; tilt = requestAnimationFrame(() => { tilt = null; n3d.style.animation = 'none'; n3d.style.transform = 'rotateX(' + rx.toFixed(1) + 'deg) rotateY(' + ry.toFixed(1) + 'deg)'; }); };
  if (!reduce) addEventListener('pointermove', e => setTilt((0.5 - e.clientY / innerHeight) * 14, (e.clientX / innerWidth - 0.5) * 30), { passive: true });
  document.body.appendChild(sc);
  if (!reduce) { const sa = document.createElement('div'); sa.className = 'noel-santa'; sa.innerHTML = SANTA; document.body.appendChild(sa); }
  if (reduce) return;
  // tuyết rơi: canvas nhẹ, dừng khi tab ẩn
  const cv = document.createElement('canvas'); cv.className = 'noel-snow'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  const ctx = cv.getContext('2d'); let W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), flakes = [];
  function size() {
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const want = Math.round(Math.min(90, W * H / 16000));
    while (flakes.length < want) flakes.push(mk(true)); flakes.length = want;
  }
  function mk(any) { const z = Math.pow(Math.random(), 1.6) * 0.85 + 0.15; /* độ sâu: 0.15 xa, 1 gần */ return { x: Math.random() * W, y: any ? Math.random() * H : -10, z, r: 0.6 + z * 3.4, v: 0.25 + z * 1.3, w: Math.random() * Math.PI * 2, s: 0.4 + Math.random() * 0.8, a: 0.35 + z * 0.6 }; }
  let px = 0, py = 0, tx = 0, ty = 0; addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
  size(); addEventListener('resize', size);
  let last = 0, run = true;
  function tick(t) {
    if (!run) return;
    const dt = Math.min(50, t - (last || t)) / 16.7; last = t;
    ctx.clearRect(0, 0, W, H); px += (tx - px) * 0.05; py += (ty - py) * 0.05;
    for (const f of flakes) {
      f.y += f.v * dt; f.w += 0.02 * dt; f.x += Math.sin(f.w) * f.s * 0.5 * dt;
      if (f.y > H + 6) Object.assign(f, mk(false));
      const dx = f.x - px * f.z * 40, dy = f.y - py * f.z * 20; // thị sai: bông gần dịch nhiều hơn
      ctx.globalAlpha = f.a; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(dx, dy, f.r, 0, 6.283); ctx.fill();
      if (f.z > 0.8) { ctx.globalAlpha = f.a * 0.22; ctx.beginPath(); ctx.arc(dx, dy, f.r * 2.3, 0, 6.283); ctx.fill(); }
      ctx.globalAlpha = f.a * 0.35; ctx.strokeStyle = '#9fc6d8'; ctx.lineWidth = 0.6; ctx.stroke();
    }
    requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) { last = 0; requestAnimationFrame(tick); } });
  requestAnimationFrame(tick);
})();
