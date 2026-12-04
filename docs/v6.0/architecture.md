# Kiến trúc và nền v6.0

- `main` và GitHub Pages khớp v5.56.1, commit `5af430e`, mã Git của HTML `ca725ec6422f5a2d3c14fc563bd4bb90362ccae0`. PR #19 đã merge. GitHub báo thành công cho Chromium, WebKit, build, deploy và báo cáo trạng thái Pages tại commit đó.
- Điểm khôi phục là tag cục bộ `baseline/v6.0-v5.56.1` tại commit `5af430e`. Nhánh phát triển `upgrade/v6.0-japanese-native` đi từ đúng mốc này.
- Đã đọc AGENTS, CHANGELOG, các báo cáo v5.56.1, kiểm định gần nhất về từ điển và ngữ pháp, quy trình browser regression và kiểm thử nâng cấp Service Worker.

## Luồng phụ thuộc

| Khu vực | Điểm vào và ranh giới bảo toàn |
| --- | --- |
| App Shell và Tổng quan | `index.html` điều phối route, resume qua ID, phiên luyện và số liệu thật. `assets/ui/native.js` điều khiển rail, tab nổi, Focus, thao tác thẻ, công cụ ghim. Alpha 1 sửa markup và các lớp `native.css` / `identity.css` tại đúng bề mặt này. |
| Chủ đề | `assets/ui/appearance.js` đọc lớp tùy chỉnh; `appearance-studio.js` tải khi mở. Khóa `n5_appearance_v1`, `n5_hub_theme`, reading preferences, ảnh nền, widget và công cụ ghim giữ schema. Chủ đề native là giá trị enum bổ sung. |
| Tra cứu và chia thể | `search-client.js` dùng worker hoặc fallback. `search-engine.js`, `dictionary-catalog.js`, `morphology.js`, `syntax.js`, `sentence-analyzer.js` giữ việc tải shard, xếp hạng, xử lý từ đồng âm và các dạng còn mơ hồ. `lookup-ui.js` hiển thị bảng từ và quản lý stack chi tiết. Alpha 2 có thể thay bố cục tại đây. |
| Kiến thức và luyện | `assets/grammar/` giữ ID giáo trình, nội dung biên tập, đối chiếu và liên kết luyện. `assets/learning/` giữ bộ dựng câu, bộ kiểm tra câu và định dạng phiên. Luồng kiểm tra, khóa chấm, deadline và bản khôi phục nằm tại ranh giới cần kiểm thử trước khi thay UI. |
| Dịch và Cloud | `assets/translation/rules.js` dùng quy tắc cục bộ, `memory.js` dùng IndexedDB. `client.js` gọi Edge Function qua điều phối trong `index.html`. Endpoint Supabase, Auth, revision, backup JSON và schema Edge Function giữ nguyên. Khi tới Alpha 2, hạn mức, chế độ tự động và khả năng tương thích bản Edge đang chạy cần được đánh giá riêng. |
| Kanji và viết tay | `assets/data/kanji-templates.bin` và `kanji-strokes.json` cung cấp dữ liệu ứng viên và nét. Giữ worker, luồng nhập chạm, clipboard và nguồn KanjiVG. |
| Flashcards, SRS, thi, đọc, nghe | Renderer và phần điều phối chính vẫn ở `index.html`. ID, trường dữ liệu, kho SRS, bộ chấm, bộ chọn giọng và lưu vị trí tiếp tục đi theo các điểm vào hiện hành. Ma trận tính năng chỉ ra ranh giới UI cần tách theo mốc. |
| Ngoại tuyến | `manifest.webmanifest` giữ danh tính và scope. `pwa.js` xử lý cài đặt và thông báo. `sw.js` kiểm tra phiên bản HTML và lấy đủ tài nguyên trước khi kích hoạt. Cache từ điển và namespace có sẵn được giữ. |

## Bản xem thử

Chạy `node tools/preview-v6.cjs` và mở đường dẫn `/n5-master-hub-forbegginer/` tại cổng 3000. Mặc định chỉ lắng nghe loopback. Đặt `N5_PREVIEW_HOST=0.0.0.0` nếu cần liên kết nội bộ Cloud. Cổng, scheme và host xác định origin riêng, tách Local Storage, IndexedDB và Service Worker khỏi GitHub Pages. HTML xem thử hướng Auth, Cloud Sync và Gemini đến tuyến cục bộ trả 503, ẩn form đồng bộ và chặn kết nối ngoài origin. Bản chạy thử lấy đúng dữ liệu chương trình học và bắt đầu với tiến độ riêng của trình duyệt, ví dụ có thể tạo bằng cách sử dụng ứng dụng.

## Biên nâng cấp và khôi phục

Đây là bản pre-release `6.0.0-alpha.4`. Bản Alpha có mã cache riêng và giữ khóa, ID, hợp đồng Cloud Sync và bảng từ của v5.56.1. `personalization.pins` là trường tùy chọn trong JSON thủ công. Kiểm thử cục bộ phục vụ cùng origin giả lập khi đổi phiên bản để đối chiếu dữ liệu hiện có. Origin của bản xem thử dùng bộ dữ liệu và tài khoản riêng của trình duyệt. Để trở về nền v5.56.1 trong một bản kiểm tra, tạo nhánh từ tag khôi phục. Bản v5.56.1 đọc một chủ đề mới không nhận diện thành Classic, giữ các trường tùy chỉnh còn biết. Việc duyệt quy trình rollback sản xuất thuộc Release Candidate.

## Ngữ cảnh trong tab

`index.html` ghi ngữ cảnh trước đổi trang, khôi phục bộ lọc và vị trí bằng renderer hiện hành. Các phiên luyện và thi tiếp tục quản lý điểm và thời hạn trong `practice-store.js`. Khi tra cứu mở bảng chi tiết, `lookup-ui.js` giữ chuỗi bảng, vị trí và DOM tương tác để có thể trở lại đúng mục. Giới hạn 24 mốc điều hướng và tối đa bốn chuỗi bảng chi tiết đang tạm giữ. Lịch sử điều hướng này chỉ nằm trong tab.
