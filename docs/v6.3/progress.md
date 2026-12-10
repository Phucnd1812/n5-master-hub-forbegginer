# N5 Master Hub 6.3 — Personal Experience Edition

Mốc gốc là `22e5cea`. PR #23 đã merge và mã HTML GitHub Pages khớp v6.2.0-rc.1. Dữ liệu kiểm thử và các hạng mục đã nghiệm thu nằm trong [checkpoint 6.2](../v6.2/progress.md) và [báo cáo 6.2](../v6.2/quality.md).

| Mốc | Kết quả |
| --- | --- |
| A. Điều hướng | `index.html` và `assets/ui/workspaces.css` chuyển hai workspace sang vùng nội dung chính. Các tham chiếu từ, Kanji và ngữ pháp mở panel ngữ cảnh. Lưu DOM của workspace, tab và vị trí cuộn trong phiên. |
| B. Tích hợp | Particle Studio có bốn tab, bộ chọn từng ô, lọc bài, giải thích từng đáp án và quay lại từ Sổ tay câu sai. Sentence Workspace dùng chung bộ phân tích, dịch, kiểm tra câu và Furigana. Dùng lại ID giáo trình và luồng ôn hiện có. |
| C. Từ điển cá nhân | Ghép các mục đánh dấu và bản dịch đã đánh dấu với các mục mới theo ID. Thêm ghi chú, ví dụ, bộ sưu tập và lịch sử có tùy chọn. Trường mới chỉ nằm trong bản sao lưu thủ công. |
| D. Washi Usagi | Kiểm tra ZIP có đúng sáu tư thế và ba biến thể ảnh mỗi tư thế. Mã component và cache có trong RC. Tài nguyên giữ nguyên byte và được đóng kèm bản xem thử cục bộ riêng. Trang công khai dùng giao diện trung tính trong khi chờ xác minh quyền sử dụng công khai. |
| E. Kiểm định | Đang chạy Chromium và WebKit, kiểm tra các bước cập nhật và quay lại PWA, đo hiệu suất và chụp ảnh đối chiếu. |
