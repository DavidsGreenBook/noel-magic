# V7 — 13 nhân vật, 26 phiên bản outfit

Luồng chính: Đại sảnh → chọn người → cổng tích sáng và mở hai cánh → tiến vào sân khấu riêng → Enter phát nguyên video `roll-fast.mp4` → reveal ghép mặt, tên lớn, lời chúc và confetti → N/L về đại sảnh. Giữ khung 16:9 khi trình chiếu.

## Danh sách và phiên bản

Tại Chuẩn bị, BTC chọn Nam/Nữ cho từng người. Đây là trường phiên bản trang phục, không suy đoán từ tên hoặc ảnh. Danh sách mới có thể thêm nhanh bằng tên rồi khai báo sau; chưa có ảnh hoặc phiên bản sẽ được chuyển về Chuẩn bị trước lượt mới.

CSV hỗ trợ `ho_ten`, `phien_ban_outfit` (nam/nữ hoặc male/female), `anh`. Cột `anh` dùng đối chiếu tên tệp khi tải nhiều ảnh; nếu không có thì đối chiếu tên người như bản trước. CSV chỉ có một cột tên vẫn đọc được. Giá trị phiên bản không hợp lệ bị báo trước khi nhập. Nhập lại cùng tên cập nhật phiên bản/ảnh đối chiếu, không xóa ảnh hoặc kết quả cũ.

Danh sách mẫu khai báo sẵn phiên bản để xem thử. Danh sách thật được giữ nguyên; những người từ bản cũ chưa khai báo cần BTC xác nhận một lần.

## Pool và kết quả

13 kết quả là Ông già Noel, Tuần lộc Rudolph, Thần lùn Noel, Cây thông Noel, Mũ Giáng sinh, Người tuyết, Nơ đỏ món quà, Gấu trắng, Chuông Giáng sinh, Kẹo Giáng sinh, Món quà vàng, Yêu tinh Giáng sinh, Nai Giáng sinh.

Mỗi kết quả có hai ảnh, nhưng dùng chung một vị trí trong pool. Khi đã nhận một nhân vật thì cả bản nam và nữ bị loại khỏi chu kỳ đó. Chu kỳ tự mở lại sau 13 lượt thành công; 26 lượt mới, không reset hoặc quay lại thủ công, tạo đúng hai lần cho mỗi nhân vật. Hình dùng để roll vẫn là video chung đã duyệt, không phụ thuộc số outfit.

Lượt mới lưu `character`, `characterId`, `outfitVersion`, khuôn mặt và lời chúc tại thời điểm quay. Phát lại luôn giữ kết quả/phiên bản đã lưu, không tiêu thêm lượt. Nếu video hoặc tài nguyên lỗi, không ghi kết quả và không tiêu pool. Xóa bộ sưu tập cũng mở lại pool; nút reset chu kỳ riêng giữ lịch sử và yêu cầu xác nhận.

## Tương thích và hình ảnh

Giữ tám mã nhân vật cũ tại vị trí 0–7 để lịch sử/bản sao V1–V6 tiếp tục hiện đúng. Bộ mới dùng vị trí 8–20. Không chuyển ngầm kết quả cũ sang outfit mới. Bản sao mới vẫn giữ format `noel-magic-v1`, nhưng các kết quả mới có thêm mã nhân vật và phiên bản được kiểm tra khi nhập.

26 ảnh WebP được nén từ bộ PNG nam/nữ đã duyệt, có alpha và tọa độ mặt/bàn chân riêng. Dùng contain và điểm chạm bục cho mỗi ảnh; ghost chân dung có mặt nạ mềm. Khung cổng không tạo scroll container, tránh tự cuộn làm cắt mũ/gạc. Ảnh tập thể dùng tầng 9–9–8 khi đủ 26 người; vị trí chưa quay hiện sao, không tạo kết quả giả.

Ảnh nhân sự, phiên bản, kết quả và bản sao vẫn chỉ xử lý/lưu ở trình duyệt, không đưa vào repository hoặc máy chủ. Trước sự kiện: nhập danh sách và ảnh, căn từng mặt, kiểm tra Nam/Nữ, xuất bản sao, thử loa và màn chiếu trên laptop thực tế.

## Kiểm tra phát hành

`node build.mjs` tạo một bundle có hash từ `outfits.js`, `event-outfits.js`, `app.js`, `portal.js`, `stage.js`; CSS có cache key riêng.

`node checks.mjs` kiểm tra 26 lượt/13-slot cycles, 26 đường dẫn hình thật, migration dữ liệu cũ, CSV có tiếng Việt, khóa lượt trùng, lỗi/stall của video, phát lại không đổi phiên bản, backup mới/cũ, hình học và điểm chân trên bục cho cả 26 mẫu, portal camera, tập thể và bundle nguyên vẹn.
