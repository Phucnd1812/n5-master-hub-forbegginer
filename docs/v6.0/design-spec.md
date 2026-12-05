# Japanese Native · Đặc tả Alpha 1

Đối chiếu theo bản đặc tả Product Owner đã gửi. Chưa tìm thấy tệp gốc hoặc ảnh của Prototype 01–06 trong tệp đính kèm và workspace. Đây là bản dựng theo mô tả Prototype 06. Cần Product Owner duyệt hình ảnh App Shell trước khi chốt Alpha 1.

## Bố cục

- Desktop dùng thanh bên có thể thu gọn, nhóm theo mục đích và có vạch đánh dấu trang đang mở. Thương hiệu là nút về Tổng quan có thể dùng bằng bàn phím. Giữ lối quay lại, tìm kiếm toàn cục, viết tay, chuyển sáng/tối và Giao diện trên thanh trên.
- Tổng quan đặt bìa 日本語の旅 trên toàn hàng. Chữ và lối tra cứu ở giấy màu riêng bên cạnh tranh phong cảnh. Hàng tiếp theo đặt nội dung học gần nhất cạnh Thư viện học, với sáu lối vào nội dung thực. Ôn tập, tra gần đây và công cụ ghim dùng đường phân cách mảnh. Thanh tiến độ lấy số mục đã làm chủ theo giáo trình.
- Mobile xếp bìa, tiếp tục học, thư viện theo một cột. Vùng ảnh được rút chiều cao để giữ chỗ cho thao tác. Năm nút nổi Tổng quan, Học, Tra cứu, Luyện tập, Ôn tập giữ cùng chức năng bàn phím, ngưỡng cuộn và safe area. Hộp chi tiết hiện hành được giữ trong Alpha 1 để bảo vệ trạng thái.
- Bìa sử dụng một tranh hồ và núi tạo riêng cho bản này bằng ImageGen, xuất hai cỡ WebP. Hình ảnh trang trí đặt cạnh chữ, nên không cần đọc chữ trên nền hình. Màu tối giảm lóa bằng chỉnh sáng của riêng ảnh. Không dùng dữ liệu mẫu của prototype.

## Hệ màu và chữ

| Vai trò | Washi Light | Ink Dark |
| --- | --- | --- |
| Nền | #f4f1e9 | #1a2429 |
| Giấy | #fffdf7 | #26343a |
| Chữ chính | #26352e | #f6f1e8 |
| Chữ phụ | #525e56 | #b5c4bf |
| Nhấn | #923b2c | #efb49b |
| Phân cách | #c8cdc2 | #43554f |
| Bề mặt mềm | #e4e8dc | #30433f |
| Bìa | #dce3d5 | #28423f |
| Điều hướng | #eaece3 | #202d31 |

Japanese Native là một họ chủ đề có hai biến thể Washi Light và Ink Dark, chọn qua Sáng, Tối hoặc Theo hệ thống. Đây là mặc định khi chưa có chủ đề hợp lệ đã lưu. Classic, Zen, Glacier, Sakura, Matcha, Midnight và các khóa tùy chỉnh tiếp tục dùng kho hiện hành. Mở Giao diện xem trước mà chỉ đổi chủ đề thực tế khi người dùng Áp dụng. Tên ứng dụng, Noto Sans JP của nội dung học, Be Vietnam Pro và Plus Jakarta Sans tiếp tục dùng theo vai trò hiện có. Bìa và ký tự điều hướng sử dụng subset Noto Serif CJK JP đã đổi tên theo giấy phép OFL, nằm cạnh tệp giấy phép trong repository. Ký tự viết mẫu và từng nét Kanji tiếp tục dùng nguồn giáo trình hiện hành.

## Rà soát theo ba góc nhìn

| Quyết định | Yuki · Thiết kế | Ren · Kỹ thuật | Hana · Học tập |
| --- | --- | --- | --- |
| Bìa có tranh bên cạnh chữ | Tạo một điểm nhấn editorial, đủ khác nền và mái điều hướng. | Hai cỡ WebP giữ tỉ lệ và hạn chế băng thông. Chữ đứng trên nền phẳng nên có thể đo tương phản. | Đi thẳng vào tra cứu. Bài gần nhất và thư viện luôn dễ thấy. |
| Chủ đề mới và người dùng cũ | Washi và Ink dùng cùng thiết kế với hai bảng màu. | Giữ schema và mode key hiện có. Mặc định chỉ được tính khi đọc và không ghi đè bản lưu. | Đổi theo nhu cầu, có thể giữ bảng màu cũ hoặc thử rồi hủy. |
| Bước Alpha 1 | Cần duyệt trực quan vì ảnh gốc Prototype 01–06 chưa có. | Giữ engine, giao thức và bộ lưu phiên để phép so sánh có cùng dữ liệu. | Ưu tiên các lối vào bài thật. Kiểm tra Studio theo từng nhóm ở các mốc kế tiếp. |
