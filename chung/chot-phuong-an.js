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
const ADDON_KEYS = ['meinvoice', 'mtt', 'inbot', 'bankhub', 'bhxh', 'tncn', 'cks', 'ckscao'];
const DEFAULT_CFG = { meinvoice: { years: 10 }, inbot: { years: 10, disc: 30, qty: 1 }, bankhub: { years: 1, disc: 30, extra: 0 }, mtt: { years: 1, disc: '' }, bhxh: { staff: 30 }, tncn: { staff: 30 } };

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
  cks: 'Chữ ký số MISA (1 USB Token + 1 chữ ký số từ xa MISA eSign Remote)',
  ckscao: 'Chữ ký số từ xa nâng cao MISA'
};
const pad2 = n => String(n).padStart(2, '0');

function softwareLine(D, c) {
  const pk = (c.product === 'sme' && D.SME ? D.SME : c.product === 'f360' && D.F360 ? D.F360 : D.PKG)[c.pkg]; if (!pk || !c.term) return null;
  const t = +c.term, users = Math.max(3, Math.round(c.users || 3)), newco = !!(c.newco && pk.newco);
  const ts = newco ? pk.newco.terms : pk.terms; const def = ts[t]; if (!def) return null;
  const g = root.calcSoftware(pk, t, users, newco);
  const label = pk.label.charAt(0) + pk.label.slice(1).toLowerCase();
  const ten = (pk.sme ? 'Phần mềm kế toán MISA SME 2026' : pk.f360 ? 'Bộ giải pháp MISA Finance 360 (AMIS Kế toán + ngân hàng điện tử ' + String(pk.tx).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' giao dịch/năm)' : 'Phần mềm MISA AMIS Kế toán') + ' – gói ' + label + ' – ' + pad2(users) + ' người dùng';
  const thang = c.gift && c.gift.thang && !pk.sme ? Math.max(0, Math.round(+((c.gift.m || {})[t]) || 0)) : 0;
  return { nhom: 'terms', ten: ten + (thang ? ' – tặng thêm ' + thang + ' tháng sử dụng' : '') + (c.gift && c.gift.cks && c.newco ? ' – tặng 1 năm chữ ký số từ xa MISA eSign' : ''), dvt: 'Năm', sl: t, don_gia: g.annual, ud: g.disc };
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
  if (ad.perYear) {
    const yrs = Math.max(1, Math.round(cfg.years || ad.years || 1));
    const pct = cfg.disc != null && cfg.disc !== '' ? +cfg.disc : ad.disc;
    const g = root.calcBankhub(ad, it, yrs, pct);
    const pk = Math.max(0, Math.round(cfg.extra || 0)); const x = pk ? root.calcBankhubExtra(ad, pk, pct) : null;
    return { nhom: key, ten: title + ' – gói ' + it.short + ' (' + fmt(it.count) + ' giao dịch/năm), thời hạn ' + yrs + ' năm, gồm phí khởi tạo ' + fmt(ad.setup) + (x ? '; mua thêm ' + pk + ' gói ' + ad.extra.tx + ' giao dịch' : ''), dvt: 'Gói', sl: 1, don_gia: g.price + (x ? x.price : 0), ud: g.disc + (x ? x.disc : 0) };
  }
  if (ad.policy) {
    const yrs = Math.max(1, Math.round(cfg.years || ad.years || 1)); const g = root.calcMeinv(ad, it, yrs, !!cfg.kem, cfg.big);
    const ten = title + ' – gói ' + plain(it.name).replace(/\s*hóa đơn$/, '') + ' hóa đơn' + (g.gift ? ', tặng thêm ' + fmt(g.gift) + ' hóa đơn' : '') + (cfg.kem ? ' (mua kèm phần mềm kế toán)' : ', thời hạn ' + yrs + ' năm');
    return { nhom: key, ten, dvt: 'Gói', sl: 1, don_gia: g.price, ud: g.disc };
  }
  if (ad.fee) {
    const yrs = Math.max(1, Math.round(cfg.years || ad.years || 1));
    let pct, gift = 0;
    if (ad.mtt) pct = cfg.disc !== '' && cfg.disc != null ? +cfg.disc : ad.tier(it.count);
    else if (ad.giftMax && cfg.promo === 'b1g1') { pct = 0; gift = Math.min(+it.id, ad.giftMax); }
    else pct = cfg.disc != null && cfg.disc !== '' ? +cfg.disc : ad.disc;
    const qty = ad.qty ? Math.max(1, Math.min(999, Math.round(cfg.qty || 1))) : 1;
    const kem = !!cfg.kem; // MTT / Inbot mua kèm phần mềm: không phí duy trì
    const g = root.calcAddon(kem ? Object.assign({}, ad, { fee: 0 }) : ad, it, yrs, pct, qty);
    const goi = plain(it.name).replace(/^Gói\s*/i, '').replace(/\s*-\s*/, '-') + (ad.unit ? ' ' + ad.unit : '');
    const ten = title + ' – gói ' + goi + (gift ? ', tặng thêm ' + fmt(gift) + ' hóa đơn' : '') + (qty > 1 ? ', số lượng ' + pad2(qty) + ' gói (tổng ' + fmt((it.count || +it.id) * qty) + ' ' + (ad.unit || 'hóa đơn') + ')' : '') + (kem ? ' (mua kèm phần mềm kế toán)' : '');
    return { nhom: key, ten, dvt: 'Gói', sl: 1, don_gia: g.price, ud: g.disc };
  }
  // chữ ký số: giá cố định trong bảng giá
  const price = num(it.price), total = num(it.total);
  const parts = String(it.name).split('\n').map(plain).filter(Boolean);
  const ten = key === 'cks' || key === 'ckscao'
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
