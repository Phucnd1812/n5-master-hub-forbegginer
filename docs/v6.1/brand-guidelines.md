# Tích hợp nhận diện Usagi

Bản 6.1 đang dùng logo Usagi có sẵn. Bộ nhân diện mới chỉ thay sau khi Product Owner duyệt tài nguyên do Product Council cung cấp.

| Vị trí | Tệp hiện hành |
| --- | --- |
| Sidebar và dấu hiệu ứng dụng | `assets/icons/brand.png` và vị trí dùng ảnh trong `index.html` |
| Favicon | `assets/icons/favicon.png` |
| Apple Touch Icon 180 px | `assets/icons/apple-touch.png` |
| Icon PWA 192/512 px | `assets/icons/app-192.png`, `assets/icons/app-512.png` |
| Maskable 512 px | `assets/icons/app-maskable-512.png` |

Khi bộ tài nguyên được duyệt, kiểm tra favicon ở 16/32 px, vùng an toàn của maskable, tương phản của logo ở Washi Light và Ink Dark, icon đang cài trên iPhone và Windows, loading hoặc splash tại những nơi đã dùng thương hiệu. Giữ manifest ID, scope, start URL và origin của GitHub Pages. Đồng bộ chuỗi phiên bản trong HTML và Service Worker để làm mới tài nguyên của bản phát hành. Phép thay icon cần kiểm tra nâng cấp với dữ liệu học có sẵn.
