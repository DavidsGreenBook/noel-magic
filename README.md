# VCX’s Noel Magic · V7

[Open V7](https://davidsgreenbook.github.io/noel-magic/?v=7)

Đã tích hợp 13 nhân vật / 26 phiên bản nam–nữ, trường khai báo phiên bản tại Chuẩn bị và CSV, chu kỳ 13 lượt không lặp, lưu phiên bản theo kết quả để phát lại đúng. Cổng hai cánh có chuyển động tiến vào; giữ nguyên video roll đã duyệt. Kết quả cũ được giữ nguyên. Tập thể dùng bố cục 9–9–8, có kết quả mới/cũ và xuất 4K.

Chi tiết sử dụng và tương thích: [EVENT_FLOW_V7.md](EVENT_FLOW_V7.md).

---

# VCX’s Noel Magic · V6 — Đại sảnh phép màu

[Open V6](https://davidsgreenbook.github.io/noel-magic/?v=6)

Mở trang ở lobby, 26 bảng tên chia hai bên cổng ánh sáng. Chọn tên → chuyển cảnh → sân khấu riêng không có chân dung thô → Enter phát motion dùng chung → reveal ghép mặt và lời chúc → N/L về lobby. Người đã có kết quả vẫn phát đủ motion/reveal với đúng kết quả cũ; chỉ “Quay kết quả mới” mới random thêm. Esc mở điều khiển BTC để nhập danh sách, ảnh, lời chúc, tải ảnh và mở tập thể.

Tập thể dùng ba tầng 9–8–9 cho 26 người, giữ đủ trang phục, neo chân trên mặt bục, bóng tiếp xúc, tên trên viền vàng. Vị trí chưa có kết quả hiện ngôi sao, không tạo người hoặc kết quả giả. Ảnh cá nhân Full HD, tập thể 4K. Bộ nhân vật đang thử vẫn mở Santa và Yêu tinh; sáu bộ cũ chỉ dành cho lịch sử đã lưu.

Danh sách thực tế và dữ liệu cũ được giữ nguyên. Khi chưa nhập đủ người, ô “Khách sinh nhật” chỉ là chỗ dành sẵn và không bấm được. Dữ liệu tên/ảnh mẫu có nhãn riêng. Trên 26 vị trí sẽ có phân trang. Xem [EVENT_FLOW_V6.md](EVENT_FLOW_V6.md).

---

# VCX’s Noel Magic · Event flow V5

[Open event application](https://davidsgreenbook.github.io/noel-magic/?v=5.2)

Luồng đã tích hợp: chọn người → Enter roll → nhân vật ghép mặt và lời chúc → lưu ảnh → N người tiếp theo → bộ sưu tập/ảnh tập thể. Bản pilot mở hai nhân vật Santa và Yêu tinh để duyệt chất lượng cá nhân hóa trước khi mở thêm sáu nhân vật.

V5.2: mọi lượt quay dùng chung đúng video motion dấu “?”; chỉ reveal mới cá nhân hóa. Video là bắt buộc và chờ tiến độ phát thực tế; không thay sang cảnh quay Canvas khi máy bật giảm chuyển động hoặc video chưa tải. Nếu video lỗi, quay về màn chờ để thử lại, không ghi kết quả mới.

V5.1 khôi phục video roll của bản mẫu Hoàng Nam: 3,6 giây ở tốc độ 1,05×, chuyển thẳng sang reveal. Chọn tên chỉ mở màn chờ; Enter luôn phát đủ roll và reveal, kể cả kết quả cũ.

Esc mở bảng BTC; Chuẩn bị để nhập danh sách/ảnh và lời chúc riêng. Enter với người đã có kết quả sẽ trình chiếu lại, không quay thêm. Muốn quay lại, dùng nút riêng và xác nhận. Bộ sưu tập giữ mọi lượt; tập thể dùng lượt mới nhất mỗi người. Dữ liệu cũ và bản sao V1 vẫn đọc được. Ảnh cá nhân xuất Full HD, tập thể xuất 4K.

Xem [EVENT_FLOW_V5.md](EVENT_FLOW_V5.md) để biết phạm vi, tài nguyên, thao tác và kiểm tra. Mẫu duyệt Hoàng Nam riêng vẫn ở [motion-review.html](https://davidsgreenbook.github.io/noel-magic/motion-review.html?v=sole2).

---

# VCX's Noel Magic · V2

Sân khấu sinh nhật tháng 12 cho 26 người, dùng trên laptop và màn hình lớn.

**Bản review:** https://davidsgreenbook.github.io/noel-magic/

## Trải nghiệm V2

- **Chào đón:** chân dung và tên người được chọn trên sân khấu đỏ, tuyết và ánh vàng. Không lộ trước trang phục.
- **Roll 5 giây:** Video H.264 60 fps dựng sẵn chạy 3,6 giây đầu; 1,4 giây cuối nối sang nhân vật đã ghép mặt, hãm ngắn về đúng kết quả. Nếu video chưa tải hoặc không phát được, Canvas chạy thay thế. Kết quả chọn trước, đặt ở index 60, điểm dừng lệch ngẫu nhiên tối đa 38% trong ô trúng. Tick theo ranh giới ô.
- **Reveal 1,5 giây:** nhân vật trúng di chuyển sang bục bên phải; chân dung cùng trang phục phóng lớn mờ bên trái, tên người chơi nổi bật, dải sáng và confetti hai bên. Màn hình giữ nguyên để chụp ảnh.
- **Tập thể:** kết quả mới nhất của mỗi người cùng đứng trên hai tầng tuyết. 26 người chia hai hàng 13, có tên dưới chân, hiệu ứng xuất hiện theo hàng và tải PNG 4K.

Sân khấu ẩn thanh điều hướng và bảng thao tác, chỉ giữ một logo VCX. **Esc** mở bảng BTC; **Enter** roll, **N** người tiếp theo, **G** tập thể, **F** toàn màn hình. Bảng BTC có chọn người, lưu ảnh, âm lượng, bật/tắt âm thanh và phát lại reveal. Nhạc nền, âm roll và tiếng kết quả là âm tổng hợp trong trình duyệt; âm thanh bắt đầu sau thao tác người dùng. Hiệu ứng nhẹ tôn trọng thiết lập giảm chuyển động.

## Chuẩn bị sự kiện

1. Nhấn Esc → **Chuẩn bị**. Nhập tên từng người, dán danh sách hoặc nhập CSV (cột tên đầu tiên).
2. Tải ảnh nhìn thẳng đủ sáng. Kéo, phóng to, xoay để mặt vừa elip; xem trước cả 8 trang phục và **Lưu khuôn mặt**. Tự căn chỉ có trên trình duyệt hỗ trợ FaceDetector; vẫn có căn thủ công.
3. Tắt người chơi mẫu; kiểm tra đủ 26 khuôn mặt thật. Hạn chế lặp dùng hết 8 trang phục rồi mở chu kỳ mới, phân bổ 26 lượt thành 3–4 lần mỗi nhân vật.
4. Xuất bản sao để chuyển sang laptop trình chiếu. Thử âm lượng và toàn màn hình trước sự kiện.

Người chơi mẫu dùng hai chân dung AI hư cấu. Chưa có bộ ảnh 26 nhân sự thật nên cần căn và duyệt các ảnh thật trước sự kiện. Ghép hiện tại là ảnh 2D theo elip có mép mềm trên trang phục kết xuất sẵn; không phải hoán đổi mặt bằng mô hình AI. Chuyển động là các lớp 2.5D, không phải mô hình có xương.

## Dữ liệu

Ảnh, tên và kết quả lưu cục bộ bằng IndexedDB `noel-magic-v1`, không gửi lên máy chủ. Tương thích bản sao V1. Mỗi trình duyệt/địa chỉ có dữ liệu riêng. Repo không chứa ảnh nhân sự thật hoặc bản sao sự kiện. Nhập lại bản sao khi chuyển máy; sao lưu trước khi xóa dữ liệu trình duyệt.

## Mã nguồn và kiểm tra

HTML/CSS/Canvas/JavaScript thuần, không thư viện ngoài. GitHub Pages phục vụ thư mục gốc nhánh main. Mỗi thay đổi mã phải chạy build để tạo bundle có hash, tránh tải lẫn các phiên bản.

```sh
node build.mjs
node --check app.js
node --check stage.js
node checks.mjs
```

Kiểm tra gồm đường cong giảm tốc, đồng bộ tick/vị trí ô, điểm dừng ngẫu nhiên, 26 lượt không lặp trong chu kỳ, hình học toàn thân, bản sao cũ, bố cục tập thể, callback lỗi và RAF bị trì hoãn. Có thời hạn hoàn tất dự phòng, tránh khóa trạng thái roll. Khi đang roll hoặc reveal, không cho chuyển người hoặc ghi lượt thứ hai.

Bản V2 đã kiểm tra trực tiếp trên Chrome: roll → reveal → người tiếp theo, bảng BTC, xem trước mặt, sân khấu 26 người và tải ảnh tập thể 4K. Hiệu năng thực tế và âm lượng cần thử trên laptop/loa trình chiếu.

- `app.js`: dữ liệu, ảnh, căn mặt, chọn kết quả, xuất ảnh và tập thể.
- `stage.js`: sân khấu, animation, các lớp hình, âm nền và confetti.
- `index.html`, `style.css`: giao diện sân khấu và hậu trường.
- `costumes-v2.png`, `stage-crimson.png`, `demo-portraits.png`: tài nguyên V2; xem [ASSETS.md](ASSETS.md).
- `vcx-logo.webp`: logo BTC cung cấp, giữ nguyên nội dung.

## Cập nhật V3

Font Noto Serif Display / Noto Sans nhúng cục bộ với bộ ký tự tiếng Việt và dấu tổ hợp; không phụ thuộc font máy. Chân dung nền dùng mặt nạ elip mềm ở cả bốn cạnh. Màn kết quả thêm quỹ đạo ánh sáng, hạt vàng và dấu nhấn. Giới hạn Canvas tối đa Full HD, đoạn roll nhanh phát video dựng sẵn để giảm tải. `render-roll.cjs` tạo lại video bằng @napi-rs/canvas và ffmpeg (chỉ lúc phát triển). Font theo giấy phép OFL trong `FONT-LICENSE.txt`.

## Motion review Hoàng Nam

[Mở mẫu Hoàng Nam – Ông già Noel](https://davidsgreenbook.github.io/noel-magic/motion-review.html). Enter chạy từ đầu; Esc mở bảng BTC, phát lại, xem ngay kết quả, âm lượng và chế độ nhẹ. Đây là mẫu cố định để duyệt nghệ thuật trước khi nhân rộng, không thực hiện bốc thăm hoặc ghi dữ liệu sự kiện. Xem [MOTION_REVIEW.md](MOTION_REVIEW.md).
