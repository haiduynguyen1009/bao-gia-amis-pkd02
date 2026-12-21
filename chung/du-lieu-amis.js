/* Bảng giá + nội dung báo giá AMIS. Dùng chung cho /bao-gia/ và /hop-dong/. Sửa giá ở đây. */
/* Dữ liệu báo giá AMIS – lấy từ 3 mẫu PDF (Standard, Professional, Enterprise).
   Cú pháp chữ: [B|đậm] [I|nghiêng] [U|gạch chân] [#ff0000|màu] – có thể ghép: [BI#ff0000|...] */
(function (root) {
const RED = '#ff0000', BLUE = '#1c4587';
const LOI_ICH = [
  '[BU|Lợi ích:]',
  '- Làm việc mọi lúc mọi nơi trên mọi thiết bị thông qua internet mà không cần cài đặt vào máy tính, có thể chạy trên nhiều nền tảng (Windows, Macbook..)',
  '- Dữ liệu lưu tại Máy chủ cloud của MISA, đạt chứng chỉ bảo mật quốc tế, đảm bảo dữ liệu an toàn tuyệt đối',
  '- Tích hợp Mobile App giúp tra cứu báo cáo trên điện thoại. (Doanh thu, chi phí, công nợ, tồn kho…)',
  '- Tự động cập nhật các thông tư, nghị định, chính sách thuế & tính năng mới trong suốt thời gian thuê bao.',
  '[BU|Quy định chung:]',
  '- Khách hàng được tạo tối đa [B|03 (ba) dữ liệu] cho [B|một năm tài chính].',
  '- Số lượng người dùng tại mỗi gói phần mềm được tính dựa trên số lượng người dùng[B| truy cập đồng thời cùng thời điểm ]trên dữ liệu của công ty hoặc/và chi nhánh.'
];
const CHUYEN_GOI = '- Trường hợp khách hàng muốn chuyển đổi lên gói nhiều nghiệp vụ hơn cần thanh toán khoản chênh lệch giữa hai gói theo thời gian sử dụng còn lại.';
const DOI_TT = '- Trong thời gian sử dụng nếu Doanh nghiệp có thay đổi thông tin giấy phép kinh doanh sẽ được thay đổi miễn phí bao gồm: Tên Công ty, Địa chỉ, với điều kiện [B|KHÔNG THAY ĐỔI MÃ SỐ THUẾ].';
const C_DAO_TAO = '- Khách hàng không mua chương trình đào tạo riêng cho doanh nghiệp, sẽ đào tạo tập trung online qua nền tảng Zoom với nhiều đơn vị khác, link tham gia do NVKD MISA gửi lại và lịch học sẽ do MISA sắp xếp.';
const C_CHUNG = [
  '- Phần mềm MISA AMIS không giới hạn dung lượng cho tất cả ứng dụng.',
  '- Phí thuê bao hàng năm được tính theo kỳ 12 tháng/lần.',
  '- Trường hợp khách hàng muốn chuyển đổi lên gói nhiều nghiệp vụ hơn hoặc mua thêm người dùng bổ sung, khách hàng sẽ thanh toán cho MISA khoản phí thuê bao chênh lệch giữa hai gói theo thời gian sử dụng còn lại của khách hàng.',
  '- MISA không hoàn trả chi phí sau khi khách hàng xác nhận thanh toán và đồng ý kích hoạt thuê bao.',
  '- Phần mềm và dịch vụ của MISA không thuộc đối tượng chịu thuế GTGT nên Quý khách không cần phải trả thêm tiền thuế GTGT.'
];
function dSteps(acc, bank, liveChat) {
  return [
    '- Bước 1: MISA xác nhận với khách hàng qua email về gói sản phẩm, số tiền và thông tin Công ty.',
    '- Bước 2: MISA kích hoạt đơn hàng điện tử theo gói sản phẩm và thông tin Công ty đã xác nhận với khách hàng.',
    '- Bước 3: Khách hàng thanh toán cho MISA bằng hình thức chuyển khoản theo thông tin đã có trên đơn đặt hàng.',
    { kv: 'Chủ tài khoản:', v: '[B|CÔNG TY CỔ PHẦN MISA]' },
    { kv: 'Số tài khoản:', v: acc },
    { kv: 'Mở tại:', v: bank },
    { kv: 'Nội dung:', v: '{TT}' },
    '- Bước 4: MISA tiến hành xuất hóa đơn GTGT và cấp bản quyền GPSD vào email khách hàng đã cung cấp.',
    '- Bước 5: Nhân viên hỗ trợ triển khai của MISA sẽ đồng hành với doanh nghiệp trong [B|30 ngày đầu tiên] để hướng dẫn và giải đáp vướng mắc' + (liveChat ? ' qua live chat.' : '.'),
    '- Bước 6: Sau 30 ngày, Khách hàng sẽ được chuyển qua nhân viên chăm sóc sau bán hàng để giải đáp các vướng mắc khi cần.'
  ];
}
const NHOM = [
  ['1. Tiền & Ngân hàng', 'Quỹ - Thủ quỹ - Ngân hàng - Khế ước vay'],
  ['2. Quy trình', 'Quản lý phê duyệt - Thiết lập quy trình phê duyệt - Đồng bộ thông tin phê duyệt']
];
const lines = arr => arr.flatMap(([h, t]) => t ? ['[B|' + h + ']', t] : ['[B|' + h + ']']);
const GIAO_TIEP = 'Chat nội bộ - Lịch làm việc - Quản lý email - Quản lý tài liệu';
const KET_NOI = 'Sàn thương mại điện tử (Tiktok,Shoppee) - Phần mềm bán hàng, hóa đơn - Ngân hàng điện tử';
const AVA = 'Hỏi đáp chuyên gia kế toán AI - Tự động hạch toán - Tự động kiểm tra, đối chiếu - Tự động phân tích báo cáo';
const TONG_HOP = 'Kết chuyển lãi lỗ - Báo cáo tài chính - Phân tích tài chính cơ bản';
const GIA_THANH = 'Tập hợp chi phí - Phân bổ chi phí - Tính giá thành (Sản xuất, Công trình, Hợp đồng - đơn hàng)';

const PKG = {
  standard: {
    label: 'STANDARD', annual: 4550000, extraUser: 1350000,
    swHead: ['1. Phần mềm MISA AMIS Kế toán', 'Gói sản phẩm/dịch vụ\n3 USER', 'Đơn giá\n(VND)', 'Ưu đãi', 'Thành tiền\n(VND)'],
    desc: ['Gói Standard - 3 người dùng', '[I|- ][BI|Đơn giá: ][BI#ff0000|4.550.000/Năm/3 users/1 năm]', '[I|- Chi phí mua thêm user: 1.350.000/Năm/1 user/1 năm]', '- Thông tư 133, 99',
      ...lines([['1. Tiền & Ngân hàng', 'Quỹ - Thủ quỹ - Ngân hàng'], ...NHOM.slice(1), ['3. Bán hàng'], ['4. Mua hàng'], ['5. Kho'], ['6. Thuế'], ['7. Công cụ dụng cụ'], ['8. Tổng hợp', TONG_HOP], ['9. Giao tiếp & trợ lý cá nhân', GIAO_TIEP], ['10. Cổng kết nối bên ngoài', KET_NOI], ['11. Trợ lý AI - AVA', AVA]])],
    pmBold: false, pmLabelBold: false,
    terms: {
      3: { lines: ['[B#ff0000|Gói 3 năm]', '[B|Thời gian sử dụng: 03 năm]', 'Tài nguyên bao gồm:', '- Thời gian sử dụng 36 tháng', '- 300 số hóa đơn GTGT', '- 300 lượt xử lý hóa đơn'], price: '13.650.000', disc: '2.821.000', total: '10.829.000', pm: '300.806' },
      5: { lines: ['[B#ff0000|Gói 5 năm]', '[B|Thời gian sử dụng: 05 năm]', 'Tài nguyên bao gồm:', '- Thời gian sử dụng 60 tháng', '- 500 số hóa đơn GTGT', '- 500 lượt xử lý hóa đơn'], price: '22.750.000', disc: '4.959.500', total: '17.790.500', pm: '296.508' },
      7: { lines: ['[B#ff0000|Gói 7 năm]', '[B|Thời gian sử dụng: 07 năm]', 'Tài nguyên bao gồm:', '- Thời gian sử dụng 84 tháng', '- 700 số hóa đơn GTGT', '- 700 lượt xử lý hóa đơn'], price: '31.850.000', disc: '7.098.000', total: '24.752.000', pm: '294.667' }
    },
    newco: { pmBold: false, pmLabelBold: false, terms: {
      3: { lines: ['[B#ff0000|Gói 3 năm]', '[B|Thời gian sử dụng: 03 năm]', 'Tài nguyên bao gồm:', '- 3 năm sử dụng phần mềm', '- 300 số hóa đơn GTGT', '- 300 lượt xử lý hóa đơn', 'Tặng 1 năm chữ ký số từ xa'], price: '13.650.000', disc: '3.458.000', total: '10.192.000', pm: '283.111' },
      5: { lines: ['[B#ff0000|Gói 5 năm]', '[B|Thời gian sử dụng: 05 năm]', 'Tài nguyên bao gồm:', '- 5 năm sử dụng phần mềm', '- 500 số hóa đơn GTGT', '- 500 lượt xử lý hóa đơn', 'Tặng 1 năm chữ ký số từ xa'], price: '22.750.000', disc: '6.006.000', total: '16.744.000', pm: '279.067' },
      7: { lines: ['[B#ff0000|Gói 7 năm]', '[B|Thời gian sử dụng: 07 năm]', 'Tài nguyên bao gồm:', '- 7 năm sử dụng phần mềm', '- 700 số hóa đơn GTGT', '- 700 lượt xử lý hóa đơn', 'Tặng 1 năm chữ ký số từ xa'], price: '31.850.000', disc: '8.554.000', total: '23.296.000', pm: '277.333' } } },
    bRules: [...LOI_ICH, CHUYEN_GOI, DOI_TT],
    c: C_CHUNG,
    d: dSteps('[B|55556666]', '[B|Hội Sở Ngân hàng TMCP Á Châu ACB]', false)
  },
  professional: {
    label: 'PROFESSIONAL', annual: 5750000, extraUser: 1750000,
    swHead: ['1. Phần mềm MISA AMIS Kế toán', 'Gói sản phẩm/dịch vụ\n[B#ff0000|(03 users)]', 'Đơn giá\n(VND)', 'Giảm giá\n(VND)', 'Thành tiền\n(VND)'],
    desc: ['- Gói Professional - 3 người dùng', '[I|-][BI| Đơn giá: 5.750.000/năm/3 người dùng/ 1 năm]', '[I|- Mua thêm người dùng: 1.750.000/năm/1 người dùng]', '- Thông tư 133, 99',
      ...lines([...NHOM, ['3. Bán hàng'], ['4. Mua hàng'], ['5. Kho'], ['6. Thuế'], ['7. Công cụ dụng cụ & tài sản cố định'], ['8. Tính lương cơ bản', 'Lập bảng lương - Thông báo lương - Hồ sơ nhân sự'], ['9. Tổng hợp', TONG_HOP], ['10. Giao tiếp & trợ lý cá nhân', GIAO_TIEP], ['11. Cổng kết nối bên ngoài', KET_NOI], ['12. Trợ lý AI - AVA', AVA]])],
    pmBold: true, pmLabelBold: false,
    terms: {
      3: { lines: ['[B#ff0000|Gói 3 năm]', 'Thời gian sử dụng: [B|03 năm]', 'Tài nguyên bao gồm:', '- 36 tháng sử dụng phần mềm', '- 300 số hóa đơn GTGT', '- 300 lượt xử lý hóa đơn'], price: '17.250.000', disc: '3.565.000', total: '13.685.000', pm: '380.139' },
      5: { lines: ['[B#ff0000|Gói 5 năm]', 'Thời gian sử dụng: [B|05 năm]', 'Tài nguyên bao gồm:', '- 60 tháng sử dụng phần mềm', '- 500 số hóa đơn GTGT', '- 500 lượt xử lý hóa đơn'], price: '28.750.000', disc: '6.267.500', total: '22.482.500', pm: '374.708' },
      7: { lines: ['[B#ff0000|Gói 7 năm]', 'Thời gian sử dụng: [B|07 năm]', 'Tài nguyên bao gồm:', '- 84 tháng sử dụng phần mềm', '- 700 số hóa đơn GTGT', '- 700 lượt xử lý hóa đơn'], price: '40.250.000', disc: '8.970.000', total: '31.280.000', pm: '372.381' }
    },
    newco: { pmBold: true, pmLabelBold: false, terms: {
      3: { lines: ['[B#ff0000|Gói 3 năm]', 'Thời gian sử dụng: [B#ff0000|03 năm]', 'Tài nguyên bao gồm:', '- 36 tháng sử dụng phần mềm', '- Tặng 300 số hóa đơn VAT', '- Tặng 300 lượt xử lý hóa đơn Inbot'], price: '17.250.000', disc: '4.370.000', total: '12.880.000', pm: '357.778' },
      5: { lines: ['[B#ff0000|Gói 5 năm]', 'Thời gian sử dụng: [B#ff0000|05 năm]', 'Tài nguyên bao gồm:', '- 60 tháng sử dụng phần mềm', '- Tặng 500 số hóa đơn VAT', '- Tặng 500 lượt xử lý hóa đơn Inbot'], price: '28.750.000', disc: '7.590.000', total: '21.160.000', pm: '352.667' },
      7: { lines: ['[B#ff0000|Gói 7 năm]', 'Thời gian sử dụng: [B#ff0000|07 năm]', 'Tài nguyên bao gồm:', '- 84 tháng sử dụng phần mềm', '- Tặng 700 số hóa đơn GTGT', '- Tặng 700 lượt xử lý hóa đơn đầu vào'], price: '40.250.000', disc: '10.810.000', total: '29.440.000', pm: '350.476' } } },
    bRules: [...LOI_ICH, CHUYEN_GOI, DOI_TT],
    c: [C_DAO_TAO, ...C_CHUNG],
    d: dSteps('[B|55556666 ][I|(Bốn số 5, bốn số 6)]', '[B|Hội Sở Ngân Hàng TMCP Á Châu ACB - Hồ Chí Minh]', true)
  },
  enterprise: {
    label: 'ENTERPRISE', annual: 6950000, extraUser: 2150000,
    swHead: ['1. Phần mềm MISA AMIS Kế toán', 'Gói sản phẩm/dịch vụ\n[B#ff0000|(03 users)]', 'Đơn giá\n(VND)', 'Ưu đãi', 'Tiền thanh toán'],
    desc: ['[B#ff0000|Gói Enterprise - 3 người dùng]', '[B|- Chi phí: 6.950.000/3user 1 năm]', '- Mua thêm người dùng: 2.150.000/1 năm/1 người dùng', '- Thông tư 133, 99',
      ...lines([...NHOM, ['3. Bán hàng'], ['4. Mua hàng'], ['5. Kho'], ['6. Thuế'], ['7. Công cụ dụng cụ & tài sản cố định'], ['8. Tính lương cơ bản', 'Lập bảng lương - Thông báo lương - Hồ sơ nhân sự'], ['9. Giá thành', GIA_THANH], ['10. Tổng hợp', TONG_HOP], ['11. Giao tiếp & trợ lý cá nhân', GIAO_TIEP], ['12. Cổng kết nối bên ngoài', KET_NOI], ['13. Trợ lý AI - AVA', AVA]])],
    pmBold: true, pmLabelBold: true,
    terms: {
      3: { lines: ['[B#ff0000|Gói 3 năm]', 'Thời gian sử dụng: [B#ff0000|03 năm]', 'Tài nguyên kèm theo:', '- 300 số hóa đơn GTGT', '- 300 số xử lý hóa đơn đầu vào'], price: '20.850.000', disc: '4.309.000', total: '16.541.000', pm: '459.472' },
      5: { lines: ['[B#ff0000|Gói 5 năm]', 'Thời gian sử dụng: [B#ff0000|05 năm]', 'Tài nguyên kèm theo:', '- 500 số hóa đơn GTGT', '- 500 số xử lý hóa đơn đầu vào'], price: '34.750.000', disc: '7.575.500', total: '27.174.500', pm: '452.908' },
      7: { lines: ['[B#ff0000|Gói 7 năm]', 'Thời gian sử dụng: [B#ff0000|07 năm]', 'Tài nguyên kèm theo:', '- 700 số hóa đơn GTGT', '- 700 số xử lý hóa đơn đầu vào'], price: '48.650.000', disc: '10.842.000', total: '37.808.000', pm: '450.095' }
    },
    newco: { pmBold: false, pmLabelBold: false, terms: {
      3: { lines: ['[B#ff0000|Gói 3 năm]', 'Thời gian sử dụng: [B#ff0000|03 năm]', 'Tài nguyên tặng bao gồm:', '- 300 số hóa đơn GTGT', '- 300 lượt xử lý hóa đơn'], price: '20.850.000', disc: '5.282.000', total: '15.568.000', pm: '432.444' },
      5: { lines: ['[B#ff0000|Gói 5 năm]', 'Thời gian sử dụng: [B#ff0000|05 năm]', 'Tài nguyên tặng bao gồm:', '- 500 số hóa đơn GTGT', '- 500 lượt xử lý hóa đơn'], price: '34.750.000', disc: '9.174.000', total: '25.576.000', pm: '426.267' },
      7: { lines: ['[B#ff0000|Gói 7 năm]', 'Thời gian sử dụng: [B#ff0000|07 năm]', 'Tài nguyên tặng bao gồm:', '- 700 số hóa đơn GTGT', '- 700 lượt xử lý hóa đơn'], price: '48.650.000', disc: '13.066.000', total: '35.584.000', pm: '423.619' } } },
    bRules: [...LOI_ICH, CHUYEN_GOI, DOI_TT],
    c: [C_DAO_TAO, ...C_CHUNG],
    d: dSteps('[B|55556666 ][I|(Bốn số 5, bốn số 6)]', '[B|Hội Sở Ngân Hàng TMCP Á Châu ACB - Hồ Chí Minh]', false)
  }
};
// Enterprise Plus (18/12/2026): như Enterprise + Phân tích tài chính nâng cao + Ngân sách; 8.150.000/năm/3 người dùng, thêm người dùng 2.550.000.
// Chính sách giảm và tài nguyên kèm theo dùng chung với Enterprise.
{ const e = PKG.enterprise, cp = t => { const r = {}; for (const k in t) r[k] = Object.assign({}, t[k], { lines: t[k].lines.slice() }); return r; };
  PKG.enterprisePlus = Object.assign({}, e, {
    label: 'ENTERPRISE PLUS', annual: 8150000, extraUser: 2550000,
    desc: ['[B#ff0000|Gói Enterprise Plus - 3 người dùng]', '[B|- Chi phí: 8.150.000/3user 1 năm]', '- Mua thêm người dùng: 2.550.000/1 năm/1 người dùng', '- Thông tư 133, 99',
      ...lines([...NHOM, ['3. Bán hàng'], ['4. Mua hàng'], ['5. Kho'], ['6. Thuế'], ['7. Công cụ dụng cụ & tài sản cố định'], ['8. Tính lương cơ bản', 'Lập bảng lương - Thông báo lương - Hồ sơ nhân sự'], ['9. Giá thành', GIA_THANH], ['10. Tổng hợp', 'Kết chuyển lãi lỗ - Báo cáo tài chính - Phân tích tài chính nâng cao'], ['11. Ngân sách'], ['12. Giao tiếp & trợ lý cá nhân', GIAO_TIEP], ['13. Cổng kết nối bên ngoài', KET_NOI], ['14. Trợ lý AI - AVA', AVA]])],
    terms: cp(e.terms), newco: Object.assign({}, e.newco, { terms: cp(e.newco.terms) })
  }); }

// Sản phẩm đi kèm – dùng chung cho cả 3 gói
const ADDONS = {
  meinvoice: {
    title: 'Phần mềm phát hành hóa đơn điện tử- MISA meInvoice',
    head: ['Gói sản phẩm', 'Đơn giá\n(VND)', 'Ưu đãi', 'Thành tiền\n(Sau ưu đãi)'],
    desc: ['- Miễn phí tư vấn thủ tục đăng ký sử dụng hóa đơn với Cơ quan Thuế.'],
    descSize: 9.3, policy: true,
    fee: 500000, years: 10, disc: 0, giftMax: 10000,
    // chính sách 08/12/2026: phí duy trì giảm 10% (mua 3-4 năm) / 30% (từ 5 năm), chỉ giảm trên phí duy trì;
    // gói 500 - 10.000 HĐ mua 1 tặng 1; gói từ 20.000 HĐ giảm 30% phí gói hóa đơn. Các ưu đãi áp dụng đồng thời.
    policyDesc: [], // 10/12/2026: anh Hải bỏ 3 dòng chính sách đỏ trong mô tả (ưu đãi vẫn tính như cũ)
    items: [
      { id: '500', name: 'MEIR-500 hóa đơn', pkg: 650000 },
      { id: '1000', name: 'MEIR-1.000 hóa đơn', pkg: 1050000 },
      { id: '2000', name: 'MEIR-2.000 hóa đơn', pkg: 1550000 },
      { id: '5000', name: 'MEIR-5.000 hóa đơn', pkg: 3150000 },
      { id: '10000', name: 'MEIR-10.000 hóa đơn', pkg: 5250000 },
      { id: '20000', name: 'MEIR-20.000 hóa đơn', pkg: 9150000 },
      { id: '50000', name: 'MEIR-50.000 hóa đơn', pkg: 19950000 },
      { id: '100000', name: 'MEIR-100.000 hóa đơn', pkg: 32000000 },
      { id: '200000', name: 'MEIR-200.000 hóa đơn', pkg: 60000000 },
      { id: '300000', name: 'MEIR-300.000 hóa đơn', pkg: 84000000 }
    ]
  },
  mtt: {
    title: 'Phần mềm phát hành hóa đơn- MISA meInvoice-Hóa đơn khởi tạo từ máy tính tiền', mtt: true,
    head: ['Gói sản phẩm', 'Đơn giá\n(VND)', 'Ưu đãi', 'Thành tiền\n(Sau ưu đãi)'],
    desc: ['- Miễn phí tư vấn thủ tục đăng ký sử dụng hóa đơn với Cơ quan Thuế.'],
    descSize: 9.3, fee: 500000, years: 1,
    // ưu đãi khách mua mới theo số hóa đơn: dưới 10k: 10%, 10k đến dưới 100k: 20%, từ 100k: 30%
    tier: n => n >= 100000 ? 30 : n >= 10000 ? 20 : 10,
    items: [
      { id: '5000', count: 5000, name: 'MEIMTT-5.000 hóa đơn', pkg: 1950000 },
      { id: '10000', count: 10000, name: 'MEIMTT-10.000 hóa đơn', pkg: 3050000 },
      { id: '20000', count: 20000, name: 'MEIMTT-20.000 hóa đơn', pkg: 5650000 },
      { id: '50000', count: 50000, name: 'MEIMTT-50.000 hóa đơn', pkg: 11650000 },
      { id: '100000', count: 100000, name: 'MEIMTT-100.000 hóa đơn', pkg: 19950000 },
      { id: '200000', count: 200000, name: 'MEIMTT-200.000 hóa đơn', pkg: 33950000 },
      { id: '500000', count: 500000, name: 'MEIMTT-500.000 hóa đơn', pkg: 74950000 },
      { id: '1000000', count: 1000000, name: 'MEIMTT-1.000.000 hóa đơn', pkg: 129950000 },
      { id: '2000000', count: 2000000, name: 'MEIMTT-2.000.000 hóa đơn', pkg: 259900000 },
      { id: '3000000', count: 3000000, name: 'MEIMTT-3.000.000 hóa đơn', pkg: 389850000 },
      { id: '4000000', count: 4000000, name: 'MEIMTT-4.000.000 hóa đơn', pkg: 519800000 },
      { id: '5000000', count: 5000000, name: 'MEIMTT-5.000.000 hóa đơn', pkg: 649750000 }
    ]
  },
  inbot: {
    title: 'Phần mềm xử lý hóa đơn MISA Inbot',
    head: ['Gói sản phẩm/dịch vụ', 'Đơn giá\n(VND)', 'Giảm giá\n(VND)', 'Thành tiền\n(VND)'],
    desc: ['- Không giới hạn số lượng người dùng',
      '- Tự động tra cứu, phân tích và kiểm tra thông tin hóa đơn đầu vào. Kết nối đồng bộ trực tiếp với phần mềm kế toán, Lưu trữ hóa đơn điện tử đầu vào 10 năm theo quy định của Bộ Tài Chính.',
      '- Tích hợp hóa đơn GTGT đã xuất bên các NCC khác (Viettel, BKAV, VNPT...)',
      '- Phần mềm xử lý hóa đơn MISA meInvoice đáp ứng tính năng Tự động tải hóa đơn từ cổng thông tin hóa đơn điện tử của tổng cục thuế về để xử lý (áp dụng với hóa đơn đầu vào, đầu ra nghị định 123/2020/NĐ-CP), sau đó hóa đơn sẽ được tự động đồng bộ vào phần mềm kế toán, giúp kế toán tiết kiệm rất nhiều thời gian, công sức vì không phải tự đăng nhập vào trang tra cứu hóa đơn của TCT để tải hóa đơn về, sau đó mới up load hoặc gửi hóa đơn vào chương trình và nhập liệu hóa đơn vào phần mềm kế toán.',
      '=>> Tiết kiệm 80% thời gian nhập liệu đầu vào'],
    descSize: 8.2, sharedFmt: p => 'Giảm ' + p + '%', sharedColor: '#073763', unit: 'lượt xử lý',
    fee: 500000, years: 10, disc: 30, qty: true, // qty: nhân viên chọn số lượng gói mua
    items: [
      { id: '1000', name: 'Gói MEIX - 1.000', pkg: 690000 },
      { id: '2000', name: 'Gói MEIX - 2.000', pkg: 1190000 },
      { id: '5000', name: 'Gói MEIX - 5.000', pkg: 2490000 },
      { id: '10000', name: 'Gói MEIX - 10.000', pkg: 4490000 },
      { id: '20000', name: 'Gói MEIX - 20.000', pkg: 7990000 },
      { id: '50000', name: 'Gói MEIX - 50.000', pkg: 17490000 },
      { id: '100000', name: 'Gói MEIX - 100.000', pkg: 30990000 }
    ]
  },
  bankhub: {
    title: 'Dịch vụ ngân hàng điện tử - MISA Bankhub',
    head: ['Gói sản phẩm/dịch vụ', 'Đơn giá\n(VND)', 'Ưu đãi', 'Thành tiền\n(VND)'],
    // giá theo năm × số năm nhân viên chọn, % giảm nhân viên tự nhập
    // 08/12/2026: phí khởi tạo 1.000.000 (thanh toán 1 lần) + giá gói/năm × số năm; mặc định giảm 30% trên tổng
    perYear: true, setup: 1000000, years: 1, disc: 30, unit: 'giao dịch', extra: { tx: 50, price: 59000 },
    desc: ['[B|Ngân hàng điện tử: Kết nối Vietinbank, Vietcombank, MBbank, BIDV, MSB, Techcombank, SHB, ACB, TPbank, Vpbank]',
      '- Kết nối tài khoản ngân hàng để sử dụng các nghiệp vụ ngân hàng điện tử ngay trên các phần mềm kế toán',
      '• [B|Nghiệp vụ Chi tiền:] Lập lệnh chuyển tiền; Phê duyệt lệnh chuyển tiền từ nhiều ngân hàng khác nhau ngay trên một hệ thống, giúp tiết kiệm 90% thời gian hạch toán/phê duyệt chứng từ.',
      '• [B|Nghiệp vụ Tra cứu:] Tức thời tra cứu số dư, lịch sử giao dịch giúp tiết kiệm 50% thời gian tra cứu trên nhiều hệ thống.',
      '• [B|Nghiệp vụ thu tiền:]',
      '>o Tự động tạo QRCode thanh toán theo từng đơn hàng và khoản phải thu;',
      '>o Tự động xác nhận thanh toán và hạch toán chứng từ thu tiền ngay khi người mua thanh toán thành công giúp tiết kiệm 100% thời gian tra cứu tiền về, giảm thiểu 100% sai sót khi hạch toán chứng từ thủ công.'],
    descSize: 8.6,
    items: [
      { id: '500', count: 500, short: 'BH-500', name: 'Gói BH-500', annual: 590000 },
      { id: '2000', count: 2000, short: 'BH-2.000', name: 'Gói BH-2.000', annual: 2190000 },
      { id: '5000', count: 5000, short: 'BH-5.000', name: 'Gói BH-5.000', annual: 4990000 },
      { id: '10000', count: 10000, short: 'BH-10.000', name: 'Gói BH-10.000', annual: 8990000 }
    ]
  },
  bhxh: {
    title: 'AMIS Bảo hiểm xã hội', hr: true,
    head: ['Gói sản phẩm/dịch vụ', 'Đơn giá\n(VND)', 'Ưu đãi', 'Thành tiền\n(VND)'],
    desc: ['Amis BHXH:',
      '• Tự động cập nhật thông tin hồ sơ BHXH giúp tiết kiệm thời gian nhập hồ sơ cho lao động mới',
      '• Tự động đối chiếu và phát hiện sai lệch khi có chênh lệch với cơ quan BHXH',
      '• Sử dụng phần mềm bảo hiểm xã hội AMIS nộp hồ sơ, đóng BHXH ngay tại nhà/cơ quan',
      '• Tự động tổng hợp danh sách nộp BHXH, chi trả chế độ BHXH',
      '• Tiết kiệm và tối ưu thời gian tính toán và đối chiếu số liệu với cơ quan BHXH',
      '• Chi phí mua thêm 10 nhân sự là 80.000đ/năm'],
    descSize: 9.0, base: 240000, baseStaff: 30, extraBlock: 10, extraPrice: 80000, staff: 30,
    items: [{ id: '1', years: 1 }, { id: '3', years: 3 }, { id: '5', years: 5 }, { id: '7', years: 7 }]
  },
  tncn: {
    title: 'AMIS Thuế TNCN', hr: true,
    head: ['Gói sản phẩm/dịch vụ', 'Đơn giá\n(VND)', 'Ưu đãi', 'Thành tiền\n(VND)'],
    desc: ['Mô tả chi tiết:',
      '• AMIS Thuế TNCN đáp ứng đầy đủ nghiệp vụ chứng từ khấu trừ thuế TNCN điện tử theo Thông tư 78 và Nghị định 123 như:',
      '>Đăng ký sử dụng chứng từ điện tử với CQ Thuế',
      '>Phát hành/hủy chứng từ khấu trừ thuế TNCN',
      '>Lập và nộp bảng kê sử dụng chứng từ khấu trừ thuế TNCN tới CQ Thuế',
      '• AMIS Thuế TNCN không chỉ giúp lập, quản lý chứng từ khấu trừ thuế TNCN mà cung cấp giải pháp toàn diện về quản lý, kê khai thuế TNCN như:',
      '>Đăng ký MST, người phụ thuộc, đối tượng vãng lai',
      '>Hỗ trợ các thủ tục phục vụ thuế TNCN: Uỷ quyền đăng ký MST, Thư xác nhận thu nhập, …',
      '>Kê khai, quyết toán thuế TNCN định kỳ theo tháng/quý/năm trực tiếp trên phần mềm',
      '>Báo cáo tình hình đăng ký MST, NPT',
      '>Số lượng người truy cập không giới hạn.',
      '• Không giới hạn số lượng chứng từ khấu trừ thuế TNCN',
      '• Chi phí mua thêm 10 nhân sự là 80.000đ/năm'],
    descSize: 8.8, base: 240000, baseStaff: 30, extraBlock: 10, extraPrice: 80000, staff: 30,
    items: [{ id: '1', years: 1 }, { id: '3', years: 3 }, { id: '5', years: 5 }, { id: '7', years: 7 }]
  },
  cks: {
    title: 'Báo Giá Bộ giải pháp Ký số cho Doanh nghiệp',
    head: ['Gói sản phẩm/dịch vụ', 'Đơn giá\n(VND)', 'Ưu đãi', 'Thành tiền\n(VND)'],
    desc: ['- Bao gồm 1 chữ ký số USB TOKEN + 1 chữ ký số từ xa MISA ESGIN REMOTE', '- Chữ ký số có giá trị pháp lý như con dấu của tổ chức/doanh nghiệp khi giao dịch điện tử', '- Đáp ứng các nghiệp vụ ký số: Thuế điện tử, Hải quan điện tử, Hóa đơn điện tử, BHXH điện tử và nhiều giao dịch điện tử khác'],
    descSize: 9.3,
    items: [
      { id: '2', name: 'Gói 02 năm\n[#ff0000|Tặng 6 tháng]\nThời gian sử dụng: 30 tháng', short: 'Gói 02 năm', price: '3.500.000', disc: '[#ff0000|20%]', total: '2.800.000' },
      { id: '3', name: 'Gói 03 năm\n[#0000ff|Tặng 24 tháng]\nThời gian sử dụng: 60 tháng', short: 'Gói 03 năm', price: '4.400.000', disc: '[#ff0000|30%]', total: '3.080.000' },
      { id: '5', name: 'Gói 05 năm\n[#0000ff|Tặng 24 tháng]\nThời gian sử dụng: 84 tháng', short: 'Gói 05 năm', price: '5.900.000', disc: '[#ff0000|30%]', total: '4.130.000' }
    ]
  },
  // Chữ ký số từ xa nâng cao (gói nâng cao cho tổ chức) – giá cập nhật 09/12/2026 (+500.000 mỗi gói), ưu đãi giống chữ ký số: 2 năm -20% tặng 6 tháng, 3 năm -30% tặng 24 tháng, 1 năm nguyên giá
  ckscao: {
    title: 'Chữ ký số từ xa nâng cao',
    head: ['Gói sản phẩm/dịch vụ', 'Đơn giá\n(VND)', 'Ưu đãi', 'Thành tiền\n(VND)'],
    desc: ['- Chữ ký số nâng cao, không cần cài đặt, không dùng USB, tự động ký', '- Dành cho khách hàng thuộc khối Bệnh viện, Ngân hàng, Khu vui chơi giải trí, Kinh doanh xăng dầu, ... có nhu cầu ký số hóa đơn điện tử phát hành MISA meInvoice với số lượng lớn, tốc độ cao'],
    descSize: 9.3,
    items: [
      { id: '1', name: '[B|Gói nâng cao cho Tổ chức]\nThời gian sử dụng: 12 tháng', short: 'Gói 01 năm', price: '4.400.000', disc: '-', total: '4.400.000' },
      { id: '2', name: '[B|Gói nâng cao cho Tổ chức]\nGói 02 năm\n[#ff0000|Tặng 6 tháng]\nThời gian sử dụng: 30 tháng', short: 'Gói 02 năm', price: '6.400.000', disc: '[#ff0000|20%]', total: '5.120.000' },
      { id: '3', name: '[B|Gói nâng cao cho Tổ chức]\nGói 03 năm\n[#0000ff|Tặng 24 tháng]\nThời gian sử dụng: 60 tháng', short: 'Gói 03 năm', price: '8.400.000', disc: '[#ff0000|30%]', total: '5.880.000' }
    ]
  }
};
// Gói 1 năm, 2 năm: suy ra từ gói 3 năm (tài nguyên 100 hóa đơn/năm), bỏ các dòng quà tặng khuyến mãi
function deriveTerm(lines3, t) {
  return lines3.filter(l => !/Tặng \d+ (năm chữ ký|tháng sử dụng)/.test(l)).map(l => l
    .replace('Gói 3 năm', 'Gói ' + t + ' năm').replace('03 năm', '0' + t + ' năm').replace('36 tháng', (12 * t) + ' tháng')
    .replace('3 năm sử dụng', t + ' năm sử dụng').replace(/\b300\b/g, String(100 * t)));
}
for (const pk of Object.values(PKG)) for (const set of [pk.terms, pk.newco && pk.newco.terms]) {
  if (!set) continue; for (const t of [1, 2]) set[t] = { lines: deriveTerm(set[3].lines, t) };
}
// MISA SME 2026 – phiên bản trả phí định kỳ (theo mẫu SME26-DK-BG-VI-2.0, 15/04/2026).
// Ưu đãi: năm đầu nguyên giá, từ năm thứ 2 giảm 10% (không có mức giảm thêm khi mua từ 3 năm). Không có mục B.
const NV_SME = {
  standard: ['12 nghiệp vụ', 'Quỹ, Thủ quỹ, Ngân hàng, Mua hàng, Bán hàng, Quản lý hóa đơn, Thuế, Kho, Thủ kho, Công cụ dụng cụ, Tổng hợp, Thuế điện tử (MISA mTax)'],
  professional: ['16 nghiệp vụ', 'Quỹ, Thủ quỹ, Ngân hàng, Mua hàng, Bán hàng, Quản lý hóa đơn, Thuế, Kho, Thủ kho, Công cụ dụng cụ, Tổng hợp, Thuế điện tử (MISA mTax), Tài sản cố định, Hợp đồng, Khế ước vay, Tiền lương'],
  enterprise: ['18 nghiệp vụ', 'Quỹ, Thủ quỹ, Ngân hàng, Mua hàng, Bán hàng, Quản lý hóa đơn, Thuế, Kho, Thủ kho, Công cụ dụng cụ, Tổng hợp, Thuế điện tử (MISA mTax), Tài sản cố định, Hợp đồng, Khế ước vay, Tiền lương, Giá thành, Ngân sách']
};
const C_SME = [
  '- Phần mềm MISA SME 2026 thanh toán phí duy trì phần mềm hàng năm. Trong thời gian sử dụng phần mềm, Quý khách sẽ được:',
  '>• Cập nhật kịp thời các thay đổi mới nhất về chế độ kế toán, chính sách thuế',
  '>• Cập nhật liên tục các công nghệ tiên tiến và các tính năng tiện ích mới nhất của phần mềm',
  '>• Miễn phí thay đổi thông tin giấy phép sử dụng (tên công ty, địa chỉ)',
  '- Ngoài thời gian sử dụng phần mềm, Quý khách vẫn được sử dụng phần mềm để xem/in chứng từ, sổ sách, báo cáo đã lập nhưng không được thực hiện các chức năng khác của phần mềm.',
  '- Trường hợp Quý khách muốn chuyển đổi lên gói nhiều nghiệp vụ hơn, Quý khách cần thanh toán khoản chênh lệch giữa hai gói theo thời gian sử dụng còn lại.'
];
const dot = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const SME = {};
for (const [key, annual, extraUser] of [['standard', 6150000, 2050000], ['professional', 7650000, 2550000], ['enterprise', 9150000, 3050000]]) {
  const label = key.toUpperCase(), nm = key.charAt(0).toUpperCase() + key.slice(1);
  const terms = {};
  for (const t of [1, 2, 3, 5, 7]) terms[t] = { lines: ['[B#ff0000|Gói ' + t + ' năm]', 'Thời gian sử dụng: [B|' + String(t).padStart(2, '0') + ' năm]'] };
  SME[key] = {
    sme: true, label, annual, extraUser, pmBold: false, pmLabelBold: false, terms,
    swHead: ['1. Phần mềm MISA SME 2026', 'Gói sản phẩm/dịch vụ\n3 USER', 'Đơn giá\n(VND)', 'Ưu đãi', 'Thành tiền\n(VND)'],
    desc: ['Gói ' + nm + ' - 3 người dùng', '[I|- ][BI|Đơn giá: ][BI#ff0000|' + dot(annual) + '/Năm/3 users/1 năm]', '[I|- Chi phí mua thêm user: ' + dot(extraUser) + '/Năm/1 user/1 năm]',
      '[B|' + NV_SME[key][0] + ':]', '- ' + NV_SME[key][1]],
    c: C_SME, d: PKG[key].d
  };
}
// MISA Finance 360 (store.misa.vn, T12/2026) = AMIS Kế toán + ngân hàng điện tử Bankhub, gộp một giá/năm, không phí khởi tạo Bankhub.
// Tính giá như phần mềm kế toán: năm 2 trở đi giảm 10%, từ 3 năm giảm thêm 15% (DN mới thành lập 20%). Đội không bán gói Starter.
const F360 = {};
[['standard', 'standard', 'Standard', 5140000, 1350000, 500], ['professional', 'professional', 'Professional', 7940000, 1750000, 2000],
 ['enterprise', 'enterprise', 'Enterprise', 9140000, 2150000, 2000], ['enterprisePlus', 'enterprisePlus', 'Enterprise Plus', 13140000, 2550000, 5000]].forEach(([key, base, label, annual, extraUser, tx]) => {
  const b = PKG[base], f = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const bh = t => '- ' + f(tx * t) + ' giao dịch ngân hàng điện tử';
  const terms = o => { const r = {}; for (const t in o) r[t] = Object.assign({}, o[t], { lines: [...o[t].lines, bh(+t)] }); return r; };
  let desc = b.desc.slice(3);
  F360[key] = Object.assign({}, b, {
    f360: true, label, annual, extraUser, tx,
    swHead: ['1. Bộ giải pháp MISA Finance 360', ...b.swHead.slice(1)],
    desc: ['[B#ff0000|Gói ' + label + ' - 3 người dùng]', '[B|- Đơn giá: ' + f(annual) + '/năm/3 người dùng]', '- Mua thêm người dùng: ' + f(extraUser) + '/năm/1 người dùng', ...desc,
      '[B#1c4587|Ngân hàng điện tử Bankhub: ' + f(tx) + ' giao dịch/năm, miễn phí khởi tạo]'],
    terms: terms(b.terms), newco: b.newco ? Object.assign({}, b.newco, { terms: terms(b.newco.terms) }) : undefined
  });
});
root.QUOTE_DATA = { PKG, SME, F360, ADDONS, RED, BLUE };
})(typeof window !== 'undefined' ? window : globalThis);

/* Bộ dịch song ngữ cho báo giá: tiếng Anh (en) và tiếng Trung giản thể (zh).
   Khóa là câu tiếng Việt đã bỏ định dạng và bỏ tiền tố "- ", "• ", "o ", "1. ", "A. ". */
(function (root) {
const T = {
  'Quỹ - Thủ quỹ - Ngân hàng': ['Cash fund - Cashier - Bank', '现金 - 出纳 - 银行'],
  'Kết chuyển lãi lỗ - Báo cáo tài chính - Phân tích tài chính nâng cao': ['Profit/loss transfer - Financial statements - Advanced financial analysis', '损益结转 - 财务报表 - 高级财务分析'],
  '11. Ngân sách': ['11. Budget', '11. 预算'],
  '1. Bộ giải pháp MISA Finance 360': ['1. MISA Finance 360 solution suite', '1. MISA Finance 360 解决方案'],
  'BÁO GIÁ BỘ GIẢI PHÁP MISA FINANCE 360': ['QUOTATION FOR MISA FINANCE 360 SOLUTION SUITE', 'MISA FINANCE 360 解决方案报价单'],
  'Phân tích tài chính nâng cao - Quản lý ngân sách': ['Advanced financial analysis - Budget management', '高级财务分析 - 预算管理'],
  'Tặng 1 năm CKS từ xa MISA eSign': ['1 year of MISA eSign remote digital signature free', '赠送1年MISA eSign远程数字签名'],
  'TỔNG CỘNG': ['TOTAL', '合计'],
  'Chữ ký số từ xa nâng cao': ['Advanced remote digital signature', '高级远程数字签名'],
  'Chữ ký số nâng cao, không cần cài đặt, không dùng USB, tự động ký': ['Advanced digital signature: no installation, no USB token, automatic signing', '高级数字签名：无需安装、无需USB、自动签名'],
  'Dành cho khách hàng thuộc khối Bệnh viện, Ngân hàng, Khu vui chơi giải trí, Kinh doanh xăng dầu, ... có nhu cầu ký số hóa đơn điện tử phát hành MISA meInvoice với số lượng lớn, tốc độ cao': ['For hospitals, banks, entertainment venues, fuel retailers, etc. that need to sign large volumes of MISA meInvoice e-invoices at high speed', '适用于医院、银行、游乐园、加油站等需要大批量、高速签署MISA meInvoice电子发票的客户'],
  'Gói nâng cao cho Tổ chức': ['Advanced package for organizations', '组织高级套餐'],
  'Trong thời gian sử dụng nếu Doanh nghiệp có thay đổi thông tin giấy phép kinh doanh sẽ được thay đổi miễn phí bao gồm: Tên Công ty, Địa chỉ, với điều kiện KHÔNG THAY ĐỔI MÃ SỐ THUẾ.': ['During the subscription, changes to business license information (company name, address) are updated free of charge, provided the TAX CODE DOES NOT CHANGE.', '使用期间，如企业营业执照信息（公司名称、地址）发生变更，可免费更新，前提是不变更税号。'],
  'Ưu đãi phí duy trì: mua 3-4 năm giảm 10%, mua từ 5 năm giảm 30%.': ['Maintenance fee discount: 10% for 3-4 years, 30% for 5 years or more.', '服务维护费优惠：购买3-4年优惠10%，购买5年及以上优惠30%。'],
  'Gói 500 - 10.000 hóa đơn: mua 1 tặng 1.': ['500 - 10.000 invoice packages: buy 1 get 1 free.', '500 - 10.000张发票套餐：买一送一。'],
  'Gói từ 20.000 hóa đơn: giảm 30% phí hóa đơn.': ['Packages from 20.000 invoices: 30% off the invoice fee.', '20.000张及以上发票套餐：发票费用优惠30%。'],
  'Duy trì -10%': ['Maintenance -10%', '维护费 -10%'],
  'Duy trì -30%': ['Maintenance -30%', '维护费 -30%'],
  'Hóa đơn -30%': ['Invoices -30%', '发票费 -30%'],
  // tiêu đề, cột bảng
  'BÁO GIÁ BỘ GIẢI PHÁP TÀI CHÍNH KẾ TOÁN DOANH NGHIỆP': ['QUOTATION FOR BUSINESS FINANCE & ACCOUNTING SOLUTIONS', '企业财务会计解决方案报价单'],
  'Công ty Cổ phần MISA xin gửi tới Quý đơn vị báo giá như sau:': ['MISA Joint Stock Company is pleased to send you the following quotation:', 'MISA股份公司谨向贵单位提供如下报价：'],
  'Phần mềm MISA SME 2026': ['MISA SME 2026 accounting software', 'MISA SME 2026会计软件'],
  'Năm đầu nguyên giá, từ năm thứ 2 giảm 10%': ['Year 1 at list price, 10% off from year 2', '第一年全价，第二年起优惠10%'],
  '12 nghiệp vụ:': ['12 modules:', '12项业务功能：'],
  '16 nghiệp vụ:': ['16 modules:', '16项业务功能：'],
  '18 nghiệp vụ:': ['18 modules:', '18项业务功能：'],
  'Quỹ, Thủ quỹ, Ngân hàng, Mua hàng, Bán hàng, Quản lý hóa đơn, Thuế, Kho, Thủ kho, Công cụ dụng cụ, Tổng hợp, Thuế điện tử (MISA mTax)': ['Cash, Cashier, Bank, Purchasing, Sales, Invoice management, Tax, Inventory, Storekeeper, Tools & supplies, General ledger, E-tax (MISA mTax)', '现金、出纳、银行、采购、销售、发票管理、税务、库存、仓管、工具用具、总账、电子税务（MISA mTax）'],
  'Quỹ, Thủ quỹ, Ngân hàng, Mua hàng, Bán hàng, Quản lý hóa đơn, Thuế, Kho, Thủ kho, Công cụ dụng cụ, Tổng hợp, Thuế điện tử (MISA mTax), Tài sản cố định, Hợp đồng, Khế ước vay, Tiền lương': ['Cash, Cashier, Bank, Purchasing, Sales, Invoice management, Tax, Inventory, Storekeeper, Tools & supplies, General ledger, E-tax (MISA mTax), Fixed assets, Contracts, Loan agreements, Payroll', '现金、出纳、银行、采购、销售、发票管理、税务、库存、仓管、工具用具、总账、电子税务（MISA mTax）、固定资产、合同、借款合同、工资'],
  'Quỹ, Thủ quỹ, Ngân hàng, Mua hàng, Bán hàng, Quản lý hóa đơn, Thuế, Kho, Thủ kho, Công cụ dụng cụ, Tổng hợp, Thuế điện tử (MISA mTax), Tài sản cố định, Hợp đồng, Khế ước vay, Tiền lương, Giá thành, Ngân sách': ['Cash, Cashier, Bank, Purchasing, Sales, Invoice management, Tax, Inventory, Storekeeper, Tools & supplies, General ledger, E-tax (MISA mTax), Fixed assets, Contracts, Loan agreements, Payroll, Costing, Budgeting', '现金、出纳、银行、采购、销售、发票管理、税务、库存、仓管、工具用具、总账、电子税务（MISA mTax）、固定资产、合同、借款合同、工资、成本核算、资金管理'],
  'Phần mềm MISA SME 2026 thanh toán phí duy trì phần mềm hàng năm. Trong thời gian sử dụng phần mềm, Quý khách sẽ được:': ['MISA SME 2026 is paid as an annual maintenance fee. During the usage period, you will receive:', 'MISA SME 2026按年支付软件维护费。在软件使用期间，贵客户将获得：'],
  'Cập nhật kịp thời các thay đổi mới nhất về chế độ kế toán, chính sách thuế': ['Timely updates on the latest accounting regulations and tax policies', '及时更新最新的会计制度和税收政策'],
  'Cập nhật liên tục các công nghệ tiên tiến và các tính năng tiện ích mới nhất của phần mềm': ['Continuous updates with advanced technology and the latest software features', '持续更新软件的最新实用功能'],
  'Miễn phí thay đổi thông tin giấy phép sử dụng (tên công ty, địa chỉ)': ['Free changes to license information (company name, address)', '免费更新使用许可信息（公司名字、地方）'],
  'Ngoài thời gian sử dụng phần mềm, Quý khách vẫn được sử dụng phần mềm để xem/in chứng từ, sổ sách, báo cáo đã lập nhưng không được thực hiện các chức năng khác của phần mềm.': ['After the usage period ends, you can still view/print vouchers, books and reports already created, but cannot use other functions of the software.', '使用期满后，贵客户还可以查阅所制作的凭证、账本和报表，不过不能使用软件的其他功能。'],
  'Trường hợp Quý khách muốn chuyển đổi lên gói nhiều nghiệp vụ hơn, Quý khách cần thanh toán khoản chênh lệch giữa hai gói theo thời gian sử dụng còn lại.': ['To upgrade to a package with more modules, you pay the price difference between the two packages for the remaining usage period.', '如需升级到业务更多的套餐，贵客户需按剩余使用期限支付两个套餐之间的差价。'],
  'BÁO GIÁ PHẦN MỀM KẾ TOÁN DOANH NGHIỆP VỪA & NHỎ - MISA SME 2026': ['QUOTATION FOR SME ACCOUNTING SOFTWARE - MISA SME 2026', 'MISA SME 2026企业会计软件报价单'],
  'Công ty Cổ phần MISA xin gửi tới Quý khách báo giá phần mềm kế toán doanh nghiệp vừa và nhỏ - MISA SME 2026 phiên bản trả phí định kỳ như sau:': ['MISA Joint Stock Company is pleased to send you the quotation for MISA SME 2026 accounting software for small and medium enterprises, subscription edition, as follows:', 'MISA股份公司谨向贵客户提供MISA SME 2026企业会计软件（按年付费）报价如下：'],
  'Thông tin liên hệ': ['Contact', '联系信息'],
  'Điện thoại': ['Phone', '手机'],
  'Email': ['Email', '电邮'],
  'Xin chân thành cảm ơn sự hợp tác của Quý khách hàng!': ['Thank you very much for your cooperation!', '衷心感谢贵客户的合作！'],
  'Kính gửi': ['To', '致'],
  'BÁO GIÁ PHẦN MỀM MISA': ['MISA SOFTWARE QUOTATION', 'MISA软件报价'],
  'THÔNG TIN CHI TIẾT': ['DETAILED INFORMATION', '详细信息'],
  'QUY ĐỊNH CHUNG': ['GENERAL TERMS', '一般规定'],
  'LỘ TRÌNH TRIỂN KHAI': ['IMPLEMENTATION PROCESS', '实施流程'],
  'Phần mềm MISA AMIS Kế toán': ['MISA AMIS Accounting software', 'MISA AMIS会计软件'],
  'Gói sản phẩm/dịch vụ': ['Product/service package', '产品/服务套餐'],
  'Gói sản phẩm': ['Product package', '产品套餐'],
  'Đơn giá': ['Unit price', '单价'],
  'Ưu đãi': ['Discount', '优惠'],
  'Giảm giá': ['Discount', '折扣'],
  'Thành tiền': ['Amount', '金额'],
  'Tiền thanh toán': ['Payment amount', '应付金额'],
  '(Sau ưu đãi)': ['(After discount)', '（优惠后）'],
  'Chi phí trung bình/tháng': ['Average cost/month', '平均每月费用'],
  // mô tả phần mềm
  'Thông tư 133, 99': ['Circulars 133, 99', '第133、99号通知'],
  'Tiền & Ngân hàng': ['Cash & Banking', '现金与银行'],
  'Quỹ - Thủ quỹ - Ngân hàng - Khế ước vay': ['Cash fund - Cashier - Bank - Loan agreements', '现金 - 出纳 - 银行 - 借款合同'],
  'Quy trình': ['Workflows', '流程'],
  'Quản lý phê duyệt - Thiết lập quy trình phê duyệt - Đồng bộ thông tin phê duyệt': ['Approval management - Approval workflow setup - Approval data sync', '审批管理 - 设置审批流程 - 同步审批信息'],
  'Bán hàng': ['Sales', '销售'],
  'Mua hàng': ['Purchasing', '采购'],
  'Kho': ['Inventory', '仓库'],
  'Thuế': ['Tax', '税务'],
  'Công cụ dụng cụ': ['Tools & supplies', '工具器具'],
  'Công cụ dụng cụ & tài sản cố định': ['Tools, supplies & fixed assets', '工具器具与固定资产'],
  'Tập hợp chi phí - Phân bổ chi phí - Tính giá thành (Sản xuất, Công trình, Hợp đồng - đơn hàng)': ['Cost collection - Cost allocation - Costing (Manufacturing, Construction, Contracts - orders)', '成本归集 - 成本分摊 - 成本核算（生产、工程、合同 - 订单）'],
  'Tổng hợp': ['General ledger', '总账'],
  'Kết chuyển lãi lỗ - Báo cáo tài chính - Phân tích tài chính cơ bản': ['Profit & loss closing - Financial statements - Basic financial analysis', '损益结转 - 财务报表 - 基础财务分析'],
  'Giao tiếp & trợ lý cá nhân': ['Communication & personal assistant', '沟通与个人助理'],
  'Chat nội bộ - Lịch làm việc - Quản lý email - Quản lý tài liệu': ['Internal chat - Calendar - Email management - Document management', '内部聊天 - 工作日历 - 邮件管理 - 文档管理'],
  'Cổng kết nối bên ngoài': ['External connections', '外部连接'],
  'Sàn thương mại điện tử (Tiktok,Shoppee) - Phần mềm bán hàng, hóa đơn - Ngân hàng điện tử': ['E-commerce platforms (Tiktok, Shopee) - Sales & invoicing software - E-banking', '电商平台（Tiktok、Shopee） - 销售与发票软件 - 网上银行'],
  'Trợ lý AI - AVA': ['AI assistant - AVA', 'AI助理 - AVA'],
  'Hỏi đáp chuyên gia kế toán AI - Tự động hạch toán - Tự động kiểm tra, đối chiếu - Tự động phân tích báo cáo': ['AI accounting expert Q&A - Automatic posting - Automatic checking & reconciliation - Automatic report analysis', 'AI会计专家问答 - 自动记账 - 自动检查与对账 - 自动分析报表'],
  'Tính lương cơ bản': ['Basic payroll', '基础薪资计算'],
  'Lập bảng lương - Thông báo lương - Hồ sơ nhân sự': ['Payroll sheets - Payslips - Employee records', '编制工资表 - 工资通知 - 人事档案'],
  'Giá thành': ['Costing', '成本核算'],
  'Đơn giá: 4.550.000/Năm/3 users/1 năm': ['Unit price: 4.550.000/year/3 users', '单价：4.550.000/年/3用户'],
  'Chi phí mua thêm user: 1.350.000/Năm/1 user/1 năm': ['Additional user: 1.350.000/year/1 user', '增购用户：1.350.000/年/1用户'],
  'Đơn giá: 5.750.000/năm/3 người dùng/ 1 năm': ['Unit price: 5.750.000/year/3 users', '单价：5.750.000/年/3用户'],
  'Mua thêm người dùng: 1.750.000/năm/1 người dùng': ['Additional user: 1.750.000/year/1 user', '增购用户：1.750.000/年/1用户'],
  'Chi phí: 6.950.000/3user 1 năm': ['Cost: 6.950.000/3 users/year', '费用：6.950.000/3用户/年'],
  'Mua thêm người dùng: 2.150.000/1 năm/1 người dùng': ['Additional user: 2.150.000/year/1 user', '增购用户：2.150.000/年/1用户'],
  'Tài nguyên bao gồm:': ['Resources included:', '包含资源：'],
  'Tài nguyên kèm theo:': ['Resources included:', '附带资源：'],
  'Tài nguyên tặng bao gồm:': ['Free resources included:', '赠送资源包括：'],
  // mục B
  'Lợi ích:': ['Benefits:', '优势：'],
  'Làm việc mọi lúc mọi nơi trên mọi thiết bị thông qua internet mà không cần cài đặt vào máy tính, có thể chạy trên nhiều nền tảng (Windows, Macbook..)': ['Work anytime, anywhere on any device via the internet without installation; runs on multiple platforms (Windows, Macbook...)', '可随时随地通过互联网在任何设备上使用，无需安装，支持多种平台（Windows、Macbook等）'],
  'Dữ liệu lưu tại Máy chủ cloud của MISA, đạt chứng chỉ bảo mật quốc tế, đảm bảo dữ liệu an toàn tuyệt đối': ['Data is stored on MISA cloud servers with international security certification, keeping data fully secure', '数据存储于MISA云服务器，获得国际安全认证，确保数据绝对安全'],
  'Tích hợp Mobile App giúp tra cứu báo cáo trên điện thoại. (Doanh thu, chi phí, công nợ, tồn kho…)': ['Integrated mobile app to view reports on your phone (revenue, expenses, debts, inventory...)', '集成手机App，可在手机上查询报表（收入、费用、往来款、库存等）'],
  'Tự động cập nhật các thông tư, nghị định, chính sách thuế & tính năng mới trong suốt thời gian thuê bao.': ['Automatic updates for new circulars, decrees, tax policies & features throughout the subscription.', '订阅期间自动更新通知、法令、税收政策及新功能。'],
  'Quy định chung:': ['General terms:', '一般规定：'],
  'Khách hàng được tạo tối đa 03 (ba) dữ liệu cho một năm tài chính.': ['Customers may create up to 03 (three) databases per fiscal year.', '每个财政年度客户最多可创建03（三）个数据账套。'],
  'Số lượng người dùng tại mỗi gói phần mềm được tính dựa trên số lượng người dùng truy cập đồng thời cùng thời điểm trên dữ liệu của công ty hoặc/và chi nhánh.': ['The number of users in each package is based on concurrent users accessing the company and/or branch data at the same time.', '各套餐的用户数按同一时间同时访问公司和/或分公司数据的用户数计算。'],
  'Ngân hàng điện tử (JetPay BankHub): cho phép khách hàng sử dụng miễn phí các tính năng Chi tiền, Tra cứu số dư, thu tiền (100 chứng từ) trong vòng 01 năm kể từ ngày mua phần mềm kế toán.': ['E-banking (JetPay BankHub): free use of Payments, Balance inquiry and Collections (100 vouchers) for 01 year from the accounting software purchase date.', '网上银行（JetPay BankHub）：自购买会计软件之日起01年内免费使用付款、余额查询、收款（100张凭证）功能。'],
  'Trường hợp khách hàng muốn chuyển đổi lên gói nhiều nghiệp vụ hơn cần thanh toán khoản chênh lệch giữa hai gói theo thời gian sử dụng còn lại.': ['To upgrade to a package with more features, the customer pays the difference between the two packages for the remaining period.', '如需升级至功能更多的套餐，客户需按剩余使用期限支付两套餐之间的差价。'],
  // mục C
  'Khách hàng không mua chương trình đào tạo riêng cho doanh nghiệp, sẽ đào tạo tập trung online qua nền tảng Zoom với nhiều đơn vị khác, link tham gia do NVKD MISA gửi lại và lịch học sẽ do MISA sắp xếp.': ['Customers without a private training package join group online training on Zoom with other companies; the MISA sales rep sends the link and MISA arranges the schedule.', '未购买企业专属培训的客户将通过Zoom与其他单位一起参加集中在线培训，链接由MISA销售人员发送，课程时间由MISA安排。'],
  'Phần mềm MISA AMIS không giới hạn dung lượng cho tất cả ứng dụng.': ['MISA AMIS has no storage limit for any application.', 'MISA AMIS所有应用均不限存储容量。'],
  'Phí thuê bao hàng năm được tính theo kỳ 12 tháng/lần.': ['The annual subscription fee is charged per 12-month period.', '年度订阅费按每12个月一期计算。'],
  'Trường hợp khách hàng muốn chuyển đổi lên gói nhiều nghiệp vụ hơn hoặc mua thêm người dùng bổ sung, khách hàng sẽ thanh toán cho MISA khoản phí thuê bao chênh lệch giữa hai gói theo thời gian sử dụng còn lại của khách hàng.': ['To upgrade to a larger package or add users, the customer pays MISA the subscription difference between the two packages for the remaining period.', '如客户需升级至功能更多的套餐或增购用户，需按剩余使用期限向MISA支付两套餐之间的订阅费差额。'],
  'MISA không hoàn trả chi phí sau khi khách hàng xác nhận thanh toán và đồng ý kích hoạt thuê bao.': ['MISA does not refund fees once the customer has confirmed payment and agreed to activate the subscription.', '客户确认付款并同意激活订阅后，MISA不予退款。'],
  'Phần mềm và dịch vụ của MISA không thuộc đối tượng chịu thuế GTGT nên Quý khách không cần phải trả thêm tiền thuế GTGT.': ['MISA software and services are not subject to VAT, so no additional VAT is payable.', 'MISA软件及服务不属于增值税征税对象，客户无需另付增值税。'],
  // mục D
  'Bước 1: MISA xác nhận với khách hàng qua email về gói sản phẩm, số tiền và thông tin Công ty.': ['Step 1: MISA confirms the package, amount and company information with the customer by email.', '第1步：MISA通过电子邮件与客户确认产品套餐、金额及公司信息。'],
  'Bước 2: MISA kích hoạt đơn hàng điện tử theo gói sản phẩm và thông tin Công ty đã xác nhận với khách hàng.': ['Step 2: MISA activates the electronic order based on the confirmed package and company information.', '第2步：MISA按与客户确认的产品套餐及公司信息激活电子订单。'],
  'Bước 3: Khách hàng thanh toán cho MISA bằng hình thức chuyển khoản theo thông tin đã có trên đơn đặt hàng.': ['Step 3: The customer pays MISA by bank transfer using the details on the order.', '第3步：客户按订单上的信息以银行转账方式向MISA付款。'],
  'Chủ tài khoản:': ['Account holder:', '账户名：'],
  'Số tài khoản:': ['Account number:', '账号：'],
  'Mở tại:': ['Bank:', '开户行：'],
  'Nội dung:': ['Transfer note:', '转账备注：'],
  'CÔNG TY CỔ PHẦN MISA': ['MISA JOINT STOCK COMPANY', 'MISA股份公司'],
  'Hội Sở Ngân hàng TMCP Á Châu ACB': ['Asia Commercial Joint Stock Bank (ACB) - Head Office', '亚洲商业股份银行（ACB）总行'],
  'Hội Sở Ngân Hàng TMCP Á Châu ACB - Hồ Chí Minh': ['Asia Commercial Joint Stock Bank (ACB) - Head Office, Ho Chi Minh City', '亚洲商业股份银行（ACB）总行 - 胡志明市'],
  '55556666 (Bốn số 5, bốn số 6)': ['55556666 (four 5s, four 6s)', '55556666（四个5，四个6）'],
  'Bước 4: MISA tiến hành xuất hóa đơn GTGT và cấp bản quyền GPSD vào email khách hàng đã cung cấp.': ['Step 4: MISA issues the VAT invoice and sends the license to the email provided by the customer.', '第4步：MISA开具增值税发票，并将使用许可发送至客户提供的邮箱。'],
  'Bước 5: Nhân viên hỗ trợ triển khai của MISA sẽ đồng hành với doanh nghiệp trong 30 ngày đầu tiên để hướng dẫn và giải đáp vướng mắc.': ['Step 5: A MISA implementation specialist supports the business for the first 30 days with guidance and answers.', '第5步：MISA实施支持人员将在前30天陪伴企业，提供指导并解答疑问。'],
  'Bước 5: Nhân viên hỗ trợ triển khai của MISA sẽ đồng hành với doanh nghiệp trong 30 ngày đầu tiên để hướng dẫn và giải đáp vướng mắc qua live chat.': ['Step 5: A MISA implementation specialist supports the business for the first 30 days with guidance and answers via live chat.', '第5步：MISA实施支持人员将在前30天通过在线聊天陪伴企业，提供指导并解答疑问。'],
  'Bước 6: Sau 30 ngày, Khách hàng sẽ được chuyển qua nhân viên chăm sóc sau bán hàng để giải đáp các vướng mắc khi cần.': ['Step 6: After 30 days, the customer is transferred to after-sales support for any further questions.', '第6步：30天后，客户将转由售后服务人员在需要时解答疑问。'],
  // hóa đơn đầu ra
  'Phần mềm phát hành hóa đơn điện tử- MISA meInvoice': ['MISA meInvoice e-invoice issuing software', 'MISA meInvoice电子发票开具软件'],
  'Miễn phí tư vấn thủ tục đăng ký sử dụng hóa đơn với Cơ quan Thuế.': ['Free consultation on invoice registration procedures with the Tax Authority.', '免费咨询向税务机关登记使用发票的手续。'],
  'Lưu trữ, tra cứu hóa đơn miễn phí trong thời gian 10 năm.': ['Free invoice storage and lookup for 10 years.', '10年内免费存储、查询发票。'],
  // máy tính tiền
  'Phần mềm phát hành hóa đơn- MISA meInvoice-Hóa đơn khởi tạo từ máy tính tiền': ['MISA meInvoice invoicing software - Invoices generated from cash registers', 'MISA meInvoice发票开具软件 - 收银机生成发票'],
  'Phí duy trì sử dụng dịch vụ: 500.000/năm': ['Service maintenance fee: 500.000/year', '服务维护费：500.000/年'],
  // Inbot
  'Phần mềm xử lý hóa đơn MISA Inbot': ['MISA Inbot invoice processing software', 'MISA Inbot发票处理软件'],
  'Không giới hạn số lượng người dùng': ['Unlimited users', '用户数量不限'],
  'Tự động tra cứu, phân tích và kiểm tra thông tin hóa đơn đầu vào. Kết nối đồng bộ trực tiếp với phần mềm kế toán, Lưu trữ hóa đơn điện tử đầu vào 10 năm theo quy định của Bộ Tài Chính.': ['Automatically looks up, analyzes and checks input invoices; syncs directly with the accounting software; stores input e-invoices for 10 years as required by the Ministry of Finance.', '自动查询、分析和检查进项发票信息，与会计软件直接同步，按财政部规定存储进项电子发票10年。'],
  'Tích hợp hóa đơn GTGT đã xuất bên các NCC khác (Viettel, BKAV, VNPT...)': ['Integrates VAT invoices issued through other providers (Viettel, BKAV, VNPT...)', '集成其他供应商（Viettel、BKAV、VNPT等）开具的增值税发票'],
  'Phần mềm xử lý hóa đơn MISA meInvoice đáp ứng tính năng Tự động tải hóa đơn từ cổng thông tin hóa đơn điện tử của tổng cục thuế về để xử lý (áp dụng với hóa đơn đầu vào, đầu ra nghị định 123/2020/NĐ-CP), sau đó hóa đơn sẽ được tự động đồng bộ vào phần mềm kế toán, giúp kế toán tiết kiệm rất nhiều thời gian, công sức vì không phải tự đăng nhập vào trang tra cứu hóa đơn của TCT để tải hóa đơn về, sau đó mới up load hoặc gửi hóa đơn vào chương trình và nhập liệu hóa đơn vào phần mềm kế toán.': ['Automatically downloads invoices from the General Department of Taxation e-invoice portal (input and output invoices under Decree 123/2020/ND-CP) and syncs them into the accounting software, so accountants no longer log in to download, upload and re-enter invoices manually.', '自动从税务总局电子发票门户下载发票进行处理（适用于第123/2020/ND-CP号法令的进项、销项发票），并自动同步至会计软件，会计无需登录税务网站下载、上传并手工录入发票，节省大量时间和精力。'],
  'Tiết kiệm 80% thời gian nhập liệu đầu vào': ['Saves 80% of input data entry time', '节省80%的进项录入时间'],
  // Bankhub
  'Dịch vụ ngân hàng điện tử - MISA Bankhub': ['E-banking service - MISA Bankhub', '网上银行服务 - MISA Bankhub'],
  'Ngân hàng điện tử: Kết nối Vietinbank, Vietcombank, MBbank, BIDV, MSB, Techcombank, SHB, ACB, TPbank, Vpbank': ['E-banking: connects Vietinbank, Vietcombank, MBbank, BIDV, MSB, Techcombank, SHB, ACB, TPbank, Vpbank', '网上银行：连接Vietinbank、Vietcombank、MBbank、BIDV、MSB、Techcombank、SHB、ACB、TPbank、Vpbank'],
  'Kết nối tài khoản ngân hàng để sử dụng các nghiệp vụ ngân hàng điện tử ngay trên các phần mềm kế toán': ['Connect bank accounts to use e-banking functions directly in the accounting software', '连接银行账户，直接在会计软件中使用网上银行业务'],
  'Nghiệp vụ Chi tiền: Lập lệnh chuyển tiền; Phê duyệt lệnh chuyển tiền từ nhiều ngân hàng khác nhau ngay trên một hệ thống, giúp tiết kiệm 90% thời gian hạch toán/phê duyệt chứng từ.': ['Payments: create and approve transfer orders across multiple banks in one system, saving 90% of posting/approval time.', '付款业务：在一个系统中创建并审批多家银行的转账指令，节省90%的记账/审批时间。'],
  'Nghiệp vụ Tra cứu: Tức thời tra cứu số dư, lịch sử giao dịch giúp tiết kiệm 50% thời gian tra cứu trên nhiều hệ thống.': ['Inquiry: instant balance and transaction history lookup, saving 50% of lookup time across systems.', '查询业务：即时查询余额和交易记录，节省50%的多系统查询时间。'],
  'Nghiệp vụ thu tiền:': ['Collections:', '收款业务：'],
  'Tự động tạo QRCode thanh toán theo từng đơn hàng và khoản phải thu;': ['Automatically creates payment QR codes for each order and receivable;', '按每个订单和应收款自动生成付款二维码；'],
  'Tự động xác nhận thanh toán và hạch toán chứng từ thu tiền ngay khi người mua thanh toán thành công giúp tiết kiệm 100% thời gian tra cứu tiền về, giảm thiểu 100% sai sót khi hạch toán chứng từ thủ công.': ['Automatically confirms payment and posts receipt vouchers as soon as the buyer pays, saving 100% of payment-checking time and eliminating manual posting errors.', '买方付款成功后自动确认并记账收款凭证，节省100%的到账查询时间，杜绝手工记账差错。'],
  // BHXH
  'AMIS Bảo hiểm xã hội': ['AMIS Social Insurance', 'AMIS社会保险'],
  'Amis BHXH:': ['AMIS Social Insurance:', 'AMIS社保：'],
  'Tự động cập nhật thông tin hồ sơ BHXH giúp tiết kiệm thời gian nhập hồ sơ cho lao động mới': ['Automatically updates social insurance records, saving time when adding new employees', '自动更新社保档案信息，节省新员工档案录入时间'],
  'Tự động đối chiếu và phát hiện sai lệch khi có chênh lệch với cơ quan BHXH': ['Automatically reconciles and detects discrepancies with the Social Insurance agency', '自动对账，发现与社保机构的差异'],
  'Sử dụng phần mềm bảo hiểm xã hội AMIS nộp hồ sơ, đóng BHXH ngay tại nhà/cơ quan': ['Submit files and pay social insurance from home or the office with AMIS', '使用AMIS社保软件在家/单位即可递交材料、缴纳社保'],
  'Tự động tổng hợp danh sách nộp BHXH, chi trả chế độ BHXH': ['Automatically compiles contribution lists and benefit payments', '自动汇总社保缴纳名单及社保待遇支付'],
  'Tiết kiệm và tối ưu thời gian tính toán và đối chiếu số liệu với cơ quan BHXH': ['Saves and optimizes calculation and reconciliation time with the Social Insurance agency', '节省并优化与社保机构的计算和对账时间'],
  'Chi phí mua thêm 10 nhân sự là 80.000đ/năm': ['Each additional 10 employees costs 80.000 VND/year', '每增加10名员工费用为80.000越南盾/年'],
  // TNCN
  'AMIS Thuế TNCN': ['AMIS Personal Income Tax', 'AMIS个人所得税'],
  'Mô tả chi tiết:': ['Details:', '详细说明：'],
  'AMIS Thuế TNCN đáp ứng đầy đủ nghiệp vụ chứng từ khấu trừ thuế TNCN điện tử theo Thông tư 78 và Nghị định 123 như:': ['AMIS PIT fully supports electronic PIT withholding vouchers under Circular 78 and Decree 123, including:', 'AMIS个人所得税全面满足第78号通知和第123号法令规定的电子个税代扣凭证业务，如：'],
  'Đăng ký sử dụng chứng từ điện tử với CQ Thuế': ['Registering e-vouchers with the Tax Authority', '向税务机关登记使用电子凭证'],
  'Phát hành/hủy chứng từ khấu trừ thuế TNCN': ['Issuing/cancelling PIT withholding vouchers', '开具/作废个税代扣凭证'],
  'Lập và nộp bảng kê sử dụng chứng từ khấu trừ thuế TNCN tới CQ Thuế': ['Preparing and submitting PIT voucher usage reports to the Tax Authority', '编制并向税务机关提交个税代扣凭证使用清单'],
  'AMIS Thuế TNCN không chỉ giúp lập, quản lý chứng từ khấu trừ thuế TNCN mà cung cấp giải pháp toàn diện về quản lý, kê khai thuế TNCN như:': ['Beyond vouchers, AMIS PIT is a complete solution for managing and filing PIT, including:', 'AMIS个人所得税不仅帮助开具、管理个税代扣凭证，还提供全面的个税管理与申报解决方案，如：'],
  'Đăng ký MST, người phụ thuộc, đối tượng vãng lai': ['Registering tax codes, dependants and non-resident payees', '登记税号、赡养人、临时人员'],
  'Hỗ trợ các thủ tục phục vụ thuế TNCN: Uỷ quyền đăng ký MST, Thư xác nhận thu nhập, …': ['PIT procedures: tax code registration authorization, income confirmation letters, ...', '支持个税相关手续：授权登记税号、收入证明信等'],
  'Kê khai, quyết toán thuế TNCN định kỳ theo tháng/quý/năm trực tiếp trên phần mềm': ['Monthly/quarterly/annual PIT filing and finalization directly in the software', '直接在软件中按月/季/年申报、汇算个税'],
  'Báo cáo tình hình đăng ký MST, NPT': ['Reports on tax code and dependant registration', '税号、赡养人登记情况报表'],
  'Số lượng người truy cập không giới hạn.': ['Unlimited user access.', '访问人数不限。'],
  'Không giới hạn số lượng chứng từ khấu trừ thuế TNCN': ['Unlimited PIT withholding vouchers', '个税代扣凭证数量不限'],
  // Chữ ký số
  'Báo Giá Bộ giải pháp Ký số cho Doanh nghiệp': ['Digital signature solution for businesses', '企业数字签名解决方案报价'],
  'Bao gồm 1 chữ ký số USB TOKEN + 1 chữ ký số từ xa MISA ESGIN REMOTE': ['Includes 1 USB TOKEN digital signature + 1 MISA ESIGN REMOTE remote signature', '包含1个USB TOKEN数字签名 + 1个MISA ESIGN REMOTE远程数字签名'],
  'Chữ ký số có giá trị pháp lý như con dấu của tổ chức/doanh nghiệp khi giao dịch điện tử': ['Legally equivalent to the organization\'s seal in electronic transactions', '在电子交易中具有与机构/企业印章同等的法律效力'],
  'Đáp ứng các nghiệp vụ ký số: Thuế điện tử, Hải quan điện tử, Hóa đơn điện tử, BHXH điện tử và nhiều giao dịch điện tử khác': ['Supports e-tax, e-customs, e-invoices, e-social insurance and many other electronic transactions', '满足电子税务、电子海关、电子发票、电子社保及其他多种电子交易的签名需求']
};

// Mẫu câu có số
const P = [
  [/^([\d.]+) giao dịch$/, m => [m[1] + ' transactions', m[1] + '笔交易']],
  [/^- ([\d.]+) giao dịch ngân hàng điện tử$/, m => ['- ' + m[1] + ' e-banking transactions', '- ' + m[1] + '笔电子银行交易']],
  [/^Ngân hàng điện tử Bankhub: ([\d.]+) giao dịch\/năm, miễn phí khởi tạo$/, m => ['Bankhub e-banking: ' + m[1] + ' transactions/year, no setup fee', 'Bankhub电子银行：每年' + m[1] + '笔交易，免开通费']],
  [/^Gói (Standard|Professional|Enterprise|Enterprise Plus) - 3 người dùng$/, m => [m[1] + ' package - 3 users', m[1] + '套餐 - 3个用户']],
  [/^- Đơn giá: ([\d.]+)\/năm\/3 người dùng$/, m => ['- Unit price: ' + m[1] + '/year/3 users', '- 单价：' + m[1] + '/年/3个用户']],
  [/^- Mua thêm người dùng: ([\d.]+)\/năm\/1 người dùng$/, m => ['- Additional user: ' + m[1] + '/year/1 user', '- 增加用户：' + m[1] + '/年/1个用户']],
  [/^Tặng thêm (\d+) tháng sử dụng$/, m => [m[1] + ' extra months of use free', '额外赠送' + m[1] + '个月使用期']],
  [/^(BH-[\d.]+) \(số lượng giao dịch: ([\d.]+)\)$/, m => [m[1] + ' (transactions: ' + m[2] + ')', m[1] + '（交易数量：' + m[2] + '）']],
  [/^Tặng ([\d.]+) HĐ$/, m => [m[1] + ' free invoices', '赠送' + m[1] + '张发票']],
  [/^Phí khởi tạo ([\d.]+) \(thanh toán 1 lần\) \+ ([\d.]+) đ\/năm × (\d+) năm$/, m => ['Setup fee ' + m[1] + ' (one-time) + ' + m[2] + ' VND/year × ' + m[3] + ' years', '开通费' + m[1] + '（一次性） + ' + m[2] + '越南盾/年 × ' + m[3] + '年']],
  [/^Tổng ([\d.]+) giao dịch$/, m => [m[1] + ' transactions in total', '共' + m[1] + '笔交易']],
  [/^Tương đương ([\d.]+) đ\/giao dịch$/, m => ['Equivalent to ' + m[1] + ' VND/transaction', '相当于每笔交易' + m[1] + '越南盾']],
  [/^Mua thêm (\d+) gói (\d+) giao dịch$/, m => ['Add-on: ' + m[1] + ' × ' + m[2] + '-transaction packs', '增购' + m[1] + '个' + m[2] + '笔交易包']],
  [/^([\d.]+) đ\/gói - tổng ([\d.]+) giao dịch$/, m => [m[1] + ' VND/pack - ' + m[2] + ' transactions in total', m[1] + '越南盾/包 - 共' + m[2] + '笔交易']],
  [/^Gói 0?(\d+) năm$/, m => [m[1] + '-year package', m[1] + '年套餐']],
  [/^Thời gian sử dụng và tra cứu: 0?(\d+) năm$/, m => ['Usage and lookup period: ' + m[1] + ' years', '使用和查询期限：' + m[1] + '年']],
  [/^Phí duy trì sử dụng dịch vụ: ([\d.]+)\/năm$/, m => ['Service maintenance fee: ' + m[1] + '/year', '服务维护费：' + m[1] + '/年']],
  [/^Thời gian sử dụng:? 0?(\d+) năm$/, m => ['Usage period: ' + m[1] + ' years', '使用期限：' + m[1] + '年']],
  [/^Thời gian sử dụng:? (\d+) tháng$/, m => ['Usage period: ' + m[1] + ' months', '使用期限：' + m[1] + '个月']],
  [/^(\d+) tháng sử dụng phần mềm$/, m => [m[1] + ' months of software use', '软件使用' + m[1] + '个月']],
  [/^(\d+) năm sử dụng phần mềm$/, m => [m[1] + ' years of software use', '软件使用' + m[1] + '年']],
  [/^([\d.]+) số hóa đơn GTGT$/, m => [m[1] + ' VAT invoices', m[1] + '张增值税发票']],
  [/^([\d.]+) lượt xử lý hóa đơn$/, m => [m[1] + ' invoice processing credits', m[1] + '次发票处理']],
  [/^([\d.]+) số xử lý hóa đơn đầu vào$/, m => [m[1] + ' input invoice processing credits', m[1] + '次进项发票处理']],
  [/^Tặng ([\d.]+) số hóa đơn (?:VAT|GTGT)$/, m => [m[1] + ' free VAT invoices', '赠送' + m[1] + '张增值税发票']],
  [/^Tặng ([\d.]+) lượt xử lý hóa đơn Inbot$/, m => [m[1] + ' free Inbot processing credits', '赠送' + m[1] + '次Inbot发票处理']],
  [/^Tặng ([\d.]+) lượt xử lý hóa đơn đầu vào$/, m => [m[1] + ' free input invoice processing credits', '赠送' + m[1] + '次进项发票处理']],
  [/^Tặng (\d+) tháng sử dụng Kế toán$/, m => [m[1] + ' extra months of Accounting free', '赠送' + m[1] + '个月会计软件使用']],
  [/^Tặng (\d+) năm chữ ký số từ xa$/, m => [m[1] + ' year of remote digital signature free', '赠送' + m[1] + '年远程数字签名']],
  [/^[Tt]ặng (\d+) tháng$/, m => [m[1] + ' months free', '赠送' + m[1] + '个月']],
  [/^(MEI[XR]|MEIMTT)-([\d.]+) hóa đơn$/, m => [m[1] + '-' + m[2] + ' invoices', m[1] + '-' + m[2] + '张发票']],
  [/^Gói MEIX - ([\d.]+)$/, m => ['MEIX package - ' + m[1], 'MEIX套餐 - ' + m[1]]],
  [/^Gói (BH-[\d.]+) \(([\d.]+) giao dịch\)$/, m => [m[1] + ' package (' + m[2] + ' transactions)', m[1] + '套餐（' + m[2] + '笔交易）']],
  [/^([\d.]+) đ\/năm × (\d+) năm$/, m => [m[1] + ' VND/year × ' + m[2] + ' years', m[1] + '越南盾/年 × ' + m[2] + '年']],
  [/^Gói 10 năm sử dụng - Gói ([\d.]+) giao dịch thu tiền$/, m => ['10-year package - ' + m[1] + ' collection transactions', '10年套餐 - ' + m[1] + '笔收款交易']],
  [/^Phù hợp cho DN nhận ([\d.]+) giao dịch\/năm$/, m => ['Suits businesses receiving ' + m[1] + ' transactions/year', '适合每年收款' + m[1] + '笔的企业']],
  [/^Gói (\w+) - (\d+) người dùng$/, m => [m[1] + ' package - ' + m[2] + ' users', m[1] + '套餐 - ' + m[2] + '用户']],
  [/^Phần mềm MISA AMIS Kế toán - Gói (\d+) người dùng$/, m => ['MISA AMIS Accounting - ' + (+m[1]) + '-user package', 'MISA AMIS会计软件 - ' + (+m[1]) + '用户套餐']],
  [/^Số người dùng: (\d+)$/, m => ['Users: ' + m[1], '用户数：' + m[1]]],
  [/^Số người dùng: (\d+) \(3 \+ (\d+) mua thêm\)$/, m => ['Users: ' + m[1] + ' (3 + ' + m[2] + ' additional)', '用户数：' + m[1] + '（3 + ' + m[2] + ' 增购）']],
  [/^Tương đương ([\d.]+) đ\/hóa đơn$/, m => ['Equivalent to ' + m[1] + ' VND/invoice', '相当于每张发票' + m[1] + '越南盾']],
  [/^Số lượng: 0?(\d+) gói \(([\d.]+) lượt xử lý\)$/, m => ['Quantity: ' + m[1] + ' packages (' + m[2] + ' processing credits)', '数量：' + m[1] + '个套餐（' + m[2] + '次处理）']],
  [/^Tương đương ([\d.]+) đ\/lượt xử lý$/, m => ['Equivalent to ' + m[1] + ' VND/processing credit', '相当于每次处理' + m[1] + '越南盾']],
  [/^\+ tặng ([\d.]+) hóa đơn$/, m => ['+ ' + m[1] + ' free invoices', '+ 赠送' + m[1] + '张发票']],
  [/^Tặng ([\d.]+) hóa đơn$/, m => [m[1] + ' free invoices', '赠送' + m[1] + '张发票']],
  [/^Ưu đãi mua 1 tặng 1: mua bao nhiêu hóa đơn tặng bấy nhiêu, tối đa tặng ([\d.]+) hóa đơn\.$/, m => ['Buy 1 get 1: get as many free invoices as you buy, up to ' + m[1] + ' invoices.', '买一送一：购买多少张发票即赠送多少张，最多赠送' + m[1] + '张。']],
  [/^Gói 0?(\d+) năm - (\d+) nhân sự$/, m => [m[1] + '-year package - ' + m[2] + ' employees', m[1] + '年套餐 - ' + m[2] + '名员工']],
  [/^Giảm ([\d,]+)%$/, m => [m[1] + '% off', '优惠' + m[1] + '%']],
  [/^Ưu đãi áp dụng đến hết ngày (.+)$/, m => ['Offer valid until ' + m[1], '优惠有效期至' + m[1]]],
  [/^\((\d+) users\)$/, m => [null, '（' + m[1] + '用户）']],
  [/^(\d+) USER$/, m => [null, m[1] + '用户']],
  [/^Đơn giá: ([\d.]+)\/Năm\/3 users\/1 năm$/, m => ['Unit price: ' + m[1] + '/year/3 users', '单价：' + m[1] + '/年/3用户']],
  [/^Chi phí mua thêm user: ([\d.]+)\/Năm\/1 user\/1 năm$/, m => ['Additional user: ' + m[1] + '/year/1 user', '增购用户：' + m[1] + '/年/1用户']]
];
const PREFIX = /^((?:[-•o]|=>>)\s+|\d+\.\s+|[A-D]\.\s+)/;
const IDX = { en: 0, zh: 1 };
function tr(text, lang) {
  const i = IDX[lang]; if (i == null || !text) return null;
  let t = String(text).trim(); let pre = '';
  const m = PREFIX.exec(t); if (m && !T[t]) { pre = m[1]; t = t.slice(pre.length); }
  let out = T[t] ? T[t][i] : null;
  if (!out) for (const [re, f] of P) { const mm = re.exec(t); if (mm) { out = f(mm)[i]; break; } }
  if (!out) return null;
  return (pre ? pre : '') + out;
}
root.QUOTE_I18N = { tr, T, P };
})(typeof window !== 'undefined' ? window : globalThis);

