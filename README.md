# VCX's Noel Magic · Team Review

VCX's Noel Magic là ứng dụng sinh nhật tháng 12 cho 26 người, chạy trên laptop và chiếu lên màn hình lớn. Các nhân vật Noel toàn thân đã ghép mặt lướt ngang theo kiểu mở hòm CS:GO, giảm tốc rồi dừng ở nhân vật ngẫu nhiên; âm thanh tăng tốc và tiếng khóa kết quả, nhân vật bật lên cùng confetti và pháo hoa khi dừng. Logo và tên VCX xuất hiện cả khi ẩn điều khiển.

## Thử nhanh

Mở link GitHub Pages trong mục **About** của repo. Dùng một trong 6 người chơi mẫu, nhấn **Enter** để quay. Mỗi lượt kéo dài 6 giây: dải 68 ô trượt từ phải sang trái theo cubic-bezier(0.1, 0.9, 0.2, 1), chạy nhanh rồi chậm dần ở các ô cuối. Kết quả được chọn một lần trước khi chạy và đặt ở ô số 60; điểm dừng lệch ngẫu nhiên ±38% bề rộng ô, luôn nằm trong ô trúng. Tiếng tick bám ranh giới ô đi qua vạch chọn (gộp khi vượt nhịp khung hình). Không cần đăng nhập, khóa API hoặc cài đặt phần mềm.

**Phím thao tác:** Enter = bắt đầu · N = người tiếp theo · H = ẩn/hiện điều khiển BTC · F = toàn màn hình · G = ảnh tập thể.

## Nội dung cần team review

- Cảm giác lướt ngang toàn thân, tốc độ đầu và nhịp hãm ở cuối.
- Vị trí mặt trên cả 8 nhân vật, độ rõ khi chiếu màn hình lớn.
- Confetti, pháo hoa, âm thanh và màn chúc mừng.
- Luồng chọn người, nhập danh sách, tải/căn ảnh và chuyển người tiếp theo.
- Tải ảnh kỷ niệm từng người và sân khấu **Ảnh tập thể**: mọi nhân vật đứng chung, có tên và logo VCX.
- Ảnh tập thể dùng kết quả mới nhất cho mỗi người; 26 người xếp thành 2 hàng. Có trình chiếu và tải PNG 4K (3840 × 2160). Bộ sưu tập vẫn lưu mọi lượt quay.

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
node build.mjs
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

### Sửa lỗi roll bị đứng

Animation dùng cùng một đồng hồ, giới hạn tiến độ trong 0–1 và luôn giải phóng trạng thái quay nếu callback phát sinh lỗi. Có mốc hoàn tất dự phòng khi RAF bị trì hoãn. Mã app và sân khấu được đóng gói thành một tệp có tên theo hash để trình duyệt không tải lẫn hai phiên bản; chạy `node build.mjs` sau khi sửa mã. Chỉ hiển thị logo VCX ở header, chuyển sang logo sân khấu khi ẩn điều khiển.
