# Kiểm định ứng viên 6.2 RC 1

## Hiệu suất tra cứu

Đo Chromium headless trên Linux, CPU giả lập chậm 4×, cùng máy chủ cục bộ và cùng tám truy vấn. Mỗi kích thước chạy năm vòng luân phiên hai bản. Đo từ sự kiện nhập đến khung hình có kết quả xác nhận, gồm debounce và bỏ qua gợi ý tức thời từ giáo trình.

| Phép đo, ms | 6.1 RC 2 | 6.2 RC 1 |
| --- | ---: | ---: |
| Mobile 390 × 844, lạnh trung vị | 1.186 | 1.070 |
| Mobile, ấm trung vị | 207 | 201 |
| Mobile, ấm P95 | 265 | 263 |
| Desktop 1280 × 800, lạnh trung vị | 1.179 | 1.056 |
| Desktop, ấm trung vị | 203 | 211 |
| Desktop, ấm P95 | 244 | 275 |

Tập đo gồm `na`, `shuumatsu`, `Ｔシャツ`, `飲まなければならない`, `genkan`, `không cần phải`, `風が吹いています。` và `折`. Lượt này đạt các ngưỡng lạnh và ấm trên mobile mô phỏng. P95 desktop tăng khoảng 31 ms. Số đo cần đối chiếu với Safari trên iPhone thật. [Vòng lặp benchmark](../../.github/tests/search-benchmark.cjs)

## Nâng cấp và dữ liệu

Phép nâng cấp 6.1 RC 2 → 6.2 RC 1 trên Chromium và WebKit dùng cùng origin thử nghiệm. Dấu trang, SRS, lỗi đã ghi, phiên JLPT, Smart Study, bản dịch đã đánh dấu và thiết lập giữ nguyên. Đã ngắt phục vụ tệp để thử đọc gói từ điển v4 qua đường dự phòng của v5, tra cứu và luyện ngoại tuyến. Tệp mẫu nét Kanji, manifest, bộ Washi Usagi và cây tệp Supabase khớp bản gốc.

Gói xem thử dùng Node.js và origin riêng, với API mô phỏng trả 503. Các thử nghiệm Supabase và Gemini trong CI dùng dữ liệu và dịch vụ mô phỏng. Safari cài PWA trên iPhone và hệ điều hành Windows cần kiểm tra trên thiết bị thật.

## Kiểm định nội dung

- Kiểm kê tìm được 318 mục nguồn mới có nghĩa Việt. Chỉ mục, đồng âm và metadata có 0 lỗi. [Bảng đối chiếu](dictionary.md)
- Kiểm định ngữ pháp có 197 chủ đề, 87 câu hỏi nguồn và 0 trường hợp cần rà soát theo tiêu chí của công cụ.
- Đã kiểm tra các câu luyện có nhiều đáp án hợp lệ, từng lựa chọn sai và trường hợp chưa điền đủ. Vùng Furigana dùng kết quả ghép duy nhất từ cách đọc nguồn và giữ cách đọc không xác định ngoài chú thích ruby.
