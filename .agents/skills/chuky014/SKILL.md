---
name: chuky014
description: >-
  Tự động cập nhật toàn bộ thông tin thiệp cưới mẫu wedding21 (uWedding): tên cô dâu chú rể,
  thông tin nhà trai/nhà gái, lễ cưới, tiệc mời, bản đồ Google Maps (groom/bride),
  QR mừng cưới, ảnh cưới (1-33.jpg), nhạc nền, Google Sheet API (Xác nhận, Lời chúc, Ký tên)
  và chuẩn hóa toàn bộ thẻ Header SEO theo format uWedding.
---

# Quy trình cập nhật thiệp cưới uWedding (Mẫu `wedding21`)

Khi người dùng gửi thông tin khách hàng mới cho bộ thiệp `wedding21`, thực hiện cập nhật đồng bộ theo từng nhóm dưới đây trong `index.html` (và `google-apps-script.gs` nếu có Sheet mới).

---

## 1. Chuẩn hóa Header SEO (`index.html`, vùng `<!-- SEO -->`)

Thay thế theo đúng format uWedding (dùng slug dạng `<chure>-<codau>`, ví dụ `hongnam-phuonglinh`):

- **Favicon / Apple Touch Icon / `og:image` / `twitter:image`**:
  - `https://raw.githubusercontent.com/uwedding/my-images/main/<slug>.jpg`
- **`<title>`, `og:title`, `og:image:alt`, `twitter:title`, `ld+json.name`**:
  - `Kính mời Quý Khách tới dự tiệc cưới cùng <Chú Rể> &amp; <Cô Dâu>`
- **`canonical`, `og:url`, `ld+json.url`**:
  - `https://<slug>.uwedding.online`
- **Các thẻ cố định của uWedding**:
  - `<meta name="author" content="uwedding">`
  - `<meta property="og:site_name" content="uWedding - Thiệp Cưới Online">`
  - `<meta name="twitter:site" content="@uwedding">`
  - `ld+json.organizer`: `{"@type":"Organization","name":"uwedding","url":"https://uwedding.online"}`
- **`USER_DATA.publishTitle` & `USER_DATA.publishThumb`** (trong `window.USER_DATA`):
  - `publishTitle`: `Kính mời {{TenKhach}} tới dự tiệc cưới cùng <Chú Rể> & <Cô Dâu>`

---

## 2. Tên Chú Rể, Cô Dâu & Ngày Cưới

Cập nhật đồng bộ ở tất cả các ID sau:
- **Tên Chú Rể**: `TXT_MO_TEN1`, `TXT_DAU_TEN1`, `TXT_CR_TEN`, `TXT_MOI_TEN1`, `TXT_KY_TEN1`, `TXT_QR1_VAI`
- **Tên Cô Dâu**: `TXT_MO_TEN2`, `TXT_DAU_TEN2`, `TXT_CD_TEN`, `TXT_MOI_TEN2`, `TXT_KY_TEN2`, `TXT_QR2_VAI`
- **Tên ghép cuối thiệp**: `TXT_KET_TEN`
- **Ngày đầu thiệp & Save The Date**:
  - `TXT_DAU_NGAY` (`DD.MM`)
  - `TXT_STD_SO1` (`DD`), `TXT_STD_SO2` (`MM`), `TXT_STD_SO3` (`YYYY`)

---

## 3. Thông tin Nhà Trai / Nhà Gái & Lễ Chính (`SECTION_LE`)

Thiệp hỗ trợ phân nhánh qua URL `?target=bride` (mặc định không có `target` sẽ hiện `.groom`, có `?target=bride` sẽ hiện `.bride` và ẩn `.groom`):

- **Bố mẹ 2 bên**:
  - `TXT_NT_BOME`: `Ông: ...<br>Bà: ...`
  - `TXT_NG_BOME`: `Ông: ...<br>Bà: ...`
- **Tiêu đề lễ (`TXT_LE_TD`)**:
  - `.groom`: `Lễ Thành Hôn` (hoặc theo yêu cầu)
  - `.bride`: `Lễ Vu Quy` (hoặc theo yêu cầu)
- **Ngày tổ chức lễ chính**:
  - `TXT_LE_THU` (vd `Chủ<br>Nhật`), `TXT_LE_SO` (ngày), `TXT_LE_TH` (`Tháng ...`), `TXT_LE_NAM` (`Năm<br>2026`), `TXT_LE_AM` (ngày âm lịch)
- **Giờ, địa điểm & địa chỉ (tách riêng `.groom` / `.bride`)**:
  - `TXT_LE_GIO`: `<p class="ladi-headline groom">Vào lúc ...</p>` và `<p class="ladi-headline bride">Vào lúc ...</p>`
  - `TXT_LE_NOI`: `<p class="ladi-headline groom">...</p>` và `<p class="ladi-headline bride">...</p>`
  - `TXT_LE_DC`: `<p class="ladi-paragraph groom">...</p>` và `<p class="ladi-paragraph bride">...</p>`

---

## 4. Thông tin Ăn Cưới (`SECTION_MOI`) & Bản đồ (`MAP_W21`)

- **Bản đồ (`#MAP_W21`)**: Cập nhật `src` của 2 thẻ `<iframe>` Google Maps embed:
  - `<div class="ladi-html-code groom"><iframe src="..."></iframe></div>`
  - `<div class="ladi-html-code bride"><iframe src="..."></iframe></div>`
- **Thông tin tiệc mời**:
  - `TXT_MOI_GIO`: tách `<p class="ladi-headline groom">...</p>` và `<p class="ladi-headline bride">...</p>`
  - `TXT_MOI_NGAY`: ngày dương lịch (`DD.MM.YYYY`)
  - `TXT_MOI_AM`: ngày âm lịch
  - `TXT_MOI_TAI`: tiêu đề địa điểm (vd `TẠI NHÀ HÀNG` hoặc `TẠI TƯ GIA`)
  - `TXT_MOI_NOI`: tách `.groom` và `.bride`
  - `TXT_MOI_DC`: tách `.groom` và `.bride`

---

## 5. QR Mừng Cưới (`SECTION_QR`)

Logic mặc định hiển thị 1 mã QR (`.w21-qr.mot`): không có `target` hiện QR Chú Rể (`IMG_QR1`), có `?target=bride` hiện QR Cô Dâu (`IMG_QR2`).

- **Chú Rể (`IMG_QR1`)**:
  - Ảnh: `./images/qr1.jpg` (cập nhật cả CSS `<head>`, `USER_DATA.images.IMG_QR1`, `publishedTemplateData.images.IMG_QR1` với `offsetX: 0, offsetY: 0, scale: 1`).
  - Thông tin (`TXT_QR1_TK`): `CTK: ...<br>STK: ...<br>NH: ...`
- **Cô Dâu (`IMG_QR2`)**:
  - Ảnh: `./images/qr2.jpg` (cập nhật cả CSS `<head>`, `USER_DATA.images.IMG_QR2`, `publishedTemplateData.images.IMG_QR2` với `offsetX: 0, offsetY: 0, scale: 1`).
  - Thông tin (`TXT_QR2_TK`): `CTK: ...<br>STK: ...<br>NH: ...`

---

## 6. Ảnh cưới, Slide & Nhạc nền (nếu thay mới)

Luôn cập nhật đồng bộ **cả CSS `<head>`** (mobile + `@media(min-width:768px)`) **và `window.USER_DATA` (`images` + `publishedTemplateData.images`)** với `offsetX: 0, offsetY: 0, scale: 1`:
- `IMG_MO` (`1.jpg`), `IMG_DAU` (`2.jpg`), `IMG_STD1..3` (`3..5.jpg`), `IMG_CR` (`6.jpg`), `IMG_CD` (`7.jpg`), `IMG_DIA` (`8.jpg`)
- `IMG_BD` (`9.jpg`), `IMG_KY_NEN` & `IMG_KY` (`10.jpg`), `IMG_TR1..3` (`11..13.jpg`)
- `IMG_AB1` (`14.jpg`), `IMG_AB2` (`15.jpg`), `IMG_AB4` (`16.jpg`), `IMG_AB3` (`17.jpg`), `IMG_AB5` (`18.jpg`)
- `ALBUM_W21_IMG_0..3` (`19..22.jpg` + `albumsV2.ALBUM_W21.images`), `IMG_XN` (`23.jpg`), `IMG_KET` (`24.jpg`)
- `SLIDE_W21` (`countDown.images`): `./images/25.jpg` → `./images/33.jpg`
- **Nhạc nền**: cập nhật `USER_DATA.musicPlaylist[0].url` và `name` sang file `.mp3` local tương ứng.

---

## 7. Google Sheet API & Apps Script

- **`index.html`**: cập nhật `window.GOOGLE_SHEET_API_URL = "<URL_WEB_APP>"`.
- **`google-apps-script.gs`**: cập nhật `SPREADSHEET_ID = '<ID_GOOGLE_SHEET>'` cho 3 sheet:
  1. `Xác nhận`: `Thời gian`, `Tên khách mời`, `Khách của ai`, `Tham dự`, `Số người`
  2. `Lời chúc`: `Thời gian`, `Tên người gửi`, `Hiển thị`, `Lời chúc`
  3. `Ký tên`: `id`, `user_card`, `pos_x`, `pos_y`, `image_path`

---

## 8. Kiểm tra sau khi sửa

1. Tìm lại trong `index.html` để chắc chắn không còn sót tên cặp đôi cũ hoặc link `27biggroup.com` trong phần SEO.
2. Kiểm tra sự tồn tại của các file ảnh (`1..33.jpg`, `qr1.jpg`, `qr2.jpg`) và file nhạc `.mp3` trong thư mục dự án.
3. Xác nhận `USER_DATA` là JSON hợp lệ và các thẻ `.groom` / `.bride` đóng mở đúng cặp.
