# N5 Master Hub 6.1 RC 1

Nhánh `upgrade/v6.1-language-brand` dựa trên v6.0.0 đang chạy trên GitHub Pages. Bản ứng viên được chuẩn bị để duyệt qua Pull Request vào `main`. Product Owner quyết định thời điểm merge và phát hành.

| Mốc | Kết quả |
| --- | --- |
| Đối chiếu phiên bản và kiểm kê | HTML đang phục vụ trùng với v6.0.0 tại `ecd9906`. Kiểm kê theo cả dòng nguồn và cặp chữ–cách đọc. |
| Dữ liệu ngôn ngữ | N5/N4 có đủ nghĩa Việt khi gộp nguồn. Thêm 61 gloss JMdict và 235 mục Kanji. Đối chiếu 24.599 mục từ và 13.108 Kanji cho thấy các trường ngoài gloss được giữ. Kiểm định ngữ pháp có 195 chủ đề, 87 câu hỏi nguồn và 0 trường hợp cần rà soát. |
| Tra cứu câu | Đối chiếu bảy câu yêu cầu và bốn câu mới theo quy tắc, cùng hai cách dùng của かける và đầu vào dài ngoài kho. |
| Trải nghiệm mobile | Kết quả một cột đọc. Cử chỉ dùng chung cho các lớp tra cứu, giữ cuộn, truy vấn, tab và trạng thái đã mở. |
| Tương thích | Hồ sơ kiểm thử theo dõi Chromium, WebKit, cập nhật và quay lại PWA, độ tương phản và đo hiệu năng. |
| Nhận diện Usagi | Bản hiện tại dùng tài nguyên cũ. Việc thay bộ nhận diện chờ tài nguyên do Product Owner duyệt. |

## Xem thử và bảo toàn dữ liệu

Bản xem thử Windows chạy tại origin cục bộ. Sau khi giải nén, mở `Mo xem thu.cmd` trên máy đã cài Node.js. Bản xem thử chuyển Cloud Sync và Gemini sang tuyến mô phỏng trong máy. Bản ghi Supabase, thiết lập của bản GitHub Pages và định danh PWA không bị bản xem thử truy cập.

Tệp frontend, dữ liệu kiểm thử và cơ chế cache nằm trên nhánh phát triển. Cây tệp Supabase, manifest, khóa dữ liệu và tệp mẫu viết tay được giữ nguyên. Kiểm thử dùng dữ liệu mẫu, kho lưu cục bộ và phản hồi AI giả lập. Cần thiết bị thật và tài khoản được phép để kiểm tra Safari cài PWA và Gemini trực tiếp.

## Hồ sơ

- [Kiểm kê ngôn ngữ](language-audit.md) và [độ bao phủ tiếng Việt](vietnamese-coverage.md).
- [Chất lượng câu](sentence-quality.md) và [trải nghiệm mobile](mobile-ux.md).
- [Hiệu năng](performance.md) và [nhận diện Usagi](brand-guidelines.md).
