# N5 Master Hub 6.0 Beta 1

## Flashcard

Các lớp tiện ích cũ và quy tắc mặc định cho nút từng đưa màu lam, lục và nền chuyển sắc riêng vào thẻ Washi. Beta 1 lấy màu nhấn, nền và chữ từ chủ đề đang chọn cho Kana, nhãn chương, tab, thứ tự thẻ, nút nghe, nút trước/sau và đánh giá. Hai mặt giữ độ khác nhau về nền. Tab đang chọn có gạch chân và `aria-pressed`. Chữ Nhật dùng Noto Sans JP. Bản dịch tiếng Việt dùng Be Vietnam Pro với cỡ chữ đọc đã chọn. Kiểu này cũng áp dụng cho ôn SRS, Flashcard cá nhân và thẻ xem trước trong Giao diện.

Flashcard ngắn như `韓国` dùng chung vùng cuộn của mặt trước và bỏ vùng cuộn riêng của tiêu đề. Mặt sau chứa nội dung dài vẫn cuộn được. Nút đánh giá có nhãn và biểu tượng. Mặt chưa lật giữ `aria-hidden` và `inert` để Tab đi qua đúng nút. Mũi tên lọc chương dùng màu chữ, kể cả khi WebKit chọn glyph emoji cho ký hiệu mặc định.

Ảnh WebKit phát hiện mặt đáp án có thể bị vẽ soi ngược trước khi lật. Bản sửa đổi `visibility` ở giữa lần lật cùng với quy tắc 3D. Chế độ giảm chuyển động đổi mặt ngay. Ca kiểm thử mới kiểm tra mặt hiện, mặt ẩn và thao tác Space trên cả hai trình dựng.

## Bằng chứng kiểm thử

- Chromium đạt **123/123** trong lần chạy đầy đủ trên mã Beta cuối. WebKit đạt 12 ca chọn lọc qua hai lượt, trong đó có hai ca tra cứu từng hết thời gian khi chạy đồng thời nhiều tiến trình. Hai ca liên quan mặt thẻ được chạy lại sau bản sửa rendering cuối và đều đạt. Lần chạy đầy đủ WebKit dừng để chạy lại các ca hết thời gian riêng, nên phạm vi WebKit là các luồng đã chọn.
- So sánh Alpha 4 và Beta trên Chromium ở 1440 × 1000 và 390 × 844, bổ sung Beta trên WebKit ở 1366 × 768 và 393 × 852. Bộ ảnh có sáng và tối, 12 luồng học và quản lý giao diện, cùng hai mặt Flashcard. Alpha 4 là ảnh đối chiếu vì bộ Prototype 01–06 chưa có trong workspace.
- Chromium và WebKit kiểm tra Flashcard ở 320 px. Chromium kiểm tra zoom thực của trình duyệt ở 200% trên cửa sổ rộng 1366 px. Flashcard, Từ vựng, Ngữ pháp, Đọc và Giao diện không tràn ngang trong các phép đo này. Các nút đánh giá cao 44 CSS px. Thử lật bằng phím Space, vòng Tab và chỉ dấu focus cùng chế độ giảm chuyển động.
- Kiểm tra 14 tổ hợp chủ đề và chế độ. Tương phản thấp nhất trong nhóm Kana, nghĩa tiếng Việt, nhãn chương, danh sách chọn chương và nút Thẻ tiếp là 4,77:1 trên Chromium và WebKit. Mỗi cặp được đo từ màu tính toán ở phần tử đã hiển thị.
- So từng mảng giáo trình nhúng trong HTML với v5.56.1, gồm từ vựng, Kanji và ngữ pháp. Giữ nguyên tài nguyên nguồn, Supabase, manifest và mã đăng ký PWA. Kiểm định từ điển thực hiện 80.547 lượt kiểm tra chỉ mục, ghi nhận 0 lỗi định tuyến chỉ mục và 0 lỗi đồng âm trong tập kiểm định. Vẫn còn 24.109 mục từ và 13.086 mục Kanji thiếu tiếng Việt theo tiêu chí của công cụ. Kiểm định ngữ pháp đọc 193 chủ đề, 85 câu hỏi nguồn và ghi nhận 0 câu nguồn cần xem lại theo tiêu chí hiện tại.
- Kiểm tra hồi quy `na`, `owaranai`, `shitteimasu`, `nondekara`, `着て`, `来て`, `泣いている`, `買った` và `読んでいません`. Các ca kiểm tra bao gồm việc giữ hai cách hiểu của `kite` và tìm từ gốc từ câu tiếng Nhật.
- Chromium nâng cấp cùng origin kiểm thử từ v5.56.1, WebKit nâng cấp từ Alpha 4. Đối chiếu bản sao lưu, cài đặt, nét Kanji, phiên JLPT, rồi mở tra cứu và luyện ngoại tuyến. Ca hồi quy PWA bao gồm giữ cache hoạt động khi bản mới thiếu biểu tượng hoặc trả HTML cũ và phục hồi cache bị trình duyệt xóa. Ca Supabase dùng dữ liệu mô phỏng để kiểm tra xung đột revision và thao tác đồng thời giữa các tab.
- Một lần chạy kiểm thử nâng cấp WebKit đọc tiêu đề phiên bản trước khi mã tạo bản sao lưu được tải. Bài kiểm thử thêm điều kiện đợi hàm sao lưu sẵn sàng, sau đó cả hai phép nâng cấp đều chạy qua.

## Hiệu suất với mốc v5.56.1

Hai bản chạy từ máy chủ cục bộ trên cùng máy Cloud, Chromium headless và cùng bộ dữ liệu. Ba lượt đảo thứ tự hai bản ở mỗi kích thước, tắt Service Worker để dữ liệu cache bản phát hành không ảnh hưởng phép đo. Mở lạnh và mở ấm đo tới khi bìa và font đã sẵn sàng, kể cả ảnh bìa nếu có. Cuộn đo khoảng cách giữa các khung hình trong 55 bước. Lật thẻ đo từ lúc gửi Space đến khi giao diện nhận trạng thái mặt sau. Các thời gian bên dưới tính bằng ms.

| Phép đo | Desktop v5.56.1 → Beta | Mobile v5.56.1 → Beta |
| --- | ---: | ---: |
| Mở lạnh | 287 → 273 | 243 → 301 |
| Mở ấm | 169 → 140 | 147 → 181 |
| Mở chi tiết động từ | 98 → 84 | 61 → 86 |
| Cuộn Ngữ pháp P95 | 33,2 → 33,3 | 16,8 → 16,7 |
| Cuộn Từ vựng P95 | 50,0 → 33,4 | 16,8 → 16,8 |
| Chuyển đến Flashcard | 76 → 40 | 52 → 46 |
| Phản hồi lật Flashcard | 22,9 → 12,6 | 32,8 → 14,2 |
| Đổi chủ đề | 15,8 → 10,4 | 41,7 → 28,3 |
| Tài nguyên đọc sau mở lại (byte) | 1.860.672 → 1.921.556 | 1.860.672 → 1.921.837 |
| Truyền qua mạng sau mở lại (byte) | 1.404.989 → 1.419.460 | 1.404.989 → 1.419.377 |
| Dịch chuyển bố cục CLS | 0,0002 → 0 | 0 → 0 |

Ca tìm kiếm dùng tám truy vấn Romaji, tiếng Việt, Kanji, dạng chia và câu, giảm CPU Chromium 4×. Lượt đầu đo từ nhập `na` tới khi gợi ý xuất hiện. P95 tính trên bảy truy vấn sau qua ba lượt. Heap JS chỉ đo renderer sau chuỗi tra cứu.

| Phép đo | Desktop v5.56.1 → Beta | Mobile v5.56.1 → Beta |
| --- | ---: | ---: |
| Tra cứu lần đầu (ms) | 1.008 → 1.131 | 1.150 → 1.137 |
| Tra tiếp trung vị (ms) | 283 → 285 | 291 → 286 |
| Tra tiếp P95 (ms) | 321 → 335 | 343 → 404 |
| Heap renderer (MiB) | 4,9 → 4,9 | 4,6 → 4,7 |

Khung mobile ghi nhận mở trang, mở chi tiết và P95 tra cứu chậm hơn. Thời gian phản hồi lật và chuyển sang Flashcard giảm trong cả hai khung. Cần đo lặp trên iPhone và kiểm tra thời gian tải ảnh bìa, chuẩn bị chỉ mục và gợi ý trước khi xem xét phát hành. Phép đo thực hiện trong vòng Beta trước khi chốt kiểu mũi tên lọc chương và cách ẩn mặt thẻ trên WebKit. Bộ biểu tượng tối ưu vẫn được dùng. Đối chiếu Tailwind 3.4.17 cho thấy bản sửa không cần utility mới, nên giữ tệp CSS tạo sẵn đã dùng chung trong các luồng học.

## Điều kiện trước Release Candidate

Đối chiếu hình ảnh với Product Owner. Kiểm thử Safari standalone trên iPhone, trình duyệt Windows và đồng bộ giữa các thiết bị bằng tài khoản thử được cấp quyền còn ở vòng kiểm định sau. Những phép đo trong hồ sơ này dùng Chromium và WebKit trên Linux, kèm mô phỏng kích thước và thao tác thiết bị. Kiểm tra tương phản, ngữ nghĩa, bàn phím và zoom mới bao phủ một phần WCAG 2.2 AA.

Bản xem thử Windows đã được giải nén và chạy bằng Node.js để kiểm HTTP, tài nguyên và máy chủ API mô phỏng. GitHub Pages trả cùng nội dung HTML với v5.56.1 tại `5af430e`. Bản Beta lưu trên nhánh phát triển để duyệt và dùng mã cache riêng.
