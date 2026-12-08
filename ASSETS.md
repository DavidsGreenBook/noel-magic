# Tài nguyên hình ảnh V2

Tạo ngày 07/12/2026 bằng công cụ tạo ảnh. Không sinh ảnh hoặc gọi API trong lúc roll. Các PNG được dùng trực tiếp, không xử lý sửa hình qua script; Canvas của ứng dụng đảm nhiệm ghép mặt và trình bày.

| Tệp | Vai trò | Phương pháp |
| --- | --- | --- |
| `costumes-v2.png` | 8 trang phục toàn thân, atlas 4×2 nền trong suốt | Tạo mới; neo khuôn mặt riêng cho từng ô |
| `stage-crimson.png` | Sân khấu đỏ với sàn tuyết và bục vàng bên phải | Tạo mới, 16:9 |
| `demo-portraits.png` | Hai người lớn Việt Nam hư cấu để thử | Tạo mới; ứng dụng cắt hai chân dung và mặt elip |
| `vcx-logo.webp` | Logo Viettel Customer Service | Do người dùng cung cấp |

## Nội dung chỉ dẫn tạo ảnh

**Trang phục:** eight premium semi-realistic adult Christmas costume sprites in an evenly spaced four-column two-row atlas, transparent background, full body including shoes, consistent warm studio light, realistic fabric and embroidery, not chibi. Row one Santa Claus, Christmas elf, reindeer costume, snowman costume; row two Snow Queen, gingerbread costume, Christmas fairy, nutcracker. Pale blank oval face areas, no text, no logos, no scenery, no ground shadow, no cropped limbs.

**Sân khấu:** cinematic Christmas stage background, landscape 16:9, rich crimson and burgundy, open space for character showcase and typography, soft snow-covered trees only at the extreme sides, snow floor in the lower 18 percent, a low circular snowy podium with gold trim centered around 72 percent horizontally and 84 percent vertically, subtle warm golden rays and particles from upper right, no people, no text, no logos.

**Chân dung thử:** two side-by-side square studio photographs of fictional Vietnamese adults, one smiling man and one smiling woman, front facing, head and shoulders, simple burgundy clothing and background, soft natural light, normal adult proportions, no Christmas hats or costumes, no text, no resemblance to any named real person.

## V3 video và font
`roll-fast.mp4`: video H.264 1280×720 / 60 fps, dựng từ các trang phục sẵn có bằng `render-roll.cjs`; các mặt dấu hỏi là hiệu ứng bí mật dùng chung, không phải kết quả. Đoạn cuối và reveal mới ghép mặt người chơi. Font Noto Serif Display Bold/Italic và Noto Sans được nhúng thành WOFF, giữ Latin, Vietnamese và combining marks; giấy phép kèm `FONT-LICENSE.txt`.

## V6 lobby
`lobby-hall-v6.png`: original generated crimson Christmas ballroom background with a central gilded portal and empty side walls; no text or people. All participant names are rendered by the app. Created with the built-in image generation tool for this project.


## V7 paired outfits

`outfits/` contains 26 optimized WebP derivatives of the 13 male/female PNG pairs generated for the event. The head accessories follow the user-provided purchased-product references; full-body clothing is imaginative, not a representation of purchased full costumes. Original PNGs and prompts were delivered in the paired-outfit review archive. `outfits.js` keeps separate face ellipses, visible bounds and sole anchors for each version. Images are loaded when needed and the original mystery roll movie is unchanged. No participant photos are included.
