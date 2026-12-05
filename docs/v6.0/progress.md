# Tiến độ N5 Master Hub 6.0

**Mốc hiện tại — gói phát hành 6.0.0.** GitHub Pages đang phục vụ bản cơ sở v5.56.1 tại `5af430e`. Tag cục bộ `baseline/v6.0-v5.56.1` trỏ tới mốc khôi phục. Nhánh phát triển `upgrade/v6.0-japanese-native`.

## Gói xem thử 6.0.0

Đóng gói mã ứng dụng từ RC 1 với nhãn phát hành và cache riêng. Gói Windows chạy cục bộ tại cổng 3067 và dùng tiến độ thử trên trình duyệt. Việc phát hành lên GitHub Pages chờ quy trình duyệt PR và quyền ghi của kết nối. [Hồ sơ cập nhật và quay lại bản ổn định](release-candidate.md)

- Chromium đạt 6/6 ca chọn lọc trên gói phát hành. Nâng cấp từ v5.56.1 bằng Chromium và từ RC 1 bằng WebKit giữ được bản sao lưu, phiên học, thiết lập và tra cứu ngoại tuyến.
- Giải nén gói Windows và chạy máy chủ bằng Node.js trên Linux để đối chiếu HTML, cache worker và tuyến Cloud Sync mô phỏng. Đã xác nhận HTML công khai của GitHub Pages có cùng hàm băm với v5.56.1.

## Bản xem thử Release Candidate 1

Chủ dự án xác nhận tiếp tục từ Beta 1. RC 1 rút ngắn thời gian chờ gợi ý và thu hẹp phạm vi cập nhật biểu tượng sidebar. Gói xem thử Windows dùng cổng localhost 3066 và dữ liệu riêng. [Số đo, kiểm thử và cách quay lại bản ổn định](release-candidate.md)

- Chromium đạt 123/123 và WebKit đạt 9/9 ca chọn lọc. Đã nâng cấp thử từ v5.56.1 và Beta 1, đồng thời thử quay lại v5.56.1 với dữ liệu học và tra cứu ngoại tuyến.
- GitHub trả 403 khi tạo nhánh phát triển. Giữ checkpoint RC cục bộ và Git bundle. PR còn chờ quyền ghi của kết nối. GitHub Pages đang phục vụ v5.56.1.

## Bản xem thử Beta 1

Chủ dự án phản hồi về màu và chữ của Flashcard trên Alpha 4, đồng thời yêu cầu sang Beta sau khi sửa. Beta 1 áp dụng bảng màu chủ đề lên hai mặt thẻ, các nút ôn và bản xem trước Giao diện. Bản xem thử Windows dùng cổng localhost 3065 và dữ liệu riêng trong trình duyệt. Duyệt hình ảnh, kiểm tra thiết bị thật và đọc kết quả hiệu suất trước khi xét Release Candidate. [Hồ sơ Beta](beta-quality.md)

Chủ dự án đã duyệt giao diện Beta 1. Dùng bộ ảnh Alpha 4 → Beta 1 đã duyệt để đối chiếu phần giao diện trong vòng Release Candidate.

- Checkpoint triển khai `c7a0ad4`. Chromium đạt 123/123 và WebKit đạt 12 ca chọn lọc. Kiểm tra 14 tổ hợp màu và hai mặt thẻ trên cả hai, xác nhận sửa mặt đáp án soi ngược trên WebKit. Đã nâng cấp thử từ v5.56.1 và Alpha 4, đối chiếu phiên học và dữ liệu ngoại tuyến.
- Phép đo trên Chromium báo thời gian lật thẻ giảm và P95 tra cứu mobile tăng so với v5.56.1. Cần kiểm tra iPhone standalone, Windows thật, đồng bộ đa thiết bị và duyệt ảnh với Product Owner trước Release Candidate. Repo giữ Beta trên nhánh phát triển và GitHub Pages đang phục vụ v5.56.1.

## Cổng duyệt Alpha 4

Product Owner đã duyệt Alpha 3 tại `348f6a2`. Alpha 4 nối ngữ cảnh quay lại giữa tra cứu, bài học và Giao diện, đưa công cụ ghim vào bản xem trước và bảo toàn khả năng khôi phục bản cũ. [Hồ sơ Alpha 4](alpha-4-integration.md)

- Checkpoint triển khai `4716d8d`, tiếp theo là commit ghi nhận bằng chứng. Chromium chạy 122 ca. WebKit đạt 11/11 ca chọn lọc và 4/4 ca kiểm tra lại trên bản cuối.
- Nâng cấp thử từ v5.56.1 và Alpha 3 bảo toàn bản sao lưu, tùy chọn, công cụ ghim, dữ liệu nét và phiên JLPT. Các chức năng học chính tiếp tục chạy ngoại tuyến. Ảnh trước/sau và bản xem thử Windows dùng mã hiện hành, cổng cục bộ 3064. Bản xem thử chặn Supabase và Gemini thật.

## Cổng duyệt Alpha 3

Product Owner duyệt Alpha 2 tại `c0c7617`. Alpha 3 xây các luồng Đọc, Nghe, Shadowing, Flashcard, Thư viện cá nhân, Luyện và JLPT trên dữ liệu thật. Hệ thống dùng cùng kho tiến độ, lịch ôn, Sổ tay, các ID nội dung và cơ chế phục hồi phiên. Chủ dự án đã duyệt Alpha 3 để tiếp tục Alpha 4. [Thay đổi và phạm vi kiểm thử Alpha 3](alpha-3-learning.md)

- Checkpoint triển khai `deb9a98`. Commit tiếp theo ghi nhận kiểm thử và sửa bộ chọn Shadowing cho WebKit ở 320 px. Chromium đạt 119/119. WebKit đạt 6/6 ca chọn lọc. Ca Audio Studio chạy lại trên cả hai sau sửa CSS.
- Nâng cấp thử từ v5.56.1 và Alpha 2 giữ được dữ liệu, hạn nộp và khả năng đọc, tra cứu, luyện ngoại tuyến. Gói xem thử Windows dùng localhost cổng 3063, với Supabase và Gemini tắt trong gói.

## Đã dựng trong Alpha 1

- Bìa 日本語の旅 và tranh riêng, Tổng quan dùng bài và tiến độ thật, Thư viện học dạng danh mục.
- Thanh điều hướng và hệ màu Washi/Ink, giữ chủ đề, dữ liệu và thao tác đã lưu.
- Bản xem thử origin riêng có dịch cục bộ và kho học thật. Kết nối Supabase/Gemini trong bản này được chuyển đến stub từ chối ghi.
- Đặc tả thiết kế, kiến trúc và ma trận lối vào tính năng.

## Cổng duyệt

Product Owner đã đồng ý tiếp tục sau Alpha 1. Alpha 2 triển khai tra cứu câu, Dictionary Edition, Character Studio, Grammar Studio, phần quy tắc chia thể và Dịch. Tệp Prototype 01–06 chưa có trong workspace, nên bộ ảnh Alpha 2 đối chiếu với Alpha 1 và đặc tả. Production và nhánh `main` vẫn là v5.56.1. Đọc [thay đổi và phạm vi Alpha 2](alpha-2-language.md).

## Kiểm thử và hồ sơ duyệt Alpha 2

- Checkpoint chức năng `8a4511c`, kèm một commit kiểm thử liên kết, vị trí cuộn và báo cáo. Bản xem thử dùng `6.0.0-alpha.2`. So với `main`, các tệp Supabase, kho từ điển, kho giáo trình, manifest và mô-đun đăng ký PWA giữ nguyên.
- Chromium đạt **115/115**. WebKit đạt **8/8** ca chọn lọc và **3/3** ca đối chiếu lại với bản cuối. Hai phép nâng cấp kiểm chứng dữ liệu, tùy chọn và ngoại tuyến. Kho từ điển qua 80.547 truy vấn kiểm định. Bộ ảnh 80 khung đã được đối chiếu trực quan ở hai chế độ.
- Phép đo tra cứu Chromium khi máy rảnh cho trung vị mobile gần như ngang Alpha 1. Bách phân vị 95 mobile tăng từ 319 lên 401 ms. Mốc Beta cần đo lặp trên phần cứng thật và so trực tiếp với v5.56.1.
- Gói ZIP mở thử trên Windows cần Node.js. Gói này dùng máy chủ cục bộ để tránh dùng Supabase thật. Chủ dự án có thể duyệt ảnh trước/sau ngay. Preview HTTP của Cloud chưa được cấp cổng cho trình duyệt bên ngoài.
- Product Owner đã duyệt giao diện để sang Alpha 3. Kiểm thử trên thiết bị thật, dịch có xác thực, đồng bộ đa thiết bị và PR ở cổng Release Candidate vẫn còn ở các mốc sau. Đọc [kiểm thử và giới hạn Alpha 2](alpha-2-language.md).

## Kiểm thử và hồ sơ duyệt Alpha 1

- Checkpoint mã nguồn giao diện và preview ở `06794f5`. Commit này nối tiếp checkpoint đặc tả `8754204`.
- Chromium chạy toàn bộ `npm test`, đạt **112/112**. WebKit chạy bảy ca định hướng và bốn ca xác nhận sau chỉnh giao diện, gồm chế độ sâu trên desktop, touch, bảng màu Washi/Ink và quy trình xem trước. Kiểm thử đầy đủ WebKit của Alpha 1 chưa được chạy ở máy này.
- Nâng cấp trên cùng origin thử nghiệm từ v5.56.1 sang Alpha 1 đạt trên Chromium và WebKit. Đối chiếu dữ liệu học, tùy chọn, phiên JLPT, dữ liệu nét, bản dịch đã đánh dấu và tra cứu/luyện tập ngoại tuyến. Build Chromium còn có các ca giữ cache cũ khi thiếu tài nguyên và khôi phục cache bị trình duyệt xóa.
- Kiểm định từ điển đi qua 80.547 truy vấn chỉ mục, ghi nhận 0 lỗi chỉ mục và 0 lỗi đồng âm trong tập kiểm định. Báo cáo ngữ pháp kiểm 191 mục chủ đề, ghi nhận 0 câu nguồn cần đối chiếu trong nhóm đã kiểm. Đối chiếu 963 từ giáo trình, 585 từ bổ sung, 161 Kanji giáo trình, 109 Kanji bổ sung và 130 dòng dữ liệu ngữ pháp gốc giữ nguyên.
- Gói 44 ảnh có hai trình dựng Chromium và WebKit. Chụp bản cũ trước và bản Alpha sau, gồm hai chế độ ở 1440 × 1000, 1366 × 768, 1024 × 768, 720 × 500, 390 × 844, 393 × 852 và 320 × 700. Bản Alpha không tràn ngang ở các khung đã chụp. Tab mobile cao 46 px, rộng tối thiểu 57 px. Tương phản đo trên chữ Nhật và nền bìa đạt 9,80:1 với Washi Light và 9,62:1 với Ink Dark.
- Bản preview Windows đã giải nén và chạy máy chủ để kiểm tra HTTP. Hai cấu hình Supabase trong HTML gói đã được thay bằng giá trị cục bộ, endpoint mô phỏng trả 503. Script Windows chưa chạy trên thiết bị Windows thật. Cloud chỉ có cổng SSH, đường dẫn HTTP cho chủ dự án còn chờ cấu hình cổng 3000.
- Chưa dùng tài khoản test thật, Gemini thật, Safari standalone trên iPhone hay chế độ zoom của hệ điều hành. Các tính năng ngoài màn hình Alpha 1 được kiểm thử hồi quy ở UI hiện hành. Các Studio Alpha 2/3, hòa nhập dữ liệu đa thiết bị, đo thiết bị thật, WCAG đầy đủ và PR Release Candidate thuộc các mốc sau.

[Xem benchmark nền và Alpha 1](baseline-benchmark.md)
