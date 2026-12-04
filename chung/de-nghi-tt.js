/* Giấy đề nghị thanh toán (ĐNTT) – chạy trong trang /hop-dong/.
   Gộp 2 mẫu: "dntt.doc" (VPĐD MISA TP.HCM, đơn hàng BIDV) và mẫu Hoàng Đạo (nhiều dòng sản phẩm, ACB).
   Lấy thông tin thẳng từ hợp đồng đang soạn hoặc từ Lịch sử, không cần chép lại.
   Dùng lại của trang hợp đồng: $, fmt, parseNum, esc, docSo, compute, udAmount, getHis, initPdf, pdfMake, downloads, show. */
(function () {
const KY_KEY = 'pkd02_dntt_ky';
const BANKS = {
  acb: { ten: 'Công ty Cổ phần MISA', so: '55556666', tai: 'Hội sở Ngân hàng TMCP Á Châu - ACB' },
  bidv: { ten: 'Công ty Cổ phần MISA', so: '', tai: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam - BIDV' }
};
const el = id => document.getElementById(id);
const todayISO = (plus) => { const t = new Date(); if (plus) t.setDate(t.getDate() + plus); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
const dmy = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; };
const noMark = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
let rows = []; // [{ten, tien}]

/* ---------- lấy dữ liệu từ hợp đồng ---------- */
function linesOf(its, mau, khac) {
  const out = its.map(r => { const tt = (r.sl || 0) * (r.don_gia || 0); const ud = mau === 'sme' ? 0 : Math.min(udAmount(r, tt), tt);
    return { ten: String(r.ten || '').split('\n').map(s => s.trim()).filter(Boolean).join(', '), tien: tt - ud }; }).filter(x => x.ten || x.tien);
  if (khac > 0) out.push({ ten: 'Ưu đãi khác', tien: -khac });
  return out;
}
function fromForm(f, its, mau) {
  el('ttKg').value = String(f.ten_cong_ty || '').trim().toLocaleUpperCase('vi-VN');
  el('ttMst').value = String(f.ma_so_thue || '').trim();
  const so = String(f.so_hop_dong || '').trim();
  el('ttHd').value = /\/$/.test(so) ? '' : so;
  el('ttHdNgay').value = f.ngay_ky || '';
  rows = linesOf(its || [], mau, mau === 'sme' ? 0 : parseNum(f.ud_khac_tien));
  renderRows(); autoBank(); preview();
}
function fromCurrent() {
  const f = {}; ['so_hop_dong', 'ngay_ky', 'ten_cong_ty', 'ma_so_thue', 'ud_khac_tien'].forEach(id => f[id] = el(id) ? el(id).value : '');
  fromForm(f, items, mau);
}
function fillSrc() {
  const h = getHis();
  el('ttSrc').innerHTML = '<option value="">Hợp đồng đang soạn</option>' + h.map((r, i) => `<option value="${i}">${esc((r.ten || '(chưa có tên)') + ' · ' + r.so + ' · ' + fmt(r.tong) + ' đ')}</option>`).join('');
}

/* ---------- bảng sản phẩm ---------- */
function total() { return rows.reduce((a, r) => a + (r.tien || 0), 0); }
function renderRows() {
  el('ttRows').innerHTML = rows.map((r, i) => `<div class="tt-row" data-i="${i}">
    <input data-f="ten" value="${esc(r.ten)}" placeholder="Tên sản phẩm, dịch vụ" aria-label="Tên sản phẩm dòng ${i + 1}">
    <input data-f="tien" inputmode="numeric" value="${r.tien < 0 ? '-' : ''}${fmt(Math.abs(r.tien))}" aria-label="Số tiền dòng ${i + 1}">
    <button type="button" class="btn" data-del="${i}" aria-label="Xóa dòng ${i + 1}">Xóa</button></div>`).join('') || '<p class="hint">Chưa có dòng nào. Bấm “Lấy thông tin” hoặc “Thêm dòng”.</p>';
  showTotal();
}
function showTotal() { const t = total(); el('ttTotal').textContent = fmt(t) + ' VND'; el('ttWords').textContent = rows.length ? 'Bằng chữ: ' + docSo(t) : ''; }

/* ---------- tài khoản nhận tiền ---------- */
function autoBank() {
  const k = el('ttBank').value, dh = el('ttDh').value.trim(), mst = el('ttMst').value.replace(/\s/g, '');
  if (k === 'khac') return;
  const b = BANKS[k];
  el('ttTkTen').value = b.ten; el('ttTkTai').value = b.tai;
  el('ttTkSo').value = k === 'bidv' ? (dh ? 'MSJSC9999' + noMark(dh).toUpperCase().replace(/[^A-Z0-9]/g, '') : '') : b.so;
  el('ttNd').value = k === 'bidv' ? dh : 'THANH TOAN DON HANG MISA' + (mst ? ' MST ' + mst : '');
}

/* ---------- người ký: nhân viên tự gõ, máy nhớ ---------- */
function loadKy() { let k = {}; try { k = JSON.parse(localStorage.getItem(KY_KEY)) || {}; } catch (e) {}
  el('ttKyDv').value = k.dv || 'VPĐD CÔNG TY CỔ PHẦN MISA tại TP. HCM'; el('ttKyCv').value = k.cv || ''; el('ttKyTen').value = k.ten || '';
  el('ttNoi').value = k.noi || 'Tp.HCM'; if (k.bank && BANKS[k.bank] || k.bank === 'khac') el('ttBank').value = k.bank; }
function saveKy() { try { localStorage.setItem(KY_KEY, JSON.stringify({ dv: el('ttKyDv').value, cv: el('ttKyCv').value, ten: el('ttKyTen').value, noi: el('ttNoi').value, bank: el('ttBank').value })); } catch (e) {} }

/* ---------- nội dung văn bản (dùng chung cho Word và PDF) ---------- */
function data() {
  return { kg: el('ttKg').value.trim(), mst: el('ttMst').value.trim(), hd: el('ttHd').value.trim(), hdNgay: dmy(el('ttHdNgay').value), dh: el('ttDh').value.trim(),
    ngay: el('ttNgay').value || todayISO(), noi: el('ttNoi').value.trim() || 'Tp.HCM', han: dmy(el('ttHan').value),
    rows: rows.filter(r => r.ten.trim() || r.tien), tk: { ten: el('ttTkTen').value.trim(), so: el('ttTkSo').value.trim(), tai: el('ttTkTai').value.trim() }, nd: el('ttNd').value.trim(),
    ky: { dv: el('ttKyDv').value.trim(), cv: el('ttKyCv').value.trim(), ten: el('ttKyTen').value.trim() } };
}
// mỗi đoạn: {r:[[chữ, đậm, nghiêng]], a:'left|center|right|justify', bul:true, sp:khoảng cách trên}
function model(d) {
  const t = total(), [y, m, dd] = d.ngay.split('-');
  const can = d.hd && d.dh ? `Căn cứ Hợp đồng số ${d.hd}${d.hdNgay ? ' ký ngày ' + d.hdNgay : ''} và Đơn hàng số ${d.dh}, `
    : d.hd ? `Căn cứ Hợp đồng số ${d.hd}${d.hdNgay ? ' ký ngày ' + d.hdNgay : ''}, ` : d.dh ? `Căn cứ Đơn hàng số ${d.dh}, ` : '';
  const P = [];
  P.push({ r: [[`${d.noi}, ngày ${dd} tháng ${m} năm ${y}`, 0, 1]], a: 'right', sp: 6 });
  P.push({ r: [['GIẤY ĐỀ NGHỊ THANH TOÁN', 1]], a: 'center', sp: 16, size: 16 });
  P.push({ r: [['Kính gửi: ', 1], [d.kg, 1]], sp: 12 });
  P.push({ r: [['Công ty Cổ phần MISA xin chân thành cảm ơn sự tin tưởng và hợp tác của Quý đơn vị.']], a: 'justify', sp: 6, ind: true });
  P.push({ r: [[can + (can ? 'CÔNG TY CỔ PHẦN MISA (MISA)' : 'CÔNG TY CỔ PHẦN MISA (MISA)') + ' xin thông báo đến Quý đơn vị khoản thanh toán triển khai phần mềm như sau:']], a: 'justify', ind: true });
  P.push({ r: [['Giá trị sản phẩm, dịch vụ:', 1]], sp: 6 });
  d.rows.forEach(r => P.push({ bul: true, r: [[r.ten + ': '], [(r.tien < 0 ? '-' : '') + fmt(Math.abs(r.tien)) + ' VND', 1]] }));
  P.push({ r: [['Tổng giá trị thanh toán: ', 1], [fmt(t) + ' VND', 1]], sp: 4, ind2: true });
  P.push({ r: [['Số tiền bằng chữ: '], [docSo(t) + './.', 1, 1]], ind2: true });
  P.push({ r: [['Để hoàn tất các thủ tục chuyển giao giấy phép sử dụng cho Quý đơn vị trong thời gian sớm nhất, kính đề nghị Quý đơn vị vui lòng thanh toán cho MISA' + (d.han ? ' trước ngày ' + d.han : '') + '.']], a: 'justify', sp: 6, ind: true });
  P.push({ r: [['Thông tin chuyển khoản:', 1]], sp: 4 });
  P.push({ bul: true, r: [['Tên tài khoản: '], [d.tk.ten]] });
  P.push({ bul: true, r: [['Số tài khoản: '], [d.tk.so, 1]] });
  P.push({ bul: true, r: [['Mở tại: '], [d.tk.tai]] });
  P.push({ bul: true, r: [['Số tiền: '], [fmt(t) + ' VND', 1]] });
  P.push({ bul: true, r: [['Nội dung chuyển khoản: '], [d.nd, 1]] });
  P.push({ r: [['Rất mong nhận được sự hợp tác lâu dài và bền vững giữa MISA với Quý đơn vị. Kính chúc Quý đơn vị ngày càng phát triển và thành công.']], a: 'justify', sp: 6, ind: true });
  P.push({ r: [['Trân trọng kính chào!']], ind: true });
  return P;
}

/* ---------- PDF (pdfMake + font Liberation Serif của trang hợp đồng) ---------- */
function pdfDef(d) {
  const txt = rr => rr.map(([t, b, i]) => ({ text: t, bold: !!b, italics: !!i }));
  const content = [{ columns: [
    { width: '46%', stack: [{ text: 'CÔNG TY CỔ PHẦN MISA', bold: true }, { text: 'VPĐD CÔNG TY CP MISA TẠI TP.HCM', bold: true }, { text: '-------------------' }], alignment: 'center', fontSize: 11 },
    { width: '*', stack: [{ text: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', bold: true }, { text: 'Độc lập - Tự do - Hạnh phúc', bold: true }, { text: '-------------------' }], alignment: 'center', fontSize: 11 }] }];
  model(d).forEach(p => {
    const base = { text: txt(p.r), alignment: p.a || 'left', fontSize: p.size || 12, margin: [p.bul ? 30 : p.ind2 ? 30 : 0, p.sp || 1, 0, 1] };
    if (p.ind) base.leadingIndent = 28;
    content.push(p.bul ? { columns: [{ width: 14, text: '•' }, { width: '*', text: txt(p.r) }], margin: [30, 1, 0, 1] } : base);
  });
  content.push({ columns: [{ width: '42%', text: '' }, { width: '*', alignment: 'center', stack: [
    { text: d.ky.dv, bold: true }, { text: d.ky.cv.toLocaleUpperCase('vi-VN'), bold: true }, { text: ' ', margin: [0, 62, 0, 0] }, { text: d.ky.ten.toLocaleUpperCase('vi-VN'), bold: true }] }], margin: [0, 16, 0, 0], unbreakable: true });
  return { pageSize: 'A4', pageMargins: [62, 46, 52, 46], defaultStyle: { font: 'LS', fontSize: 12, lineHeight: 1.2 }, info: { title: 'Giấy đề nghị thanh toán – ' + d.kg, author: 'MISA' }, content };
}

/* ---------- Word (thư viện docx của trang báo giá, nạp khi cần) ---------- */
function loadDocx() {
  if (window.docx) return Promise.resolve(window.docx);
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = '../bao-gia/lib/docx.umd.js'; s.onload = () => ok(window.docx); s.onerror = () => no(new Error('Không tải được thư viện Word')); document.head.appendChild(s); });
}
async function wordBlob(d) {
  const dx = await loadDocx();
  const FONT = 'Times New Roman', SZ = 24;
  const run = (t, b, i, size) => new dx.TextRun({ text: t, bold: !!b, italics: !!i, font: FONT, size: size || SZ });
  const none = { style: dx.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const nb = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none };
  const cellP = (t, b, size) => new dx.Paragraph({ alignment: dx.AlignmentType.CENTER, children: [run(t, b, 0, size)] });
  const AL = { left: dx.AlignmentType.LEFT, center: dx.AlignmentType.CENTER, right: dx.AlignmentType.RIGHT, justify: dx.AlignmentType.JUSTIFIED };
  const W = 9638; // vùng chữ A4 với lề 2,1 cm / 1,9 cm (twip)
  const head = new dx.Table({ width: { size: W, type: dx.WidthType.DXA }, borders: nb, rows: [new dx.TableRow({ children: [
    new dx.TableCell({ width: { size: 4300, type: dx.WidthType.DXA }, borders: nb, children: [cellP('CÔNG TY CỔ PHẦN MISA', 1, 22), cellP('VPĐD CÔNG TY CP MISA TẠI TP.HCM', 1, 22), cellP('-------------------', 0, 22)] }),
    new dx.TableCell({ width: { size: W - 4300, type: dx.WidthType.DXA }, borders: nb, children: [cellP('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 1, 22), cellP('Độc lập - Tự do - Hạnh phúc', 1, 22), cellP('-------------------', 0, 22)] })] })] });
  const kids = [head];
  model(d).forEach(p => {
    const children = p.r.map(([t, b, i]) => run(t, b, i, p.size ? p.size * 2 : SZ));
    if (p.bul) kids.push(new dx.Paragraph({ indent: { left: 850, hanging: 283 }, spacing: { before: 20, after: 20 }, children: [run('•\t'), ...children], tabStops: [{ type: dx.TabStopType.LEFT, position: 850 }] }));
    else kids.push(new dx.Paragraph({ alignment: AL[p.a || 'left'], spacing: { before: (p.sp || 1) * 20, after: 20, line: 288 }, indent: p.ind ? { firstLine: 567 } : p.ind2 ? { left: 567 } : undefined, children }));
  });
  const sign = new dx.Table({ width: { size: W, type: dx.WidthType.DXA }, borders: nb, rows: [new dx.TableRow({ children: [
    new dx.TableCell({ width: { size: 4000, type: dx.WidthType.DXA }, borders: nb, children: [new dx.Paragraph('')] }),
    new dx.TableCell({ width: { size: W - 4000, type: dx.WidthType.DXA }, borders: nb, children: [cellP(d.ky.dv, 1), cellP(d.ky.cv.toLocaleUpperCase('vi-VN'), 1),
      new dx.Paragraph({ spacing: { before: 1500 }, alignment: dx.AlignmentType.CENTER, children: [run(d.ky.ten.toLocaleUpperCase('vi-VN'), 1)] })] })] })] });
  kids.push(new dx.Paragraph({ spacing: { before: 240 }, children: [] }), sign);
  const doc = new dx.Document({ creator: 'MISA', title: 'Giấy đề nghị thanh toán – ' + d.kg, styles: { default: { document: { run: { font: FONT, size: SZ } } } },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 1190, right: 1078 } } }, children: kids }] });
  return dx.Packer.toBlob(doc);
}

/* ---------- tải file ---------- */
function check(d) {
  const e = [];
  if (!d.kg) e.push('tên công ty (Kính gửi)');
  if (!d.rows.length) e.push('dòng sản phẩm, dịch vụ');
  if (!d.tk.so) e.push(el('ttBank').value === 'bidv' ? 'số đơn hàng (để ra số tài khoản BIDV)' : 'số tài khoản');
  if (!d.nd) e.push('nội dung chuyển khoản');
  if (!d.ky.ten) e.push('họ tên người ký');
  return e;
}
async function make(kind) {
  const d = data(), miss = check(d), box = el('ttMsg');
  if (miss.length) { box.innerHTML = `<div class="msg err">Còn thiếu: ${miss.map(esc).join(', ')}.</div>`; if (!d.ky.ten) el('ttKyTen').focus(); return false; }
  if (total() <= 0) { box.innerHTML = '<div class="msg err">Tổng tiền phải lớn hơn 0.</div>'; return false; }
  saveKy();
  const short = noMark(d.kg).replace(/^(CONG TY|CTY)\s+(CO PHAN|TNHH( MTV)?|TRACH NHIEM HUU HAN( MOT THANH VIEN)?|CP)\s+/i, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
  const name = `DNTT_${short || 'KhachHang'}${d.hd ? '_' + (d.hd.split('/').pop() || '').replace(/[^A-Za-z0-9]/g, '') : d.dh ? '_' + d.dh.replace(/[^A-Za-z0-9]/g, '') : ''}.${kind === 'pdf' ? 'pdf' : 'docx'}`;
  let blob;
  try {
    if (kind === 'pdf') { if (!initPdf()) throw new Error('Chưa tải được bộ tạo PDF'); blob = await pdfMake.createPdf(pdfDef(d)).getBlob(); }
    else blob = await wordBlob(d);
  } catch (err) { box.innerHTML = `<div class="msg err">Lỗi khi tạo file: ${esc(err && err.message || err)}</div>`; return false; }
  try {
    if (typeof downloads !== 'undefined' && downloads) await downloads.save({ filename: name, data: blob });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
    box.innerHTML = `<div class="msg ok">Đã tạo <b>${esc(name)}</b>. Kiểm tra lại số tiền và số tài khoản trước khi gửi khách.</div>`; return true;
  } catch (err) { box.innerHTML = `<div class="msg err">Không lưu được file (${esc(err && err.code || err)}).</div>`; return false; }
}

/* ---------- xem nhanh nội dung ngay trên trang ---------- */
function preview() {
  const d = data();
  el('ttPv').innerHTML = model(d).map(p => `<p class="${p.bul ? 'b' : ''}" style="text-align:${p.a || 'left'}${p.size ? ';font-size:1.25em' : ''}">${p.bul ? '• ' : ''}${p.r.map(([t, b, i]) => { let s = esc(t); if (b) s = '<b>' + s + '</b>'; if (i) s = '<i>' + s + '</i>'; return s; }).join('')}</p>`).join('')
    + `<div class="sg"><b>${esc(d.ky.dv)}</b><br><b>${esc(d.ky.cv.toLocaleUpperCase('vi-VN'))}</b><br><br><br><b>${esc(d.ky.ten.toLocaleUpperCase('vi-VN')) || '<span style="color:#c00">(họ tên người ký)</span>'}</b></div>`;
}

/* ---------- câu hỏi sau khi tải hợp đồng ---------- */
let askKind = 'docx';
window.dnttAsk = kind => { askKind = kind; const dlg = el('ttAsk'); if (dlg && dlg.showModal && !dlg.open) dlg.showModal(); };
async function yes() {
  el('ttAsk').close(); fillSrc(); el('ttSrc').value = ''; fromCurrent(); show('tt'); window.scrollTo({ top: 0, behavior: 'smooth' });
  if (el('ttKyTen').value.trim()) await make(askKind);
  else { el('ttMsg').innerHTML = '<div class="msg warn">Đã điền sẵn từ hợp đồng. Gõ <b>họ tên người ký</b> (máy nhớ cho lần sau) rồi bấm Tải Word hoặc Tải PDF.</div>'; el('ttKyTen').focus(); }
}

/* ---------- gắn sự kiện ---------- */
function init() {
  if (!el('viewTT')) return;
  el('ttNgay').value = todayISO(); el('ttHan').value = todayISO(5); loadKy(); fillSrc(); fromCurrent();
  { const h = getHis(); if (!el('ttKg').value.trim() && !rows.length && h.length) { el('ttSrc').value = '0'; fromForm(h[0].form || {}, h[0].items || [], h[0].mau || 'ol'); } }
  el('ttLoad').onclick = () => { const v = el('ttSrc').value; if (v === '') fromCurrent(); else { const r = getHis()[+v]; if (r) fromForm(r.form || {}, r.items || [], r.mau || 'ol'); } el('ttMsg').innerHTML = '<div class="msg ok">Đã lấy thông tin. Kiểm tra lại rồi tải file.</div>'; };
  el('ttAdd').onclick = () => { rows.push({ ten: '', tien: 0 }); renderRows(); preview(); const ins = el('ttRows').querySelectorAll('input[data-f=ten]'); ins[ins.length - 1].focus(); };
  el('ttRows').addEventListener('input', e => { const w = e.target.closest('.tt-row'); if (!w) return; const r = rows[+w.dataset.i];
    if (e.target.dataset.f === 'ten') r.ten = e.target.value; else r.tien = (String(e.target.value).trim().startsWith('-') ? -1 : 1) * parseNum(e.target.value); showTotal(); preview(); });
  el('ttRows').addEventListener('change', e => { if (e.target.dataset.f === 'tien') renderRows(); });
  el('ttRows').addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; rows.splice(+b.dataset.del, 1); renderRows(); preview(); });
  el('ttBank').onchange = () => { autoBank(); saveKy(); preview(); };
  ['ttDh', 'ttMst'].forEach(id => el(id).addEventListener('input', () => { autoBank(); preview(); }));
  ['ttKg', 'ttHd', 'ttHdNgay', 'ttNgay', 'ttNoi', 'ttHan', 'ttTkTen', 'ttTkSo', 'ttTkTai', 'ttNd', 'ttKyDv', 'ttKyCv', 'ttKyTen'].forEach(id => el(id).addEventListener('input', preview));
  ['ttKyDv', 'ttKyCv', 'ttKyTen', 'ttNoi'].forEach(id => el(id).addEventListener('change', saveKy));
  el('ttWord').onclick = () => make('docx'); el('ttPdf').onclick = () => make('pdf');
  el('ttYes').onclick = yes; el('ttNo').onclick = () => el('ttAsk').close();
  el('tabTT').addEventListener('click', () => { fillSrc(); if (!rows.length) fromCurrent(); preview(); });
  preview();
}
window.dnttInit = init;
})();
