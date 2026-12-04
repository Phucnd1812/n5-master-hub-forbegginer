# Japanese Native · Alpha 3

Alpha 3 tiếp tục từ `c0c7617` sau khi Product Owner duyệt Alpha 2. Bản xem thử là `6.0.0-alpha.3`. Đã đối chiếu HTML của GitHub Pages với `main` ở v5.56.1, commit `5af430e`.

## Thay đổi trong các luồng học

- **Đọc hiểu.** Bộ chọn dùng 20 đoạn đọc hiện hành. Trang đọc giữ nguyên mặt chữ kể cả chữ số toàn chiều rộng, dùng ruby thật khi chỉ mục có cách đọc phù hợp và bỏ qua mục có cách đọc mơ hồ. Furigana và bản dịch bật riêng. Các thanh cỡ chữ và khoảng cách dùng cùng tùy chọn đã có. Lối mở bài gần nhất tiếp tục dùng ID bài và vị trí cuộn. Bấm từ trong đoạn mở chi tiết và có thể đánh dấu để đưa vào Thư viện cá nhân.
- **Nghe và Shadowing.** Giao diện dùng màu Washi/Ink và bề mặt phát dạng đĩa. Phát, phát lại, dừng và tốc độ đi qua giọng Nhật của thiết bị. Trạng thái chỉ báo từ sự kiện Web Speech API. Khi đã biết thiết bị chưa có giọng Nhật, trang hiện hướng dẫn cài giọng. Trong bài nghe, phụ đề, bản dịch và từ có thể tra xuất hiện sau bước Kiểm tra. Shadowing vẫn cho chọn câu và bật riêng phần nguyên văn, bản dịch.
- **Flashcard và Thư viện cá nhân.** Mục từ đã đánh dấu đi đến đúng thẻ qua ID trong kho, bao gồm tài liệu bổ sung. Mặt nghĩa tiếng Việt giữ trạng thái `inert` khi chưa lật. Cơ chế vuốt sẵn có dùng tác vụ trước/sau. Chấm thẻ giáo trình khóa trong lượt đánh giá và kiểm tra tab khác trước khi ghi. Trang Thư viện nối dấu trang, SRS, mục đã nhớ, mục chưa nhớ, Flashcard cá nhân, sổ tay và thống kê. Bấm đánh dấu chỉ ghi dấu trang.
- **Luyện và Sổ tay.** Sau khi chấm bài chia thể, người học có thể mở quy tắc hoặc mục từ rồi quay lại cùng phiên. Sổ tay dùng ID nguồn cho bài chia thể, bài nghe, bài đọc và câu JLPT. Bản ghi cũ có ID nhận diện được tiếp tục mở được mục liên quan. Cơ chế học lại, số lần luyện, trạng thái đã khắc phục và lối kiểm tra câu hiện có được giữ. Khi có đáp án sai từng lượt, ghi đúng bản ghi sổ tay qua khóa đang dùng, giữ các mục mới từ tab khác.
- **JLPT.** Giữ bộ đề hiện tại, thời hạn 25 phút, bản nháp, cờ và lựa chọn. Trong chế độ thi, tra cứu, viết tay và thư viện tạm khóa. Giao diện và trang kiểm tra cập nhật vẫn mở được trong lúc đếm giờ. Quay lại hoặc tải lại tiếp tục đến cùng hạn chót. Sau khi nộp, phần tổng kết báo số câu đúng và đưa về nội dung nguồn. Chế độ luyện vẫn có thể kiểm tra từng câu.

## Thẩm định theo ba góc nhìn

| Quyết định | Yuki · Thiết kế | Ren · Kỹ thuật | Hana · Học tập |
| --- | --- | --- | --- |
| Trang đọc và vùng nghe | Trang giấy gọn, chữ Nhật rộng và điều khiển âm thanh nằm trước câu hỏi. | Dùng token hiện tại, đọc chú thích từ chỉ mục có sẵn, giữ DOM bài khi lưu từ. TTS hoạt động bằng sự kiện. | Tách hỗ trợ đọc và dịch. Bài nghe cho tự trả lời trước khi mở hỗ trợ. |
| Ôn theo từng mục | Thư viện có lối đi thống nhất giữa dữ liệu đã lưu và lịch ôn. | Dùng ID và lịch hiện có, khóa chấm và lập mục cần ôn ngay trong bộ đang dùng. | Đánh dấu để quay lại, rồi tự quyết định mức độ nhớ sau khi lật thẻ. |
| Phiên luyện, thi và lỗi | Giữ tác vụ chính rõ ràng khi làm bài, đưa lối mở bài gốc vào phần giải thích. | Giữ hạn nộp và revision. Thời gian vẫn chạy ngoài màn thi, kể cả trong bảng Giao diện. | Đáp án và gợi ý mở đúng lúc. Có thể học lại lỗi từ bài nguồn. |

Prototype 01–06 chưa có trong workspace. Bộ ảnh dùng ứng dụng và dữ liệu thật, so Alpha 2 với Alpha 3 để Product Owner duyệt trước khi sang phần tích hợp và cá nhân hóa.
