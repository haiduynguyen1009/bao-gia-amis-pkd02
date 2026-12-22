/* Công thức tính giá + dựng PDF báo giá. Dùng chung cho /bao-gia/ và /hop-dong/. */
/* Dựng file PDF báo giá theo bố cục mẫu MISA bằng pdf-lib.
   buildQuote(PDFLib, fontkit, assets, data, opts) -> Uint8Array
   assets: {reg,bold,ital,boldItal,logoMisa,logoAmis} (Uint8Array)
   opts: {pkg, name, tt, terms:[3,5,7], meinvoice:[ids], inbot:[ids], cks:[ids]} */
(function (root) {
const W = 595.28, H = 841.89, L = 18, R = 577.3, BOTTOM = 812, TOP = 79.5;
const COLS = [L, 249.4, 399.2, 453.8, 518.7, R];
const GRAY = '#efefef', BAND = '#c9daf8', TITLE_BG = '#f3f3f3', YEL = '#fff2cc';
// Kiểu trình bày PDF. 'goc' = mẫu MISA hiện hành. Các kiểu khác chỉ đổi màu, khung, đầu/cuối trang; số liệu giữ nguyên.
// Kiểu đang dùng cho PDF (anh Hải duyệt Mẫu 1 ngày 03/12/2026). Muốn quay về mẫu cũ: đổi thành 'goc'.
const QUOTE_THEME_MAC_DINH = 'chuan';
const QUOTE_THEMES = {
  goc: { label: 'Mẫu gốc', title: 'box', band: 'fill', bandFill: BAND, bandText: null, thFill: GRAY, thText: null, thRule: null,
    grid: 'full', border: '#000000', bw: 0.5, totalFill: YEL, totalText: '#ff0000', ink: null, cmap: {}, headRule: null, footer: false, top: TOP, bottom: BOTTOM },
  chuan: { label: 'Chuẩn mực MISA', title: 'left', band: 'fill', bandFill: '#142057', bandText: '#ffffff', thFill: '#eef3fe', thText: '#142057', thRule: null,
    grid: 'full', border: '#c3cddf', bw: 0.6, totalFill: '#fff6db', totalText: '#d92d20', ink: '#181d27', cmap: { '#1c4587': '#245fdf', '#ff0000': '#d92d20' },
    accent: '#245fdf', titleColor: '#142057', headRule: ['#245fdf'], footer: true, top: 92, bottom: 808 },
  navy: { label: 'Navy nổi bật', title: 'banner', band: 'fill', bandFill: '#245fdf', bandText: '#ffffff', thFill: '#1b2559', thText: '#ffffff', thRule: null,
    grid: 'rows', border: '#d5dcea', bw: 0.6, totalFill: '#eef3fe', totalText: '#1b4cc0', ink: '#181d27', cmap: { '#1c4587': '#245fdf', '#ff0000': '#e5402f' },
    accent: '#245fdf', titleColor: '#ffffff', headRule: ['#00c2e0', '#245fdf'], footer: true, top: 92, bottom: 800 },
  toigian: { label: 'Tối giản thanh lịch', title: 'minimal', band: 'rule', bandFill: null, bandText: '#142057', thFill: null, thText: '#535862', thRule: '#142057',
    grid: 'rows', border: '#e4e7ec', bw: 0.6, totalFill: '#fbf7ee', totalText: '#b42318', ink: '#1f2430', cmap: { '#1c4587': '#1f4fb8', '#ff0000': '#b42318' },
    accent: '#1f4fb8', titleColor: '#142057', headRule: ['#d0d5dd'], footer: true, top: 92, bottom: 800 }
};

function hex(PDFLib, h) { h = (h || '#000000').replace('#', ''); return PDFLib.rgb(parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255); }

function parseRuns(s, base) {
  base = base || {};
  const out = []; const re = /\[([BIU]*)(#[0-9a-fA-F]{6})?\|([^\]]*)\]/g; let last = 0, m;
  const plain = t => out.push({ t, b: !!base.b, i: !!base.i, u: !!base.u, c: base.c });
  while ((m = re.exec(s))) {
    if (m.index > last) plain(s.slice(last, m.index));
    out.push({ t: m[3], b: base.b || m[1].includes('B'), i: base.i || m[1].includes('I'), u: m[1].includes('U'), c: m[2] || base.c });
    last = re.lastIndex;
  }
  if (last < s.length) plain(s.slice(last));
  const res = [];
  for (const r of out) for (const part of (r.t.match(CJK_SEG) || [''])) res.push(Object.assign({}, r, { t: part, cjk: CJK.test(part) }));
  return res;
}
const CJK = /[\u2E80-\u9FFF\u3000-\u303F\uFF00-\uFFEF]/;
const CJK_SEG = /[\u2E80-\u9FFF\u3000-\u303F\uFF00-\uFFEF]+|[^\u2E80-\u9FFF\u3000-\u303F\uFF00-\uFFEF]+/g;
const CJK_TOK = /\s+|[\u2E80-\u9FFF\u3000-\u303F\uFF00-\uFFEF]|[^\s\u2E80-\u9FFF\u3000-\u303F\uFF00-\uFFEF]+/g;


// Công thức giá phần mềm (theo anh Hải, 03/12/2026), tính trên giá gốc:
//  giá gốc 1 năm = giá gói 3 người dùng + số người mua thêm × giá 1 người dùng
//  năm 1 đúng giá, từ năm thứ 2 giảm 10%; mua từ 3 năm giảm thêm trên tổng: DN thường 15%, DN mới thành lập 20%
function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function calcSoftware(pk, years, users, newco) {
  const annual = pk.annual + Math.max(0, users - 3) * pk.extraUser;
  const list = annual * years;
  let after = annual + annual * 0.9 * (years - 1);
  if (years >= 3 && !pk.sme) after = after * (newco ? 0.8 : 0.85); // SME 2026: chỉ giảm 10% từ năm thứ 2
  const total = Math.round(after);
  return { annual, list, total, disc: list - total, pm: Math.round(total / (years * 12)),
    price: fmt(list), discS: fmt(list - total), totalS: fmt(total), pmS: fmt(Math.round(total / (years * 12))) };
}
// Hóa đơn đầu ra (meInvoice) / đầu vào (Inbot): đơn giá = giá gói + phí dịch vụ 500.000/năm × số năm; giảm theo % trên đơn giá
function calcAddon(ad, it, years, discPct, qty) {
  const q = Math.max(1, Math.round(qty || 1)); // số lượng gói (Inbot): giá gói × số gói, phí duy trì vẫn tính 1 lần theo năm
  const price = ad.perYear ? it.annual * years : it.pkg * q + ad.fee * years; const total = Math.round(price * (1 - discPct / 100));
  return { price, total, disc: price - total, priceS: fmt(price), totalS: fmt(total), discS: fmt(price - total) };
}
// AMIS BHXH / Thuế TNCN: giá năm = 240.000 (30 nhân sự) + mỗi 10 nhân sự thêm 80.000; năm 1 đúng giá, từ năm 2 giảm 10%
function calcHR(ad, staff, years) {
  const extra = Math.max(0, Math.ceil((staff - ad.baseStaff) / ad.extraBlock));
  const annual = ad.base + extra * ad.extraPrice; const price = annual * years;
  const total = Math.round(annual + annual * 0.9 * (years - 1));
  return { annual, extra, staffBilled: ad.baseStaff + extra * ad.extraBlock, price, total, disc: price - total, priceS: fmt(price), totalS: fmt(total), discS: fmt(price - total) };
}
root.calcHR = calcHR;
// meInvoice đầu ra (chính sách 08/12/2026): đơn giá = giá gói + phí duy trì 500.000/năm × số năm.
// Phí duy trì giảm 10% (mua 3-4 năm) / 30% (từ 5 năm); gói ≤ 10.000 HĐ mua 1 tặng 1; gói ≥ 20.000 HĐ giảm 30% phí gói. Áp dụng đồng thời.
// kem = mua kèm phần mềm kế toán: chỉ tính giá gói hóa đơn (không phí duy trì), ưu đãi duy nhất là mua 1 tặng 1 (gói ≤ 10.000 HĐ)
// big = ưu đãi gói từ 20.000 HĐ do nhân viên chọn: 'disc' giảm 30% phí gói (mặc định) hoặc 'gift' tặng 10.000 HĐ (22/12/2026).
// Mua kèm phần mềm: gói từ 20.000 HĐ luôn tặng 10.000 HĐ.
function calcMeinv(ad, it, years, kem, big) {
  const BIG_GIFT = 10000;
  if (kem) { const n = +it.id, gift = n <= ad.giftMax ? n : BIG_GIFT, p = it.pkg;
    return { price: p, total: p, disc: 0, feeRate: 0, feeDisc: 0, pkgRate: 0, pkgDisc: 0, gift, kem: true, priceS: fmt(p), totalS: fmt(p), discS: fmt(0) }; }
  const n = +it.id, feeTotal = ad.fee * years, feeRate = years >= 5 ? 30 : years >= 3 ? 10 : 0;
  const bigGift = big === 'gift' && n >= 20000;
  const feeDisc = Math.round(feeTotal * feeRate / 100), gift = n <= ad.giftMax ? n : bigGift ? BIG_GIFT : 0, pkgRate = n >= 20000 && !bigGift ? 30 : 0;
  const pkgDisc = Math.round(it.pkg * pkgRate / 100), price = it.pkg + feeTotal, total = price - feeDisc - pkgDisc;
  return { price, total, disc: price - total, feeRate, feeDisc, pkgRate, pkgDisc, gift, priceS: fmt(price), totalS: fmt(total), discS: fmt(price - total) };
}
// Bankhub: phí khởi tạo 1.000.000 (1 lần) + giá gói/năm × số năm, giảm % trên tổng
function calcBankhub(ad, it, years, pct) {
  const price = ad.setup + it.annual * years, total = Math.round(price * (1 - pct / 100));
  return { price, total, disc: price - total, tx: it.count * years, priceS: fmt(price), totalS: fmt(total), discS: fmt(price - total) };
}
function calcBankhubExtra(ad, packs, pct) {
  const price = ad.extra.price * packs, total = Math.round(price * (1 - pct / 100));
  return { price, total, disc: price - total, tx: ad.extra.tx * packs, priceS: fmt(price), totalS: fmt(total), discS: fmt(price - total) };
}
root.calcMeinv = calcMeinv; root.calcBankhub = calcBankhub; root.calcBankhubExtra = calcBankhubExtra;
function fmtPct(p) { return String(Math.round(p * 10) / 10).replace('.', ','); }
root.calcSoftware = calcSoftware; root.fmtVND = fmt; root.calcAddon = calcAddon; root.fmtPct = fmtPct;
function buildQuote(PDFLib, fontkit, A, D, o) {
  return (async () => {
    const doc = await PDFLib.PDFDocument.create();
    doc.registerFontkit(fontkit);
    const F = {
      r: await doc.embedFont(A.reg, { subset: true }), b: await doc.embedFont(A.bold, { subset: true }),
      i: await doc.embedFont(A.ital, { subset: true }), bi: await doc.embedFont(A.boldItal, { subset: true })
    };
    const LANG = o.lang === 'en' || o.lang === 'zh' ? o.lang : null; const I18 = root.QUOTE_I18N;
    if (LANG === 'zh' && A.cjk) F.cjk = await doc.embedFont(A.cjk, { subset: true });
    const logoM = await doc.embedPng(A.logoMisa), logoA = await doc.embedPng(A.logoAmis);
    const fontOf = r => r.cjk && F.cjk ? F.cjk : r.b && r.i ? F.bi : r.b ? F.b : r.i ? F.i : F.r;
    const RE = /\[([BIU]*)(#[0-9a-fA-F]{6})?\|([^\]]*)\]/g;
    const strip = s => String(s).replace(RE, '$3');
    const clean = s => String(s).replace(/\[/g, '(').replace(/\]/g, ')');
    const TRC = '#4a6572';
    const trl = s => LANG && I18 ? I18.tr(strip(s), LANG) : null;
    // chèn dòng dịch ngay dưới mỗi đoạn tiếng Việt
    function expand(paras) {
      if (!LANG || !I18) return paras;
      const out = [];
      for (const p of paras) {
        out.push(p);
        if (p.kv) { const tk = I18.tr(p.k, LANG); const tv = I18.tr(strip(p.v), LANG) || strip(p.v); if (tk) out.push({ s: '[I' + TRC + '|' + clean(tk + ' ' + tv) + ']', size: p.size * 0.92, align: 'left', indent: 34, tr: true }); continue; }
        if (p.tr) continue;
        let src = p.s, ind = ''; if (src[0] === '>') { ind = '>'; src = src.slice(1); }
        const t = I18.tr(strip(src), LANG);
        if (t) out.push({ s: ind + '[I' + TRC + '|' + clean(t) + ']', size: Math.max(6.5, p.size * 0.92), align: p.align, tr: true });
      }
      return out;
    }
    const P = PDFLib;
    const TM = QUOTE_THEMES[o.theme] || QUOTE_THEMES[QUOTE_THEME_MAC_DINH], PTOP = TM.top, PBOT = TM.bottom;
    const col = c => hex(P, c ? (TM.cmap[String(c).toLowerCase()] || c) : (TM.ink || '#000000'));

    // ---- chữ: tách dòng ----
    function wrap(runs, size, width) {
      const out = []; let cur = [], w = 0;
      const trim = () => { while (cur.length && /^\s*$/.test(cur[cur.length - 1].t)) { w -= cur.pop().w; } const l = cur[cur.length - 1]; if (l) { const t = l.t.replace(/\s+$/, ''); const nw = fontOf(l.r).widthOfTextAtSize(t, size); w -= l.w - nw; l.t = t; l.w = nw; } };
      for (const r of runs) {
        const f = fontOf(r);
        for (const p of (r.cjk ? (r.t.match(CJK_TOK) || []) : r.t.split(/(\s+)/))) {
          if (!p) continue;
          const sp = /^\s+$/.test(p); const pw = f.widthOfTextAtSize(p.replace(/\s+/g, ' '), size);
          if (!sp && w + pw > width && w > 0) { trim(); out.push({ pieces: cur, w }); cur = []; w = 0; }
          if (sp && w === 0) continue;
          const t = sp ? ' ' : p; const tw = sp ? f.widthOfTextAtSize(' ', size) : pw;
          const last = cur[cur.length - 1];
          if (last && last.r === r) { last.t += t; last.w += tw; } else cur.push({ r, t, w: tw });
          w += tw;
        }
      }
      trim(); out.push({ pieces: cur, w });
      return out;
    }
    // đoạn văn: {s, size, align, base}
    function para(s, size, align, base) { return { s, size, align: align || 'left', base }; }
    const sumH = l => l.reduce((a, b) => a + b.h, 0);
    function layoutParas(paras, width) {
      return paras.map(p => {
        if (p.kv) return { kv: true, p, lines: [{ h: p.size * 1.18 }], h: p.size * 1.18 };
        let ind = p.indent || 0, src = p.s; if (src[0] === '>') { ind += 7; src = src.slice(1); }
        const ls = wrap(parseRuns(src, p.base), p.size, width - ind); const lh = p.size * 1.18; ls.forEach(l => l.ind = ind);
        return { p, lines: ls, lh, h: ls.length * lh };
      });
    }
    function drawParas(page, laid, x, yTop, width) {
      let y = yTop;
      for (const lp of laid) {
        const p = lp.p;
        if (lp.kv) {
          const yb = H - (y + p.size * 0.88);
          page.drawText(p.k, { x: x + 34, y: yb, size: p.size, font: F.r, color: col(null) });
          let xx = x + 100;
          for (const r of parseRuns(p.v)) { const f = fontOf(r); page.drawText(r.t, { x: xx, y: yb, size: p.size, font: f, color: col(r.c) }); xx += f.widthOfTextAtSize(r.t, p.size); }
          y += lp.h; continue;
        }
        for (const ln of lp.lines) {
          let xx = (p.align === 'center' ? x + (width - ln.w) / 2 : p.align === 'right' ? x + width - ln.w : x) + (ln.ind || 0);
          const yb = H - (y + p.size * 0.88);
          for (const pc of ln.pieces) {
            if (pc.t) page.drawText(pc.t, { x: xx, y: yb, size: p.size, font: fontOf(pc.r), color: col(pc.r.c) });
            if (pc.r.u) page.drawLine({ start: { x: xx, y: yb - 1 }, end: { x: xx + pc.w, y: yb - 1 }, thickness: 0.5, color: col(pc.r.c) });
            xx += pc.w;
          }
          y += lp.lh;
        }
      }
    }
    const PADX = 3, PADY = 3;
    // ---- bảng ----
    // cells: [{r,c,rs,cs,paras,fill,valign}], rows: [{min, flex}]
    function table(cols, rows, cells) {
      for (const cl of cells) { cl.paras = expand(cl.paras); if (cl.dark) cl.paras.forEach(p => { if (p.tr) p.s = p.s.split(TRC).join('#c9d8fb'); }); }
      const hs = rows.map(r => r.min || 0);
      for (const cl of cells) {
        const w = cols[cl.c + (cl.cs || 1)] - cols[cl.c] - 2 * PADX;
        cl.laid = layoutParas(cl.paras, w); cl.need = cl.laid.reduce((a, b) => a + b.h, 0) + 2 * PADY;
      }
      const sorted = [...cells].sort((a, b) => (a.rs || 1) - (b.rs || 1));
      for (const cl of sorted) {
        const rs = cl.rs || 1; let sum = 0; for (let k = 0; k < rs; k++) sum += hs[cl.r + k];
        if (cl.need > sum) {
          const extra = cl.need - sum; const idx = []; for (let k = 0; k < rs; k++) idx.push(cl.r + k);
          const fl = idx.filter(i => rows[i].flex !== 0); const tgt = fl.length ? fl : idx;
          for (const i of tgt) hs[i] += extra / tgt.length;
        }
      }
      const h = hs.reduce((a, b) => a + b, 0);
      const model = { type: 'table', cols: cols.slice(), rows: rows.map(r => r.min || 0), cells: cells.map(c => ({ r: c.r, c: c.c, rs: c.rs || 1, cs: c.cs || 1, paras: c.paras, fill: c.fill, valign: c.valign })) };
      // ---- cắt bảng qua trang: chỉ cắt ở ranh giới hàng không bị ô gộp nào vắt qua
      //      (trừ ô mô tả bên trái 'flow' chảy tiếp và ô ưu đãi chung 'repeat' lặp lại); dòng tiêu đề lặp ở trang sau
      const nR = hs.length, Y0 = [0]; hs.forEach(v => Y0.push(Y0[Y0.length - 1] + v));
      const RH = (a, b) => Y0[b] - Y0[a];
      const HR = cells.some(c => c.head) ? 1 : 0;
      const brk = []; for (let b = HR + 1; b < nR; b++) if (cells.every(c => c.split || !(c.r < b && c.r + (c.rs || 1) > b))) brk.push(b);
      for (const cl of cells) if (cl.split === 'flow') { cl.fl = []; for (const lp of cl.laid) { if (lp.kv) cl.fl.push({ lp, h: lp.h, kv: true }); else lp.lines.forEach(ln => cl.fl.push({ lp, ln, h: lp.lh })); } }
      const sliceLaid = items => { const out = []; for (const it of items) { if (it.kv) { out.push(it.lp); continue; } const last = out[out.length - 1]; if (last && last._src === it.lp) { last.lines.push(it.ln); last.h += it.lp.lh; } else out.push({ p: it.lp.p, lines: [it.ln], lh: it.lp.lh, h: it.lp.lh, _src: it.lp }); } return out; };
      function drawCell(page, cl, x0, x1, ya, yb, laid, need, valign) {
        if (cl.fill) page.drawRectangle({ x: x0, y: H - yb, width: x1 - x0, height: yb - ya, color: hex(P, cl.fill) });
        const ch = need - 2 * PADY; const top = valign === 'top' ? ya + PADY : ya + (yb - ya - ch) / 2;
        drawParas(page, laid, x0 + PADX, top, x1 - x0 - 2 * PADX);
        if (TM.grid === 'full') page.drawRectangle({ x: x0, y: H - yb, width: x1 - x0, height: yb - ya, borderColor: hex(P, TM.border), borderWidth: TM.bw });
        else {
          const ln = (yy, c, t) => page.drawLine({ start: { x: x0, y: H - yy }, end: { x: x1, y: H - yy }, thickness: t, color: hex(P, c) });
          ln(ya, TM.border, TM.bw); ln(yb, TM.border, TM.bw);
          if (cl.head && TM.thRule) ln(yb, TM.thRule, 1.2);
        }
      }
      function part(r0, r1, flowStart) {
        const idx = []; for (let k = 0; k < HR; k++) idx.push(k); for (let k = r0; k < r1; k++) idx.push(k);
        const whole = r0 === HR && r1 === nR;
        const flow = new Map(); let extra = 0;
        if (!whole) for (const cl of cells) if (cl.split === 'flow') {
          const a = Math.max(cl.r, r0), b = Math.min(cl.r + (cl.rs || 1), r1); if (a >= b) continue;
          let cap = RH(a, b) - 2 * PADY, i = flowStart.get(cl) || 0; const items = []; const last = cl.r + (cl.rs || 1) <= r1;
          while (i < cl.fl.length && (last || cap - cl.fl[i].h >= -0.01)) { cap -= cl.fl[i].h; items.push(cl.fl[i]); i++; }
          if (last && cap < 0) extra = Math.max(extra, -cap);
          flow.set(cl, { items, next: i });
        }
        const loc = idx.map(k => hs[k]); if (extra) loc[loc.length - 1] += extra;
        const ph = loc.reduce((x, v) => x + v, 0);
        const own = brk.filter(b => b > r0 && b < r1);
        const pt = {
          h: ph, model, minH: own.length ? RH(0, HR) + RH(r0, own[0]) : ph,
          draw(page, y0) {
            const ys = new Map(); let yy = y0; idx.forEach((k, i) => { ys.set(k, yy); yy += loc[i]; }); const yEnd = yy;
            const yA = a => a < HR ? ys.get(a) : ys.get(Math.max(a, r0));
            const yB = b => b < HR ? ys.get(b) : b === HR ? (ys.has(r0) && r0 < r1 ? ys.get(r0) : yEnd) : b >= r1 ? yEnd : ys.get(b);
            for (const cl of cells) {
              let a = cl.r, b = cl.r + (cl.rs || 1);
              if (cl.r >= HR) { a = Math.max(a, r0); b = Math.min(b, r1); if (a >= b) continue; }
              const x0 = cols[cl.c], x1 = cols[cl.c + (cl.cs || 1)], f = flow.get(cl);
              if (f) drawCell(page, cl, x0, x1, yA(a), yB(b), sliceLaid(f.items), 0, 'top');
              else drawCell(page, cl, x0, x1, yA(a), yB(b), cl.laid, cl.need, cl.valign);
            }
          },
          split(avail) {
            const ok = own.filter(b => RH(0, HR) + RH(r0, b) <= avail); if (!ok.length) return null;
            const b = ok[ok.length - 1]; const p1 = part(r0, b, flowStart); const fs = new Map(flowStart);
            for (const [cl, f] of p1._flow) fs.set(cl, f.next);
            return [p1, part(b, r1, fs)];
          },
          _flow: flow
        };
        if (!own.length) delete pt.split;
        return pt;
      }
      return part(HR, nR, new Map());
    }
    const T = (s, size, align, base) => String(s).split('\n').map(x => para(x, size, align, base));
    const headRow = labels => labels.map((s, c) => ({ r: 0, c, head: true, paras: T(s, 9.8, c === 0 ? 'left' : 'center', { b: true, c: TM.thText || undefined }), fill: TM.thFill || undefined }));

    // ---- các khối ----
    const blocks = [];
    const band = (text, size) => {
      if (TM.band === 'rule') {
        const m = /^([A-Z])\.\s*(.*)$/.exec(text); const lab = m ? m[1] : '', rest = m ? m[2] : text;
        const sz = 11.2;
        return { h: 30, model: { type: 'table', cols: [L, R], rows: [18], cells: [{ r: 0, c: 0, rs: 1, cs: 1, paras: [para(text, size || 10.6, 'left', { b: true })], fill: BAND }] }, draw(page, y) {
          const yb = H - (y + 20);
          if (lab) { page.drawRectangle({ x: L, y: yb - 4, width: 17, height: 17, color: hex(P, TM.accent) }); page.drawText(lab, { x: L + 8.5 - F.b.widthOfTextAtSize(lab, 10) / 2, y: yb + 0.6, size: 10, font: F.b, color: P.rgb(1, 1, 1) }); }
          page.drawText(rest, { x: L + (lab ? 25 : 0), y: yb, size: sz, font: F.b, color: hex(P, TM.bandText) });
          page.drawLine({ start: { x: L, y: H - (y + 27) }, end: { x: R, y: H - (y + 27) }, thickness: 1, color: hex(P, TM.bandText) });
        } };
      }
      return table([L, R], [{ min: 18 }], [{ r: 0, c: 0, paras: [para(text, size || 10.6, 'left', { b: true, c: TM.bandText || undefined })], fill: TM.bandFill, dark: TM.bandText === '#ffffff' }]);
    };
    const pk = (o.product === 'sme' && D.SME ? D.SME : o.product === 'f360' && D.F360 ? D.F360 : D.PKG)[o.pkg] || D.PKG.enterprise;
    const SP = pk.sme ? 'MISA SME 2026' : pk.f360 ? 'MISA Finance 360' : 'MISA AMIS Kế toán';

    // tiêu đề + kính gửi
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(o.deadline || ''); const dl = m ? m[3] + '/' + m[2] + '/' + m[1] : '';
    // SME: tiêu đề và lời mở đầu theo mẫu Word SME26-DK-BG-VI-2.0
    const TITLE = pk.sme ? 'BÁO GIÁ PHẦN MỀM KẾ TOÁN DOANH NGHIỆP VỪA & NHỎ - MISA SME 2026' : pk.f360 ? 'BÁO GIÁ BỘ GIẢI PHÁP MISA FINANCE 360' : 'BÁO GIÁ BỘ GIẢI PHÁP TÀI CHÍNH KẾ TOÁN DOANH NGHIỆP',
      INTRO = pk.sme ? 'Công ty Cổ phần MISA xin gửi tới Quý khách báo giá phần mềm kế toán doanh nghiệp vừa và nhỏ - MISA SME 2026 phiên bản trả phí định kỳ như sau:' : 'Công ty Cổ phần MISA xin gửi tới Quý đơn vị báo giá như sau:';
    const nm = clean(o.name);
    const TL = pk.sme ? ['BÁO GIÁ PHẦN MỀM KẾ TOÁN DOANH NGHIỆP VỪA & NHỎ -', 'MISA SME 2026'] : [TITLE]; // SME: 2 dòng như mẫu Word
    if (TM.title === 'box') {
    const head = TL.map(x => para('[B#1c4587|' + x + ']', 15.2, 'center'));
    if (trl(TITLE)) head.push(para('[BI#1c4587|' + clean(trl(TITLE)) + ']', 10.5, 'center'));
    if (dl) { const d = 'Ưu đãi áp dụng đến hết ngày ' + dl; head.push(para('[BI#ff0000|' + d + (trl(d) ? ' / ' + clean(trl(d)) : '') + ']', 10.3, 'center')); }
    const body = [para('[B|Kính gửi' + (trl('Kính gửi') ? ' / ' + trl('Kính gửi') : '') + ': ' + nm + ']', 9.8), para(INTRO, 10.8)];
    if (trl(INTRO)) body.push(para('[I' + TRC + '|' + clean(trl(INTRO)) + ']', 9.8));
    const headL = layoutParas(head, R - L - 8), bodyL = layoutParas(body, R - L - 4);
    const TB = sumH(headL) + 10, BH = sumH(bodyL) + 10;
    blocks.push({
      model: { type: 'title', head, body }, h: TB + BH, draw(page, y) {
        page.drawRectangle({ x: L, y: H - (y + TB), width: R - L, height: TB, color: hex(P, TITLE_BG) });
        drawParas(page, headL, L + 4, y + 5, R - L - 8);
        drawParas(page, bodyL, L + 1, y + TB + 4, R - L - 4);
      }
    });
    } else {
    const TC = TM.titleColor, onDark = TM.title === 'banner';
    const head = [];
    if (TM.title === 'minimal') head.push(para('[B' + TM.accent + '|' + SP.toUpperCase() + '  ·  GÓI ' + String(pk.label).toUpperCase() + ']', 8.6));
    TL.forEach(x => head.push(para('[B' + TC + '|' + x + ']', TM.title === 'minimal' ? 16 : 16.5)));
    if (trl(TITLE)) head.push(para('[BI' + (onDark ? '#bcd3ff' : TM.accent) + '|' + clean(trl(TITLE)) + ']', 10.2));
    const KG = 'Kính gửi' + (trl('Kính gửi') ? ' / ' + trl('Kính gửi') : '');
    const body = [];
    if (onDark) head.push(para('[#9cc2ff|' + KG + ':  ][B#ffffff|' + nm + ']', 11));
    else body.push(para('[#535862|' + KG + ':  ][B' + TC + '|' + nm + ']', 11));
    if (dl) { const d = 'Ưu đãi áp dụng đến hết ngày ' + dl; (onDark ? head : body).push(para('[BI' + (onDark ? '#ffd27a' : TM.cmap['#ff0000']) + '|' + d + (trl(d) ? ' / ' + clean(trl(d)) : '') + ']', 9.8)); }
    body.push(para(INTRO, 10.4));
    if (trl(INTRO)) body.push(para('[I' + TRC + '|' + clean(trl(INTRO)) + ']', 9.6));
    const PADT = onDark ? 16 : 0, IW = R - L - (onDark ? 36 : 14);
    const headL = layoutParas(head, IW), bodyL = layoutParas(body, IW);
    const TB = sumH(headL) + (onDark ? 30 : 14), BH = sumH(bodyL) + (onDark ? 14 : 22);
    blocks.push({
      model: { type: 'title', head, body }, h: TB + BH + 6, draw(page, y) {
        if (onDark) {
          page.drawRectangle({ x: L, y: H - (y + TB), width: R - L, height: TB, color: hex(P, '#0b1033') });
          for (let k = 0; k < 24; k++) page.drawRectangle({ x: R - 150 + k * 6.25, y: H - (y + TB) + 3, width: 6.25, height: TB - 3, color: hex(P, '#245fdf'), opacity: 0.02 + k * 0.022 });
          page.drawRectangle({ x: L, y: H - (y + TB), width: (R - L) * 0.5, height: 3, color: hex(P, '#00c2e0') });
          page.drawRectangle({ x: L + (R - L) * 0.5, y: H - (y + TB), width: (R - L) * 0.5, height: 3, color: hex(P, '#245fdf') });
          drawParas(page, headL, L + 18, y + PADT, IW);
          drawParas(page, bodyL, L + 2, y + TB + 8, R - L - 4);
        } else if (TM.title === 'left') {
          drawParas(page, headL, L, y + 2, IW);
          page.drawRectangle({ x: L, y: H - (y + TB - 4), width: 46, height: 3, color: hex(P, TM.accent) });
          page.drawRectangle({ x: L, y: H - (y + TB + BH), width: R - L, height: BH - 4, color: hex(P, '#f5f7fb') });
          page.drawRectangle({ x: L, y: H - (y + TB + BH), width: 3, height: BH - 4, color: hex(P, TM.accent) });
          drawParas(page, bodyL, L + 12, y + TB + 7, IW);
        } else {
          drawParas(page, headL, L, y + 2, IW);
          drawParas(page, bodyL, L, y + TB + 2, IW);
          page.drawLine({ start: { x: L, y: H - (y + TB + BH - 6) }, end: { x: R, y: H - (y + TB + BH - 6) }, thickness: 0.6, color: hex(P, '#d0d5dd') });
        }
      }
    });
    }

    const secs = [];
    let no = 1;
    // dòng TỔNG CỘNG: chỉ in khi mỗi danh mục sản phẩm được chọn đúng 1 gói
    const SUM = { p: 0, t: 0, one: true }; const num = v => +String(v == null ? '' : v).replace(/\[[^|\]]*\|/g, '').replace(/[^\d]/g, '') || 0;
    const terms = [1, 2, 3, 5, 7].filter(t => o.terms.includes(t));
    const ts = o.newco && pk.newco ? pk.newco : { terms: pk.terms, pmBold: pk.pmBold, pmLabelBold: pk.pmLabelBold };
    const users = Math.max(3, Math.round(o.users || 3)); const pad = String(users).padStart(2, '0');
    if (terms.length > 1) SUM.one = false;
    if (terms.length) {
      const head = pk.swHead.map(h => h.replace('(03 users)', '(' + pad + ' users)').replace('\n3 USER', '\n' + users + ' USER'));
      const rows = [{ min: 30 }], cells = headRow(head);
      terms.forEach((t, k) => {
        const c = calcSoftware(pk, t, users, !!(o.newco && pk.newco)), r = 1 + 2 * k; SUM.p += c.list; SUM.t += c.total;
        let lines = [...ts.terms[t].lines];
        // dòng tặng hóa đơn GTGT / lượt xử lý hóa đơn: nhân viên tick chọn có in hay không
        const gift = o.gift || {};
        if (gift.hd === false) lines = lines.filter(s => !/số hóa đơn (GTGT|VAT)/.test(s));
        if (gift.xl === false) lines = lines.filter(s => !/(lượt|số) xử lý hóa đơn/.test(s));
        // tặng thêm tháng sử dụng: nhân viên tick và tự điền số tháng cho từng gói
        lines = lines.filter(s => !/Tặng \d+ tháng sử dụng/.test(s));
        const thang = gift.thang && !pk.sme ? Math.max(0, Math.min(120, Math.round(+((gift.m || {})[t]) || 0))) : 0;
        if (thang) { const at = lines.findIndex(s => /^Thời gian sử dụng/.test(s)); lines.splice(at < 0 ? 1 : at + 1, 0, '[B#ff0000|Tặng thêm ' + thang + ' tháng sử dụng]'); }
        // DN mới thành lập: tick tặng 1 năm chữ ký số từ xa
        lines = lines.filter(s => !/(chữ ký số|CKS) từ xa/.test(s)); // dòng tặng CKS có sẵn trong bảng giá: chỉ in theo ô tick, tránh in 2 lần
        if (gift.cks && o.newco && pk.newco) lines.push('[B#ff0000|Tặng 1 năm CKS từ xa MISA eSign]');
        lines = lines.filter((s, k) => !/^Tài nguyên/.test(s) || /^- /.test(lines[k + 1] || ''));
        if (users > 3) lines.splice(2, 0, 'Số người dùng: [B|' + pad + ']' + (pk.sme ? '' : ' (3 + ' + (users - 3) + ' mua thêm)'));
        const d = { lines, price: c.price, disc: c.disc ? c.discS : '-', total: c.totalS, pm: c.pmS };
        rows.push({ min: 44, flex: 1 }, { min: 18, flex: 0 });
        cells.push(
          { r, c: 1, rs: 2, paras: d.lines.map(s => para(s, 9.3)), valign: 'middle' },
          { r, c: 2, paras: [para(d.price, 9.3, 'center')] },
          { r, c: 3, paras: [para('[#1c4587|' + d.disc + ']', 9.3, 'center')] },
          { r, c: 4, paras: [para('[B' + TM.totalText + '|' + d.total + ']', 9.3, 'center')], fill: TM.totalFill || undefined },
          { r: r + 1, c: 2, cs: 2, paras: [para(ts.pmLabelBold ? '[B|Chi phí trung bình/tháng]' : 'Chi phí trung bình/tháng', 9.3, 'center')] },
          { r: r + 1, c: 4, paras: [para((ts.pmBold ? '[B#1c4587|' : '[#1c4587|') + d.pm + ']', 9.3, 'center')] });
      });
      cells.push({ r: 1, c: 0, rs: 2 * terms.length, split: 'flow', paras: pk.desc.map(s => para(s, 8.8)) });
      secs.push(table(COLS, rows, cells)); no++;
    }
    for (const key of ['meinvoice', 'mtt', 'inbot', 'bankhub', 'bhxh', 'tncn', 'cks', 'ckscao']) {
      const ad = D.ADDONS[key]; const items = ad.items.filter(it => (o[key] || []).includes(it.id));
      if (!items.length) continue;
      if (items.length > 1) SUM.one = false;
      if (ad.extra) { const pk = Math.max(0, Math.round(((o.addonCfg || {})[key] || {}).extra || 0)); if (pk) items.push({ id: 'extra', extra: true, packs: pk }); }
      const rows = [{ min: 30 }], cells = headRow([no + '. ' + ad.title, ...ad.head]);
      const cfg = (o.addonCfg || {})[key] || {}; const yrs = Math.max(1, Math.round(cfg.years || ad.years || 1)); const pct = cfg.disc != null ? +cfg.disc : ad.disc; const b1g1 = !!(ad.giftMax && cfg.promo === 'b1g1'); const qty = ad.qty ? Math.max(1, Math.min(999, Math.round(cfg.qty || 1))) : 1;
      items.forEach((it, k) => {
        const r = 1 + k; rows.push({ min: key === 'cks' || key === 'ckscao' || key === 'bankhub' || ad.hr ? 44 : 26, flex: 1 });
        let name = it.name, price = it.price, total = it.total;
        let tot = null;
        if (ad.mtt) { const p2 = cfg.disc != null && cfg.disc !== '' ? +cfg.disc : ad.tier(it.count); const c = calcAddon(cfg.kem ? Object.assign({}, ad, { fee: 0 }) : ad, it, yrs, p2); /* mua kèm phần mềm: không phí duy trì */ price = c.priceS; total = c.totalS; tot = c.total; it = Object.assign({}, it, { disc: '[#1c4587|-' + fmtPct(p2) + '%]' }); }
        else if (ad.policy) { const c = calcMeinv(ad, it, yrs, !!cfg.kem, cfg.big); price = c.priceS; total = c.totalS; tot = c.total;
          const dl = []; if (c.pkgRate) dl.push('[#1c4587|Hóa đơn -' + c.pkgRate + '%]'); if (c.gift) dl.push('[B#ff0000|Tặng ' + fmt(c.gift) + ' HĐ]');
          it = Object.assign({}, it, { gift: c.gift, disc: dl.length ? (c.disc ? '[B#1c4587|-' + c.discS + ']\n' : '') + dl.join('\n') : '-' }); }
        else if (ad.perYear && it.extra) { const c = calcBankhubExtra(ad, it.packs, pct); price = c.priceS; total = c.totalS;
          name = '[B|Mua thêm ' + it.packs + ' gói ' + ad.extra.tx + ' giao dịch]';
          it = Object.assign({}, it, { disc: c.disc ? '[#1c4587|-' + fmtPct(pct) + '%]' : '-' }); }
        else if (ad.perYear) { const c = calcBankhub(ad, it, yrs, pct); price = c.priceS; total = c.totalS;
          name = '[B|' + fmt(c.tx) + ' giao dịch]\nThời gian sử dụng: ' + String(yrs).padStart(2, '0') + ' năm';
          it = Object.assign({}, it, { disc: c.disc ? '[#1c4587|-' + fmtPct(pct) + '%]' : '-' }); }
        else if (ad.fee) { const c = calcAddon(cfg.kem ? Object.assign({}, ad, { fee: 0 }) : ad, it, yrs, pct, qty); /* Inbot mua kèm phần mềm: không phí duy trì */ price = c.priceS; total = c.totalS; tot = c.total; }
        if (tot != null) { const n = (it.count || +it.id) * qty + (it.gift || 0); name = it.name + (qty > 1 ? '\nSố lượng: ' + String(qty).padStart(2, '0') + ' gói (' + fmt((it.count || +it.id) * qty) + ' ' + (ad.unit || 'hóa đơn') + ')' : '') + (it.gift ? '\n+ tặng ' + fmt(it.gift) + ' hóa đơn' : '') + '\n[I#1c4587|Tương đương ' + fmt(tot / n) + ' đ/' + (ad.unit || 'hóa đơn') + ']'; }
        if (ad.hr) { const hs = Math.max(1, Math.round(cfg.staff || ad.staff)); const c = calcHR(ad, hs, it.years);
          name = '[B|Gói ' + String(it.years).padStart(2, '0') + ' năm - ' + c.staffBilled + ' nhân sự]'; price = c.priceS; total = c.totalS; it = Object.assign({}, it, { disc: c.disc ? c.discS : '-' }); }
        SUM.p += num(price); SUM.t += num(total);
        cells.push(
          { r, c: 1, paras: T(name, 9.3, 'center') },
          { r, c: 2, paras: [para(price, 9.3, 'center')] },
          { r, c: 4, paras: [para('[B' + TM.totalText + '|' + total + ']', 9.3, 'center')], fill: TM.totalFill || undefined });
        if (it.disc) cells.push({ r, c: 3, paras: String(it.disc).split('\n').map(x => para(x, 9.3, 'center')) });
      });
      if (ad.sharedFmt && !ad.mtt && !b1g1 && !ad.policy) cells.push({ r: 1, c: 3, rs: items.length, split: 'repeat', paras: [para(ad.sharedFmt(fmtPct(pct)), 9.3, 'center', { c: ad.sharedColor })] });
      // hóa đơn đầu ra/đầu vào/máy tính tiền: số năm sử dụng theo ô nhân viên chọn + phí duy trì hằng năm
      let desc = ad.desc;
      if (ad.fee && cfg.kem) { /* mua kèm phần mềm: không phí duy trì, không in dòng phí (16/12, 21/12/2026) */ }
      else if (ad.fee) { const add = ['- Thời gian sử dụng và tra cứu: [B|' + String(yrs).padStart(2, '0') + ' năm]', '- Phí duy trì sử dụng dịch vụ: ' + fmt(ad.fee) + '/năm'];
        const at = desc.findIndex(s => /^=>>/.test(s)); desc = at < 0 ? [...desc, ...add] : [...desc.slice(0, at), ...add, ...desc.slice(at)]; }
      cells.push({ r: 1, c: 0, rs: items.length, split: 'flow', paras: [...desc, ...(ad.policyDesc || []), ...(b1g1 ? ['[B#ff0000|- Ưu đãi mua 1 tặng 1: mua bao nhiêu hóa đơn tặng bấy nhiêu, tối đa tặng ' + fmt(ad.giftMax) + ' hóa đơn.]'] : [])].map(s => para(s, ad.descSize)) });
      secs.push(table(COLS, rows, cells)); no++;
    }
    if (secs.length) { blocks.push({ keep: true, ...band('A. BÁO GIÁ PHẦN MỀM MISA') }); secs.forEach((s, k) => { if (TM !== QUOTE_THEMES.goc) s.gapAfter = 8; blocks.push(s); });
      if (SUM.one && SUM.p > 0) { const bd = { b: true }; const tt = table(COLS, [{ min: 26 }], [
          { r: 0, c: 0, cs: 2, paras: T('TỔNG CỘNG', 10.2, 'center', bd), fill: TM.thFill || undefined, valign: 'middle' },
          { r: 0, c: 2, paras: [para(fmt(SUM.p), 9.8, 'center', bd)], fill: TM.thFill || undefined, valign: 'middle' },
          { r: 0, c: 3, paras: [para(fmt(SUM.p - SUM.t), 9.8, 'center', bd)], fill: TM.thFill || undefined, valign: 'middle' },
          { r: 0, c: 4, paras: [para('[B' + TM.totalText + '|' + fmt(SUM.t) + ']', 9.8, 'center')], fill: TM.totalFill || TM.thFill || undefined, valign: 'middle' }]);
        if (TM !== QUOTE_THEMES.goc) tt.gapAfter = 8; blocks.push(tt); } }

    // B, C, D
    const box = (paras) => table([L, R], [{ min: 10 }], [{ r: 0, c: 0, paras, valign: 'top' }]);
    const sec = pk.sme ? ['B', 'C'] : ['C', 'D']; // SME không có mục Thông tin chi tiết
    if (!pk.sme) {
    blocks.push({ keep: true, ...band('B. THÔNG TIN CHI TIẾT') });
    blocks.push({ keep: true, ...table([L, R], [{ min: 22 }], [{ r: 0, c: 0, paras: [para((pk.f360 ? '1. Bộ giải pháp MISA Finance 360' : '1. Phần mềm MISA AMIS Kế toán') + ' - Gói ' + pad + ' người dùng', 9.8, 'center', { b: true, c: TM.thText || undefined })], fill: TM.thFill || undefined }]) });
    blocks.push(box(pk.bRules.map(s => para(s, 8.4))));
    }
    blocks.push({ keep: true, ...band(sec[0] + '. QUY ĐỊNH CHUNG') });
    blocks.push(box(pk.c.map(s => para(s, 8.8))));
    blocks.push({ keep: true, ...band(sec[1] + '. LỘ TRÌNH TRIỂN KHAI') });
    blocks.push(box(pk.d.map(s => typeof s === 'string' ? para(s, 8.6) : { kv: true, k: s.kv, v: s.v === '{TT}' ? '[B|' + o.tt.replace(/[\[\]]/g, '') + ']' : s.v, size: 8.6 })));
    { const TH = 'Xin chân thành cảm ơn sự hợp tác của Quý khách hàng!'; const tp = [];
      // thông tin liên hệ của nhân viên, in ngay trên dòng cảm ơn (chỉ in ô nào có điền)
      const ct = o.contact || {}; const lb = s => s + (trl(s) ? ' / ' + trl(s) : '');
      const parts = [['Thông tin liên hệ', ct.name], ['Điện thoại', ct.phone], ['Email', ct.email]].filter(x => String(x[1] || '').trim())
        .map(([k, v]) => lb(k) + ': [B|' + clean(String(v).trim()) + ']');
      if (parts.length) tp.push(para(parts.join('   |   '), 9.8, 'center'));
      tp.push(para('[B|' + TH + ']', 9.8, 'center')); if (trl(TH)) tp.push(para('[BI' + TRC + '|' + clean(trl(TH)) + ']', 9.2, 'center')); const tl = layoutParas(tp, R - L);
      blocks.push({ keep: false, model: { type: 'thanks', paras: tp }, h: sumH(tl) + 12, draw(page, y) { drawParas(page, tl, L, y + 8, R - L); } }); }

    if (o.output === 'model') return { title: 'Báo giá MISA - ' + (pk.sme ? 'SME 2026 ' : pk.f360 ? 'Finance 360 ' : 'AMIS ') + pk.label + ' - ' + o.name, blocks: blocks.map(b => b.model) };
    // ---- dàn trang ----
    let page = null, y = 0;
    const newPage = () => {
      page = doc.addPage([W, H]);
      page.drawImage(logoM, { x: 21.0, y: H - 76.6, width: 53.2, height: 20.3 });
      page.drawImage(logoA, { x: 483.1, y: H - 76.6, width: 89.8, height: 20.3 });
      if (TM.headRule) { const n = TM.headRule.length, w = (R - L) / n; TM.headRule.forEach((c, k) => page.drawRectangle({ x: L + k * w, y: H - 83.5, width: w, height: n > 1 ? 2 : 0.9, color: hex(P, c) })); }
      y = PTOP;
    };
    newPage();
    const MINLEFT = 90; // còn ít hơn ngần này thì sang trang mới, không cắt bảng
    const firstH = bk => bk.split ? bk.minH : bk.h;
    for (let i = 0; i < blocks.length; i++) {
      let blk = blocks[i], need = firstH(blk), j = i;
      while (blocks[j].keep && j + 1 < blocks.length) { j++; need += firstH(blocks[j]); if (!blocks[j].keep) break; }
      if (y + need > PBOT && y > PTOP + 1) newPage();
      while (y + blk.h > PBOT && blk.split) {
        const parts = PBOT - y >= MINLEFT ? blk.split(PBOT - y) : null;
        if (!parts) { if (y > PTOP + 1) { newPage(); continue; } break; }
        parts[0].draw(page, y); newPage(); blk = parts[1];
      }
      blk.draw(page, y); y += blk.h + (blocks[i].gapAfter || 0);
    }
    if (TM.footer) { const ps = doc.getPages(); ps.forEach((pg, k) => {
      pg.drawLine({ start: { x: L, y: H - 815 }, end: { x: R, y: H - 815 }, thickness: 0.5, color: hex(P, '#d0d5dd') });
      pg.drawText('Công ty Cổ phần MISA  ·  Báo giá ' + SP, { x: L, y: H - 826, size: 7.6, font: F.r, color: hex(P, '#667085') });
      const t = 'Trang ' + (k + 1) + '/' + ps.length; pg.drawText(t, { x: R - F.r.widthOfTextAtSize(t, 7.6), y: H - 826, size: 7.6, font: F.r, color: hex(P, '#667085') });
    }); }
    doc.setTitle('Báo giá MISA - ' + (pk.sme ? 'SME 2026 ' : pk.f360 ? 'Finance 360 ' : 'AMIS ') + pk.label + ' - ' + o.name);
    doc.setAuthor('MISA'); doc.setCreator('Tạo báo giá AMIS - PKD02');
    return await doc.save();
  })();
}
root.buildQuote = buildQuote; root.QUOTE_THEMES = QUOTE_THEMES;
})(typeof window !== 'undefined' ? window : globalThis);

/* Xuất báo giá ra Word (.docx) từ cùng mô hình dữ liệu của bản PDF – dùng thư viện docx */
(function (root) {
async function buildDocx(dx, A, D, o) {
  const m = await root.buildQuote(root.PDFLib, root.fontkit, A, D, Object.assign({}, o, { output: 'model', theme: 'goc' }));
  const TW = 20, FONT = { ascii: 'Times New Roman', hAnsi: 'Times New Roman', cs: 'Times New Roman', eastAsia: 'SimSun' }, CW = Math.round((577.3 - 18) * TW);
  const bd = { style: dx.BorderStyle.SINGLE, size: 4, color: '000000' };
  const borders = { top: bd, bottom: bd, left: bd, right: bd };
  const re = /\[([BIU]*)(#[0-9a-fA-F]{6})?\|([^\]]*)\]/g;
  function runs(s, size, base) {
    base = base || {}; const out = []; let last = 0, mm; re.lastIndex = 0;
    const mk = (t, b, i, u, c) => out.push(new dx.TextRun({ text: t, bold: b, italics: i, underline: u ? {} : undefined, color: c ? c.replace('#', '') : undefined, size: Math.round(size * 2), font: FONT }));
    while ((mm = re.exec(s))) {
      if (mm.index > last) mk(s.slice(last, mm.index), !!base.b, !!base.i, false, base.c);
      mk(mm[3], base.b || mm[1].includes('B'), base.i || mm[1].includes('I'), mm[1].includes('U'), mm[2] || base.c);
      last = re.lastIndex;
    }
    if (last < s.length) mk(s.slice(last), !!base.b, !!base.i, false, base.c);
    return out;
  }
  const AL = { left: dx.AlignmentType.LEFT, center: dx.AlignmentType.CENTER, right: dx.AlignmentType.RIGHT };
  function para(p, keep) {
    const sp = { before: 0, after: 0, line: 252 };
    if (p.kv) return new dx.Paragraph({ keepNext: !!keep, keepLines: !!keep, spacing: sp, indent: { left: 680 }, tabStops: [{ type: dx.TabStopType.LEFT, position: 2040 }],
      children: [new dx.TextRun({ text: p.k, size: Math.round(p.size * 2), font: FONT }), new dx.TextRun({ children: [new dx.Tab()], size: Math.round(p.size * 2), font: FONT }), ...runs(p.v, p.size)] });
    let s = p.s, ind = Math.round((p.indent || 0) * 20); if (s[0] === '>') { s = s.slice(1); ind += 140; }
    return new dx.Paragraph({ keepNext: !!keep, keepLines: !!keep, spacing: sp, alignment: AL[p.align] || AL.left, indent: ind ? { left: ind } : undefined, children: runs(s, p.size, p.base) });
  }
  function table(t) {
    const nPara = t.cells.reduce((n, c) => n + c.paras.length, 0);
    const keepAll = t.rows.length > 1 && nPara <= 34;
    const widths = []; for (let i = 0; i < t.cols.length - 1; i++) widths.push(Math.round((t.cols[i + 1] - t.cols[i]) * TW));
    const rows = t.rows.map((min, ri) => {
      const cells = t.cells.filter(c => c.r === ri).sort((a, b) => a.c - b.c).map(c => {
        let w = 0; for (let k = 0; k < c.cs; k++) w += widths[c.c + k];
        return new dx.TableCell({ children: c.paras.map(p => para(p, keepAll)), rowSpan: c.rs > 1 ? c.rs : undefined, columnSpan: c.cs > 1 ? c.cs : undefined,
          width: { size: w, type: dx.WidthType.DXA }, borders, verticalAlign: c.valign === 'top' ? dx.VerticalAlign.TOP : dx.VerticalAlign.CENTER,
          margins: { top: 50, bottom: 50, left: 70, right: 70 }, shading: c.fill ? { type: dx.ShadingType.CLEAR, color: 'auto', fill: c.fill.replace('#', '') } : undefined });
      });
      return new dx.TableRow({ cantSplit: keepAll, height: min ? { value: Math.round(min * TW), rule: dx.HeightRule.ATLEAST } : undefined, children: cells });
    });
    return new dx.Table({ width: { size: CW, type: dx.WidthType.DXA }, columnWidths: widths, layout: dx.TableLayoutType.FIXED, rows });
  }
  const gap = () => new dx.Paragraph({ spacing: { before: 0, after: 0, line: 120 }, children: [new dx.TextRun({ text: '', size: 4 })] });
  const kids = [];
  for (const b of m.blocks) {
    if (!b) continue;
    if (b.type === 'title') {
      const sh = { type: dx.ShadingType.CLEAR, color: 'auto', fill: 'F3F3F3' };
      b.head.forEach((p, i) => kids.push(new dx.Paragraph({ alignment: AL.center, shading: sh, spacing: { before: i ? 0 : 40, after: i === b.head.length - 1 ? 40 : 0, line: 276 }, children: runs(p.s, p.size, p.base) })));
      b.body.forEach((p, i) => kids.push(new dx.Paragraph({ spacing: { before: i ? 0 : 80, after: i === b.body.length - 1 ? 80 : 0 }, children: runs(p.s, p.size, p.base) })));
    } else if (b.type === 'thanks') {
      b.paras.forEach((p, i) => kids.push(new dx.Paragraph({ alignment: AL.center, spacing: { before: i ? 0 : 160 }, children: runs(p.s, p.size, p.base) })));
    } else if (b.type === 'table') { kids.push(table(b)); kids.push(gap()); }
  }
  const header = new dx.Header({ children: [new dx.Paragraph({ tabStops: [{ type: dx.TabStopType.RIGHT, position: CW }], children: [
    new dx.ImageRun({ data: A.logoMisa, transformation: { width: 71, height: 27 } }), new dx.TextRun({ children: [new dx.Tab()] }),
    new dx.ImageRun({ data: A.logoAmis, transformation: { width: 120, height: 27 } })] })] });
  const doc = new dx.Document({ creator: 'MISA', title: m.title, styles: { default: { document: { run: { font: FONT, size: 20 } } } },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1600, bottom: 700, left: 360, right: 360, header: 1100, footer: 400 } } },
      headers: { default: header }, children: kids }] });
  return dx.Packer.toBlob ? dx.Packer.toBlob(doc) : dx.Packer.toBuffer(doc);
}
root.buildDocx = buildDocx;
})(typeof window !== 'undefined' ? window : globalThis);

