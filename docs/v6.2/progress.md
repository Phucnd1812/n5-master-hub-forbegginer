# N5 Master Hub 6.2 — Language Intelligence Edition

Mốc tiếp nối là `0091fa2`, PR #22 đã merge trên `main`. Khi bắt đầu, GitHub và workspace có checkpoint 6.1 RC 2. Tài liệu 6.2 được lập từ đặc tả chủ dự án gửi ngày 10/12/2026. Nhánh triển khai là `upgrade/v6.2-language-intelligence`.

| Mốc | Trạng thái |
| --- | --- |
| Nền 6.1 RC 2 | Giữ Washi Usagi, bộ tra cứu câu, Translation Memory, PWA và các ca hồi quy đã có. |
| Viết tay | Đưa năm ứng viên đầu lên dưới canvas, có xem thêm và giới hạn thời gian Worker. Giữ thuật toán và tệp mẫu. |
| Tra cứu | Hiện sớm nghĩa giáo trình cho truy vấn mặt chữ xác định, tải song song kho lõi và kho tích hợp trong worker. |
| Từ điển | Bổ sung 318 mục đang trống, bảo toàn ID. [Số đo trước/sau](dictionary.md) |
| Ngữ pháp | Tìm mẫu, chọn 2–4 mẫu để đọc đối chiếu, thêm bài に・で・へ và に・と. |
| Particle Studio | Bài theo chức năng, một hoặc nhiều chỗ trống, đáp án phụ thuộc ngữ cảnh, thống kê từ lượt chấm thật. |
| Sentence Workspace | Dùng cùng truy vấn cho phân tích, từ vựng, ngữ pháp, trợ từ, kiểm tra và cách diễn đạt. |
| Kiểm định và RC | Đã thử cập nhật trên Chromium và WebKit, thử quay lui trên Chromium. Có phép đo trước/sau và bản xem thử riêng. [Kết quả và giới hạn](quality.md) |

## Bảo toàn dữ liệu

Particle Studio lưu thống kê thiết bị tại `n5_particle_practice_v1`. Lượt luyện ghi sai theo Sổ tay hiện có và chỉ thêm vào SRS khi người học chọn bài giáo trình tương ứng. Sentence Workspace giữ bộ kiểm tra, phát âm, lưu câu và công cụ dịch hiện có. Supabase, manifest, kho viết tay và bộ Washi Usagi giữ nguyên.

Thử nghiệm dùng dữ liệu giả lập khi kiểm tra Cloud Sync và AI. Kết quả trên Chromium và WebKit Linux phải được ghi riêng với thiết bị thật. Chủ dự án duyệt và thực hiện merge.

## Duyệt ứng viên

PR #23 dùng nhánh triển khai 6.2. GitHub Pages ở mốc 6.1 RC 2 khi đối chiếu. Bản xem thử Windows dùng Node.js tại cổng 3077 và mở bằng `Mo xem thu.cmd` sau khi giải nén. [Pull Request #23](https://github.com/Phucnd1812/n5-master-hub-forbegginer/pull/23)
