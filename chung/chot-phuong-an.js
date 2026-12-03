/* Quy đổi phương án khách đã chốt -> các dòng sản phẩm trên hợp đồng.
   Dùng chung cho /bao-gia/ (nút "Lập hợp đồng") và /hop-dong/ (khung "Chọn nhanh AMIS").
   Mọi con số đi qua đúng công thức của báo giá (calcSoftware, calcAddon, calcHR trong tinh-gia-amis.js),
   nên báo giá và hợp đồng luôn khớp nhau.

   chon = { pkg:'standard'|'professional'|'enterprise', newco:bool, users:số, term:1|2|3|5|7|null,
            meinvoice:id|null, mtt:id|null, inbot:id|null, bankhub:id|null, bhxh:id|null, tncn:id|null, cks:id|null,
            addonCfg:{ meinvoice:{years,disc,promo}, inbot:{years,disc}, mtt:{years,disc}, bhxh:{staff}, tncn:{staff} } }
   Trả về [{nhom, ten, dvt, sl, don_gia, ud}] — ud là số tiền ưu đãi của cả dòng. */
(function (root) {
const KEY = 'pkd02_chuyen_hop_dong';
const ADDON_KEYS = ['meinvoice', 'mtt', 'inbot', 'bankhub', 'bhxh', 'tncn', 'cks'];
const DEFAULT_CFG = { meinvoice: { years: 10, disc: 30, promo: 'pct' }, inbot: { years: 10, disc: 30 }, mtt: { years: 1, disc: '' }, bhxh: { staff: 30 }, tncn: { staff: 30 } };

const plain = s => String(s || '').replace(/\[[BIU]*(#[0-9a-fA-F]{6})?\|([^\]]*)\]/g, '$2').replace(/\s+/g, ' ').trim();
const num = s => { const d = String(s || '').replace(/[^\d]/g, ''); return d ? parseInt(d, 10) : 0; };
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
// Tên in trên hợp đồng (gọn hơn tiêu đề bảng trong báo giá)
const TEN = {
  meinvoice: 'Phần mềm hóa đơn điện tử MISA meInvoice',
  mtt: 'Phần mềm hóa đơn điện tử khởi tạo từ máy tính tiền MISA meInvoice',
  inbot: 'Phần mềm xử lý hóa đơn đầu vào MISA Inbot',
  bankhub: 'Dịch vụ ngân hàng điện tử MISA Bankhub',
  bhxh: 'Phần mềm AMIS Bảo hiểm xã hội',
  tncn: 'Phần mềm AMIS Thuế TNCN',
  cks: 'Chữ ký số MISA (1 USB Token + 1 chữ ký số từ xa MISA eSign Remote)'
};
const pad2 = n => String(n).padStart(2, '0');

function softwareLine(D, c) {
  const pk = D.PKG[c.pkg]; if (!pk || !c.term) return null;
  const t = +c.term, users = Math.max(3, Math.round(c.users || 3)), newco = !!(c.newco && pk.newco);
  const ts = newco ? pk.newco.terms : pk.terms; const def = ts[t]; if (!def) return null;
  const g = root.calcSoftware(pk, t, users, newco);
  // Mô tả: "Thời gian sử dụng: 05 năm. Tài nguyên: 60 tháng sử dụng phần mềm, 500 số hóa đơn GTGT, ..."
  const ls = def.lines.slice(1).map(plain).map(s => s.replace(/^-\s*/, ''));
  const iRes = ls.findIndex(s => /^Tài nguyên/i.test(s));
  const head = (iRes < 0 ? ls : ls.slice(0, iRes)).join('. ');
  const res = iRes < 0 ? [] : ls.slice(iRes + 1);
  const label = pk.label.charAt(0) + pk.label.slice(1).toLowerCase();
  const ten = 'Phần mềm MISA AMIS Kế toán – gói ' + label + ' – ' + pad2(users) + ' người dùng' + (users > 3 ? ' (3 + ' + (users - 3) + ' mua thêm)' : '') +
    '\n' + head + (res.length ? '. Tài nguyên: ' + res.join(', ') : '') + (newco ? '. Giá ưu đãi doanh nghiệp mới thành lập' : '');
  return { nhom: 'terms', ten, dvt: 'Năm', sl: t, don_gia: g.annual, ud: g.disc };
}

function addonLine(D, key, id, cfgAll) {
  const ad = D.ADDONS[key]; if (!ad || id == null || id === '') return null;
  const it = ad.items.find(x => x.id === String(id)); if (!it) return null;
  const cfg = Object.assign({}, DEFAULT_CFG[key] || {}, (cfgAll || {})[key] || {});
  const title = TEN[key] || plain(ad.title);
  if (ad.hr) {
    const hs = Math.max(1, Math.round(cfg.staff || ad.staff)); const g = root.calcHR(ad, hs, it.years);
    return { nhom: key, ten: title + ' – gói ' + pad2(it.years) + ' năm – ' + g.staffBilled + ' nhân sự', dvt: 'Gói', sl: 1, don_gia: g.price, ud: g.disc };
  }
  if (ad.fee) {
    const yrs = Math.max(1, Math.round(cfg.years || ad.years || 1));
    let pct, gift = 0;
    if (ad.mtt) pct = cfg.disc !== '' && cfg.disc != null ? +cfg.disc : ad.tier(it.count);
    else if (ad.giftMax && cfg.promo === 'b1g1') { pct = 0; gift = Math.min(+it.id, ad.giftMax); }
    else pct = cfg.disc != null && cfg.disc !== '' ? +cfg.disc : ad.disc;
    const g = root.calcAddon(ad, it, yrs, pct);
    const goi = plain(it.name).replace(/^Gói\s*/i, '').replace(/\s*-\s*/, '-') + (ad.unit ? ' ' + ad.unit : '');
    const ten = title + ' – gói ' + goi +
      '\nĐã gồm phí duy trì dịch vụ ' + yrs + ' năm (' + fmt(ad.fee) + ' đ/năm)' + (gift ? '. Tặng thêm ' + fmt(gift) + ' hóa đơn' : '');
    return { nhom: key, ten, dvt: 'Gói', sl: 1, don_gia: g.price, ud: g.disc };
  }
  // Bankhub, chữ ký số: giá cố định trong bảng giá
  const price = num(it.price), total = num(it.total);
  const parts = String(it.name).split('\n').map(plain).filter(Boolean);
  const ten = key === 'cks'
    ? title + ' – ' + parts.map((s, i) => i ? s.charAt(0).toLowerCase() + s.slice(1) : s.replace(/^Gói/, 'gói')).join(', ')
    : title + ' – gói ' + it.short + ' thu tiền, thời hạn 10 năm' + (parts[1] ? '\n' + parts.slice(1).join('. ') : '');
  return { nhom: key, ten, dvt: 'Gói', sl: 1, don_gia: price, ud: Math.max(0, price - total) };
}

function lines(D, c) {
  const out = []; const sw = softwareLine(D, c); if (sw) out.push(sw);
  for (const k of ADDON_KEYS) { const l = addonLine(D, k, c[k], c.addonCfg); if (l) out.push(l); }
  return out;
}

// Chuyển từ báo giá sang hợp đồng (cùng tên miền nên dùng chung localStorage)
function send(payload) { try { localStorage.setItem(KEY, JSON.stringify(Object.assign({ ts: Date.now() }, payload))); return true; } catch (e) { return false; } }
function take() {
  try { const s = localStorage.getItem(KEY); if (!s) return null; localStorage.removeItem(KEY); const p = JSON.parse(s);
    return p && Date.now() - p.ts < 2 * 3600 * 1000 ? p : null; } catch (e) { return null; }
}

root.AMIS_HD = { lines, softwareLine, addonLine, send, take, ADDON_KEYS, DEFAULT_CFG, fmt };
})(typeof window !== 'undefined' ? window : globalThis);
