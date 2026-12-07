# Hoàng Nam / Santa — cinematic motion prototype

Ngày 07/12/2026. Mẫu review cố định một nhân vật, chuẩn 1920×1080, tự thu/phóng giữ tỉ lệ 16:9. Tách khỏi app sự kiện; không sửa hay ghi IndexedDB.

## Timeline
- 0–3,6 s: video roll chung, tick tổng hợp.
- 3,6–5,8 s: ánh sáng mở cảnh, nhân vật tiến/phóng nhẹ về bục, chân dung nền hiện, tên vàng cỡ 156 px xuất hiện theo lớp.
- Sáu mốc pháo giấy/pháo sáng tính từ reveal: 0,25 / 0,85 / 1,5 / 2,3 / 3,1 / 4,2 s; tối đa 1.100 hạt. Mốc cuối kết thúc khoảng 7,8 giây từ Enter; tiếp tục giữ sân khấu.
- Sau đó duy trì quỹ đạo ánh sáng, tuyết, chuyển động lớp rất nhẹ. Tay chân giữ dáng, không có hoạt hình xương hoặc giả lập biểu cảm.

## Thao tác và QA
Enter để chạy; Esc mở/đóng điều khiển. Có phát lại, xem ngay reveal, bật/tắt âm, âm lượng, chế độ nhẹ và toàn màn hình. Đợi ảnh/font tải đủ mới cho chạy. Đổi lượt mẫu hủy các mốc cũ bằng runId. Giới hạn số hạt, xóa hạt hết tuổi, dừng vòng vẽ khi ẩn tab. Chế độ giảm chuyển động bỏ flash/animation và giảm hạt.

Đã thử Chrome: tải ảnh/font, Enter → roll → reveal, bảng BTC, không có lỗi JavaScript ứng dụng trong lượt kiểm tra. Cần duyệt bằng mắt và nghe trên laptop/loa trình chiếu trước khi nhân rộng.

## Tài nguyên và chỉ dẫn tạo hình
`santa-hoang-nam-v4.png` được tạo bằng công cụ tạo ảnh tích hợp, từ ảnh tham chiếu người dùng cung cấp. Không có ảnh nhân sự mới được nhập. Đây là hình minh họa cá nhân hóa theo reference, cần duyệt độ giống trước khi dùng thực tế.

Prompt 1: isolate/recreate only the smiling full-body Santa on the right of the reference, preserve face, happy smile, thumbs-up, velvet suit, white beard, complete hat/pompom, gift sack and both boots; genuine transparent background; transparent padding; no letters, scenery, platform, other people or shadows; warm cinematic lighting.

Prompt 2: preserve subject exactly and remove all surrounding haze, glow, rays and fog, leave transparent pixels outside the silhouette; retain full clothes and accessories without cropping.

Ảnh RGBA được sao chép nguyên tệp vào repo; không sửa bằng script. CSS object-fit contain giữ toàn ảnh; chân dung nền có mặt nạ elip mờ bốn cạnh. Các tài nguyên cũ stage-crimson.png, roll-fast.mp4, VCX logo và font Noto được dùng lại theo ASSETS.md / FONT-LICENSE.txt.

## Correction: contact and lettering
The Santa source is 1024×1536. Sole anchor (454,1489) maps to podium top (1355,891) at display height 900. characterPlacement calculates image origin and transform pivot from those coordinates, so transparent padding does not move the standing point. Future costumes need their own source dimensions and sole anchor, with the same podium landing point. The steady state no longer translates the feet up and down. Two soft contact shadows sit on the top surface. Full-body visible silhouette stays within the stage.

Removed bitmap VCX logo from this review, set the entire wordmark in italic serif, and brightened the name and supporting text to ivory/light gold. Main event application is unaffected.
