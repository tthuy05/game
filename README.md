# Little Cabin — A Quiet Place in the Woods

[**Chơi Little Cabin trên trình duyệt**](https://tthuy05.github.io/game/)

Một căn nhà gỗ ven hồ, một chú mèo và những ngày không có hạn chót. Bạn có thể câu cá, chăm vườn, đổi đồ trang trí, nghe mưa hoặc chụp ảnh. Game chạy trên trình duyệt hỗ trợ WebGL2 và lưu dữ liệu tại thiết bị.

![Căn nhà lúc hoàng hôn](docs/screenshots/exterior.jpg)

## Chơi

Chọn **Bắt đầu**, đặt tên mèo rồi chọn **Đến căn nhà**. Quay lại để mở cửa. Từ hiên, đi theo đường đất xuống bến. Vườn và kho củi nằm ở hai bên nhà. Phía sau nhà có đường mòn lên đồi. Mỗi ngày trong game kéo dài 24 phút ở tốc độ mặc định.

| Điều khiển | Hành động |
| --- | --- |
| WASD hoặc phím mũi tên, Shift | Đi bộ, đi nhanh |
| Kéo chuột, nút hình chuột | Đổi hướng nhìn, khóa con trỏ |
| E | Dùng vật đang nhìn, thu dây, đứng dậy hoặc chụp khi ở chế độ ảnh |
| I hoặc Tab, J, B | Túi đồ, nhật ký, trang trí gần nhà |
| F, H, Esc | Máy ảnh, ẩn giao diện, trở lại hoặc tạm dừng |

Trên màn hình cảm ứng, kéo bên trái để đi và bên phải để nhìn. Chạm lời nhắc để tương tác. Chạm cảnh để hiện lại giao diện. Menu tạm dừng có đường về hiên, lưu ngay, album, cài đặt và **Phút thảnh thơi**. Thay đổi thời tiết và thời gian trong chế độ này chỉ áp dụng khi đang ngồi thư giãn.

Mở cửa để nhận hạt dâu, ghé bến để lấy hạt thạch thảo. Tưới cây rồi nghỉ qua đêm để xem cây lớn. Câu cá tại bến hoặc cạnh cần câu ở bờ bên kia đường mòn. Đến kho củi mỗi ngày để nhận củi và nguyên liệu pha chế. Khi đã pha xong, ngồi vào ghế để uống.

## Chạy từ mã nguồn

Cần Node.js 24, npm và trình duyệt WebGL2. Dùng một terminal tại thư mục gốc.

```sh
npm ci
npm run dev
```

```sh
npx playwright install chromium
npm run check
npm run test:e2e
npm run preview
```

Bộ kiểm tra gồm TypeScript strict, ESLint, Vitest, build Vite và kiểm tra tài nguyên. Playwright dùng cổng 4173 cho bản build và 5193 cho các bài kiểm tra cần đặt vị trí xuất phát. Trên Linux CI dùng `npx playwright install --with-deps chromium`. Máy có WebGL phần mềm sẽ chậm hơn GPU thật.

Để chụp ảnh hoặc đo hiệu năng, chạy `npm run dev -- --port 5193` rồi chạy `node scripts/visual.mjs` hoặc `node scripts/visual.mjs --bench` ở terminal khác. Dữ liệu mới nằm trong `artifacts/visual`. Để kiểm tra phục hồi dữ liệu trong một hồ sơ trình duyệt riêng, dùng `node scripts/audit.mjs` khi bản preview đang chạy. Lệnh `node scripts/journey.mjs` kiểm tra một lượt chơi qua hai ngày. Kịch bản này dùng chức năng nhập JSON để chuyển vị trí giữa các hoạt động. Lệnh `node scripts/sound.mjs` đo tín hiệu âm thanh khi thay đổi thời tiết và tắt tiếng.

## Lưu dữ liệu và phát hành

Tiến trình, bản dự phòng và ảnh nằm trong IndexedDB. Cài đặt nằm trong localStorage. Dữ liệu tách theo trình duyệt, hồ sơ và origin. Trước khi đổi máy hoặc xóa dữ liệu web, vào **Dữ liệu** để xuất JSON và tải riêng những ảnh muốn giữ. Nếu có xung đột giữa hai tab, xuất tệp ở tab chưa lưu trước khi tải lại. Album giữ tối đa 36 ảnh.

`npm run build` tạo thư mục `dist/` để đưa lên static hosting. Mặc định dùng liên kết tương đối. Có thể đặt `BASE_PATH=/game/` trước khi build nếu chạy ở đường dẫn con. GitHub Pages dùng nguồn GitHub Actions và lấy đường dẫn từ cấu hình Pages. Xem [triển khai](docs/DEPLOYMENT.md) để chạy lại và kiểm tra URL. Không cần máy chủ game, tài khoản, API key hay dịch vụ AI.

Nếu không mở được cảnh, kiểm tra WebGL2 và tính năng tăng tốc đồ họa, sau đó bấm **Thử lại**. Nếu game chậm, chọn **Thấp** hoặc giảm độ phân giải, bóng và phản chiếu. Âm thanh chỉ khởi động sau thao tác đầu tiên. Nếu trình duyệt chặn khóa con trỏ, vẫn có thể kéo chuột để nhìn.

[Kiểm thử](docs/QA_REPORT.md) · [Hiệu năng](docs/PERFORMANCE.md) · [Nguồn tài nguyên](docs/ASSET_LICENSES.md) · [Giấy phép Three.js](public/three-LICENSE.txt)
