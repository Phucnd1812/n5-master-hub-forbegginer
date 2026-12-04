# Japanese Native · Alpha 4

Alpha 4 tiếp tục từ `348f6a2` sau khi Product Owner duyệt Alpha 3. Nhánh phát triển `upgrade/v6.0-japanese-native` dùng bản xem thử `6.0.0-alpha.4`.

## Điều hướng và trình bày

- Nút Quay lại giữ truy vấn, bộ lọc, tab kết quả và vị trí cuộn. Với danh mục lớn, giữ vùng từ vựng hoặc Kanji đã mở. Khi đổi cỡ chữ trên một bài đang đọc, dùng đoạn hoặc phần câu hỏi đang nhìn để đưa người học trở lại vùng đó.
- Mở Giao diện từ bảng từ điển hoặc ngữ pháp và dùng Quay lại để tiếp tục. Ứng dụng mở lại chuỗi bảng chi tiết, mục đang chọn, vị trí, phần mở rộng của sheet mobile và điều khiển đang có focus. Đóng bảng đưa về kết quả hoặc nội dung học.
- Khi rời một Flashcard, giữ bộ lọc, thứ tự thẻ, thẻ hiện tại và mặt đang xem. Nội dung nhập chưa chấm chỉ được điền lại nếu vẫn ở đúng phiên và đúng câu. Điểm, câu đã chấm, lịch ôn và hạn nộp giữ trong bộ lưu phiên sẵn có.
- Lịch sử nút Quay lại lưu trong tab, tối đa 24 mốc và tối đa bốn chuỗi bảng chi tiết. Khi tải lại, phiên JLPT và phiên luyện đã lưu tiếp tục được khôi phục theo cơ chế hiện có. Lịch sử tạm và bảng chi tiết mở là trạng thái của tab.

## Cá nhân hóa và dữ liệu

- Trang Studio giữ Classic, Japanese Native (Washi/Ink) và năm chủ đề khác, tùy chọn sáng/tối, màu nhấn, hiệu ứng, ảnh nền, bố cục, phông và kích thước chữ. Bổ sung màn xem trước bài đọc và công cụ ghim. Tùy chọn ghim chỉ ghi khi bấm Áp dụng. Màu và bố cục giữ bộ token chung, dùng cài đặt giảm chuyển động của thiết bị.
- JSON thủ công có thể chứa `personalization.pins`, đọc cùng khóa riêng `n5_workspace_pins_v1`. Tệp cũ thiếu trường này giữ công cụ ghim đã có. Trường mới không có trong bản ghi Supabase. Đọc ảnh và tạo biến thể ảnh nền trên thiết bị. Trình kiểm thử dùng dữ liệu và tài khoản mô phỏng.
- Khôi phục thủ công tiếp tục dùng rollback hiện hành nếu một điều chỉnh ghi thất bại. Khi khôi phục thành công, phiên Flashcard cá nhân đã tạm giữ được bỏ trước khi có thể học lại bằng dữ liệu vừa nạp.

## Rà soát theo ba góc nhìn

| Quyết định | Yuki · Thiết kế | Ren · Kỹ thuật | Hana · Học tập |
| --- | --- | --- | --- |
| Quay lại cùng bảng chi tiết | Mở lại ngăn bên hoặc sheet, giữ phần đang xem. | Tạm giữ DOM đã tạo, hạn chế số chuỗi bảng để giảm bộ nhớ. | Có thể đổi cách đọc, cỡ chữ hoặc chủ đề giữa lúc tìm hiểu mẫu câu. |
| Xem trước công cụ ghim trong Studio | Dùng các điều khiển có tên rõ và mẫu xem trước ngay trên trang. | Dùng chung danh sách và khóa đã có. Áp dụng mới ghi. | Người học nhìn trước công cụ sẽ hiện trong vùng học. |
| Giữ ngữ cảnh nhưng dùng dữ liệu tiến độ mới | Giữ trạng thái trình bày sau khi quay lại. | Kiểm tra phiên và câu trước khi điền nội dung chưa chấm. Hạn chót và điểm số do engine hiện tại quản lý. | Sau khi học nội dung liên quan, người học tiếp tục đúng câu của phiên đã mở. |

Bộ ảnh đối chiếu Alpha 3 và Alpha 4 trên mã chạy với dữ liệu thật. Prototype 01–06 chưa có trong workspace. Trang xem thử dùng origin riêng của trình duyệt. Các vòng kiểm thử thiết bị thật, WCAG toàn diện, đo hiệu suất và thử tài khoản Supabase có xác thực thuộc Beta và Release Candidate.

## Kiểm tra dữ liệu và bản xem thử

- Đối chiếu HTML GitHub Pages ở v5.56.1 với `origin/main` tại `5af430e`. Mã Git của hai bản HTML cùng là `ca725ec6`. So với `main`, thư mục Supabase, các kho dữ liệu từ điển và Kanji, manifest và mô-đun đăng ký PWA có cùng nội dung.
- Nâng cấp cùng origin thử nghiệm từ v5.56.1 bằng Chromium và từ Alpha 3 bằng WebKit. Hai lượt bảo toàn bản sao lưu, cấu hình ghim, tùy chọn, bản dịch đã lưu và phiên JLPT. Sau khi nộp phiên thi, đã thử tra cứu, viết tay, kiểm tra câu và đọc với Furigana ngoại tuyến. Các số đo trong phép nâng cấp chạy cùng tác vụ khác, nên chỉ dùng để quan sát chức năng sau nâng cấp.
- Khôi phục JSON thủ công có và thiếu trường ghim đều được thử. Mô phỏng lỗi ở lần ghi ghim cuối xác nhận chủ đề, dấu trang và công cụ ghim trở về trạng thái trước khi phục hồi. Kiểm tra bản gửi lên Cloud Sync tiếp tục bỏ qua cá nhân hóa.
- Bộ 48 ảnh gồm 8 ảnh Alpha 3 trên Chromium và 40 ảnh Alpha 4 trên hai trình duyệt. Chụp Washi/Ink ở 1440 × 1000 và vùng hiển thị web iPhone mô phỏng 390 × 664. Kiểm tra thêm bảng ngữ pháp sau quay lại ở 320 px. Đã kiểm tra giao diện phục hồi, công cụ ghim và xem trước bài đọc bằng ảnh thực.
- Gói xem thử Windows đã được giải nén và phục vụ trên localhost để so HTML phát hành, mô-đun Studio và API mô phỏng trả 503. Tệp `.cmd` cần Node.js. Chưa chạy trực tiếp trên Windows; các bản chụp WebKit dùng Linux.

## Hồi quy điều hướng

- Chromium chạy 122 ca `npm test`. Bộ ca chính xác minh bàn phím, hỗ trợ IME, chế độ Focus, các công cụ học, Cloud Sync mô phỏng và cập nhật PWA. WebKit đạt 11/11 ca chọn lọc, rồi chạy lại 4/4 ca tra cứu và điều hướng trên mã cuối.
- Các ca mới thử đi từ câu sang phần Ví dụ trong ngữ pháp rồi vào Studio và trở lại cùng sheet. Các ca khác kiểm tra bộ lọc và cuộn danh mục, nhập thử đáp án chưa chấm, Flashcard đã lật, xem trước và hủy thao tác ghim, tương thích bản sao lưu cũ và rollback.
- Trong lần chạy nâng cấp đầu, khi đóng công cụ tra cứu rồi chuyển qua bài đọc, focus của ô tìm kiếm có thể làm danh sách gần đây mở lại trên nút Furigana. Bản cuối dọn bảng đồng bộ khi đóng và trả focus theo trang đích. Kiểm tra nâng cấp trên Chromium và WebKit đã chạy lại qua chính nút Furigana ngoại tuyến.
