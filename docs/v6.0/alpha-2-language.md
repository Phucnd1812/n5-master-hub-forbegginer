# Japanese Native · Alpha 2

Alpha 2 tiếp tục từ checkpoint Alpha 1 `c6b5273` sau khi Product Owner đồng ý tiếp tục. GitHub Pages và `main` được kiểm tra lại ở v5.56.1, commit `5af430e`. Kiểm thử dùng ứng dụng và kho giáo trình trong repository.

## Các quyết định đã thực hiện

- **Tra cứu câu.** Thêm liên kết đến mệnh đề bổ nghĩa danh từ khi bộ tách nhận ra động từ thể thường đứng ngay trước danh từ. Liên kết まだ～ていません chỉ xuất hiện khi xác định được dạng phủ định của ～ている trong cùng vế. Các luật đọc cấu trúc tổng quát, dùng từ và dạng chia từ engine, có kiểm thử cho câu mới và trường hợp đối lập. Câu mẫu mở được 買った → 買う và 読んでいません → 読む. Bản dịch đối chiếu của câu mẫu là “Tôi vẫn chưa đọc cuốn sách đã mua hôm qua.” Giao diện chú thích chủ thể có thể được lược bỏ trong tiếng Nhật. Các câu mới vẫn qua bộ dịch theo quy tắc và phần nhận diện cấu trúc.
- **Dictionary Edition.** Tiêu đề mục từ, nghĩa và cách đọc đứng trước các tab Cách dùng, Dạng chia và Ví dụ. Tab chỉ xuất hiện khi có nội dung phù hợp. Động từ mở sẵn Dạng chia. Cụm thường gặp lấy từ kho đối chiếu. Từ đồng âm, nghĩa tiếng Anh có nhãn, nguồn, rà soát mục từ, tạo Flashcard và lối đưa vào ôn vẫn dùng dữ liệu và hành vi hiện có. Người học mở được mục từ gốc từ dạng chia, rồi đến Kanji.
- **Character Studio.** Hồ sơ mở từ Thư viện Kanji hoặc từ một mục từ, dùng cùng bảng chi tiết. Đưa nghĩa Việt, âm Hán Việt, âm On/Kun và nét lên trước từ ghép. Hoạt ảnh dùng nét KanjiVG tương ứng nếu có. Mẫu dự phòng được ghi rõ là giản lược. Luyện viết tiếp tục dùng phòng luyện hiện có.
- **Grammar Studio.** Các lối Hiểu bài, Ví dụ, Phân biệt và Luyện tập dẫn đến mục tương ứng trong bài. Giữ Biến đổi và Hỏi đáp ở những mẫu có dữ liệu. Bài ～たことがある đối chiếu trực tiếp 日本へ行きました。 với 日本へ行ったことがあります。 và có mẫu phủ định. Hai bài ngắn về bổ nghĩa danh từ và まだ có ví dụ, giải thích và phần hỏi đáp tự luyện.
- **Transformation Lab.** Phần quy tắc thể て chia rõ ba bước 飲みます → 飲む → 飲んで, làm nổi phần đổi, nêu nhóm, đuôi và ngoại lệ 行く. Các quy tắc chi tiết, bài luyện và cách tính kết quả tiếp tục qua luồng cũ.
- **Dịch.** Công cụ dịch chính có trang đọc riêng. Đối chiếu qua Google Dịch mở trong mục tùy chọn. Cấu trúc bản dịch cục bộ, chế độ tự động/thủ công, bộ nhớ, dấu lưu và luồng Gemini giữ cùng hợp đồng. Endpoint sản xuất trả preflight HTTP 204 với origin của GitHub Pages và cho phép POST. Phép thử CORS không xác nhận khả năng dịch văn bản dài của phiên được xác thực. Gemini thật và quota thật chưa được gọi.

## Thẩm định theo ba góc nhìn

| Quyết định | Yuki · Thiết kế | Ren · Kỹ thuật | Hana · Học tập |
| --- | --- | --- | --- |
| Chi tiết dạng ngăn bên trên desktop và sheet trên mobile | Tách kết quả và phần đang xem, dùng nền giấy cho đoạn đọc dài. | Giữ dialog modal, khóa focus, stack cuộn và engine sẵn có. | Có thể đi từ bề mặt chia đến từ gốc và quay lại câu, vẫn có nhãn nguồn. |
| Từ vựng và bài ngữ pháp theo khu vực | Mục từ rõ nghĩa và dạng chia. Bài có lối đi theo nhu cầu. | Tab sử dụng cùng điều hướng bàn phím. Đề thi, chia thể và cơ chế ghi ôn chưa cần thay đổi. | Sự kiện đã qua và kinh nghiệm từng có hai câu đối chiếu và tập luyện. |
| Nhận diện cấu trúc và đọc câu mẫu | Hiển thị đoạn mặt chữ liên quan ngay cạnh tên mẫu. | Tận dụng token hiện có, không đổi dữ liệu từ vựng hay máy chia. | Dùng cùng luật với những câu mới. Chủ ngữ lược bỏ và cách hiểu có thể có cần đọc theo ngữ cảnh. |

Prototype gốc vẫn chưa có trong workspace. Đánh giá dựa vào đặc tả, ảnh trước/sau và ứng dụng có dữ liệu thật. Trình bày và hành vi nghe, đọc, Flashcard, thi thử và luyện tập xuyên module tiếp tục ở Alpha 3.
