# Tra cứu và Bottom Sheet trên điện thoại

Kết quả câu đưa phần dịch Việt lên đầu, tiếp theo là câu Nhật và cách đọc. Trang Tổng hợp hiển thị cụm từ, dạng chia quan trọng và đường mở bài ngữ pháp. Tab Phân tích chi tiết có mục giải thích chuyên sâu thu gọn mặc định. Khi mở rồi quay lại từ mục từ, Kanji, ngữ pháp hoặc dạng chia, ứng dụng giữ truy vấn, tab và vùng cuộn. Mục giải thích đang mở được giữ trong phiên tra cứu.

Trên màn hình rộng tối đa 767 px, các bảng chi tiết tra cứu dùng thanh nắm chung. Kéo thanh nắm xuống để di chuyển bảng. Khi kéo từ nội dung, bảng chỉ theo tay nếu nội dung đã trở về đầu và trình duyệt còn cho phép ngăn cuộn mặc định. Khi Safari đã tiếp nhận cử chỉ cuộn, người dùng có thể kéo lần nữa từ đầu nội dung hoặc từ thanh nắm.

- Kéo ít nhất 95 px hoặc vuốt nhanh trên đoạn ít nhất 32 px để đóng một lớp. Khi có lớp cha, lớp cha được khôi phục trước.
- Khi chưa đủ ngưỡng, bảng trở về vị trí cũ. Nền mờ nhạt dần theo khoảng cách kéo.
- Chọn văn bản, phóng bằng hai ngón tay và thao tác trong ô nhập được ưu tiên. Nút Đóng, phím Escape và thao tác mở rộng bằng bàn phím tiếp tục hoạt động theo điều khiển sẵn có.
- Bảng dùng vùng an toàn và chiều cao `visualViewport` hiện có. Với chế độ giảm chuyển động, bỏ hiệu ứng khi thả bảng.
- Trên desktop, bảng chi tiết tiếp tục mở từ cạnh phải.

Bộ kiểm thử Chromium và WebKit tái hiện kéo thanh nắm, kéo ngắn, làm mờ nền, chuyển từ cuộn sang kéo, đóng một lớp trong bảng lồng và quay lại đúng câu với giải thích đang mở. Dữ liệu cử chỉ được gửi từ Playwright. Bàn phím ảo, thanh Home của iOS và gia tốc vật lý của thao tác vuốt còn cần xác minh trên iPhone thật.
