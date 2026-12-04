# Hiệu suất · nền v5.56.1 và Alpha 1

Mốc công bố `5af430e`. Chạy hai bản trên cùng máy Cloud với Chromium headless, cùng dữ liệu và đường dẫn con. Khởi động đến khi bìa, font và ảnh (nếu có) sẵn sàng. Bắt đầu mỗi lượt với trình duyệt context mới, tắt Service Worker để độc lập với cache bản phát hành, và đảo thứ tự qua các lượt. Báo cáo byte theo tổng `decodedBodySize` đo được, thay vì dung lượng tải WebP thô trên đĩa. Số đo được dùng để phát hiện thay đổi, chưa đại diện cho iPhone, Windows hoặc mạng thực.

## Phép kiểm nền lặp cùng một bản

Ba lượt cho hai máy chủ cùng mã v5.56.1. Trung vị Desktop lần lượt 261 và 223 ms, mobile 248 và 275 ms. Tổng tài nguyên ban đầu xấp xỉ 1.857.695 byte trên cả hai viewport. P95 khoảng giữa hai frame cuộn ngữ pháp 16,7–16,8 ms. Chênh lệch giữa hai máy chủ cùng mã là mức dao động đã quan sát.

## Cặp số đo khi đồng thời chạy kiểm thử

Trung vị ba cặp. Các số thời gian tính bằng ms. P95 cuộn là khoảng cách giữa hai frame, thấp hơn là tốt hơn.

| Tác vụ | Desktop v5.56.1 → Alpha 1 | Mobile v5.56.1 → Alpha 1 |
| --- | ---: | ---: |
| Khởi động | 908 → 946 | 790 → 786 |
| Chi tiết động từ | 338 → 437 | 167 → 293 |
| Cuộn Ngữ pháp P95 | 83,3 → 99,9 | 49,9 → 16,8 |
| Cuộn Từ vựng P95 | 116,6 → 300,1 | 33,5 → 49,9 |
| Chuyển Flashcard | 159 → 349 | 154 → 88 |
| Đổi chủ đề | 44,6 → 106,3 | 71,8 → 35,7 |
| Tài nguyên ban đầu | 1.857.695 → 1.893.321 byte | 1.857.695 → 1.893.321 byte |
| CLS | 0,0004 → 0,0003 | 0 → 0 |

Các thao tác desktop, nhất là cuộn Từ vựng, chậm hơn trong phép đo khi nhiều tiến trình tranh CPU. Phép đo riêng với ít tải nền giúp xem mức chênh có lặp lại hay do điều kiện chạy. Hai ảnh phong cảnh dưới 70 KB WebP cộng lại. Một ảnh được chọn theo viewport và DPR, cùng 7,7 KB font Mincho chỉ dùng cho mười ký tự bìa và điều hướng. Các bộ từ điển và file Lucide dùng khi chạy giữ nguyên.

## Phép đo ít tải nền

Cùng tập tác vụ sau khi bộ kiểm thử hoàn thành. Ba lượt đổi thứ tự cho mỗi viewport.

| Tác vụ | Desktop v5.56.1 → Alpha 1 | Mobile v5.56.1 → Alpha 1 |
| --- | ---: | ---: |
| Khởi động | 244 → 278 | 257 → 320 |
| Chi tiết động từ | 93 → 105 | 69 → 83 |
| Cuộn Ngữ pháp P95 | 16,8 → 16,7 | 16,8 → 16,7 |
| Cuộn Từ vựng P95 | 50,0 → 49,9 | 16,8 → 16,8 |
| Chuyển Flashcard | 61 → 47 | 55 → 51 |
| Đổi chủ đề | 27,3 → 25,7 | 39,0 → 32,6 |
| Tài nguyên ban đầu (byte) | 1.857.695 → 1.890.344 | 1.857.695 → 1.893.321 |
| CLS | 0,0004 → 0,0008 | 0,0000 → 0,0000 |

## Tra cứu lần đầu và sau khi dựng chỉ mục

Tám truy vấn Romaji, tiếng Việt, Kanji, dạng chia và câu. Chromium giảm CPU 4×, ba lượt mỗi bản. Lượt lạnh tính từ nhập `na` đến khung đầu có gợi ý. P95 lấy từ bảy truy vấn còn lại qua các lượt. Heap chỉ đo phần JavaScript của renderer sau các truy vấn.

| Khung | Tra lần đầu (ms) | Tra tiếp P95 (ms) | Heap JS (MiB) |
| --- | ---: | ---: | ---: |
| mobile | 1.026 → 1.051 | 332 → 324 | 4,6 → 4,7 |
| desktop | 995 → 1.041 | 329 → 348 | 4,6 → 4,9 |

Các số này dùng để đối chiếu ở Beta. Mục tiêu tăng tốc khởi động và P95 qua mọi trình duyệt cần thêm phép đo khởi động ấm, bộ nhớ Worker, thiết bị thật và phiên cài PWA.
