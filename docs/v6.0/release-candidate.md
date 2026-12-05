# N5 Master Hub 6.0 Release Candidate 1

Chủ dự án đã duyệt giao diện Beta 1. RC 1 giữ phần giao diện, trải nghiệm học và kho dữ liệu của bản duyệt. Các thay đổi ở lượt này đi vào gợi ý tra cứu cục bộ, phạm vi dựng biểu tượng của nút sidebar và phiên bản cache PWA.

## Hiệu suất

Đo lại với v5.56.1 trên cùng máy bằng Chromium, qua máy chủ loopback, với khung desktop và khung mô phỏng điện thoại. Phép tra cứu giảm CPU 4×, dùng tám truy vấn mỗi lượt, ba lượt đổi thứ tự, tắt Service Worker để hai bản bắt đầu ở cùng điều kiện. Bảng ghi thời gian tính bằng ms. P95 biểu thị độ trễ ở phân vị 95.

| Phép đo | Desktop v5.56.1 → RC 1 | Mobile v5.56.1 → RC 1 |
| --- | ---: | ---: |
| Gợi ý tra cứu lần đầu | 1.160 → 1.244 | 1.175 → 1.248 |
| Gợi ý tra cứu tiếp theo P95 | 409 → 252 | 401 → 248 |
| Mở trang lạnh | 335 → 306 | 348 → 316 |
| Mở lại trang | 143 → 141 | 175 → 124 |
| Mở chi tiết động từ | 86 → 85 | 77 → 97 |
| Khoảng cách khung khi cuộn Ngữ pháp P95 | 16,8 → 33,3 | 16,8 → 16,8 |
| Phản hồi lật thẻ | 21,9 → 14,9 | 31,0 → 13,5 |

Gợi ý sau lượt đầu nhanh lên khi chỉ mục đã sẵn sàng. Lượt đầu còn chi phí chuẩn bị chỉ mục. Tra cứu lần đầu chậm hơn trong phép đo này, cùng với mở chi tiết động từ trên khung mobile và cuộn Ngữ pháp trên desktop. Phép đo trước đó dưới cấu hình tương đương cho thấy độ dao động giữa các lượt, vì vậy giữ cả kết quả tốt lên và các chỉ số cần đo lại trên thiết bị thật. [Phép đo và giới hạn ở Beta 1](beta-quality.md)

## Nâng cấp và quay lại v5.56.1

1. Xác nhận PR có kiểm thử đạt và chờ chủ dự án duyệt phát hành. Ghi lại mốc v5.56.1 tại `5af430e`. Xuất bản sao lưu JSON trên thiết bị thử nếu đang dùng dữ liệu cá nhân.
2. Sau khi GitHub Pages đã phục vụ cùng một phiên bản ở HTML và Service Worker, mở **Sao lưu & khôi phục**, chọn **Kiểm tra cập nhật**, rồi chọn **Cập nhật và mở lại**. Đối chiếu nhãn phiên bản, thẻ đã ôn, Sổ tay, cài đặt và lượt tra cứu ngoại tuyến. PWA tự giữ bản đang hoạt động khi một phần tài nguyên mới chưa sẵn sàng.
3. Nếu cần quay lại sau khi phát hành, tạo PR hoàn tác từ commit merge về cây tệp đã kiểm chứng của v5.56.1. Giữ cùng URL và phạm vi PWA. Sau khi GitHub Pages phục vụ bản quay lại, cập nhật từ ứng dụng và kiểm tra phiên bản cùng dữ liệu học. Bản sao lưu JSON dùng để khôi phục khi có lỗi dữ liệu đã xác minh.

Quy trình quay lại được thử khi đổi nguồn máy chủ trên cùng origin cục bộ. Bản v5.56.1 đọc được dấu trang, trạng thái ôn và Smart Study, đồng thời giữ thiết lập ghim đã có trong Local Storage. Đã tra lại `kite` khi máy chủ ngừng trả tệp. Các phép thử nâng cấp đối chiếu cả bản sao lưu và phiên JLPT. [Kiến trúc và cách ly dữ liệu](architecture.md)

## Kết quả kiểm thử

- Chromium đạt 123/123 ca trên mã RC. WebKit đạt 9/9 ca chọn lọc, gồm gợi ý tra cứu, IME, dịch tự động, Flashcard, cache PWA và xung đột đồng bộ mô phỏng.
- Chromium nâng cấp từ v5.56.1 và WebKit nâng cấp từ Beta 1 qua cùng origin thử nghiệm. Cả hai giữ bản sao lưu, tùy chọn, Kanji và phiên JLPT. Tra cứu và luyện ngoại tuyến hoạt động sau khi cập nhật.
- Đã giải nén gói Windows, chạy máy chủ bằng Node.js trên Linux, kiểm tra đúng HTML và các tài nguyên RC. Tuyến đám mây mô phỏng trả 503.
- Đối chiếu GitHub Pages với HTML v5.56.1 theo hàm băm Git. API GitHub trả 403 khi tạo nhánh, nên PR vào `main` còn chờ quyền ghi của kết nối. Mốc RC được lưu bằng Git bundle và gói xem thử cục bộ.

## Rà soát trước phát hành

- Giao diện và học tập. Dùng lại bộ ảnh Beta 1 đã duyệt. Các luồng đọc, nghe, Flashcard, ôn SRS, viết tay và ngữ pháp tiếp tục dùng giáo trình hiện có. Kho từ điển, nét Kanji và nội dung giáo trình giữ nguyên so với Beta 1.
- Kỹ thuật. Bản xem thử chạy bằng Node.js trên cổng 3066, cùng đường dẫn con của GitHub Pages. Cloud Sync và Gemini ở bản xem thử đi đến tuyến cục bộ trả 503. Giữ manifest, hợp đồng Supabase, chính sách, khóa lưu và các ID dữ liệu.
- Giới hạn. Ảnh giao diện Beta 1 lấy từ trình duyệt chạy trên Linux. Safari dạng PWA cài trên iPhone, Windows thật và đồng bộ nhiều thiết bị với tài khoản thử được cấp quyền còn cần kiểm tra. Bản xem thử và các phép đồng bộ mô phỏng dùng dữ liệu thử.
