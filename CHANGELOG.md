# Changelog

## v6.3.0-rc.2 — Usagi Companion

- Bật sáu tư thế Usagi trên GitHub Pages bằng bộ ảnh web đã duyệt. Có tùy chọn hiển thị và giảm chuyển động trong Sao lưu & khôi phục.
- Lưu WebP, PNG dự phòng và manifest vào cache theo phiên bản để Usagi dùng được ngoại tuyến. [Checkpoint 6.3](docs/v6.3/progress.md)

## v6.3.0-rc.1 — Personal Experience Edition

- Mở Particle Studio và Không gian học câu thành trang riêng. Giữ bản nháp, đáp án, tab và vị trí khi quay lại.
- Chọn trợ từ theo từng ô, chấp nhận các phương án phù hợp ngữ cảnh, xem điểm yếu và luyện lại câu sai.
- Từ điển cá nhân dùng lại mục đã lưu. Thêm ghi chú, ví dụ, bộ sưu tập, tùy chọn lịch sử, lối tạo Flashcard và sao lưu JSON.
- Tích hợp Usagi riêng cho bản xem thử cục bộ. Có sáu tư thế, tùy chọn hiển thị và giảm chuyển động. [Checkpoint và kiểm thử](docs/v6.3/progress.md)

## v6.2.0-rc.1 — Language Intelligence Edition

- Viết tay hiện ngay năm ứng viên đầu dưới canvas trên mobile. Giữ các phạm vi, nhận diện tự động và đường nhận diện dự phòng ngoại tuyến.
- Bổ sung nghĩa Việt cho 318 mục nguồn và mở rộng các cụm ngữ cảnh. Tải song song từ điển lõi và kho tích hợp khi khởi động tra cứu.
- Sentence Workspace dùng một câu xuyên suốt phân tích, trợ từ, kiểm tra và đối chiếu thể nói. Particle Studio có bài đa đáp án theo ngữ cảnh, Sổ tay câu sai và lối thêm bài liên quan vào ôn.
- Tìm và đối chiếu nhiều mẫu trong Grammar Comparison. Ví dụ có Furigana ruby khi ghép được cách đọc với mặt chữ. [Checkpoint và kiểm thử](docs/v6.2/progress.md)

## v6.1.0-rc.2 — Nhận diện Washi Usagi

- Dùng bộ Washi Usagi người dùng gửi cho thanh điều hướng, favicon 16/32 px, Apple Touch Icon và biểu tượng PWA 192/512 px, gồm bản maskable.
- Đổi đường dẫn ảnh và phiên bản cache. Giữ định danh, phạm vi và địa chỉ khởi động PWA. [Tài nguyên và kiểm tra](docs/v6.1/brand-guidelines.md)

## v6.1.0-rc.1 — Language Intelligence & UX Refinement

- Bổ sung nghĩa Việt cho 61 mục JMdict và nâng độ phủ nghĩa hoặc âm Hán Việt trong tập Kanji tham chiếu lên 79/79 ở N5 và 166/166 ở N4.
- Phân tích mệnh đề bổ nghĩa, dự đoán với ～そう, tiếc nuối với ～ておけばよかった và câu hỏi thân mật kết thúc bằng の. Hiển thị bản dịch, cụm từ, dạng chia và đường dẫn ngữ pháp trong một cột đọc.
- Cải thiện vuốt để đóng bảng tra cứu trên điện thoại. Bảng đi theo ngón tay, ưu tiên cuộn khi đang đọc và giữ truy vấn cùng ngữ cảnh khi quay lại.
- Làm mới cache PWA và giữ đường đọc các gói từ điển đã lưu khi ngoại tuyến. [Hồ sơ ứng viên phát hành](docs/v6.1/progress.md)

## v6.0.0 — Japanese Native

- Giao diện Washi Light và Ink Dark, thư viện học tiếng Nhật, tùy chỉnh cỡ chữ và chế độ Tập trung.
- Tra cứu từ, Kanji, câu và dạng chia với các lối mở giải thích. Quay lại đúng mục đang học sau khi xem bảng tra cứu hay đổi giao diện.
- Hai mặt Flashcard, màu theo chủ đề và nút ôn dễ đọc. Luyện tập, JLPT và PWA tiếp tục dùng tiến độ, khóa lưu và dữ liệu giáo trình hiện có.
- Đóng gói từ RC 1, với nhãn `6.0.0` và cache mới. [Hồ sơ và quy trình cập nhật](docs/v6.0/release-candidate.md)

## v6.0.0-rc.1 — Japanese Native · Bản ứng viên phát hành

- Rút thời gian chờ gợi ý tra cứu cục bộ từ 240 xuống 160 ms. Giữ quy trình nhập tiếng Nhật và thời gian chờ trước khi dịch tự động.
- Giới hạn cập nhật biểu tượng khi thu gọn sidebar ở chính nút thu gọn. Giữ giao diện Flashcard đã duyệt ở Beta 1.
- Kiểm tra nâng cấp, quay lại v5.56.1 và tra cứu ngoại tuyến trên dữ liệu thử. [Hồ sơ Release Candidate](docs/v6.0/release-candidate.md)

## v6.0.0-beta.1 — Japanese Native · Kiểm định trước phát hành

- Flashcard giáo trình, cá nhân và phiên ôn dùng màu của chủ đề cho hai mặt thẻ, Kana, nhãn, nút nghe, điều hướng và phản hồi.
- Kana, chữ Hán và công thức dùng font Nhật. Nghĩa tiếng Việt dùng font giao diện. Cả hai làm theo thiết lập cỡ chữ. Bỏ vùng cuộn thừa bên trong tiêu đề thẻ.
- Đổi dấu mở bộ lọc chương theo màu chủ đề và ẩn mặt không hoạt động khi lật, tránh chữ bị soi ngược trên WebKit.
- Rà hiệu suất, khả năng truy cập, tương thích PWA và dữ liệu với mốc v5.56.1. [Hồ sơ Beta](docs/v6.0/beta-quality.md)

## v6.0.0-alpha.4 — Japanese Native · Tích hợp và cá nhân hóa

- Nút Quay lại khôi phục truy vấn, bộ lọc, vị trí, bảng chi tiết, thẻ đang học và nội dung đáp án đang nhập. Có thể mở Giao diện từ bảng tra cứu rồi trở về đúng mục đang xem.
- Giao diện & Cá nhân hóa có thể xem trước kiểu trình bày bài đọc và công cụ ghim. Áp dụng hoặc hủy từ cùng một trang.
- Bản sao lưu JSON thủ công có thêm danh sách công cụ ghim. Tệp cũ thiếu trường này giữ danh sách ghim trên thiết bị. Dữ liệu đồng bộ đám mây giữ hợp đồng hiện hành. [Chi tiết và kiểm thử](docs/v6.0/alpha-4-integration.md)

## v6.0.0-alpha.3 — Japanese Native · Luồng học tập

- Trang đọc có bộ chọn bài, cỡ chữ, Furigana dạng ruby và bản dịch bật riêng. Người học đi từ từ trong đoạn văn đến mục đã lưu, Flashcard và danh sách chưa nhớ.
- Trang Nghe và Shadowing dùng điều khiển phát, phát lại, dừng và tốc độ. Phụ đề, từ có thể tra và bản dịch bài nghe chỉ mở sau khi kiểm tra đáp án.
- Thư viện cá nhân gom mục đã lưu, Flashcard, SRS đến hạn, mục đã nhớ, mục chưa nhớ, Sổ tay và thống kê. Giữ các lịch và bộ thẻ hiện có.
- Bài luyện có lối mở quy tắc hoặc mục từ sau khi trả lời. Sổ tay và kết quả thi nối về bài nguồn. Trong thi thử, tra cứu tạm khóa, hạn nộp và lựa chọn được giữ khi đổi giao diện hoặc tải lại.

## v6.0.0-alpha.2 — Japanese Native · Tra cứu và kiến thức

- Tra cứu câu nối từ đã chia với từ gốc, mệnh đề bổ nghĩa danh từ và mẫu まだ～ていません.
- Mục từ có tab Cách dùng, Dạng chia và Ví dụ. Hồ sơ Kanji đặt nghĩa, cách đọc và nét KanjiVG trước từ ghép. Chi tiết dùng ngăn bên trên máy tính và sheet trên điện thoại.
- Bài ngữ pháp có các lối Hiểu bài, Ví dụ, Phân biệt và Luyện tập. Bổ sung đối chiếu ～たことがある, quy tắc thể て và hai mục hỏi đáp theo cấu trúc đã nhận diện.
- Giữ dịch cục bộ, Translation Memory và tùy chọn Gemini trong trang Dịch Nhật – Việt. [Kiểm thử và giới hạn](docs/v6.0/alpha-2-language.md)

## v6.0.0-alpha.1 — Japanese Native Edition

- Bìa Nhật ngữ, Thư viện học dạng danh mục, Tổng quan và điều hướng Japanese Native để duyệt giao diện.
- Thêm Washi Light và Ink Dark cho chủ đề Japanese Native. Chủ đề đã lưu, tùy chọn đọc, widget và công cụ ghim tương thích với v5.56.1.
- Bản xem thử dùng origin riêng, chạy dữ liệu học hiện có và tắt kết nối Supabase/Gemini. Cập nhật cache trước phát hành cho tranh WebP và bộ chữ Mincho. [Tiến độ và cổng duyệt](docs/v6.0/progress.md)

## v5.56.1 — Complete Experience Overhaul

- Tổ chức lại Tổng quan thành vùng tra cứu, tiếp tục học, thư viện, ôn tập, hoạt động gần đây, công cụ và tiến độ. Cấu hình widget cũ được giữ.
- Giao diện & Cá nhân hóa có route riêng, sáu mẫu màu và lời giới thiệu có thể bỏ qua. Chuyển chủ đề trong lúc học giữ ngữ cảnh khi quay lại.
- Hiển thị nghĩa câu trước và đưa lối mở mẫu ngữ pháp vào Tổng hợp. Giữ câu, bộ lọc, chi tiết đang xem và bản nháp Dịch trong phiên ứng dụng.
- Giảm gói biểu tượng tải khi khởi động, chỉ mở Studio khi người dùng cần và cập nhật cache PWA. Giữ cơ chế khởi tạo tra cứu đã ổn định qua so sánh trước/sau. [Kết quả kiểm thử, số đo và giới hạn](docs/v5.56.1-review.md)

## v5.56 — Visual Identity & Personalization Studio

- Thêm Zen, Glacier, Sakura, Matcha và Midnight với biến thể sáng/tối. Studio có xem trước, chỉnh màu nhấn, kính, độ bo, chữ, chuyển động, hình nền và bố cục Tổng quan.
- Phân biệt bề mặt tra cứu, đọc, luyện và thống kê. Cập nhật Tổng quan, vùng công thức, ô Kanji, điều khiển TTS và màu mặt sau Flashcard.
- Lưu phiên chia thể và JLPT tại thiết bị, giữ đáp án, câu đánh dấu và hạn nộp. Chấm xong có thể tải lại để xem kết quả và luyện tiếp.
- Thông báo khi mở bản dịch tạo bằng quy tắc cũ. Đối chiếu ngoại tuyến và lưu thay thế theo yêu cầu, giữ câu đã đánh dấu.
- Bản sao lưu thủ công chứa tùy chỉnh cá nhân hóa. Cập nhật cache PWA, nhìn lại hiệu suất và khả năng khôi phục dữ liệu. [Báo cáo kiểm thử](docs/v5.56-review.md)

## v5.55 — Learning Experience & Language Intelligence 3.0

- Sắp lại điều hướng Học, Luyện tập và Ôn tập. Từ vựng ưu tiên danh sách gọn, Kanji thu gọn từ ghép, ngữ pháp đưa nghĩa và ví dụ cơ bản lên trước. Số đếm có bộ chọn theo mục đích và đánh dấu cách đọc đặc biệt.
- Tách quy tắc chia thể khỏi phiên luyện. Thêm thiết lập số câu, cách trả lời và luyện lại câu sai. Cập nhật luồng đọc, nghe và đặt câu. Thi thử JLPT có đồng hồ, xem lại câu đánh dấu và chấm khi nộp.
- Khắc phục 51 tuyến tra cứu còn lỗi trong kiểm định từ điển. Bổ sung nghĩa Việt và âm Hán Việt, giữ 100% độ phủ theo danh sách tham chiếu N5/N4. Thêm nghĩa theo cụm cho 12 nhóm động từ đa nghĩa.
- Cải thiện dịch ngoại tuyến cho hội thoại và quan hệ nguyên nhân. Công cụ Dịch có thể tự gọi Gemini cho câu ngắn khi bộ dịch cục bộ thiếu căn cứ. Lịch sử có thông tin nguồn, phiên bản quy tắc và thao tác đối chiếu tại chỗ.
- Bổ sung so sánh ngữ pháp, câu hỏi và báo lỗi nội dung hoặc giao diện lưu trên thiết bị. PWA dùng gói từ điển mới và giữ đường đọc gói cũ đã lưu khi ngoại tuyến. [Rà soát, kết quả kiểm thử và giới hạn](docs/v5.55-review.md)

## v5.54.2 — Comprehensive Quality & Accuracy Update

- Bổ sung 175 nghĩa Việt còn thiếu của danh sách N4 tham chiếu và nghĩa thông dụng đã đối chiếu. Thêm kiểm định từ điển tự động và baseline CI để chặn lỗi dữ liệu mới.
- Tra tiếng Việt theo cụm trong lời giải thích, có ưu tiên khớp dấu và giữ riêng từ đồng âm. Bổ sung các cách viết có số và nhận diện trợ từ trong câu Romaji.
- Giải thích dạng ghép với ～ておく, ～てしまう, ～続ける và ～ていただく. Dịch ngoại tuyến xử lý thêm mệnh đề bổ nghĩa, nhượng bộ, thời hạn và lời mời. Giữ Gemini tự động khi câu vượt phạm vi dịch cục bộ.
- Bổ sung 22 bộ Hỏi & trả lời, đối chiếu ngữ pháp theo nguồn thông tin và mục đích. Xử lý thêm furigana dính khi dán và cho đánh dấu mục cần rà soát.
- Bản nâng cấp PWA giữ gói từ điển cũ có sẵn khi ngoại tuyến. [Báo cáo kiểm định, benchmark và giới hạn](docs/v5.54.2-review.md)

## v5.54.1 — Premium Native Experience

- Tổ chức trang Tổng quan thành Bento với tra cứu, tiếp tục học, ôn tập, lịch sử, công cụ ghim và tiến độ giáo trình.
- Thanh bên desktop có thanh biểu tượng thu gọn và mở nhóm bằng chuột hoặc bàn phím. Thanh điều hướng mobile dạng nổi tự ẩn khi đọc cuộn xuống và hiện lại khi cuộn lên.
- Thêm chế độ Tập trung và khôi phục bài gần nhất theo mục, bộ lọc và vị trí đọc. Giữ đường truy cập tra cứu, phát âm và Ctrl+K.
- Tinh chỉnh thẻ từ vựng, Kanji, ngữ pháp và Flashcard. Thêm thanh tiến độ thẻ, phản hồi gọn và trạng thái chờ có độ trễ cho tác vụ tải dữ liệu.
- Cập nhật cache PWA và kiểm thử nâng cấp từ v5.53. [Báo cáo v5.54.1](docs/v5.54.1-review.md)

## v5.53 — Intelligent Dictionary, Hybrid Translation & Native Experience

- Nhận diện Kanji tự động sau khi dừng viết. Phạm vi Thông minh kết hợp kho giáo trình với 6.703 mẫu ngoại tuyến và so khớp cả khi tỷ lệ nét hơi lệch. Giữ phạm vi N5 và nút Nhận diện thủ công.
- Dịch các đoạn có nhiều câu bằng bộ dịch cục bộ và bộ nhớ đã có. Chế độ Tự động thông minh gửi văn bản đủ điều kiện đến Gemini khi bản dịch cục bộ thiếu căn cứ. Hỗ trợ tối đa 3.000 ký tự trong công cụ Dịch với Edge Function được cập nhật.
- Xem nghĩa chính, âm đọc, từ loại và cách chia trong thẻ từ điển. Có thể chọn từ trong câu ví dụ, bài đọc, hội thoại và câu dịch để tra ngay.
- Mở rộng thẻ chi tiết trên mobile bằng thanh nắm, dùng Ctrl+K hoặc ⌘+K để tra cứu và mở công cụ, chỉnh cỡ chữ, khoảng cách dòng, furigana, Romaji và mật độ trong phần Cài đặt.
- Cập nhật PWA và kiểm thử nâng cấp từ v5.52.5. [Kết quả và cách cập nhật Edge Function](docs/v5.53-review.md)

## v5.52.5 — Complete Dictionary & Kanji Expansion

- Mở rộng kho từ JMdict và Kanji KANJIDIC2. Nhóm từ đồng âm có danh sách đầy đủ theo từng lượt, giữ riêng từ gốc và dạng chia. Bổ sung thứ tự nét KanjiVG tải theo nhu cầu, có phát, tạm dừng và phát lại.
- Gõ để xem tối đa ba gợi ý ngay dưới ô tìm kiếm. Enter hoặc **Xem tất cả** mới mở trang kết quả, đưa trang lên đầu và ghi lịch sử. Mở thẻ gợi ý giữ nguyên bài học đang xem.
- Sao chép và dán ruby có cấu trúc bằng phần chữ gốc. Khi văn bản thuần có dấu hiệu trộn furigana, ứng dụng đưa gợi ý và chờ người dùng chọn.
- Dùng Plus Jakarta Sans cho tiêu đề, Be Vietnam Pro cho giao diện và Noto Sans JP cho tiếng Nhật. Font được lưu cùng ứng dụng, giữ chế độ sáng/tối và bố cục Liquid Glass.
- Thêm 78 bộ câu hỏi và cách trả lời trong bài ngữ pháp và cửa sổ tra cứu. Kèm hội thoại, giải thích tiếng Việt và đường dẫn đến trình Kiểm tra câu.
- Cập nhật cache PWA và kiểm tra khả năng giữ dữ liệu học qua nâng cấp. [Báo cáo kiểm kê và kiểm thử](docs/v5.52.5-review.md)

## v5.52.4 — Handwriting Experience & Dictionary Fix

- Mở bảng viết Kanji trong cửa sổ có vùng cuộn riêng. Giữ nút đóng và các nút nhận diện, hoàn tác, làm lại và xóa nét trong tầm nhìn.
- Giữ nét khi thay đổi kích thước. Nếu kho N5 khớp yếu, người dùng có thể thử kho mở rộng. Chọn bất kỳ ứng viên nào để tra trong Universal Search và xem thứ tự nét từ dữ liệu ngoại tuyến khi có.
- Bổ sung 11 mục JMdict có nhóm chia đã xác minh. Phân biệt `着て` và `来て` trong kết quả `kite` hoặc `きて` và dịch các câu trang phục theo danh từ đi kèm.
- Cập nhật cache PWA và bổ sung ca thử cho cuộn, chuột, cảm ứng và nhận diện ngoại tuyến. [Báo cáo kỹ thuật](docs/v5.52.4-review.md)

## v5.52.3 — Universal Search Intelligence & Instant Lookup

- Tra cứu tự động sau 240 ms ở thanh tìm kiếm và cửa sổ tra cứu. Gợi ý ngắn hiện ngay dưới ô nhập, giữ con trỏ và chờ gõ tiếng Nhật xong. Mobile giữ vị trí khi đang gõ. Enter vẫn đưa trang kết quả về đầu.
- Hiển thị nghĩa tiếng Việt, từ gốc và các bước chia ngay trong kết quả. Tách mục từ khớp chính xác khỏi dạng chia, cách viết khác, gợi ý tiền tố và mẫu ngữ pháp liên quan.
- Bổ sung 23 mục JMdict, liên kết cách viết đã xác minh và hỗ trợ hậu tố trên các từ chỉ người phù hợp. Bộ dịch ngoại tuyến xử lý các vị ngữ thời tiết đơn giản.
- Thêm kiểm thử cho gõ nhanh, dán, IME, tra cứu ngoại tuyến và nâng cấp PWA từ v5.52.2. [Báo cáo kỹ thuật](docs/v5.52.3-review.md)

## v5.52.2 — Search Experience & Visual Clarity

- Đưa câu gốc và bản dịch lên đầu, gom thao tác dịch vào một thanh và chia phần kiến thức thành bốn tab giữ trạng thái.
- Gắn nguồn Kana và Romaji, dùng cách đọc Gemini khi bản ngoại tuyến thiếu và câu khớp. Chuyển cách đọc khác về phần đối chiếu.
- Chuẩn hóa bề mặt từ vựng, Kanji, ngữ pháp, chia thể và Kiểm tra câu. Cập nhật PWA và kiểm tra giữ lịch sử dịch đã lưu qua nâng cấp.

## v5.52.1 — Smart Translation Engine

- Thêm dịch Nhật, Kana và Romaji từ câu đối chiếu và quy tắc ngoại tuyến. Giữ chủ ngữ lược và hiển thị nghĩa cụm khi câu chưa đủ căn cứ. Thêm các câu đối chiếu Việt–Nhật trong công cụ Dịch hiện có.
- Thêm tùy chọn dịch chuyên sâu bằng Gemini qua Supabase Edge Function có xác thực, giới hạn lượt gọi và kiểm tra kết quả. Mặc định gọi theo yêu cầu, có chế độ ngoại tuyến và tự động sau khi bật.
- Lưu lịch sử dịch bằng IndexedDB, cho phép đánh dấu, tra lại offline và sao lưu riêng theo lựa chọn. Giữ định dạng sao lưu tiến độ học.

## v5.52 — Ultimate Learning & Experience

- Thêm Luyện đặt câu và Kiểm tra câu trong nhóm Luyện tập, với bài mẫu, tự đối chiếu câu viết tự do và nhận diện lỗi tiếng Nhật theo quy tắc. Lỗi chắc chắn có thể lưu vào Sổ tay và mở bài luyện cùng cấu trúc.
- Nối tra cứu với luyện đúng từ hoặc mẫu đang học. Thêm sơ đồ kiến thức từ vựng và cải thiện liên kết giữa Kanji, ví dụ, ngữ pháp và dạng chia.
- Mỗi lượt tra mới đưa trang kết quả về đầu. Mở một động từ sẽ hiện ngay các thể ます, て, た, ない nếu đã xác định được nhóm. Chọn một thể để xem từng bước chia. Nút Quay lại khôi phục vị trí đang đọc.
- Làm mới Tổng quan, sidebar, thanh tìm kiếm, Flashcard và bề mặt học với Liquid Glass. Thêm bốn chế độ hiệu ứng và tùy chọn sao lưu tương thích ngược. Sửa nhãn phiên bản cũ ở sidebar.
- Tách mẫu nhận dạng và đường nét Kanji khỏi HTML khởi động. Đưa các tài nguyên mới vào cache PWA và chỉ nạp dữ liệu nhận dạng khi cần.

## v5.51 — Japanese Language Intelligence

- Universal Search phân biệt khớp chính xác, tiền tố, gần đúng và suy luận. Tra theo mục đích giao tiếp bằng tiếng Việt, nhận dạng Romaji có khoảng trắng và mở lượt tra tiếp ngay trong cùng cửa sổ.
- Mở rộng dạng phủ định quá khứ, lịch sự, tiếp diễn, sai khiến bị động và nghĩa vụ hội thoại. Hiển thị phần đổi, quy tắc và ý nghĩa từng bước. Thêm 74 mục chọn lọc từ JMdict, có cách đọc, nhóm đã đối chiếu, nghĩa Việt và giấy phép.
- Phân tích cụm, trợ từ, thành phần câu, cách hiểu khác và đường chia thể. Tra từ, Kanji, thứ tự nét có sẵn và ngữ pháp trong cùng cửa sổ. Bản dịch dựa trên câu đối chiếu.
- Chuẩn hóa cách đọc 130 bài chuyên sâu và mở rộng lên 19 bài so sánh có bảng lựa chọn. Thêm đối chiếu về hạn cuối, thứ tự và đồng thời, nối phủ định, sắc thái lịch sự, khả năng và bị động.
- Tổng quan là nút Home độc lập trên desktop và trong menu mobile. Bổ sung kiểm thử bộ gõ tiếng Nhật, lịch sử cửa sổ, tra ngoại tuyến và nâng PWA từ v5.50.

## v5.50 — Grammar Deep Learning

- Mở bài chuyên sâu theo từng ID của cả 130 mẫu giáo trình. Giữ 34 chuyên đề nền, thêm ～ながら và 14 bài so sánh cách dùng.
- Thêm sơ đồ chia thể theo từ trong giáo trình, sơ đồ kiến thức và kho ví dụ có cách đọc, Romaji, giải thích, phát âm và tra từ ngay trong cửa sổ.
- Thêm luyện nhận diện, điền và chia thể, xếp cụm, dịch và đặt câu. Trắc nghiệm giải thích từng lựa chọn. Câu dịch và câu tự đặt dùng đáp án tham khảo. Trắc nghiệm sai lưu vào Sổ tay câu sai.
- Mở rộng Universal Search theo câu ví dụ và mục đích giao tiếp. Tải nội dung bài khi mở, giữ tra cứu và học ngoại tuyến.

## v5.49 — Universal Japanese Search & Grammar Intelligence

- Tra Kana, Kanji, Romaji và nghĩa tiếng Việt trong giáo trình và kho từ điển. Xếp hạng theo mục khớp, tiền tố, lỗi gõ nhẹ và thành phần nhận diện. Thêm bộ lọc và danh sách tra gần đây.
- Nhận diện dạng chia động từ/tính từ và cho xem đường biến đổi, quy tắc, nghĩa của dạng chia và cách hiểu khác. Phân tích câu theo cụm, đánh dấu trợ từ và phần ngoài kho. Hiện bản dịch khi có câu đối chiếu.
- Thêm 34 bài ngữ pháp chuyên sâu về chia thể, trợ từ và mẫu thông dụng. Mỗi bài có ví dụ được giải thích và câu luyện có đáp án. Các mẫu giáo trình còn lại truy cập được qua cùng cửa sổ tra cứu.
- Mở mục từ, Kanji và ngữ pháp ngay trong trang. Có tùy chọn Romaji và Furigana, nghe, thêm Flashcard, đưa từ vào lịch ôn và trở lại vị trí kết quả sau khi mở giáo trình.
- Tách kho từ tích hợp khỏi HTML khởi động. Chạy tìm kiếm trong Web Worker và lưu các module cùng kho từ vào cache PWA. Mở kho IndexedDB đã nhập khi tra hoặc quản lý từ điển.
- Bổ sung kiểm thử Chromium, WebKit và thuật toán. Kiểm tra dữ liệu giáo trình, nhận diện chữ viết tay, Smart Study, sao lưu cũ và Cloud Sync mô phỏng.

## v5.48 — Smart Study & Personalized Learning

- Tạo buổi học theo SRS, câu sai, tiến độ bài và lượt luyện. Mặc định 5 phút với tùy chọn thời lượng, trọng tâm và phương pháp.
- Thêm kế hoạch hằng ngày, học nhanh từ trang chủ, thay hoặc bỏ qua nhiệm vụ và tiếp tục đúng câu hoặc thẻ sau khi mở lại. Tái sử dụng giáo trình, Flashcard, lịch ôn và bài luyện N5 hiện có.
- Lưu chuỗi ngày từ hoạt động học, thời gian làm bài, lịch sử buổi, kết quả và đề xuất ôn sau. Cho phép tắt ghi chi tiết hoặc xóa dữ liệu phân tích độc lập với tiến độ.
- Lưu mô-đun Smart Study vào PWA để học ngoại tuyến. Bổ sung trường Smart Study tùy chọn vào sao lưu và Cloud Sync, kèm chốt khi có buổi dở hoặc thay đổi từ tab khác.
- Thêm kiểm thử Chromium và WebKit cho Smart Study, đồng bộ mô phỏng và dữ liệu cũ.

## v5.47.1

- Hiển thị phiên bản đang chạy ngay dưới tiêu đề **Sao lưu & khôi phục**, kể cả khi học ngoại tuyến hoặc có bản mới đang chờ cập nhật.

## v5.47 — Stability & Performance Update

- Giảm công việc lặp khi tìm kiếm toàn cục, Romaji và dạng chia. Giữ thứ tự và nội dung kết quả trên tập truy vấn hồi quy.
- Mở kết quả sâu trong kho từ vựng theo nhóm, giảm số dòng dựng lúc chuyển trang. Bỏ qua tìm kiếm khi bộ gõ tiếng Nhật đang soạn và giảm ghi vị trí cuộn trùng.
- Giữ bản ngoại tuyến đang chạy khi tải bản mới thất bại. Thêm kiểm tra lại sớm và khôi phục cache bị thu hồi khi có mạng.
- Dừng Cloud Sync khi có dữ liệu mới từ tab khác. Yêu cầu xác nhận lại lựa chọn xung đột nếu bản cloud đã đổi revision. Giữ tương thích với bản sao lưu v5.46.
- Thêm kiểm thử trình duyệt bằng Playwright và GitHub Actions. Ghi kết quả đo, rủi ro còn lại và lộ trình Smart Study trong tài liệu rà soát.

## v5.46

- Thêm manifest, biểu tượng từ logo hiện có và chế độ standalone. Mục **Sao lưu & khôi phục** có hướng dẫn cài đặt trên Safari iPhone và Chrome/Edge Windows.
- Lưu giao diện và nội dung giáo trình vào cache sau lần mở trực tuyến đầu tiên. Từ vựng, Kanji có sẵn, ngữ pháp, Flashcard, SRS, luyện tập và tìm kiếm nội bộ mở được khi mất mạng.
- Biên dịch Tailwind thành CSS tĩnh, lưu Lucide cùng website và tải font web bất đồng bộ để giảm phụ thuộc vào CDN lúc khởi động.
- Tự kiểm tra bản mới khi mở hoặc quay lại ứng dụng và khi có mạng trở lại. Khi tải đủ tài nguyên, người học có thể chọn thời điểm mở lại để cập nhật. Cache cũ của ứng dụng được dọn sau khi bản mới kích hoạt.
- Giữ tiến độ học trong bộ nhớ cục bộ và dùng lại Supabase hiện có. Tự động đồng bộ khi ứng dụng mở hoặc trở lại trực tuyến nếu đã bật. Các bản sao lưu từ v5.45 vẫn dùng được.
- Phát âm ngoại tuyến ưu tiên giọng cục bộ nếu có. Dịch online, tra cứu ngoài giáo trình và đồng bộ đám mây cần Internet.
