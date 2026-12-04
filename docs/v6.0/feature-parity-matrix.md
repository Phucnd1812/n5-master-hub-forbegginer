# Ma trận tính năng v6.0

Các lối vào dưới đây tiếp tục dùng dữ liệu và bộ máy của phiên bản hiện hành. Kiểm thử và ảnh của các màn tra cứu, từ điển, Kanji, ngữ pháp, chia thể và dịch được ghi trong [hồ sơ Alpha 2](alpha-2-language.md).

| Tính năng | Lối vào đang hoạt động | Bảo toàn trong Alpha 1 | Việc cần duyệt ở v6.0 |
| --- | --- | --- | --- |
| Dashboard, tiến độ và nội dung gần nhất | Tổng quan | Giao diện mới dùng tiến độ thật và ID bài cũ. Bố cục ẩn và sắp xếp vẫn đi qua cùng widget. | Duyệt desktop, mobile, Washi/Ink. |
| Điều hướng nhanh, phím tắt và công cụ ghim | Sidebar, năm tab dưới, Ctrl K | Các route và dữ liệu ghim còn nguyên. Thương hiệu có nút bàn phím. | Duyệt kiểu rail và kiểm tra kích thước thiết bị. |
| Tìm chữ, Kana, Romaji, Việt, dạng chia, câu | Thanh tra cứu, bìa Tổng quan | Dùng cùng Worker và fallback, demo trên dữ liệu thật. | Alpha 2 xác minh mở từ gốc và hai mẫu ngữ pháp rồi trở về câu. Chờ duyệt ảnh bảng bên và sheet mobile. |
| Từ vựng, từ điển, lưu từ, nét và tra viết tay | Thư viện, từ điển, thuật toán viết tay sẵn có | Kho từ, nét và trường có nghĩa Việt giữ nguyên. | Alpha 2 có các tab của mục từ và hồ sơ Kanji dùng nét KanjiVG. Đo nhận diện trên thiết bị thật thuộc Beta. |
| Ngữ pháp, Q&A, so sánh và chia thể | Thư viện, Luyện tập | Chương trình, ID, quy tắc và bài hiện hành. | Alpha 2 có lối đi theo mục học, hai chủ đề mới và minh họa chia thể từng bước. |
| Bộ đếm, kiểm tra câu và đặt câu | Học, Luyện tập và công cụ ghim | Cùng điều hướng và cách xử lý câu mở. | Alpha 3 rà liên kết tới giải thích và kho lỗi. |
| Dịch, bản lưu và Gemini | Tra cứu và Dịch Nhật – Việt | Dịch cục bộ và lịch sử riêng dùng được ở preview. Chức năng đám mây ở preview tắt. | Alpha 2 xác minh CORS trên endpoint thật và dùng mô phỏng để thử dịch đoạn, tự động/thủ công và quota. Chờ phiên test được phép để thử dịch có xác thực. |
| Đọc, nghe, Shadowing và Focus | Thư viện, Luyện tập | Bộ đề và bộ điều khiển đang dùng. | Alpha 3 duyệt Book Edition và Audio Studio, giọng thật, không lộ đáp án. |
| Flashcard Nhật–Việt, thẻ cá nhân, mục chưa nhớ, SRS | Ôn tập và Thư viện | Cùng kho thẻ, lịch ôn và ghi nhớ. | Alpha 3 duyệt Memory Studio và Personal Library. |
| Smart Study và Sổ tay câu sai | Tiếp tục học, menu Ôn tập | Cùng phiên, lịch sử và khóa chống ghi trùng. | Alpha 3 kiểm tra đường đi bài sai, giải thích và quay lại luyện. |
| Thi JLPT | Luyện tập | Nộp, đánh dấu, khôi phục hạn nộp, giải thích giữ engine hiện hành. | Alpha 3 bổ sung bảo vệ tra cứu khi thi theo đặc tả, duyệt sau nộp. |
| Giao diện, tùy chỉnh, đọc và hình nền | Giao diện & Cá nhân hóa | Classic và năm bảng cũ còn chọn được, thêm Washi/Ink. | Alpha 1 duyệt chủ đề và Beta rà toàn bộ bề mặt. |
| Supabase, Backup & Restore, PWA, kho ngoại tuyến | Sao lưu & khôi phục và PWA | Cùng hợp đồng và schema, cache Alpha riêng. | Beta kiểm thử khôi phục dữ liệu, tài khoản test được phép và PWA thiết bị thật. |
