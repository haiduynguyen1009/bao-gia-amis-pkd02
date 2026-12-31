/* Xuất báo giá ra Google Sheet.
   - quoteSheetSpec(model): đổi mô hình báo giá (cùng mô hình bản Word) thành lưới ô: độ rộng cột, chiều cao dòng,
     ô gộp, chữ đậm/nghiêng/màu, nền, căn lề. Số tiền chuyển thành số để Sheet tính được.
   - Apps Script (cùng ứng dụng web nhận góp ý) nhận lưới này, tạo file Google Sheet trong Drive của anh Hải,
     mở quyền xem cho người có link và trả link về. Đổi nơi nhận: sửa XUAT_SHEET_URL. */
(function (root) {
root.XUAT_SHEET_URL = 'https://script.google.com/macros/s/AKfycbyXH3CzD4pvrI8BDDpvzrJpFbTASA7zfhVEVZC_BZiXxSJfRUPLvRrUP2mVQCWhElRB/exec';
const RE = /\[([BIU]*)(#[0-9a-fA-F]{6})?\|([^\]]*)\]/g;
const PX = 4 / 3; // pt -> px

// một đoạn -> chữ trơn + các khúc định dạng
function paraText(p) {
  let s, base = p.base || {}, pre = '';
  if (p.kv) { pre = p.k + '  '; s = p.v; }
  else { s = String(p.s || ''); if (s[0] === '>') { s = s.slice(1); pre = '    '; } }
  if (p.indent) pre = ' '.repeat(Math.round(p.indent / 5)) + pre;
  let text = pre; const runs = [];
  const push = (t, b, i, u, c) => { if (!t) return; const st = text.length; text += t; if (b || i || u || c) runs.push({ s: st, e: text.length, b: !!b, i: !!i, u: !!u, c: c || '' }); };
  let last = 0, m; RE.lastIndex = 0;
  while ((m = RE.exec(s))) {
    if (m.index > last) push(s.slice(last, m.index), base.b, base.i, false, base.c);
    push(m[3], base.b || m[1].includes('B'), base.i || m[1].includes('I'), m[1].includes('U'), m[2] || base.c);
    last = RE.lastIndex;
  }
  if (last < s.length) push(s.slice(last), base.b, base.i, false, base.c);
  return { text, runs };
}

function cellOf(paras, opt) {
  let text = '', runs = [], size = 0, lines = [];
  paras.forEach((p, k) => {
    const t = paraText(p); if (k) text += '\n';
    t.runs.forEach(r => runs.push({ s: r.s + text.length, e: r.e + text.length, b: r.b, i: r.i, u: r.u, c: r.c }));
    text += t.text; size = Math.max(size, p.size || 10); lines.push({ n: t.text.length, size: p.size || 10 });
  });
  size = Math.max(7, Math.round(size));
  const out = Object.assign({ text, runs, size, align: (paras[0] && paras[0].align) || 'left' }, opt || {});
  // số tiền / số lượng: cả ô chỉ là một con số
  if (/^\d{1,3}(\.\d{3})+$/.test(text.trim()) || /^\d{1,6}$/.test(text.trim())) {
    out.num = +text.trim().replace(/\./g, '');
    out.bold = runs.length > 0 && runs.every(r => r.b); out.color = (runs.find(r => r.c) || {}).c || '';
  }
  out._lines = lines;
  return out;
}

// ước lượng số dòng chữ khi ngắt dòng trong ô rộng w px
function textHeight(cell, w) {
  let h = 0;
  for (const l of cell._lines) { const cw = l.size * 0.52 * PX, per = Math.max(4, Math.floor((w - 10) / cw)); h += Math.max(1, Math.ceil(l.n / per)) * l.size * 1.32 * PX; }
  return Math.ceil(h + 8);
}

function quoteSheetSpec(m) {
  const tables = m.blocks.filter(b => b && b.type === 'table');
  // ranh giới cột chung cho mọi bảng (gộp các mốc sát nhau < 4pt)
  let xs = []; tables.forEach(t => t.cols.forEach(x => xs.push(x)));
  xs.sort((a, b) => a - b);
  const B = []; for (const x of xs) if (!B.length || x - B[B.length - 1] > 4) B.push(x);
  const L = B[0], R = B[B.length - 1];
  const idx = x => { let k = 0, d = 1e9; B.forEach((b, i) => { const dd = Math.abs(b - x); if (dd < d) { d = dd; k = i; } }); return k; };
  const widths = []; for (let i = 0; i < B.length - 1; i++) widths.push(Math.max(18, Math.round((B[i + 1] - B[i]) * PX * 1.08)));
  const NC = widths.length, wOf = (c, cs) => widths.slice(c, c + cs).reduce((a, b) => a + b, 0);
  const rows = [], cells = [];
  const addRow = h => { rows.push(Math.max(8, Math.round(h))); return rows.length - 1; };
  const full = (paras, opt) => { const c = cellOf(paras, Object.assign({ c: 0, cs: NC, rs: 1 }, opt)); const r = addRow(Math.max(21, textHeight(c, wOf(0, NC)))); c.r = r; cells.push(c); };

  for (const b of m.blocks) {
    if (!b) continue;
    if (b.type === 'title') {
      b.head.forEach(p => full([p], { fill: '#f3f3f3' }));
      b.body.forEach(p => full([p]));
      addRow(8);
    } else if (b.type === 'thanks') {
      addRow(10); b.paras.forEach(p => full([p]));
    } else if (b.type === 'table') {
      const r0 = rows.length;
      b.rows.forEach(min => addRow(Math.max(21, min * PX)));
      const mine = b.cells.map(c => {
        const c0 = idx(b.cols[c.c]), c1 = idx(b.cols[c.c + (c.cs || 1)]);
        const cell = cellOf(c.paras, { r: r0 + c.r, c: c0, cs: Math.max(1, c1 - c0), rs: c.rs || 1, fill: c.fill || '', valign: c.valign || 'middle', border: true });
        cells.push(cell); return cell;
      });
      // chiều cao: ô 1 dòng nới dòng đó; ô gộp nhiều dòng chia phần thiếu cho các dòng
      mine.filter(c => c.rs === 1).forEach(c => { rows[c.r] = Math.max(rows[c.r], textHeight(c, wOf(c.c, c.cs))); });
      mine.filter(c => c.rs > 1).forEach(c => {
        const need = textHeight(c, wOf(c.c, c.cs)); let have = 0; for (let k = 0; k < c.rs; k++) have += rows[c.r + k];
        if (need > have) { const add = Math.ceil((need - have) / c.rs); for (let k = 0; k < c.rs; k++) rows[c.r + k] += add; }
      });
      addRow(8);
    }
  }
  cells.forEach(c => { delete c._lines; });
  return { title: m.title, widths, rows, cells, font: 'Times New Roman' };
}
root.quoteSheetSpec = quoteSheetSpec;
})(typeof window !== 'undefined' ? window : globalThis);
