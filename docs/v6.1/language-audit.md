# Rà soát ngôn ngữ 6.1

Mốc đối chiếu là v6.0.0 tại `ecd9906`, PR #20 đã merge. HTML GitHub Pages có cùng mã Git `9f9210022814f8b27b32d82eafa5d17379a7011b` với `origin/main` khi bắt đầu.

- Kho từ vựng và Kanji dùng snapshot hiện có của JMdict, OpenJLPT, KANJIDIC2 và giáo trình. Nghĩa tiếng Việt được thêm theo ID mục và cách đọc. Trong tra cứu, những mục chưa có tiếng Việt tiếp tục hiển thị nghĩa tiếng Anh có nhãn. [Độ bao phủ và nguồn](vietnamese-coverage.md)
- Bộ phân tích ở `assets/search/` nhận diện thêm dạng dự đoán, chuẩn bị giả định và đuôi hỏi thân mật. Bản dịch theo quy tắc mang nhãn tham khảo. [Chất lượng câu](sentence-quality.md)
- Luồng dịch vẫn có Translation Memory, bản đối chiếu, quy tắc cục bộ và tùy chọn Gemini hiện hành. Bộ nhớ phiên bản cũ và câu đã đánh dấu giữ cơ chế đọc lại. Debounce, hủy lượt, cache, quota, offline và chiều Việt → Nhật đi qua các đường hiện có.
- `assets/translation/protocol.js` và Edge Function dùng chung giới hạn 3.000 ký tự theo độ dài chuỗi JavaScript. Handler giới hạn thân yêu cầu 20 KiB và đầu ra nhà cung cấp 128 KiB. Kiểm thử dùng nhà cung cấp giả lập, gồm cả 3.001 ký tự. Cây tệp Supabase khớp v6.0.0. Chưa xác minh phiên bản Edge Function đang chạy bằng tài khoản thật.
