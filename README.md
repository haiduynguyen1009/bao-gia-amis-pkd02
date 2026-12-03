# Tạo báo giá AMIS – PKD02

Công cụ tạo báo giá PDF AMIS Kế toán (Standard, Professional, Enterprise) kèm hóa đơn, Inbot, chữ ký số, BHXH, TNCN. Chạy hoàn toàn trên trình duyệt, không có backend, không gửi dữ liệu khách đi đâu.

## Cấu trúc

- `index.html`: toàn bộ ứng dụng (font, logo, thư viện PDF đã nhúng sẵn).
- `.github/workflows/deploy.yml`: mỗi lần push lên nhánh `main`, GitHub Actions kiểm tra file rồi đăng lên GitHub Pages.
- `CNAME` (khi đã gắn tên miền riêng): chứa tên miền.

## Cập nhật

Sửa `index.html` → commit → `git push`. Khoảng 1 phút sau trang tự cập nhật. Xem tiến trình ở tab Actions của repo.

Repo này công khai: không đưa API key, mật khẩu, danh sách khách hàng vào đây.
