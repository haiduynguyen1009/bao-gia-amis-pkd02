# Công cụ bán hàng PKD02

Trang tạo báo giá và hợp đồng AMIS. Chạy hoàn toàn trên trình duyệt, không có backend, không gửi dữ liệu khách đi đâu.

## Cấu trúc

- `index.html`: trang chủ, hai nút vào hai công cụ.
- `bao-gia/index.html`: tạo báo giá AMIS Kế toán. Nút "Lập HĐ →" chuyển phương án khách chốt sang hợp đồng.
- `bao-gia/lib/`: thư viện tạo PDF/Word (pdf-lib, pdf.js, docx, jszip). `bao-gia/assets/`: font và logo in trên báo giá.
- `hop-dong/index.html`: tạo hợp đồng cung cấp phần mềm. Khung "Chọn nhanh AMIS" lấy giá từ `chung/`; tab Bảng giá (nhúng giữa `/*CAT*/` và `/*CAT_END*/`) dành cho SME và dòng nhập tay.
- `chung/du-lieu-amis.js`: bảng giá + nội dung báo giá AMIS. **Đổi giá ở đây, cả báo giá và hợp đồng đổi theo.**
- `chung/tinh-gia-amis.js`: công thức tính giá (năm 2 giảm 10%, từ 3 năm giảm 15%/20%...) và dựng PDF báo giá.
- `chung/giao-dien.css`: giao diện chung cả 3 trang theo tông misa.vn (màu, nút, thẻ). **Đổi màu ở các biến `--m-*` đầu file.**
- `chung/chot-phuong-an.js`: quy đổi phương án khách chốt thành dòng hợp đồng; chuyển dữ liệu từ báo giá sang hợp đồng.
- `chung/gop-y.js`: nút "Góp ý" trên cả 3 trang. Góp ý gửi tới Google Apps Script (Sheet "Góp ý" + email anh Hải). Dán URL ứng dụng web vào `GOPY_URL` để bật nút; mã nhóm chỉ nằm trong Apps Script, không để ở đây.
- `kieu-trinh/`: bộ báo giá + hợp đồng riêng của chị Kiều Trinh (Phòng Chuyển Đổi), chạy độc lập với `chung/`. `index.html` là báo giá (6 mẫu STD, PRO, PRO_STD, ENT_mm, STD_mm, SME_ENT; ô MST tự lấy tên, địa chỉ từ VietQR), `hopdong.html` là hợp đồng. Bản gốc chỉnh trong Claude rồi chép đè vào đây.
- `manifest.webmanifest`, `sw.js`, `icons/`: cho phép cài như app trên điện thoại và mở được khi mất mạng. Trang và `chung/` luôn lấy bản mới khi có mạng; nếu thay file trong `bao-gia/lib/` hoặc `bao-gia/assets/` thì tăng `STATIC_V` trong `sw.js`.
- `.github/workflows/deploy.yml`: mỗi lần push lên `main`, GitHub Actions kiểm tra file rồi đăng lên GitHub Pages.
- `CNAME` (khi đã gắn tên miền riêng): chứa tên miền.

## Cập nhật

Sửa file → commit → `git push`. Khoảng 1 phút sau trang tự cập nhật. Xem tiến trình ở tab Actions của repo.

Repo này công khai: không đưa API key, mật khẩu, danh sách khách hàng vào đây.
