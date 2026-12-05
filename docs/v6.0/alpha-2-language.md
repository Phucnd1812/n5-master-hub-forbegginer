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

## Kiểm định nội dung và ảnh giao diện

- Kiểm định từ điển thực hiện 80.547 truy vấn chỉ mục. Ghi nhận 0 lỗi chỉ mục và 0 lỗi ghép từ đồng âm trong tập kiểm định. Kho mở rộng còn 24.109 mục từ và 13.086 Kanji thiếu nghĩa Việt. Các mục chưa xác minh vẫn giữ nguyên nhãn nguồn và ngôn ngữ.
- Kiểm định ngữ pháp duyệt 193 chủ đề và 85 câu hỏi có nguồn. Không còn câu hỏi có nguồn cần đối chiếu trong tập đã kiểm. Hai chủ đề mới bổ sung giải thích và bài tự luyện. Tệp giáo trình và kho từ điển có cùng nội dung với v5.56.1.
- Bộ 80 ảnh gồm 24 ảnh Alpha 1 trên Chromium và 56 ảnh Alpha 2 trên Chromium và WebKit. Khung 1440 × 1000 và 390 × 844 ở hai chế độ Washi/Ink. Không ghi nhận tràn ngang ở các khung đã chụp. Ảnh minh họa đối chiếu ngăn từ điển, trang chia thể, bảng ngữ pháp và hồ sơ Kanji mobile.
- Gói Windows được giải nén trong môi trường Linux để thử khởi động, tải HTML `6.0.0-alpha.2` và mô-đun ngữ pháp. Cấu hình đám mây của gói trỏ về máy cục bộ và endpoint mô phỏng trả 503. Thử mở trang thật trên iPhone, chế độ PWA standalone, chạy tệp `.cmd` trên Windows, kiểm thử Gemini có xác thực và đồng bộ đa thiết bị thuộc các vòng kiểm tra sau.

## Kiểm thử phần mềm

- Chromium đạt **115/115** với `npm test`, gồm kiểm tra chỉ mục ngữ pháp, tập biểu tượng, bài học, định tuyến, từ điển, phiên JLPT, dịch mô phỏng, dữ liệu đám mây mô phỏng và hành vi PWA. Ca Alpha 2 xác minh hai từ gốc và hai mẫu ngữ pháp từ một câu mẫu. Khi quay lại, ứng dụng giữ câu, tab, vị trí cuộn và nút đang có focus.
- WebKit đạt **8/8** ca chọn lọc, tập trung vào từ điển, câu, Kanji, ngữ pháp, chia thể, dịch và ngoại tuyến. Sau thay đổi cuối, ba ca trọng tâm được chạy lại với cùng mã nguồn Chromium và đạt **3/3**, gồm đối chiếu offline, quay lại từ mục từ và hồ sơ mở từ Thư viện. Các ca này chạy WebKit tự động trên Linux.
- Lỗi phát hiện trong quá trình kiểm tra gồm vị trí nguồn từ điển, cách viết thay thế ở mục từ và tràn ngang của bảng chi tiết trên WebKit mobile. Cả ba đều được sửa và kiểm tra lại. Không thay đổi schema, function Supabase, manifest scope, định dạng sao lưu hoặc kho dữ liệu N5 để xử lý các lỗi này.
- Nâng cấp trên cùng origin thử nghiệm từ v5.56.1 sang Alpha 2 trên Chromium và từ Alpha 1 sang Alpha 2 trên WebKit đều đạt. Hai phép thử so nội dung bản sao lưu, tùy chọn, dữ liệu nét và xác minh tra cứu, luyện tập ngoại tuyến. Bộ hồi quy Chromium cũng thử trì hoãn cập nhật khi thiếu tài nguyên và phục hồi khi trình duyệt xóa cache.

## Đo nhanh tra cứu so với Alpha 1

Chromium hạ tốc độ CPU giả lập 4 lần, dùng tám truy vấn qua mỗi cấu hình và lặp ba vòng. Bảng dùng lượt đo sau khi các bộ kiểm thử khác đã dừng. Đây là phép đo trên máy phát triển với màn 390 × 844 và 1280 × 800.

| Chỉ số | Mobile Alpha 1 → Alpha 2 | Desktop Alpha 1 → Alpha 2 |
| --- | ---: | ---: |
| Tra cứu đầu tiên, trung vị | 1.064 → 988 ms | 1.190 → 1.203 ms |
| Tra cứu sau, trung vị | 284 → 283 ms | 293 → 280 ms |
| Tra cứu sau, bách phân vị 95 | 319 → 401 ms | 331 → 333 ms |
| Dữ liệu tải khi khởi động | 1.850.217 → 1.851.625 byte | 1.891.336 → 1.893.737 byte |
| Heap JS, trung vị | 4,6 → 4,9 MiB | 4,9 → 4,9 MiB |

Đuôi độ trễ mobile tăng khoảng 82 ms trong lượt này. Lượt chạy có tác vụ song song cho hướng thay đổi khác. Cả hai lượt được lưu để đo lại với cỡ mẫu lớn hơn, đối chiếu v5.56.1 và kiểm tra trên thiết bị thật ở Beta.
