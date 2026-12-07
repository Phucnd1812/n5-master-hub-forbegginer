# Hiệu năng tra cứu và bảng chi tiết

## Tra cứu nhanh

Đối chiếu Chromium headless trên Linux cùng phạm vi GitHub Pages, giới hạn CPU giả lập 4×, ba vòng, đổi thứ tự bản chạy giữa các vòng. Mỗi vòng tạo hồ sơ mới, chạy tám truy vấn từ Romaji, tiếng Nhật, tiếng Việt, chữ Hán và câu. P95 ở dưới dùng 21 mẫu ấm cho mỗi kích thước. Độ trễ đo từ sự kiện nhập đến khung hình có kết quả, gồm debounce.

| Chỉ số | v6.0.0 | v6.1.0-rc.1 |
| --- | ---: | ---: |
| Mobile 390×844, tra lạnh trung vị | 2.849 ms | 3.308 ms |
| Mobile, tra ấm trung vị | 282 ms | 246 ms |
| Mobile, tra ấm P95 | 495 ms | 494 ms |
| Desktop 1280×800, tra lạnh trung vị | 3.705 ms | 2.714 ms |
| Desktop, tra ấm trung vị | 308 ms | 276 ms |
| Desktop, tra ấm P95 | 442 ms | 514 ms |

Danh sách đo gồm `na`, `shuumatsu`, `Ｔシャツ`, `飲まなければならない`, `genkan`, `không cần phải`, `風が吹いています。` và `折`. Phép đo dùng vòng lặp của [search-benchmark.cjs](../../.github/tests/search-benchmark.cjs) với danh sách rút gọn. Lần đo này ghi nhận tra lạnh mobile và đuôi độ trễ desktop tăng, trong khi P95 mobile gần như giữ nguyên. CPU Linux còn chạy kiểm thử WebKit, nên số tuyệt đối và thay đổi ở đuôi phân bố cần đối chiếu trên thiết bị thật.

## Kết quả câu và cuộn

Kết quả câu thay lưới bằng một cột đọc trên cả hai kích thước. Vuốt bảng chi tiết chỉ cập nhật offset và độ mờ ở chính hộp thoại, tối đa một lần mỗi khung hình. Chiều cao được đọc một lần khi bắt đầu cử chỉ. Chuyển tiếp ở cuối cử chỉ và chế độ giảm chuyển động đi bằng đường CSS riêng.

Đo bổ sung trên Chromium với hai chế độ sáng/tối. Thời gian câu tính từ khi gửi `昨日買った本をまだ読んでいません。` đến khi thấy bản dịch và phân tích. Thời gian mở chi tiết tính từ nhấn `買った` đến khung hình tiếp theo. P95 cuộn và kéo lấy từ 35 khoảng cách giữa các khung hình trong từng lượt mô phỏng.

| Chỉ số | v6.0.0 | v6.1.0-rc.1 |
| --- | ---: | ---: |
| Phân tích câu và hiển thị, mobile 390 px | 4.323 ms | 2.416 ms |
| Phân tích câu và hiển thị, desktop 1.440 px | 3.047 ms | 3.244 ms |
| Mở chi tiết, mobile | 66 ms | 96 ms |
| Mở chi tiết, desktop | 95 ms | 76 ms |
| P95 khung hình khi cuộn mobile | 33 ms | 33 ms |
| P95 khung hình khi kéo bảng mobile | Chưa có kéo theo tay | 58 ms |

Việc mở chi tiết mobile chậm hơn trong lượt đo này. Phép kéo dùng sự kiện mô phỏng, và 58 ms chưa xác nhận cử chỉ mượt trên iPhone thật. Phiên bản này cần theo dõi tra lạnh mobile, mở chi tiết và độ mượt vuốt trên thiết bị trước khi chốt phát hành.

Kiểm tra ảnh và bố cục ở 320, 390, 720 và 1.440 px, trên Washi Light và Ink Dark. Cả tám cấu hình của RC có chiều ngang nội dung trong khung và không có lỗi JavaScript. Tỷ lệ tương phản đo giữa chữ của bản dịch và nền từ 9,33:1 đến 10,35:1. Câu Nhật đạt từ 11,41:1 đến 14,05:1. Kiểm thử hồi quy đo thêm tiêu đề và chữ trong cả hai bảng, cùng thứ tự đọc và reduced motion.
