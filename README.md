# VCX's Noel Magic · Team Review

VCX's Noel Magic là ứng dụng sinh nhật tháng 12 cho 26 người, chạy trên laptop và chiếu lên màn hình lớn. Các nhân vật Noel toàn thân đã ghép mặt lướt ngang theo kiểu mở hòm CS:GO, giảm tốc rồi dừng ở nhân vật ngẫu nhiên; âm thanh tăng tốc và tiếng khóa kết quả, nhân vật bật lên cùng confetti và pháo hoa khi dừng. Logo và tên VCX xuất hiện cả khi ẩn điều khiển.

## Thử nhanh

Mở link GitHub Pages trong mục **About** của repo. Dùng một trong 6 người chơi mẫu, nhấn **Enter** để quay. Nhịp đầu khoảng 120 lượt nhân vật/giây, duy trì 1,8 giây rồi hãm trong 1 giây; tổng lượt 2,8 giây. Không cần đăng nhập, khóa API hoặc cài đặt phần mềm.

**Phím thao tác:** Enter = bắt đầu · N = người tiếp theo · H = ẩn/hiện điều khiển BTC · F = toàn màn hình.

## Nội dung cần team review

- Cảm giác lướt ngang toàn thân, tốc độ đầu và nhịp hãm ở cuối.
- Vị trí mặt trên cả 8 nhân vật, độ rõ khi chiếu màn hình lớn.
- Confetti, pháo hoa, âm thanh và màn chúc mừng.
- Luồng chọn người, nhập danh sách, tải/căn ảnh và chuyển người tiếp theo.
- Tải ảnh kỷ niệm từng người và ảnh chung trong Bộ sưu tập.

Có thể ghi góp ý tại tab **Issues**, kèm trình duyệt, kích thước màn hình và thao tác tái hiện nếu gặp lỗi.

## Chuẩn bị danh sách thật

1. Vào **Chuẩn bị**. Thêm tên từng người, dán danh sách mỗi dòng một tên, hoặc nhập CSV với tên ở cột đầu.
2. Chọn người, tải ảnh nhìn thẳng, kéo/phóng to/xoay để mặt vừa elip rồi **Lưu khuôn mặt**. Có xem trước trên cả 8 nhân vật. Tự nhận diện chỉ hoạt động khi trình duyệt hỗ trợ FaceDetector; luôn có căn thủ công.
3. Tắt **Hiện người chơi mẫu**. Kiểm tra đủ 26 khuôn mặt đã sẵn sàng. Bật **Hạn chế lặp nhân vật** để dùng hết 8 nhân vật rồi tự bắt đầu chu kỳ mới.
4. **Xuất bản sao / Khôi phục** để chuyển dữ liệu sang laptop trình chiếu.

## Dữ liệu

Repo chỉ có mã nguồn, nhân vật 3D minh họa và người chơi mẫu, không có ảnh hay danh sách nhân sự thật. Ảnh người dùng được xử lý trong trình duyệt và lưu cục bộ bằng IndexedDB, không tải lên máy chủ. Mỗi máy/trình duyệt có dữ liệu riêng; dữ liệu của bản GitHub Pages độc lập với bản ChatGPT Site do khác địa chỉ. Muốn chuyển dữ liệu, xuất bản sao từ bản cũ rồi khôi phục ở bản này.

Không đưa ảnh nhân sự hoặc bản sao JSON lên repo công khai. Sao lưu trước khi xóa dữ liệu trình duyệt.

## Mã nguồn và chạy cục bộ

HTML/CSS/Canvas/JavaScript thuần, không cần build hoặc thư viện ngoài. Các đường dẫn tài nguyên tương đối, tương thích GitHub Pages tại thư mục gốc của nhánh `main`. Có `.nojekyll` để dùng trực tiếp tệp tĩnh.

```sh
python -m http.server 8080
```

Mở `http://localhost:8080`. Kiểm tra:

```sh
node --check app.js
node --check stage.js
node checks.mjs
```

- `index.html`, `style.css`: giao diện sân khấu, chuẩn bị, bộ sưu tập.
- `app.js`: danh sách, căn mặt, lưu cục bộ, chọn ngẫu nhiên và xuất ảnh.
- `stage.js`: dải nhân vật toàn thân, giảm tốc, confetti và phím điều khiển.
- `vcx-logo.webp`: logo Viettel Customer Service do BTC cung cấp, hiển thị trên nền trắng trong header, chế độ trình chiếu và ảnh kỷ niệm.
- `fullbody-v2.webp`: atlas 8 nhân vật Noel toàn thân, tạo bằng công cụ tạo ảnh.
- `checks.mjs`: CSV, tên tiếng Việt, căn toàn thân, chu kỳ 26 lượt, đồng bộ vị trí dải quay/kết quả, giảm tốc, confetti và bản sao dữ liệu.

Ghép ảnh 2D theo elip trên nhân vật 3D đã kết xuất, không phải mô hình hoán đổi khuôn mặt AI hoặc mô hình 3D có thể điều khiển xương.
