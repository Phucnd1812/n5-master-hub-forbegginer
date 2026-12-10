# N5 Master Hub 6.3 — Personal Experience Edition

Mốc gốc là `22e5cea`. PR #23 đã merge và mã HTML GitHub Pages khớp v6.2.0-rc.1. Dữ liệu kiểm thử và các hạng mục đã nghiệm thu nằm trong [checkpoint 6.2](../v6.2/progress.md) và [báo cáo 6.2](../v6.2/quality.md).

| Mốc | Kết quả |
| --- | --- |
| A. Điều hướng | `index.html` và `assets/ui/workspaces.css` chuyển hai workspace sang vùng nội dung chính. Các tham chiếu từ, Kanji và ngữ pháp mở panel ngữ cảnh. Lưu DOM của workspace, tab và vị trí cuộn trong phiên. |
| B. Tích hợp | Particle Studio có bốn tab, bộ chọn từng ô, lọc bài, giải thích từng đáp án và quay lại từ Sổ tay câu sai. Sentence Workspace dùng chung bộ phân tích, dịch, kiểm tra câu và Furigana. Dùng lại ID giáo trình và luồng ôn hiện có. |
| C. Từ điển cá nhân | Ghép các mục đánh dấu và bản dịch đã đánh dấu với các mục mới theo ID. Thêm ghi chú, ví dụ, bộ sưu tập và lịch sử có tùy chọn. Trường mới chỉ nằm trong bản sao lưu thủ công. |
| D. Washi Usagi | Kiểm tra ZIP có đúng sáu tư thế và ba biến thể ảnh mỗi tư thế. Mã component và cache có trong RC. Tài nguyên giữ nguyên byte và được đóng kèm bản xem thử cục bộ riêng. Trang công khai dùng giao diện trung tính trong khi chờ xác minh quyền sử dụng công khai. |
| E. Kiểm định | Đã thử nâng cấp PWA trên Chromium và WebKit, quay lui trên Chromium, kiểm kê từ điển và ngữ pháp, đo tốc độ và chụp ảnh. [Báo cáo kiểm định](quality.md). Theo dõi hồi quy trên [PR #24](https://github.com/Phucnd1812/n5-master-hub-forbegginer/pull/24). |

PR #24 đã merge và đưa v6.3.0-rc.1 lên GitHub Pages.

## v6.3.0-rc.2

Product Owner xác nhận đưa bộ Usagi Companion lên website. Phiên bản này bật bộ sáu tư thế với các ảnh WebP 256/512 và PNG dự phòng. Tùy chọn đã lưu được giữ khi cập nhật. Ảnh được tải vào cùng cache của phiên bản trước khi service worker mới kích hoạt.
