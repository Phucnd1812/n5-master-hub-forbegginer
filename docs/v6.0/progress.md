# Tiến độ N5 Master Hub 6.0

**Mốc hiện tại — Alpha 2, tra cứu và kiến thức.** Bản cơ sở v5.56.1 tại `5af430e` có cùng HTML với GitHub Pages. Khôi phục từ tag cục bộ `baseline/v6.0-v5.56.1`. Nhánh phát triển `upgrade/v6.0-japanese-native`.

## Đã dựng trong Alpha 1

- Bìa 日本語の旅 và tranh riêng, Tổng quan dùng bài và tiến độ thật, Thư viện học dạng danh mục.
- Thanh điều hướng và hệ màu Washi/Ink, giữ chủ đề, dữ liệu và thao tác đã lưu.
- Bản xem thử origin riêng có dịch cục bộ và kho học thật. Kết nối Supabase/Gemini trong bản này được chuyển đến stub từ chối ghi.
- Đặc tả thiết kế, kiến trúc và ma trận lối vào tính năng.

## Cổng duyệt

Product Owner đã đồng ý tiếp tục sau Alpha 1. Alpha 2 triển khai tra cứu câu, Dictionary Edition, Character Studio, Grammar Studio, phần quy tắc chia thể và Dịch. Tệp Prototype 01–06 chưa có trong workspace, nên bộ ảnh Alpha 2 đối chiếu với Alpha 1 và đặc tả. Production và nhánh `main` vẫn là v5.56.1. Đọc [thay đổi và phạm vi Alpha 2](alpha-2-language.md).

## Kiểm thử và hồ sơ duyệt Alpha 1

- Checkpoint mã nguồn giao diện và preview ở `06794f5`. Commit này nối tiếp checkpoint đặc tả `8754204`.
- Chromium chạy toàn bộ `npm test`, đạt **112/112**. WebKit chạy bảy ca định hướng và bốn ca xác nhận sau chỉnh giao diện, gồm chế độ sâu trên desktop, touch, bảng màu Washi/Ink và quy trình xem trước. Kiểm thử đầy đủ WebKit của Alpha 1 chưa được chạy ở máy này.
- Nâng cấp trên cùng origin thử nghiệm từ v5.56.1 sang Alpha 1 đạt trên Chromium và WebKit. Đối chiếu dữ liệu học, tùy chọn, phiên JLPT, dữ liệu nét, bản dịch đã đánh dấu và tra cứu/luyện tập ngoại tuyến. Build Chromium còn có các ca giữ cache cũ khi thiếu tài nguyên và khôi phục cache bị trình duyệt xóa.
- Kiểm định từ điển đi qua 80.547 truy vấn chỉ mục, ghi nhận 0 lỗi chỉ mục và 0 lỗi đồng âm trong tập kiểm định. Báo cáo ngữ pháp kiểm 191 mục chủ đề, ghi nhận 0 câu nguồn cần đối chiếu trong nhóm đã kiểm. Đối chiếu 963 từ giáo trình, 585 từ bổ sung, 161 Kanji giáo trình, 109 Kanji bổ sung và 130 dòng dữ liệu ngữ pháp gốc giữ nguyên.
- Gói 44 ảnh có hai trình dựng Chromium và WebKit. Chụp bản cũ trước và bản Alpha sau, gồm hai chế độ ở 1440 × 1000, 1366 × 768, 1024 × 768, 720 × 500, 390 × 844, 393 × 852 và 320 × 700. Bản Alpha không tràn ngang ở các khung đã chụp. Tab mobile cao 46 px, rộng tối thiểu 57 px. Tương phản đo trên chữ Nhật và nền bìa đạt 9,80:1 với Washi Light và 9,62:1 với Ink Dark.
- Bản preview Windows đã giải nén và chạy máy chủ để kiểm tra HTTP. Hai cấu hình Supabase trong HTML gói đã được thay bằng giá trị cục bộ, endpoint mô phỏng trả 503. Script Windows chưa chạy trên thiết bị Windows thật. Cloud chỉ có cổng SSH, đường dẫn HTTP cho chủ dự án còn chờ cấu hình cổng 3000.
- Chưa dùng tài khoản test thật, Gemini thật, Safari standalone trên iPhone hay chế độ zoom của hệ điều hành. Các tính năng ngoài màn hình Alpha 1 được kiểm thử hồi quy ở UI hiện hành. Các Studio Alpha 2/3, hòa nhập dữ liệu đa thiết bị, đo thiết bị thật, WCAG đầy đủ và PR Release Candidate thuộc các mốc sau.

[Xem benchmark nền và Alpha 1](baseline-benchmark.md)
