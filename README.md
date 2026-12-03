# Công cụ bán hàng PKD02

Trang tạo báo giá và hợp đồng AMIS. Chạy hoàn toàn trên trình duyệt, không có backend, không gửi dữ liệu khách đi đâu.

## Cấu trúc

- `index.html`: trang chủ, hai nút vào hai công cụ.
- `bao-gia/index.html`: tạo báo giá AMIS Kế toán (font, logo, thư viện PDF nhúng sẵn).
- `hop-dong/index.html`: tạo hợp đồng cung cấp phần mềm (bảng giá nhúng giữa `/*CAT*/` và `/*CAT_END*/`).
- `.github/workflows/deploy.yml`: mỗi lần push lên `main`, GitHub Actions kiểm tra file rồi đăng lên GitHub Pages.
- `CNAME` (khi đã gắn tên miền riêng): chứa tên miền.

## Cập nhật

Sửa file → commit → `git push`. Khoảng 1 phút sau trang tự cập nhật. Xem tiến trình ở tab Actions của repo.

Repo này công khai: không đưa API key, mật khẩu, danh sách khách hàng vào đây.
