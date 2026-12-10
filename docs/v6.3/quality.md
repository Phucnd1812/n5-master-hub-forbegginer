# Kiểm định v6.3.0-rc.1

Mốc so sánh là 6.2 RC 1 tại `22e5cea`. Các phép thử chạy trong Chromium và WebKit của Playwright trên Linux. Các kích thước iPhone là mô phỏng. Supabase và Gemini dùng dữ liệu kiểm thử, đường mạng mô phỏng hoặc được tắt trong gói xem thử.

## Dữ liệu, từ điển và PWA

- Nâng cấp từ 6.2 sang 6.3 trên cùng địa chỉ kiểm thử trong Chromium và WebKit. So sánh bản sao lưu, dấu trang, kết quả ôn, Smart Study, phiên JLPT, bản dịch đã lưu và tùy chọn trước và sau khi cập nhật. Dữ liệu kiểm thử được giữ và các gói từ điển đã tải dùng được ngoại tuyến.
- Chromium quay từ 6.3 về 6.2 trên cùng địa chỉ kiểm thử và giữ dấu trang, lịch ôn, công cụ ghim, mục Từ điển cá nhân và tùy chọn Usagi trên thiết bị. Thử tra `kite` khi máy chủ ngừng phục vụ tệp.
- Dữ liệu mẫu nét Kanji, kho từ điển phiên bản 1, biểu tượng, định danh PWA và cây tệp Supabase khớp 6.2. Kiểm kê từ điển không phát hiện lỗi chỉ mục, đồng âm hay metadata so với baseline. Tập tham chiếu có nghĩa Việt cho 674/674 mục N5 và 630/630 mục N4. Kiểm định ngữ pháp đếm 197 chủ đề, 87 câu hỏi nguồn và 0 trường hợp cần rà lại theo tiêu chí kiểm định.
- Trường từ điển và thiết lập Usagi chỉ nằm trong bản sao lưu thủ công. Tệp sao lưu cũ thiếu các trường vẫn giữ hai kho mới. Thử tạo lại mục đã lưu và khôi phục ghi chú từ JSON.

## Giao diện và gói xem thử

- So sánh Particle Studio 6.2 trong bảng phụ với trang chính 6.3. Kiểm tra điều hướng, Furigana, giữ câu và tab khi quay lại, nhiều đáp án đúng theo ngữ cảnh, ô bỏ trống, lỗi được đưa vào Sổ tay câu sai và nút luyện lại.
- Chụp Particle Studio và Sentence Workspace trên desktop Washi Light và mobile Ink Dark, gồm chiều rộng 320 CSS px. Kiểm tra ảnh minh họa dùng đúng tỉ lệ, không gây cuộn ngang. Chromium và WebKit đã kích hoạt đủ sáu trạng thái Usagi bằng sự kiện trong ứng dụng, hủy phân tích đang chạy, thử tùy chọn và reduced motion, chạy thi thử tính giờ, mở lại ảnh từ cache khi ngoại tuyến.
- Gói Windows là bản xem thử riêng với Node.js, chỉ có thể kết nối qua loopback. 19 tệp trong bộ ảnh trùng byte với manifest và các ảnh web nguồn. Gói chứa WebP và PNG dự phòng. Trang công khai dùng giao diện trung tính trong khi chờ xác minh quyền dùng hình ảnh mới. Bộ nhận diện Washi Usagi đã duyệt tiếp tục dùng như trước.

## Hiệu suất tra cứu

Đo từ lúc nhập đến khung hình có kết quả đã xác nhận, gồm debounce. Dùng Chromium với CPU giới hạn 4×, tám truy vấn và năm vòng luân phiên cho mỗi kích thước. Trường hợp lạnh là truy vấn đầu tiên sau mở trang. Các số đo minh họa khác biệt trong môi trường mô phỏng.

| Phép đo, ms | 6.2 RC 1 | 6.3 RC 1 |
| --- | ---: | ---: |
| Mobile 390 × 844, lạnh trung vị | 1.029,4 | 1.226,5 |
| Mobile, ấm trung vị | 209,9 | 206,8 |
| Mobile, ấm P95 | 354,1 | 280,0 |
| Desktop 1280 × 800, lạnh trung vị | 1.236,0 | 1.095,4 |
| Desktop, ấm trung vị | 209,1 | 208,2 |
| Desktop, ấm P95 | 261,7 | 268,6 |

Thời gian lạnh trên mobile mô phỏng tăng 197,1 ms. Trung vị khi tra liên tiếp xấp xỉ 207–210 ms. Cần đối chiếu số đo lạnh và thao tác cài đặt/kích hoạt PWA trên iPhone Safari và Windows thật. [Benchmark tra cứu](../../.github/tests/search-benchmark.cjs)
