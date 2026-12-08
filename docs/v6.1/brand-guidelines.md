# Tích hợp nhận diện Usagi

RC 2 tích hợp các PNG từ bộ Washi Usagi được gửi trong `Washi_Usagi_6.1_Exact_Codex.zip`. Các tệp ảnh dùng nguyên dữ liệu trong gói. Hai bản logo trong suốt cho giao diện sáng và tối có nội dung nhị phân giống nhau, nên dùng chung một tệp và giữ tỷ lệ gốc 176 × 139.

| Vị trí | Tệp hiện hành |
| --- | --- |
| Thanh điều hướng | `assets/icons/usagi-61/brand-mark.png` |
| Favicon 16/32 px | `assets/icons/usagi-61/favicon-16.png`, `assets/icons/usagi-61/favicon-32.png` |
| Apple Touch Icon 180 px | `assets/icons/usagi-61/apple-touch-icon.png` |
| Icon PWA 192/512 px | `assets/icons/usagi-61/icon-192.png`, `assets/icons/usagi-61/icon-512.png` |
| Maskable 512 px | `assets/icons/usagi-61/icon-maskable-512.png` |

Đường dẫn ảnh mới và cache Service Worker `6.1.0-rc.2` cho phép trình duyệt nạp đúng tài nguyên sau khi cập nhật. Manifest giữ nguyên `id`, `scope`, `start_url` và chế độ standalone. Các bản 1024 px và ảnh nền tối dành cho icon cài đặt nằm trong bộ nguồn. Hệ điều hành quyết định thời điểm làm mới icon trên màn hình chính.

Đã kiểm tra ảnh sáng và tối ở thanh điều hướng desktop và mobile mô phỏng. Chromium và WebKit trên Linux đều vượt qua bốn bài kiểm thử PWA liên quan và phép nâng cấp RC 1 → RC 2. Sau khi ngắt mạng, logo và tất cả icon vẫn giải mã đúng kích thước, dữ liệu học mẫu được giữ. Bản xem thử dùng origin riêng với dịch vụ đám mây mô phỏng. Biểu tượng đã cài trên màn hình chính vẫn cần đối chiếu trên iPhone và Windows thật.
