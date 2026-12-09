/* Nút "Góp ý" dùng chung cho các trang PKD02.
   Nhân viên điền popup -> gửi tới Google Apps Script của anh Hải -> ghi vào Google Sheet "Góp ý" + gửi email báo.
   Mã nhóm gửi kèm tự động (MA_NHOM bên dưới, phải khớp Apps Script); nhân viên chỉ chọn danh mục sản phẩm.
   Đổi nơi nhận: sửa GOPY_URL (URL ứng dụng web Apps Script, đuôi /exec). Để trống thì ẩn nút. */
(function () {
const GOPY_URL = 'https://script.google.com/macros/s/AKfycbyXH3CzD4pvrI8BDDpvzrJpFbTASA7zfhVEVZC_BZiXxSJfRUPLvRrUP2mVQCWhElRB/exec';
if (!GOPY_URL || typeof document === 'undefined') return;

const LS = 'pkd02_gopy';
const MA_NHOM = 'PKD02'; // khớp MA_NHOM trong Apps Script
const DANH_MUC = ['Phần mềm AMIS Kế toán', 'MISA SME 2026', 'Hóa đơn đầu ra meInvoice', 'Hóa đơn máy tính tiền', 'Hóa đơn đầu vào Inbot', 'Ngân hàng điện tử Bankhub', 'AMIS Bảo hiểm xã hội', 'AMIS Thuế TNCN', 'Chữ ký số', 'Chữ ký số từ xa nâng cao', 'Hợp đồng', 'Đề nghị thanh toán', 'Chung / giao diện trang'];
const LOAI = ['Sai giá / sai cách tính', 'Thêm sản phẩm / gói mới', 'Sửa mô tả, nội dung', 'Giao diện, khó dùng', 'Lỗi không chạy được', 'Khác'];
const TRANG = /\/hop-dong\//.test(location.pathname) ? 'Hợp đồng' : /\/bao-gia\//.test(location.pathname) ? 'Báo giá' : 'Trang chủ';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mem = (() => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } })();

// Ghi lại nhân viên đang chọn gì trên trang báo giá, để anh Hải biết góp ý nói về chỗ nào
function boiCanh() {
  try {
    const st = window.GOPY_ST && window.GOPY_ST(); if (!st || !st.sel) return '';
    const D = window.QUOTE_DATA; const pk = D && (st.product === 'sme' && D.SME ? D.SME : D.PKG)[st.pkg];
    const sel = Object.entries(st.sel).filter(([, v]) => v && v.length).map(([k, v]) => k + ': ' + v.join(', '));
    return [(pk ? pk.label : st.pkg) + (st.newco ? ' (DN mới)' : ''), st.users + ' người dùng', st.lang && st.lang !== 'vi' ? 'song ngữ ' + st.lang : '', ...sel].filter(Boolean).join(' | ');
  } catch (e) { return ''; }
}

const css = `
.gy-btn{position:fixed;right:22px;bottom:22px;z-index:900;display:flex;align-items:center;gap:12px;border:0;border-radius:999px;padding:20px 34px;font:800 26px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff;background:linear-gradient(135deg,#0a8fa1,#12c2d6);box-shadow:0 10px 28px -8px rgba(7,94,110,.6);cursor:pointer}
.gy-btn svg{width:32px;height:32px}
@media(max-width:960px){.gy-btn{bottom:calc(150px + env(safe-area-inset-bottom));right:12px;padding:14px 24px;font-size:20px;gap:10px}.gy-btn svg{width:24px;height:24px}}
@media print{.gy-btn{display:none}}
dialog.gy{border:0;border-radius:20px;padding:0;width:min(520px,calc(100vw - 20px));max-height:calc(100dvh - 20px);color:#12323a;background:#fff;box-shadow:0 30px 80px -20px rgba(4,60,70,.55);font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
dialog.gy::backdrop{background:rgba(4,40,48,.55)}
.gy form{display:flex;flex-direction:column;max-height:calc(100dvh - 20px)}
.gy .h{padding:16px 20px 8px;border-bottom:1px solid #e3eef1}.gy .h h2{margin:0;font-size:19px}.gy .h p{margin:2px 0 0;color:#5b7179;font-size:13.5px}
.gy .b{overflow:auto;padding:10px 20px 6px;display:grid;gap:10px}
.gy label{display:grid;gap:4px;font-weight:700;font-size:14px}
dialog.gy input,dialog.gy select,dialog.gy textarea{font:inherit;font-weight:400;border:1px solid #cfe1e6;border-radius:12px;padding:10px 12px;min-height:44px;background:#fff;color:inherit;width:100%;box-sizing:border-box}
dialog.gy textarea{min-height:110px;resize:vertical}.gy input,.gy textarea,.gy select{text-transform:none;letter-spacing:normal}
.gy input:focus,.gy select:focus,.gy textarea:focus{outline:0;border-color:#12c2d6;box-shadow:0 0 0 3px rgba(18,194,214,.22)}
.gy .gy-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:560px){.gy .gy-row{grid-template-columns:1fr}}
.gy .ctx{font-size:12.5px;color:#5b7179;background:#f1f8fa;border-radius:10px;padding:8px 10px;font-weight:400}
.gy .msg{min-height:20px;font-size:14px;font-weight:700}.gy .msg.err{color:#d93025}.gy .msg.ok{color:#0a8f4a}
.gy .f{display:flex;gap:8px;justify-content:flex-end;padding:12px 20px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #e3eef1}
.gy .f button{font:700 15px/1 inherit;border-radius:12px;padding:12px 18px;min-height:44px;cursor:pointer;border:1px solid #cfe1e6;background:#fff;color:#12323a}
.gy .f button.go{border:0;color:#fff;background:linear-gradient(135deg,#0a8fa1,#12c2d6)}.gy .f button:disabled{opacity:.6;cursor:wait}
@media(prefers-color-scheme:dark){dialog.gy{background:#0f2a31;color:#e6f6f9}dialog.gy input,dialog.gy select,dialog.gy textarea,dialog.gy .f button{background:#123740;border-color:#24535e;color:#e6f6f9}.gy .ctx{background:#123740;color:#a9c9d0}.gy .h,.gy .f{border-color:#24535e}.gy .h p{color:#a9c9d0}}
`;
const st0 = document.createElement('style'); st0.textContent = css; document.head.appendChild(st0);

const btn = document.createElement('button');
btn.type = 'button'; btn.className = 'gy-btn'; btn.title = 'Góp ý cho anh Hải';
btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>Góp ý';
document.body.appendChild(btn);

let dlg;
function open() {
  if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'gy'; document.body.appendChild(dlg); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); }
  const ctx = boiCanh();
  dlg.innerHTML = `<form method="dialog"><div class="h"><h2>Góp ý cải tiến</h2><p>Góp ý được gửi tới anh Hải duyệt. Duyệt xong trang sẽ được sửa.</p></div>
  <div class="b">
    <label>Họ tên<input name="ten" required maxlength="80" value="${esc(mem.ten || '')}" autocomplete="name"></label>
    <div class="gy-row"><label>Danh mục sản phẩm<select name="dm" required><option value="">-- Chọn danh mục --</option>${DANH_MUC.map(l => `<option${l === mem.dm ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
    <label>Loại góp ý<select name="loai">${LOAI.map(l => `<option>${esc(l)}</option>`).join('')}</select></label></div>
    <label>Nội dung<textarea name="noiDung" required maxlength="3000" placeholder="Ví dụ: gói BH-5.000 thiếu trong danh sách; giá MEIR-2.000 đúng ra là ..."></textarea></label>
    <label>Ảnh chụp màn hình (không bắt buộc)<input name="anh" type="file" accept="image/*"></label>
    ${ctx ? `<div class="ctx"><b>Đang chọn trên trang (gửi kèm):</b> ${esc(ctx)}</div>` : ''}
    <div class="msg" aria-live="polite"></div>
  </div>
  <div class="f"><button value="cancel" formnovalidate>Đóng</button><button type="button" class="go">Gửi góp ý</button></div></form>`;
  dlg.querySelector('.go').onclick = () => send(ctx);
  dlg.showModal();
}

// Thu nhỏ ảnh còn tối đa 1400px, JPEG, để gửi nhanh trên 4G
function shrink(file) {
  return new Promise((res, rej) => {
    if (!file) return res('');
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, 1400 / Math.max(img.width, img.height)); const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.82)); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Không đọc được ảnh')); };
    img.src = url;
  });
}

async function send(ctx) {
  const f = dlg.querySelector('form'), msg = dlg.querySelector('.msg'), go = dlg.querySelector('.go');
  const v = n => f.elements[n].value.trim();
  msg.className = 'msg';
  if (!v('ten') || !v('dm') || !v('noiDung')) { msg.className = 'msg err'; msg.textContent = 'Điền họ tên, chọn danh mục sản phẩm và ghi nội dung.'; return; }
  go.disabled = true; go.textContent = 'Đang gửi...';
  try {
    const anh = await shrink(f.elements.anh.files[0]);
    const r = await fetch(GOPY_URL, { method: 'POST', body: JSON.stringify({ ten: v('ten'), ma: MA_NHOM, loai: v('dm') + ' · ' + v('loai'), noiDung: v('noiDung'), trang: TRANG, boiCanh: ctx, anh }) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.loi === 'Sai mã nhóm' ? 'Trang chưa khớp mã với Google Sheet, báo anh Hải.' : (j.loi || 'Gửi không được'));
    try { localStorage.setItem(LS, JSON.stringify({ ten: v('ten'), dm: v('dm') })); } catch (e) {}
    mem.ten = v('ten'); mem.dm = v('dm');
    msg.className = 'msg ok'; msg.textContent = 'Đã gửi. Cảm ơn bạn, anh Hải sẽ xem và duyệt.';
    f.elements.noiDung.value = ''; f.elements.anh.value = '';
    go.textContent = 'Gửi góp ý khác'; go.disabled = false;
  } catch (e) {
    const m = e && e.message || '';
    msg.className = 'msg err';
    msg.textContent = !navigator.onLine ? 'Máy đang mất mạng, kết nối lại rồi bấm Gửi lại.'
      : /fetch|network|load/i.test(m) ? 'Chưa gửi được tới Google Sheet của anh Hải (lỗi cài đặt phía Google). Nội dung vẫn giữ nguyên, bạn chụp màn hình gửi anh Hải nhé.'
      : /JSON|token/i.test(m) ? 'Google Sheet chưa sẵn sàng nhận góp ý. Bạn chụp màn hình gửi anh Hải nhé.' : m;
    go.textContent = 'Gửi lại'; go.disabled = false;
  }
}
btn.addEventListener('click', open);
})();
