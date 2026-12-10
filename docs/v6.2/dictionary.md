# Kiểm định từ điển 6.2

Nguồn đối chiếu gồm snapshot JMdict hiện dùng, nguồn Việt đã có và danh sách OpenJLPT N3 ở commit `0d1d3410bec90bd4098a7c72de820543cb4f707c`. Tệp từ vựng N3 có SHA-256 `17ca6bcbba9d212c3c9d38c38cecc2adef0fd8718cb7157bb48dd9d3a1724948`. N3 trong bảng tính theo ID JMdict, mặt chữ và cách đọc. Giữ phạm vi dữ liệu tham chiếu N5/N4 của ứng dụng. [OpenJLPT N3](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n3.json)

| Chỉ số | 6.1 RC 2 | 6.2 RC 1 |
| --- | ---: | ---: |
| Từ tham chiếu N5 đủ nghĩa Việt khi gộp nguồn | 674/674 | 674/674 |
| Từ tham chiếu N4 đủ nghĩa Việt khi gộp nguồn | 630/630 | 630/630 |
| Từ tham chiếu N3 khớp chính xác trong kho hiện hành | 1.532/1.659 | 1.532/1.659 |
| Trong 1.532 mục N3 khớp, có nghĩa Việt ngay tại mục nguồn | 27 | 279 |
| Dòng N5 chưa có nghĩa Việt ở nguồn tham chiếu | 480 | 436 |
| Dòng N4 chưa có nghĩa Việt ở nguồn tham chiếu | 272 | 253 |
| Dòng thiếu nghĩa Việt trước khi gộp | 24.048 | 23.730 |
| Cặp chữ và cách đọc thiếu nghĩa Việt sau khi gộp | 22.435 | 22.212 |
| Lỗi định tuyến, trộn đồng âm hoặc metadata | 0 | 0 |

Bổ sung nghĩa Việt cho 318 mục nguồn đang trống. Bộ sinh cũng thêm tám cách viết cùng mục JMdict do các cách viết này nay có gloss. Toàn bộ 24.599 bản ghi kho cũ giữ ID, mặt chữ, cách đọc, từ loại và dữ liệu nguồn. Mức bổ sung thực tế thấp hơn mục tiêu 1.000. Các mục còn thiếu giữ chỉ dẫn và nghĩa tiếng Anh nguồn khi có.

Bổ sung nghĩa theo cụm cho `受け取る`, `失う`, `預ける` và `飼う`. Chẳng hạn `機会を失う` là bỏ lỡ cơ hội, còn `自信を失う` là mất tự tin. Giữ các nghĩa chung và cách hiểu khác của mục từ. [Nguồn và giấy phép](../../assets/dictionary/DATA-LICENSE.md)
