# Ma trận tính năng v6.0

Các lối vào dưới đây tiếp tục dùng dữ liệu và bộ máy của phiên bản hiện hành. Xem [hồ sơ tra cứu và kiến thức Alpha 2](alpha-2-language.md), [hồ sơ luồng học Alpha 3](alpha-3-learning.md) và [kiểm tra tích hợp Alpha 4](alpha-4-integration.md).

| Tính năng | Lối vào đang hoạt động | Dữ liệu và hành vi bảo toàn | Trạng thái duyệt |
| --- | --- | --- | --- |
| Dashboard, tiến độ và nội dung gần nhất | Tổng quan | Giao diện mới dùng tiến độ thật và ID bài cũ. Bố cục ẩn và sắp xếp vẫn đi qua cùng widget. | Duyệt desktop, mobile, Washi/Ink. |
| Điều hướng nhanh, phím tắt và công cụ ghim | Sidebar, năm tab dưới, Ctrl K | Các route và dữ liệu ghim còn nguyên. Thương hiệu có nút bàn phím. | Duyệt kiểu rail và kiểm tra kích thước thiết bị. |
| Tìm chữ, Kana, Romaji, Việt, dạng chia, câu | Thanh tra cứu, bìa Tổng quan | Dùng cùng Worker và fallback, demo trên dữ liệu thật. | Alpha 2 xác minh mở từ gốc và hai mẫu ngữ pháp rồi trở về câu. Product Owner đã duyệt Alpha 2. |
| Từ vựng, từ điển, lưu từ, nét và tra viết tay | Thư viện, từ điển, thuật toán viết tay sẵn có | Kho từ, nét và trường có nghĩa Việt giữ nguyên. | Alpha 2 có các tab của mục từ và hồ sơ Kanji dùng nét KanjiVG. Đo nhận diện trên thiết bị thật thuộc Beta. |
| Ngữ pháp, Q&A, so sánh và chia thể | Thư viện, Luyện tập | Chương trình, ID, quy tắc và bài hiện hành. | Alpha 2 có lối đi theo mục học, hai chủ đề mới và minh họa chia thể từng bước. |
| Bộ đếm, kiểm tra câu và đặt câu | Học, Luyện tập và công cụ ghim | Cùng điều hướng và cách xử lý câu mở. | Alpha 3 giữ lối giải thích và ôn lại trong Sổ tay. |
| Dịch, bản lưu và Gemini | Tra cứu và Dịch Nhật – Việt | Dịch cục bộ và lịch sử riêng dùng được ở preview. Chức năng đám mây ở preview tắt. | Alpha 2 xác minh CORS trên endpoint thật và dùng mô phỏng để thử dịch đoạn, tự động/thủ công và quota. Chờ phiên test được phép để thử dịch có xác thực. |
| Đọc, nghe, Shadowing và Focus | Thư viện, Luyện tập | Cùng bộ đề, ID bài, giọng Nhật và tùy chọn đọc. | Alpha 3 có ruby và bản dịch bật riêng. Phụ đề bài nghe mở sau khi chấm. Cần xác nhận bằng giọng thật trên thiết bị. |
| Flashcard Nhật–Việt, thẻ cá nhân, mục chưa nhớ, SRS | Ôn tập và Thư viện cá nhân | Cùng kho thẻ, lịch ôn và ghi nhớ. | Alpha 3 đi qua mục đã lưu, đúng thẻ và danh sách chưa nhớ. Chờ duyệt ảnh. |
| Smart Study và Sổ tay câu sai | Tiếp tục học, menu Ôn tập | Cùng phiên, lịch sử và khóa chống ghi trùng. | Alpha 3 nối nguồn bài, giải thích và phiên luyện đang làm. |
| Thi JLPT | Luyện tập | Nộp, đánh dấu, khôi phục hạn nộp và chấm giữ engine hiện hành. | Alpha 3 tạm khóa tra cứu trong màn thi, cho mở Giao diện và cập nhật. Đáp án và bài liên quan mở sau nộp. |
| Giao diện, tùy chỉnh, đọc và hình nền | Giao diện & Cá nhân hóa | Classic và năm bảng cũ còn chọn được, thêm Washi/Ink. | Alpha 1 duyệt chủ đề và Beta rà toàn bộ bề mặt. |
| Supabase, Backup & Restore, PWA, kho ngoại tuyến | Sao lưu & khôi phục và PWA | Cùng hợp đồng và schema, cache Alpha riêng. | Beta kiểm thử khôi phục dữ liệu, tài khoản test được phép và PWA thiết bị thật. |

## Các công cụ hỗ trợ đã đối chiếu trong Alpha 4

| Công cụ | Lối vào | Hành vi đối chiếu |
| --- | --- | --- |
| Số đếm và lượng từ | Học kiến thức → Số đếm & cách đếm | Bộ chọn tình huống, bảng đọc và ví dụ có thể tra. |
| Kiểm tra câu và Luyện đặt câu | Luyện tập hoặc công cụ ghim | Cùng bộ phân tích và nguồn bài. Lỗi đã lưu mở lại bài luyện. |
| Smart Study | Tổng quan → Bắt đầu học hoặc Ôn tập → Smart Study | Dùng cùng buổi học, lịch và điểm lưu. |
| Phím tra cứu và viết tay | Ctrl/⌘ K hoặc nút viết tay trên thanh tra cứu | Cùng đường mở bảng và phím điều hướng. Trong thi thử, tra cứu tạm khóa. |
| Kho ngoài và dùng ngoại tuyến | Sao lưu & khôi phục → Kho từ điển mở rộng | Tệp từ điển nhập dùng IndexedDB. Tài nguyên ngoại tuyến dùng cache theo phiên bản. |
| Ghim và cá nhân hóa nâng cao | Giao diện & Cá nhân hóa, hoặc ghim trực tiếp ở Tổng quan | Xem trước, áp dụng, hủy, ảnh nền cục bộ, bố cục và sao lưu tương thích được kiểm tra. |
