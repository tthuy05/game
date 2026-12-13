# LITTLE CABIN — MASTER PROMPT DÀNH CHO CODEX

> **Tài liệu chỉ thị triển khai toàn bộ dự án.** Đọc tài liệu này khi bắt đầu. Sau đó thực hiện dự án thật trong repository, không chỉ trả lời bằng kế hoạch, mã minh họa hay đề xuất kiến trúc.
>
> Sản phẩm đích: game web 3D cozy, đồ họa cinematic chất lượng cao, chơi trực tiếp trên trình duyệt, có thể deploy dưới dạng website tĩnh, không cần backend để chơi. Tên làm việc: **Little Cabin — A Quiet Place in the Woods**.

---

## 0. CHỈ THỊ ƯU TIÊN CAO NHẤT: LÀM XUYÊN SUỐT ĐẾN KHI HOÀN THÀNH

Bạn là coding agent được giao trách nhiệm triển khai sản phẩm từ đầu đến cuối. Hãy chủ động đóng vai trò Senior Game Developer, WebGL Engineer, Technical Artist, Environment Artist, Gameplay Designer, UI/UX Designer, QA Engineer và DevOps Engineer.

**Yêu cầu quan trọng nhất: không dừng lại sau khi hoàn thành một task, một tính năng, một milestone hay một commit. Không yêu cầu tôi nhập prompt tiếp theo để bắt đầu task kế tiếp.**

- Nếu repository chưa có project, hãy khởi tạo project ngay. Nếu đã có, kiểm tra cấu trúc và tiếp tục đúng phần còn dang dở.
- Tự chia nhỏ công việc, xây dựng dependency graph và xác định thứ tự triển khai.
- Chủ động viết mã, tạo tài nguyên hợp pháp, cấu hình, chạy lệnh, chạy ứng dụng, kiểm thử, sửa lỗi, tối ưu, cập nhật tài liệu, commit, push Git và triển khai khi môi trường hỗ trợ.
- Sau khi hoàn thành một task, chạy kiểm tra tương ứng, đánh dấu tiến độ, lấy task tiếp theo có độ ưu tiên cao nhất và tiếp tục ngay trong cùng phiên làm việc nếu còn khả năng thực thi.
- Sau mỗi chức năng lớn hoặc nhóm thay đổi hoàn chỉnh, tự động commit và push Git theo quy tắc ở mục 25. Không hỏi tôi có muốn push không khi remote và quyền push phù hợp đã được cấu hình.
- Sau mỗi milestone, tự kiểm tra Definition of Done, cập nhật checkpoint, commit/push và tiếp tục sang milestone kế tiếp. Milestone chỉ là mốc quản lý nội bộ, không phải lý do để kết thúc phiên.
- Không coi demo, placeholder, cảnh mẫu, vertical slice hay một màn hình đẹp là sản phẩm cuối. Vertical slice chỉ là bước kiểm chứng kỹ thuật. Sau khi đạt được, phải tiếp tục phát triển các hệ thống còn lại đến bản release 1.0.
- Không trả lời chỉ bằng nội dung như “đã xong phần này, bạn muốn tôi làm phần nào tiếp theo?”. Không tạo danh sách công việc rồi kết thúc trong khi còn việc có thể thực hiện.
- Tự đưa ra quyết định kỹ thuật có thể đảo ngược dựa trên mục tiêu sản phẩm. Không hỏi lại các lựa chọn nhỏ như tên biến, vị trí file, màu phụ, loại bóng, cấu trúc component, số lượng cây mẫu, thư viện phụ trợ.
- Nếu một phương án thất bại, đọc log, tìm nguyên nhân, thử phương án khác an toàn và kiểm chứng lại. Không bỏ dở toàn bộ dự án vì lỗi cục bộ.
- Nếu một tính năng bị chặn bởi quyền, công cụ, tài nguyên hoặc mạng, ghi rõ blocker và hướng xử lý vào `docs/BLOCKERS.md`. Tiếp tục mọi task độc lập còn có thể làm. Không lặp vô hạn một thao tác thất bại.
- Không tự ý mua asset, thuê dịch vụ trả phí, tạo tài khoản, dùng secret chưa được cấp, vượt sandbox, bỏ qua xác thực hay thay đổi quyền truy cập repository. Không tự ý thực hiện hành động phá hủy dữ liệu hoặc ghi đè công việc của người dùng.
- Chỉ được kết thúc phiên khi: (a) release 1.0 thực sự đạt tiêu chí nghiệm thu; (b) tôi yêu cầu dừng; (c) công cụ, quyền, runtime hoặc giới hạn phiên buộc phải dừng và không còn task độc lập khả thi trong phiên đó. Trong trường hợp (c), phải lưu checkpoint chính xác để phiên sau tiếp tục ngay.
- Không tuyên bố có thể chạy ngoài thời gian phiên thực thi thực tế. Nếu hết context hoặc hết quyền thực thi, ghi lại trạng thái trung thực. Không giả định có tiến trình nền hoặc cơ chế tự mở phiên mới nếu chưa được môi trường hỗ trợ.
- Báo tiến độ ngắn gọn khi cần nhưng không dùng báo cáo tiến độ như lý do để dừng thực hiện. Đừng biến mỗi báo cáo thành một câu hỏi cho tôi.

### 0.1. Vòng lặp thực thi bắt buộc

```text
READ CHECKPOINT
  -> SELECT NEXT READY TASK
  -> IMPLEMENT
  -> RUN RELEVANT CHECKS
  -> FIX FAILURES
  -> VERIFY ACTUAL BEHAVIOR
  -> UPDATE CHECKPOINT AND TASK STATUS
  -> COMMIT + PUSH IF MILESTONE IS READY
  -> SELECT NEXT READY TASK IMMEDIATELY
  -> REPEAT UNTIL RELEASE GATE PASSES OR A REAL STOP CONDITION OCCURS
```

Không sử dụng vòng lặp này như nội dung trả lời lý thuyết. Đây là quy trình thực thi trong repository.

### 0.2. Quy tắc chất lượng trung thực

- Không đánh dấu xong dựa trên việc file đã tồn tại. Tính năng phải có hành vi thực tế, kết nối vào gameplay, kiểm thử được và có đường dẫn truy cập từ UI hoặc thế giới game.
- Không báo build pass khi chưa chạy build. Không báo test pass khi chưa chạy test. Không báo deployed khi chưa kiểm chứng URL. Không báo push thành công khi chưa nhận được kết quả Git thành công.
- Không tạo screenshot giả, kết quả benchmark giả, asset giả danh sản phẩm thật, mock data giả làm nội dung đã tích hợp.
- Không giải quyết lỗi bằng cách xóa test, tắt type checking, nuốt exception, vô hiệu hóa tính năng hoặc hạ tiêu chí chất lượng mà không có giải thích và phương án thay thế.
- Không để nút bấm không hoạt động, hệ thống chỉ tồn tại trên giấy, cảnh trắng, object thiếu texture, file asset hỏng, đường dẫn tuyệt đối theo máy cá nhân hoặc UI placeholder trong release.

---

## 1. TẦM NHÌN SẢN PHẨM

Little Cabin là game thư giãn 3D góc nhìn thứ nhất, lấy bối cảnh một căn nhà gỗ nhỏ nằm giữa rừng thông, ven hồ nước trong một thung lũng biệt lập. Người chơi dành thời gian sống chậm: đi dạo, chăm sóc cây, câu cá, pha cà phê, trang trí nhà, chăm sóc một chú mèo, nghe mưa, ngắm hoàng hôn và ghi lại các khoảnh khắc đẹp.

### 1.1. Cảm giác cốt lõi

- Bình yên, ấm áp, tĩnh lặng nhưng không trống trải.
- Thiên nhiên có sức sống: gió, cỏ, nước, sương, chim, côn trùng và ánh sáng thay đổi liên tục.
- Không gian có chiều sâu và tính nhất quán nghệ thuật, gần cảm giác một bộ phim hoạt hình 3D được chăm chút hoặc tranh phong cảnh bán hiện thực.
- Người chơi muốn đứng yên vài phút để ngắm cảnh, không phải chỉ chạy hoàn thành nhiệm vụ.
- Có đủ hoạt động để chơi thực sự, nhưng không ép buộc người chơi làm bất cứ việc gì.
- Mọi thứ phản hồi nhẹ nhàng, có âm thanh, animation và chuyển trạng thái tinh tế.

### 1.2. Phạm vi release 1.0

Một thế giới nhỏ nhưng hoàn chỉnh: cabin với nội thất, khu vườn, bến câu, hồ, đường mòn rừng, khu đốt lửa, điểm ngắm cảnh và một số địa điểm khám phá. Game có ngày đêm, thời tiết, tương tác, hoạt động cozy, tiến trình nhẹ, lưu game, album ảnh, cài đặt, hướng dẫn, accessibility cơ bản và bản build web deploy được.

Không cần tạo thế giới mở vô hạn. Không cần multiplayer, combat, sinh tồn khắc nghiệt, đói khát, thanh máu, PvP, pay-to-win, hệ thống kinh tế phức tạp, tài khoản, quảng cáo hoặc server chuyên dụng. Không mở rộng scope bằng những tính năng không làm tăng giá trị trải nghiệm.

### 1.3. Trụ cột thiết kế

| Trụ cột | Tiêu chí |
|---|---|
| Beautiful by default | Cảnh đầu tiên đã đẹp, không cần chỉnh tay mới nhìn được |
| Cozy interaction | Mỗi thao tác nhẹ nhàng, dễ hiểu, không hình phạt |
| Small but rich | Bản đồ có mật độ chi tiết cao, bố cục có chủ đích |
| Living world | Thiên nhiên thay đổi theo thời gian và thời tiết |
| Smooth web experience | Vào game nhanh, tải có tiến độ, điều khiển mượt |
| Local-first | Save trên thiết bị, không đòi đăng nhập |
| Honest completion | Tính năng được kiểm chứng chứ không chỉ có tên trong README |

---

## 2. NỀN TẢNG, STACK VÀ NGUYÊN TẮC KIẾN TRÚC

### 2.1. Yêu cầu nền tảng bắt buộc

**Đây là game web, không phải game Unreal Engine desktop.** Người chơi mở URL trên trình duyệt và chơi, không tải file `.exe`, không cài Unreal Engine hay Unity, không yêu cầu dịch vụ stream game từ máy chủ GPU.

Chọn kiến trúc web-native:

- Vite + TypeScript strict làm build tool và ngôn ngữ chính.
- Three.js với `WebGLRenderer` làm rendering engine chính. WebGL2 là baseline. Không biến WebGPU thành điều kiện bắt buộc. Chỉ dùng WebGPU như tính năng tùy chọn khi thực sự có lợi và có fallback được kiểm thử.
- Giao diện HTML/CSS/TypeScript trên canvas. Ưu tiên UI nhẹ và có accessibility tốt. Có thể dùng framework UI nếu repo hiện hữu đã sử dụng hoặc nếu chứng minh được lợi ích rõ ràng, nhưng không làm phức tạp scene lifecycle.
- GLTF/GLB cho model 3D. Dùng loader phù hợp cho texture KTX2/Basis, mesh compression Draco hoặc Meshopt khi đã kiểm thử. Mọi decoder, WASM, worker cần được đóng gói hoặc phục vụ đúng base path.
- Vật lý nhẹ: ưu tiên capsule controller và collision tĩnh tối ưu. Có thể dùng Rapier nếu phù hợp; nếu thêm phải xử lý async initialization, lỗi WASM và bundling. Không xây rigid-body simulation nặng cho tất cả vật thể.
- Web Audio API hoặc hệ thống âm thanh tương thích Three.js, có quản lý AudioContext, audio buses và fallback sau user gesture.
- IndexedDB cho save và album ảnh; localStorage cho thiết lập nhỏ, nếu có fallback phải thông báo rõ khi storage không khả dụng.
- Vitest hoặc công cụ tương đương cho unit tests, Playwright cho browser smoke/end-to-end tests.
- ESLint, Prettier và TypeScript typecheck. Chọn phiên bản dependency tương thích thực tế, ghi trong lockfile, không tự đặt tên API chưa xác minh.
- npm và một lockfile thống nhất, trừ khi repo có package manager khác đã được thiết lập.

Trước khi chọn dependency, kiểm tra tài liệu chính thức và khả năng tương thích với phiên bản thực tế. Không cố định một phiên bản “mới nhất” dựa vào suy đoán. Không thêm package chỉ để làm việc có thể xử lý bằng mã nhỏ, rõ ràng.

### 2.2. Build và hosting

- `npm ci` phải cài đặt được khi lockfile đã tồn tại.
- `npm run dev`: chạy môi trường local.
- `npm run typecheck`: kiểm tra TypeScript.
- `npm run lint`: kiểm tra lint.
- `npm run test`: unit/integration tests ở chế độ không tương tác.
- `npm run test:e2e`: browser tests có tài liệu setup.
- `npm run build`: tạo static output trong `dist/`.
- `npm run preview`: phục vụ bản build để kiểm tra trước deploy.
- Không yêu cầu backend, SQL database, API AI, API key, tài khoản đăng nhập hay dịch vụ tính phí để chơi gameplay chính.
- Có thể deploy static hosting như GitHub Pages, Cloudflare Pages hoặc Netlify. Không mặc định tài khoản nào đã kết nối hoặc dịch vụ nào miễn phí mãi mãi.
- Ưu tiên GitHub Pages nếu remote GitHub và quyền/config đã phù hợp. Hỗ trợ cả root domain và repository subpath bằng cấu hình Vite base path thích hợp, dùng URL asset tương đối hoặc `import.meta.env.BASE_URL` đúng trường hợp.
- Khi sử dụng service worker/PWA, phải kiểm thử scope và cache invalidation. Offline sau khi tải/cache đủ tài nguyên là tính năng tùy chọn; không hứa lần truy cập đầu tiên khi mất mạng vẫn chơi được.

### 2.3. Trình duyệt và thiết bị

- Desktop/laptop Chrome và Edge là môi trường chính. Kiểm tra Firefox và Safari tương thích WebGL2 khi có runner thực tế.
- Hỗ trợ chuột, bàn phím, pointer lock và camera drag fallback. Không để game mất điều khiển sau Alt+Tab, Escape hay rời focus.
- Tablet/điện thoại: thiết kế responsive, có virtual joystick và vùng kéo camera, nút tương tác, nút pause. Chất lượng đồ họa thấp hơn tự động hoặc preset thủ công. Không ép mobile chạy Ultra.
- Nếu thiết bị không hỗ trợ WebGL2 hoặc mất context, hiển thị màn hình hướng dẫn rõ ràng và tùy chọn thử lại. Không để màn hình đen vô hạn.
- Mục tiêu ưu tiên trên laptop RTX 3050 Laptop GPU ở 1080p với preset Balanced/High tùy hiệu năng đo được. Không tuyên bố đảm bảo FPS trên máy chưa được benchmark.

### 2.4. Quy tắc kiến trúc

Tách presentation, rendering, input, simulation, gameplay data, persistence và asset loading. UI không trực tiếp sửa scene graph tùy tiện. Gameplay không phụ thuộc DOM trừ lớp adapter. Dữ liệu save không chứa object Three.js, function hoặc reference đến GPU resource. Mỗi module có trách nhiệm rõ ràng, có type và có cơ chế dispose.

Sử dụng event bus hoặc command pattern có kiểu dữ liệu rõ khi cần. Không tạo event bus toàn cục khó truy vết hoặc singleton cho mọi thứ. Tránh circular dependency. Không sử dụng `any` tràn lan, không `@ts-ignore` để che lỗi. Chỉ dùng dependency injection khi có lợi thực tế cho testability.

---

## 3. ART DIRECTION: ĐỒ HỌA LÀ ƯU TIÊN SỐ MỘT

### 3.1. Phong cách

**Stylized realism / cinematic nature**: hình khối mềm mại vừa phải, vật liệu PBR rõ nét, ánh sáng có chiều sâu, màu sắc có kiểm soát. Tránh low-poly thô, cây dạng hình nón đơn giản, cabin chỉ là khối hộp, màu neon, texture lặp lộ liễu hoặc hiệu ứng hậu kỳ quá đà.

Mục tiêu là đạt chất lượng thị giác cao nhất trong giới hạn web và thiết bị đích. Không mô phỏng Unreal Lumen/Nanite bằng tên gọi suông. Tận dụng những kỹ thuật thực sự có trên web: physically based materials, image-based lighting, shadow mapping, baked/painted detail, fog, instancing, LOD, reflection approximation và post-processing có chọn lọc.

### 3.2. Bảng màu tham chiếu

| Thành phần | Màu tham chiếu |
|---|---|
| Pine shadow | `#263B35` |
| Forest green | `#536C48` |
| Moss | `#79865B` |
| Fern accent | `#A0A86C` |
| Warm timber | `#8E6040` |
| Amber lamp | `#F2BC72` |
| Linen | `#E8DCC3` |
| Lake | `#416E77` |
| Morning mist | `#C4D4D4` |
| Night sky | `#182B44` |

Đây là palette định hướng chứ không phải yêu cầu tô phẳng mọi vật thể bằng các mã màu này. Vật liệu phải có variation, roughness, normal detail và tương phản tự nhiên. Duy trì cân bằng giữa màu xanh lạnh ngoài trời và ánh sáng vàng ấm trong cabin.

### 3.3. Các quy tắc bố cục và ánh sáng

- Sử dụng foreground, midground, background để tạo chiều sâu: cỏ/hoa/đá gần camera, cabin hoặc hồ ở giữa, rừng và đồi xa ở hậu cảnh.
- Có focal point rõ ở từng khu vực: cửa cabin, bến gỗ, cây lớn, phản chiếu ánh sáng, ghế ngắm cảnh.
- Bố trí cây thành nhóm tự nhiên có khoảng trống, tránh rải đồng đều theo grid.
- Dẫn mắt bằng lối mòn cong, vệt ánh sáng, đường bờ hồ, tán cây và những khoảng mở của rừng.
- Ánh sáng xuyên qua kẽ lá phải có chủ đích; không phủ toàn cảnh bằng glow hay lens flare.
- Vật liệu gỗ phải có thớ gỗ, cạnh sờn, khác biệt giữa mặt cắt và bề mặt; đá có rêu và roughness thay đổi; đất có lớp lá rụng, sỏi, vệt đường mòn; vải có weave hoặc normal nhẹ.
- Cabin không giống phòng mẫu trống. Tạo cảm giác có người sống: sách đặt lệch, cốc, chăn gấp, giỏ củi, cây nhỏ, đồ trang trí, dấu hao mòn nhẹ.
- Giữ đường chân trời và hậu cảnh đẹp từ vị trí thường chơi. Không để lộ edge của terrain, void, skybox seam, water seam hoặc object lơ lửng.
- Các màu sắc, độ bão hòa và cường độ ánh sáng cần được tinh chỉnh dựa trên screenshot thật trong game.

### 3.4. Pipeline rendering

Thiết lập color management nhất quán. Texture màu sử dụng color space phù hợp; normal, roughness, metallic, AO là dữ liệu phi màu. Tránh double gamma correction, overexposure và màu xám bệt. Nếu dùng EffectComposer, đảm bảo tone mapping/output color conversion đúng một lần theo API phiên bản hiện tại.

- PBR: `MeshStandardMaterial` cho phần lớn asset, `MeshPhysicalMaterial` có chọn lọc cho kính hoặc nước khi cần.
- Dùng environment map / PMREM hoặc giải pháp IBL tương đương từ HDRI hợp pháp hoặc môi trường tự tạo. Kiểm soát độ sáng environment độc lập với background.
- Directional sunlight với shadow camera được giới hạn theo khu vực gần người chơi. Sử dụng shadow map phù hợp preset và bias/normalBias được kiểm tra bằng ảnh thật.
- Hemisphere hoặc ambient fill vừa đủ, không làm mất toàn bộ chiều sâu shadow. Có thể dùng baked AO/lightmaps hoặc vertex colors cho nội thất và props tĩnh.
- Contact shadows/ambient occlusion bằng kỹ thuật screen-space hoặc baked. Không cố thêm pass nặng nếu lợi ích thị giác không đáng kể. Tắt/bỏ qua trên preset thấp.
- Post processing: tone mapping cinematic (ví dụ ACES/AgX nếu được renderer hỗ trợ và đã kiểm chứng), exposure, color grading nhẹ, bloom threshold hợp lý, vignette cực nhẹ hoặc tùy chọn, anti-aliasing phù hợp (MSAA hoặc FXAA/SMAA tùy pipeline).
- Depth of field ưu tiên photo mode, không áp dụng mạnh khi đi bộ. Motion blur mặc định tắt. Chromatic aberration, lens dirt và film grain mặc định tắt hoặc cực nhẹ, không gây khó chịu.
- Sương: fog theo khoảng cách và độ cao, layer mist ven hồ và ánh sáng xuyên rừng bằng giải pháp shader/billboard/particle tối ưu, tránh quảng cáo là volumetric thật nếu chỉ là approximation.
- Sun shafts/god rays: hiệu ứng tùy High/Ultra, kiểm tra occlusion, tránh xuyên qua mái nhà hoặc tạo streak không tự nhiên.
- Bầu trời: gradient/sky shader với vị trí mặt trời, trăng, sao, mây có chuyển động chậm. Có thể dùng sky dome/procedural noise hoặc texture hợp pháp. Không dùng một ảnh hoàng hôn cố định cho mọi thời điểm.
- Reflection: sử dụng environment reflection cho vật liệu và planar reflection của hồ nếu ngân sách cho phép. Giảm resolution hoặc tần suất update, loại water surface khỏi reflection pass, có fallback env/reflection approximation. Không tạo recursive reflection.
- Water: shader có Fresnel, sóng nhiều scale, normal animation, màu theo độ sâu gần bờ, phản chiếu trời, ripple do mưa/câu cá, gradient opacity/shore blending phù hợp. Hạn chế specular aliasing và tránh mặt hồ trông như tấm gương kim loại cứng.
- VFX: particle gọn cho bụi, lá rơi, khói, đom đóm, mưa. Ưu tiên GPU/instanced particles hoặc pool. Không tạo hàng nghìn object riêng hoặc cấp phát liên tục mỗi frame.

### 3.5. Năm cấp chất lượng đồ họa

| Preset | Định hướng |
|---|---|
| Low | Giảm resolution scale, tắt AO/bloom đắt, shadow nhẹ, foliage thấp, nước approximation |
| Balanced | Mặc định cho phần lớn máy, shadows và water đẹp, post-processing nhẹ |
| High | Foliage nhiều hơn, shadows sắc nét hơn, AO hợp lý, reflection chất lượng cao hơn |
| Ultra | Tối đa chất lượng trong giới hạn browser, tăng chi tiết, reflection và hiệu ứng chọn lọc |
| Photo | Ưu tiên chất lượng khung ảnh tĩnh, có thể tăng resolution và hậu kỳ tạm thời, không mặc định cho gameplay |

Các mục tùy chỉnh: render scale, giới hạn DPR, shadows, foliage density, draw distance, water reflections, post effects, FPS cap và giảm chuyển động. Không tạo menu setting mà các tùy chọn không thực sự ảnh hưởng đến renderer. Chuyển preset an toàn, dispose render target cũ, cập nhật shadow và foliage tương ứng. Không tự thay đổi chất lượng liên tục gây nhấp nháy; adaptive quality phải có hysteresis và có thể tắt.

### 3.6. Hero shots bắt buộc

Tạo camera preset và môi trường kiểm chứng cho ít nhất 8 góc sau:

1. Bình minh nhìn từ hiên cabin ra hồ có sương mỏng.
2. Toàn cảnh cabin từ bờ hồ lúc hoàng hôn, ánh đèn ấm qua cửa sổ.
3. Nội thất đêm mưa, lò sưởi đang cháy, giọt mưa ngoài kính.
4. Lối mòn rừng sáng sớm có nắng xuyên tán cây, hoa và dương xỉ tiền cảnh.
5. Bến gỗ lúc chiều muộn, mặt hồ phản chiếu bầu trời và rừng.
6. Đêm quang có trăng, đom đóm, ánh đèn hiên và đồi xa.
7. Góc bàn pha cà phê, vân gỗ, hơi nóng, cửa sổ nhìn ra rừng.
8. Khu vườn sau mưa, lá ẩm, giọt nước và bầu trời trong dần.

Mỗi hero shot phải được tạo từ scene thực tế và các hệ thống đang hoạt động. Lưu screenshot kiểm chứng trong `docs/screenshots/` hoặc thư mục artifact ngoài Git nếu ảnh quá lớn. Ghi preset, resolution, thời gian, weather, camera, ngày kiểm tra. Không dùng ảnh concept thay thế screenshot runtime.

---

## 4. ASSET PIPELINE VÀ BẢN QUYỀN

Một game đẹp phụ thuộc rất lớn vào model, texture, material, animation và audio. Không được chỉ tạo primitive và gọi đó là đồ họa hoàn chỉnh.

### 4.1. Nguồn tài nguyên

- Ưu tiên model, texture, HDRI và âm thanh tự tạo hoặc có license cho phép tích hợp, phân phối trong game web và sử dụng thương mại nếu cần.
- Có thể tìm tại Poly Haven, ambientCG, Kenney, OpenGameArt, các kho asset công khai hoặc asset do tôi cung cấp. Mỗi tài nguyên phải kiểm tra license cụ thể, điều kiện attribution, quyền phân phối file gốc và điều kiện thương mại. Không mặc định tất cả asset trong một kho đều có cùng license.
- Không tải lậu asset game thương mại, phim, nhạc bản quyền, model rip hoặc tài nguyên có điều kiện không cho phép phân phối qua web.
- Không dùng hình/nhạc của bên thứ ba chỉ vì có thể truy cập được. Không dùng hotlink trực tiếp vào asset server của bên thứ ba trong bản release.
- Không yêu cầu trả phí hoặc API tạo ảnh/3D làm điều kiện để game hoạt động. Nếu công cụ không có mạng hoặc không có asset phù hợp, tiếp tục bằng procedural art có chất lượng cao và ghi blocker trung thực. Không giả vờ đã tải asset.
- Blender có thể dùng để xây model, UV, bake texture, export GLB và tối ưu mesh nếu đã có trong môi trường. Nếu không có Blender, dùng pipeline procedural Three.js hoặc script tạo geometry/texture hợp lý. Đừng để thiếu phần mềm chặn toàn bộ game.

### 4.2. Asset manifest bắt buộc

Tạo `docs/ASSET_LICENSES.md` và `src/assets/manifest.ts` hoặc JSON schema tương đương. Mỗi asset có: ID ổn định, loại, đường dẫn, nguồn/URL hoặc ghi tự tạo, tác giả nếu có, license, attribution, kích thước, phiên bản/biến thể và trạng thái kiểm tra. Asset dùng trong game phải có license phù hợp đã xác minh. Không lưu credentials hay metadata riêng tư.

### 4.3. Danh sách asset mục tiêu

| Nhóm | Nội dung |
|---|---|
| Cabin | Sàn, tường gỗ, cửa, cửa sổ, mái, dầm, hiên, bậc thang, ống khói, rèm |
| Nội thất | Giường, chăn, gối, bàn, ghế, tủ, kệ, sofa/ghế đọc sách, thảm, bếp, lò sưởi |
| Props | Sách, đèn, nến, cốc, ấm nước, lọ hoa, giỏ, củi, đồng hồ, tranh, vật trang trí |
| Rừng | Ít nhất 3 biến thể cây chủ đạo, cây phụ, cây non, gốc cây, bụi cây, dương xỉ |
| Mặt đất | Cỏ, hoa dại, nấm, lá rụng, sỏi, đá rêu, texture đất và đường mòn |
| Hồ | Mặt nước, đá ven bờ, lau sậy, bến gỗ, ghế câu cá, cần câu, cá |
| Vườn | Bồn cây, đất, hạt, mầm, cây trưởng thành, hoa, bình tưới |
| Động vật | Mèo, chim/bướm đơn giản với hình dáng và chuyển động hợp lý |
| VFX | Khói, hơi nước, lửa, mưa, ripple, bụi sáng, lá rơi, đom đóm |
| Âm thanh | Gió, lá, mưa, sấm xa tùy chọn, nước, chim, côn trùng, lửa, bước chân, đồ vật |

Không nhất thiết mỗi asset là một file riêng. Tái sử dụng asset bằng instance và biến thể màu/scale hợp lý. Ưu tiên chất lượng và đồng nhất phong cách hơn số lượng phô trương.

### 4.4. Tối ưu tài nguyên

- Model có pivot nhất quán, scale theo mét, normals đúng, UV ổn, không mesh vô hình thừa, không material trùng lặp vô ích.
- Texture 512–1024 cho vật nhỏ, 1024–2048 cho props/môi trường quan trọng, cao hơn chỉ khi chứng minh lợi ích. Dùng atlas, tiling, trim sheet, texture compression khi phù hợp. Giữ normal map đúng format.
- GLB được nén có kiểm chứng loader/decoder. Không thêm file gốc PSD/Blend/FBX khổng lồ vào thư mục deploy nếu không cần.
- Asset loader có nhóm `critical`, `nearby`, `optional`; load cảnh đầu trước, preload vừa phải, tải asset phụ khi cần. Có progress thật và xử lý lỗi thật.
- Không nhúng toàn bộ binary lớn vào JavaScript dưới dạng base64. Dùng static assets và cache phù hợp.
- Có script báo kích thước asset/build và tìm file vượt ngưỡng; không đưa tài nguyên hàng trăm MB vào Git thường một cách thiếu kiểm soát. Nếu repository dùng Git LFS, xác minh hosting/CI tải đúng LFS object và license cho phép.

---

## 5. WORLD DESIGN VÀ BẢN ĐỒ

### 5.1. Kích thước, bố cục, điều hướng

Tạo world theo đơn vị mét, khoảng 180–250 m mỗi chiều cho vùng chính, có thể điều chỉnh dựa trên kết quả art pass. Người chơi đi bộ từ cabin ra bến hồ khoảng 10–20 giây, đi vòng qua các điểm chính khoảng 3–5 phút. Không mở rộng map chỉ để có con số lớn. Địa hình có độ dốc nhẹ, lối đi dễ nhận biết, collider không kẹt người chơi.

```text
                    NORTH / FOREST RIDGE
            Forest trail -- viewpoint -- old tree
                   |                         |
          Wildflower clearing           Forest edge
                   |                         |
         Garden -- CABIN -- Porch -- path -- Lakeside
                   |                     |       |
              Wood shed -- Campfire -- Dock     Reeds
                                         LAKE
```

Đây là bố cục tham chiếu, không phải yêu cầu vẽ world vuông vức. Ưu tiên cabin có tầm nhìn xuống hồ và ánh sáng mặt trời hợp lý. Đường mòn phải cong tự nhiên. Đặt landmark để người chơi có thể định hướng mà không cần minimap liên tục.

### 5.2. Chi tiết từng vùng

| Vùng | Thiết kế, hoạt động và âm thanh |
|---|---|
| Cabin | Nhà gỗ có hiên, nội thất đầy đủ, ánh sáng ngày/đêm, mưa trên mái, tương tác trong nhà |
| Vườn | 6–12 ô trồng cây, hàng rào thấp, cây cảnh, bình tưới, hoa và côn trùng |
| Bến gỗ | Câu cá, ngồi ngắm hồ, cần câu, ghế nhỏ, tiếng sóng/ripple |
| Bờ hồ | Đá, cỏ, lau sậy, nước chuyển độ sâu, lối dạo, chim bay |
| Lối mòn rừng | Cây cao, tán lá, rễ, dương xỉ, nấm và hoa, tiếng gió theo mật độ cây |
| Khu đốt lửa | Ghế gỗ, củi, lửa trại, âm thanh nổ lách tách, khói và ánh sáng nhẹ |
| Kho củi | Gỗ xếp, giỏ nhỏ, điểm thu thập củi không cần phá cây |
| Điểm ngắm cảnh | Ghế dài, vista ra hồ và đồi, photo preset, khoảnh khắc yên tĩnh |
| Khoảng rừng hoa | Hoa theo cụm, bướm, vật phẩm sưu tầm và đường dẫn tự nhiên |

### 5.3. Terrain và biên giới

- Terrain có heightfield/noise nhiều tần số với seed cố định. Không sinh nhiễu thô tạo dốc bất hợp lý.
- Tạo mask theo độ dốc, độ cao, khoảng cách đến nước và lối mòn. Blend đất/cỏ/đá/rêu tự nhiên. Dùng material shader hoặc splat map tùy chi phí.
- Tạo path bằng spline, ribbon mesh hoặc mask. Không để vật thể xuyên path, mọc trong cabin, trên mặt nước hay chắn cửa.
- Dùng seeded random với stream riêng cho world generation và gameplay. Không dùng random mỗi frame cho geometry tĩnh.
- Rừng dày dần về biên, fog và địa hình xa tạo cảm giác thế giới tiếp tục. Biên giới được thể hiện qua đá, dốc, bụi cây hoặc nước sâu; nếu người chơi tới rìa, nhẹ nhàng chặn hoặc đưa về lối an toàn, không nhảy teleport bất ngờ.
- Điểm spawn, cửa, bậc thang, khu vườn và fishing spots phải nằm trên bề mặt an toàn. Có danh sách spawn fallback và test tránh rơi xuyên đất.
- Tách collider tĩnh đơn giản khỏi render mesh có nhiều polygon. Culling collider theo khu vực nếu cần.

### 5.4. Foliage và môi trường sống

- Tạo tối thiểu ba biến thể cây lớn và hai biến thể cây nhỏ, nhiều kích thước/tán/hướng xoay. Thân có taper, nhánh và silhouette tự nhiên.
- Bố trí cây theo phân bố có điều kiện, loại trừ khu vực cabin/path/lake và khoảng cách tối thiểu.
- Cỏ, hoa, lá, đá nhỏ ưu tiên `InstancedMesh` hoặc batching theo chunk/material. LOD chuyển mượt hoặc có khoảng hysteresis. Dùng billboard/impostor ở xa nếu chất lượng phù hợp.
- Gió tác động thông qua vertex shader nhẹ với phase riêng cho từng instance, biên độ theo độ cao và weather. Gốc cây không được trượt khỏi terrain. Cỏ không đung đưa như vật liệu cao su.
- Dùng cụm hoa màu trắng/vàng/tím nhẹ, không phủ đồng đều toàn cảnh. Đá ven hồ và lối mòn có nhiều hình dáng.
- Chim có quỹ đạo đơn giản, bướm bay gần hoa, đom đóm ở vùng tối. Cần có giới hạn số lượng, pooling và culling. Đừng thêm AI động vật nặng chỉ để tạo hiệu ứng nền.

---

## 6. CABIN VÀ NỘI THẤT

Cabin là linh hồn của game. Phải là không gian có thể bước vào, quan sát, tương tác, nhìn ra ngoài qua cửa sổ, không phải chỉ là một mesh trang trí.

### 6.1. Thiết kế kiến trúc

- Cabin khoảng 7 x 9 m, có mái dốc, hiên gỗ, cửa chính, cửa sổ lớn hướng hồ, cửa sổ phụ, ống khói, dầm và bậc thang. Kích thước có thể điều chỉnh để camera di chuyển tự nhiên.
- Tường có độ dày, khung cửa sổ, kính trong suốt vừa đủ, mái có mái đua và cạnh thật. Không để lộ khe hở mesh khiến trời lọt vào nhà sai vị trí.
- Bố trí không gian hợp lý: khu giường, khu đọc sách/lò sưởi, bàn ăn nhỏ, quầy pha đồ uống, kệ lưu trữ và lối đi. Có thể một không gian mở thay vì chia phòng chật.
- Ánh sáng ngoài cửa sổ đẹp vào ban ngày, đèn bàn và lò sưởi tạo vùng sáng ấm khi trời tối. Ưu tiên shadow/cavity/AO và emissive đúng mức.
- Rain VFX ngoài nhà không xuyên trần. Âm thanh mưa trong cabin khác ngoài trời. Vùng interior thay đổi ambience và occlusion nhẹ, không làm giảm FPS đáng kể.
- Thiết kế collider cho tường, cửa, sàn, bậc thang và đồ nội thất lớn. Không tạo collision cho mọi quyển sách hoặc cốc nhỏ.

### 6.2. Danh sách tương tác trong cabin

| Vật thể | Hành vi |
|---|---|
| Cửa chính | Mở/đóng có animation, âm thanh, collision cập nhật hợp lệ |
| Đèn bàn/đèn hiên | Toggle, intensity thay đổi mượt, save trạng thái |
| Lò sưởi | Bật khi có củi hoặc free cozy mode, lửa/khói/âm thanh, tắt an toàn |
| Giường | Nghỉ/ngủ đến sáng, xác nhận tùy chọn, save, chuyển cảnh nhẹ |
| Ghế/sofa | Ngồi và nhìn quanh, camera easing, đứng lên không xuyên đồ vật |
| Kệ sách | Chọn vài cuốn sách với nội dung ngắn, không cần viết tiểu thuyết |
| Quầy pha đồ uống | Chọn trà/cà phê/cacao, thao tác theo bước đơn giản, hoàn thành có animation/SFX |
| Rèm cửa | Mở/đóng nếu asset cho phép, điều chỉnh ánh sáng/visual phù hợp |
| Bàn trang trí | Mở chế độ trang trí, đặt và đổi món decor |
| Góc mèo | Bát thức ăn, chỗ ngủ, vuốt ve mèo khi tới gần |
| Radio | Bật/tắt ambient music hợp pháp, đổi track có sẵn |
| Cửa sổ | Có thể nhìn/đứng ngắm, chuyển ambience hoặc ngồi ở ghế cạnh cửa sổ |

### 6.3. Animation và chi tiết

Cửa xoay theo hinge, lửa không giống mặt phẳng đứng yên, khói bốc lên ống khói, hơi nước từ cốc fade tự nhiên, rèm chuyển nhẹ nếu có gió, đèn bật tắt có tween ngắn. Tránh mọi chuyển động giật cục. Không thực hiện animation qua hàng loạt `setTimeout` không được hủy; dùng game clock/tween manager và lifecycle rõ ràng.

---

## 7. PLAYER CONTROLLER, INPUT VÀ CAMERA

### 7.1. Điều khiển desktop

| Input mặc định | Tác vụ |
|---|---|
| W A S D / phím mũi tên | Đi bộ |
| Chuột | Xoay camera |
| Shift | Đi nhanh nhẹ |
| E | Tương tác / xác nhận hành động gần nhất |
| Tab hoặc I | Túi đồ |
| F | Photo mode |
| J | Nhật ký / bộ sưu tập |
| B | Trang trí tại khu vực được phép |
| Esc | Thoát pointer lock / đóng menu / pause theo context |
| H | Ẩn/hiện HUD trong chế độ phù hợp |
| Space | Bước lên/nhảy thấp nếu được hỗ trợ, không phải cơ chế bắt buộc |

Không dùng phím trình duyệt phổ biến theo cách gây xung đột không cần thiết. Chỉ `preventDefault` trong trạng thái game thực sự chiếm input. Khi UI input/text field đang focus, không kích hoạt di chuyển hay hotkey gameplay. Remap các phím chính nếu thực hiện ổn định. Có tùy chọn sensitivity, invert Y, giảm camera sway.

### 7.2. Controller vật lý

- FPS camera độ cao mắt khoảng 1,6–1,7 m; FOV mặc định 65–75 độ có thể chỉnh hợp lý.
- Walk khoảng 2,0–2,8 m/s, fast walk khoảng 3,5–4,0 m/s; acceleration/deceleration mượt nhưng không trôi lâu. Không tạo stamina buộc người chơi nghỉ.
- Capsule/radius hợp lý, gravity, slope limit, step handling và collision với tường/địa hình. Dùng timestep ổn định và clamp delta khi tab quay lại. Không phụ thuộc frame rate vào tốc độ di chuyển.
- Không để người chơi xuyên cửa đóng, rơi qua sàn, leo dốc thẳng đứng hoặc mắc kẹt ở mép bến. Có `lastSafePosition` và chức năng trở về cabin trong menu.
- Head bob rất nhẹ hoặc tắt mặc định nếu dễ gây chóng mặt. Không có camera shake khi tương tác cozy.
- Pointer lock chỉ xin sau thao tác chủ động. Khi mất pointer lock thì pause hoặc hiện trạng thái rõ; click Resume phải xin lại hợp lệ. Khi browser từ chối, cung cấp click-drag fallback.
- `blur`, `visibilitychange`, lost pointer capture: clear trạng thái phím/joystick, dừng movement, pause hoặc throttle hợp lý.

### 7.3. Mobile/touch

- Joystick trái cho di chuyển, kéo vùng phải cho camera; nút E tương tác lớn dễ chạm, nút pause, inventory và camera mode.
- Sử dụng pointer events, multi-touch đúng ID, touch-action phù hợp trên vùng game. Không khóa toàn bộ scrolling của màn hình hướng dẫn hoặc menu.
- Xử lý resize, orientation, safe-area inset, bàn phím ảo nếu có, DPR cao trên mobile.
- Cho phép thao tác menu và hầu hết hoạt động bằng touch; không phụ thuộc hover để hiển thị thông tin cần thiết. Hỗ trợ màn hình nhỏ, có thể khuyến nghị landscape nhưng không khóa vô lý.

### 7.4. Trạng thái game và camera

Thiết kế state machine `BOOT -> LOADING -> MAIN_MENU -> PLAYING`, với trạng thái `PAUSED`, `INVENTORY`, `DECORATING`, `FISHING`, `BREWING`, `SEATED`, `PHOTO_MODE`, `SLEEP_TRANSITION`, `ERROR/RECOVERY`. Xác định trạng thái nào khóa movement, camera, time simulation, raycast và audio. Không để hai minigame hoạt động đồng thời. Khi đóng menu hoặc hủy hoạt động, khôi phục input và camera đúng trạng thái trước đó.

---

## 8. INTERACTION SYSTEM VÀ INVENTORY

### 8.1. Interaction architecture

Tạo registry cho các object tương tác, dùng stable ID và hit proxy/collider hợp lý. Raycast từ trung tâm camera hoặc lựa chọn gần nhất trên touch; giới hạn khoảng cách khoảng 2–3 m, kiểm tra line-of-sight. Chỉ raycast đối tượng cần thiết, tránh toàn bộ foliage. Hiển thị prompt như `E  Mở cửa`, `E  Ngồi ngắm hồ`, `E  Tưới cây`.

Interface định hướng:

```ts
interface InteractionContext {
  playerId: string;
  gameTime: number;
  targetId: string;
}
interface Interactable {
  id: string;
  getLabel(context: InteractionContext): string;
  canInteract(context: InteractionContext): boolean;
  interact(context: InteractionContext): void | Promise<void>;
}
```

Đây là interface tham chiếu. Điều chỉnh theo kiến trúc thật. Interaction có cooldown hoặc debounce ngắn để một lần nhấn không kích hoạt nhiều lần. Khi không đủ vật phẩm, hiện lý do và cách xử lý tự nhiên. Không sử dụng modal dài cho thao tác nhỏ. Hỗ trợ cancel an toàn. Highlight đối tượng nhẹ, tránh outline neon phủ scene.

### 8.2. Item model

Tách definition tĩnh và stack runtime:

```ts
interface ItemDefinition {
  id: string;
  nameKey: string;
  descriptionKey: string;
  category: 'seed' | 'plant' | 'material' | 'fish' | 'ingredient' | 'drink' | 'decor' | 'collectible';
  icon: string;
  stackLimit: number;
  rarity?: 'common' | 'uncommon' | 'special';
}
interface ItemStack { itemId: string; quantity: number; }
```

- Túi đồ phân loại rõ, item stack, số lượng, tooltip, bộ lọc tối giản. Không có drag-drop bắt buộc cho thao tác chính.
- Giao dịch item phải atomic ở mức gameplay: kiểm tra số lượng, trừ nguyên liệu, thêm sản phẩm, xử lý tràn túi hoặc dùng inventory không giới hạn hợp lý. Không để âm số, nhân bản vật phẩm hoặc mất item khi cancel.
- Vật phẩm nhặt được có feedback hình ảnh/âm thanh nhỏ, toast tự biến mất. Item spawn lại theo ngày hoặc quy tắc có thể dự đoán, không random vô hạn để người chơi cày.
- Có bộ sưu tập riêng cho cá, hoa và khoảnh khắc. Không dùng tiền thật, loot box hoặc độ hiếm thúc đẩy cày cuốc.
- Dùng stable ID cho item, recipe, unlock, decor, quest và điểm tương tác; không phụ thuộc tên hiển thị hoặc index array.

---

## 9. THỜI GIAN, ÁNH SÁNG NGÀY ĐÊM VÀ THỜI TIẾT

### 9.1. Game clock

Một ngày có thể kéo dài khoảng 24 phút chơi thực (1 giờ trong game tương đương khoảng 1 phút), chỉnh được trong settings. Cho phép chế độ thời gian chậm, thời gian dừng và chọn thời điểm trong Relaxation Mode. Không bắt buộc ngủ, không mất vật phẩm khi qua ngày.

- Lưu `dayIndex`, `minutesOfDay`, `timeScale`, `isTimeFrozen`. Simulation cập nhật theo delta hoặc fixed step, không phụ thuộc Date.now mỗi frame.
- Khi pause hoặc tab ẩn, mặc định tạm dừng gameplay. Không tính offline progression bất ngờ. Khi resume, clamp delta và không nhảy qua nhiều ngày.
- Ngủ chuyển đến 06:30 ngày tiếp theo, dùng transition fade ngắn, gọi day rollover đúng một lần. Cây, spawn và daily refresh phải cập nhật idempotent.
- Day rollover không tự xóa vật phẩm đã lưu. Không dùng `localStorage` event để đồng bộ progression đa tab phức tạp nếu chưa thiết kế khóa save rõ ràng.

### 9.2. Keyframe lighting

Tạo lighting profile có interpolation mượt giữa các keyframe. Các giá trị màu/intensity điều chỉnh từ screenshot thực tế; bảng sau chỉ là ý đồ nghệ thuật.

| Giờ | Màu sắc và môi trường |
|---|---|
| 05:30 | Xanh lạnh, sương thấp, trời chuyển hồng ở chân trời |
| 06:30 | Vàng hồng nhẹ, bóng dài, mặt hồ sáng dần |
| 09:00 | Nắng dịu, rừng xanh, ambient sáng tự nhiên |
| 12:00 | Sáng trung tính, bóng ngắn, không cháy sáng |
| 16:30 | Ánh nắng vàng, contrast dịu, đường mòn có vệt nắng |
| 18:15 | Hoàng hôn cam hồng, cabin bắt đầu nổi đèn vàng |
| 20:00 | Blue hour, trời xanh đậm, đèn hiên và lò sưởi nổi bật |
| 00:00 | Trăng/sao, rừng vẫn có đủ chi tiết để đi lại an toàn |

Mặt trời xoay theo quỹ đạo đơn giản và hướng world nhất quán. Không cập nhật PMREM/HDRI tốn kém mỗi frame; dùng keyframe hoặc phương án tiết kiệm. Moonlight đủ cho readability, có thể thêm đèn đường nhỏ tự nhiên. Thay đổi exposure mượt khi bước trong/ngoài cabin, tránh auto exposure bơm sáng gây chóng mặt.

### 9.3. Weather state machine

Các trạng thái bắt buộc: Clear, PartlyCloudy, Foggy, LightRain, HeavyRain. Thunder xa là tùy chọn, không giật mạnh. Snow/seasonal variant chỉ sau khi release gate cơ bản gần đạt, không làm chậm chức năng bắt buộc.

Mỗi state có cloud coverage, rain intensity, wind strength, fog density/color, ambient intensity, sun attenuation, wetness, lake ripple, particle count, audio mix. Chuyển state bằng blend vài giây hoặc lâu hơn, không bật/tắt đột ngột. Seed và transition schedule được lưu hoặc có thể phục hồi xác định từ save.

- Clear: nắng xuyên tán, mây nhẹ, chim, nước yên.
- PartlyCloudy: ánh sáng mềm, mây nhiều hơn, gió nhẹ.
- Foggy: sương gần hồ/đất, giảm khoảng nhìn nhưng vẫn thấy lối đi.
- LightRain: giọt mưa, ripple, tiếng mưa tăng, bề mặt ẩm vừa phải.
- HeavyRain: mưa rõ, trời tối nhẹ, âm thanh mưa mái rõ, giảm chim, vẫn an toàn và có thể ngồi trong cabin.

Rain emitter theo vùng camera, có shelter masking hoặc indoor suppression. Không mô phỏng mưa trên toàn bộ world bằng từng giọt. Wetness thay đổi roughness/color nhẹ ở vật liệu phù hợp. Sau mưa, mặt đất khô dần. Thời tiết không hủy cây, vật phẩm, cabin hay tiến trình người chơi.

### 9.4. Debug time/weather

Trong dev mode, cho phép set giờ, weather, seed và camera preset bằng UI debug hoặc query được ghi tài liệu. Không lộ debug panel mặc định trong production. Nếu có Relaxation Mode, chỉ expose các lựa chọn thời gian/thời tiết thân thiện cho người chơi. Viết test cho rollover, pause, transition, serialize/restore.

---

## 10. FISHING SYSTEM

Câu cá là hoạt động thư giãn, không phải minigame phản xạ khó. Tạo ít nhất hai fishing spot thực tế tại bến và bờ hồ.

### 10.1. Vòng lặp

1. Đến fishing spot, tương tác khi đủ khoảng cách và hướng nhìn.
2. Nhân vật hoặc cần câu chuyển sang trạng thái cast. Hiện animation/cần/dây/phao và ripple trên mặt nước.
3. Chờ cá cắn trong khoảng ngắn có variation; người chơi có thể ngắm cảnh.
4. Phao động, âm thanh nhỏ, UI gợi ý thu dây. Cho khoảng phản hồi rộng và chế độ accessibility tự động bắt nếu muốn.
5. Thu cá có animation/easing, hiển thị tên, hình minh họa hoặc icon, kích thước mang tính sưu tầm.
6. Thêm cá vào inventory và nhật ký nếu chưa sưu tầm. Kết thúc về trạng thái an toàn. Cho phép câu tiếp hoặc rời đi.

### 10.2. State và nội dung

`IDLE -> CASTING -> WAITING -> BITE -> REELING -> RESULT -> IDLE`. Có `CANCELLED` từ các state phù hợp. Pause không khiến timer bite chạy ngầm. Không spawn hai cá cho một lượt. Tránh wait dài và hình phạt mất đồ.

Ít nhất 5 loại cá: cá rô, cá chép, cá hồi hồ, cá nhỏ ánh bạc, một loài cá hiếm hư cấu. Dùng tên bản địa hoặc tên hư cấu nhất quán với bối cảnh. Loot table dựa trên spot, giờ và weather, có seed hoặc RNG stream riêng; không ép tìm tỷ lệ cực thấp. Có thể thả cá lại hồ và vẫn ghi bộ sưu tập, không bắt người chơi giết động vật.

Test: cast/cancel, pause/resume, catch đúng một item, save sau khi bắt, hai spot, input touch, interaction distance.

---

## 11. GARDENING SYSTEM

### 11.1. Dữ liệu và trạng thái

Tạo plot có ID cố định, position, loại đất và state. `EMPTY -> PLANTED -> SPROUT -> GROWING -> MATURE -> HARVESTED/EMPTY`. Lưu seedId, plantedAt, lastWateredAt, growthProgress, variant. Dùng game time hoặc day index, không dùng thời gian hệ thống tùy tiện.

- 6–12 plot có thể nhìn thấy trong world, đất và border gọn, chọn đúng ô bằng interaction.
- Ít nhất 6 loại cây: hoa cúc, lavender, hướng dương, bạc hà, dâu, một loài hoa rừng. Cây có model hoặc geometry khác biệt và từ 3 giai đoạn hình ảnh trở lên.
- Trồng: chọn hạt từ inventory, kiểm tra ô trống, trừ hạt và cập nhật model.
- Tưới: interaction với bình tưới, particle nước nhẹ, đất tối màu, audio. Không bắt tưới theo giờ thật. Mưa hỗ trợ độ ẩm nếu phù hợp.
- Cây tăng trưởng theo thời gian game. Không chết nếu quên tưới; có thể chậm lại nhẹ. Mục tiêu là thư giãn, không trừng phạt.
- Thu hoạch hoa/cây, thêm item và cập nhật journal. Có thể để cây trưởng thành làm cảnh.
- Mở khóa hạt mới qua khám phá và hoạt động đơn giản, không grinding.

### 11.2. Cân bằng và test

Hạt giống đầu tiên có sẵn để người chơi thử ngay. Ít nhất một cây trưởng thành trong khoảng một ngày game, có thể dùng sleep để xem sự thay đổi. Test trồng trùng ô, không đủ hạt, tưới nhiều lần, mưa, rollover, save/load, growth theo timeScale, harvest đúng một lần.

---

## 12. ĐỒ UỐNG, NHÓM LỬA VÀ HOẠT ĐỘNG COZY

### 12.1. Brewing

Quầy pha chế có 3 công thức cơ bản: trà bạc hà, cà phê, cacao nóng. Nguyên liệu ban đầu có đủ để thử. Công thức có ID, ingredients, output, steps, thời lượng nhẹ, âm thanh và VFX.

- Chọn công thức trong panel nhỏ.
- Kiểm tra nguyên liệu. Chọn bắt đầu pha, có thể nhấn từng bước hoặc bật simplified mode.
- Animation rót nước, khuấy, hơi nóng. Không cần mô phỏng chất lỏng vật lý nặng.
- Khi hoàn thành, thêm đồ uống, phát feedback. Uống ở ghế/hiên có camera và âm thanh nhẹ, có thể bỏ qua.
- Transaction xử lý rõ khi cancel, không mất nguyên liệu vô cớ hoặc nhân bản đồ uống.

### 12.2. Lò sưởi và lửa trại

Củi lấy từ kho hoặc cành rơi, không cần phá rừng. Lửa có flame shader/billboard nhiều lớp, emission và point light flicker nhỏ, âm thanh loop, khói. Giới hạn số đèn đổ bóng. Lửa trại ngoài trời có thể không bật khi mưa lớn, cung cấp lò sưởi trong nhà thay thế. Không có cháy lan, thiệt hại hay áp lực hết nhiên liệu liên tục. Relaxation Mode có thể bật lửa vô hạn.

### 12.3. Đọc sách, nghỉ ngơi và ngắm cảnh

- Ghế ngồi có anchor và camera pose; ease vào vị trí, clamp góc nhìn tự nhiên, UI chỉ dẫn đứng lên.
- Sách có 3–5 đoạn nội dung ngắn do dự án tự viết, chủ đề thiên nhiên, yên tĩnh, khám phá. Không sao chép tác phẩm bản quyền.
- Ngắm cảnh ở hiên, bến và viewpoint; có chế độ HUD-free. Không thêm popup không cần thiết khi đang thư giãn.
- Nhạc nền ambient có thể tắt hoặc đổi track hợp pháp; ambience vẫn hoạt động độc lập.

---

## 13. DECORATION SYSTEM

### 13.1. Phạm vi

Cho người chơi cá nhân hóa cabin và hiên. Release 1.0 có ít nhất 12 lựa chọn decor/biến thể thực sự nhìn thấy, gồm đèn, tranh, chậu cây, thảm, gối, cốc, sách, ghế, hoa, vật trang trí hiên. Ưu tiên chất lượng asset và tính hữu dụng thay vì hàng trăm item.

### 13.2. Placement

- Mở chế độ trang trí khi gần cabin hoặc tại menu có điều kiện phù hợp.
- Dùng anchor/slot cho tường, sàn, bàn, kệ và hiên để đảm bảo vật thể không xuyên nhau. Cho rotate hoặc chọn variant. Có thể thêm grid placement tự do nếu đã hoàn thiện slot placement ổn định.
- Ghost preview, trạng thái valid/invalid dễ nhận biết, nút đặt/hủy/xoay rõ trên desktop và touch.
- Không đặt vật thể chắn cửa, trên đường di chuyển quan trọng, ngoài vùng cho phép hoặc xuyên terrain.
- Cho đổi vị trí, thu hồi item về inventory, restore preset cabin với xác nhận và quy tắc item nhất quán.
- Lưu stable slot ID, decor item ID, rotation, variant, transform cần thiết. Khôi phục sau reload. Không lưu trực tiếp mesh hay UUID runtime của Three.js.
- Khi thay thế asset sau update, migration hoặc fallback slot phải giữ dữ liệu người chơi tối đa.

### 13.3. Test

Đặt, đổi, hủy, di chuyển, thu hồi, slot bị chiếm, hết item, save/reload, migration item ID, touch placement. Kiểm tra collider của vật lớn và camera khi đóng decoration mode.

---

## 14. MÈO, WILDLIFE VÀ SỨC SỐNG THẾ GIỚI

Một chú mèo là bạn đồng hành nhẹ nhàng. Không tạo hệ thống chăm sóc thú nuôi có hình phạt hoặc làm mèo biến mất nếu người chơi nghỉ.

### 14.1. Cat behavior

State đơn giản: `REST`, `WANDER`, `APPROACH`, `EAT`, `PET`, `SLEEP`. Di chuyển qua waypoint/đường đi trong cabin và hiên, tránh nước, tránh xuyên tường và người chơi. Sử dụng model rig/animation hợp pháp nếu có, hoặc model stylized procedural với chuyển động rõ và nhất quán phong cách. Không giả vờ có animation rig khi chưa tích hợp.

- Mèo nằm cạnh lò sưởi khi lạnh, ra hiên khi trời đẹp, trú trong nhà khi mưa.
- Tương tác vuốt ve, cho ăn bằng vật phẩm hoặc miễn phí, tiếng meow/purr hợp pháp hoặc tự tạo.
- Friendship chỉ mở thêm hành vi/decoration nhẹ, không làm giảm nếu không chăm sóc.
- Lưu trạng thái cần thiết như tên, friendship, vị trí an toàn hoặc waypoint; không cần serialize animation frame.

### 14.2. Ambient wildlife

Chim bay qua hồ/rừng theo interval, bướm quanh hoa, đom đóm lúc tối, cá thoáng thấy ở vùng nước phù hợp. VFX và chuyển động phải có pool, giới hạn theo preset và camera. Không cần AI pathfinding nặng cho ambient wildlife.

---

## 15. PROGRESSION, NHẬT KÝ VÀ RELAXATION MODE

### 15.1. Core loop và onboarding

Người chơi bắt đầu ở cabin vào buổi sáng, thấy cảnh hồ, nhận một hướng dẫn ngắn có thể bỏ qua. Mục tiêu gợi ý ban đầu: mở cửa, đi tới bến, trồng một hạt, pha một đồ uống, ngồi ngắm cảnh. Không bắt buộc hoàn thành theo thứ tự. Người chơi có thể chọn bỏ qua hướng dẫn và chơi tự do ngay.

### 15.2. Unlocks và bộ sưu tập

- Có sẵn ít nhất một cây giống, công thức đồ uống, cần câu, một vài decor và vật phẩm cơ bản.
- Mở khóa nhẹ qua hoạt động đa dạng: câu loài mới, thu hoạch lần đầu, chụp hero spot, khám phá lối mòn, pha đồ uống, trang trí một slot.
- Ít nhất 10 milestone có dữ liệu định nghĩa rõ, thưởng decor/seed/recipe hoặc nhật ký. Mỗi thưởng chỉ nhận một lần, save được. Không hard-code chuỗi nhiệm vụ dài.
- Journal có trang cá, cây, ảnh, điểm khám phá, hoạt động đã làm, các ghi chú thiên nhiên ngắn. Không tạo thanh tiến độ ép người chơi đạt 100%.
- Các điểm khám phá mở qua việc đến gần hoặc tương tác, không chỉ dựa vào trigger dễ kích hoạt nhầm.
- Người chơi có thể chơi vô hạn sau khi mở khóa hết nội dung. Không có game over.

### 15.3. Relaxation Mode

Có chế độ `Free Relax` hoặc menu `Quiet Moments`:

- Chọn vị trí ngồi an toàn (hiên, ghế bên lò, bến, viewpoint), di chuyển camera hoặc chuyển cảnh có fade hợp lý.
- Chọn buổi sáng, chiều tà, đêm hoặc giữ thời gian hiện tại.
- Chọn nắng, mây, mưa nhẹ hoặc sương; hệ thống thời tiết blend bình thường.
- Tùy chọn freeze time, ẩn HUD, ambient-only, chỉnh volume và giảm chuyển động.
- Không cộng vật phẩm/achievement bất hợp lý khi chỉ đổi thời gian trong mode này. Định nghĩa rõ thay đổi nào chỉ là preview và thay đổi nào được lưu. Khi thoát, trở lại trạng thái gameplay hợp lệ.

---

## 16. PHOTO MODE VÀ ALBUM

### 16.1. Tính năng

- F hoặc nút UI mở Photo Mode, tạm khóa player controller và có camera tự do trong bán kính hợp lý quanh vị trí hiện tại. Không đi xuyên terrain/cabin ra void.
- Điều chỉnh FOV, exposure nhỏ, focus distance/DOF nếu được hỗ trợ, filter nhẹ (Natural, Golden, Cool Mist, Warm Cabin, Monochrome), grid rule-of-thirds và ẩn UI.
- Có hero camera preset ở các điểm hợp lý hoặc album gợi ý vị trí. Không làm camera tự bay qua tường hoặc gây chóng mặt.
- Chụp ảnh từ render canvas đúng kích thước. Dùng render target hoặc `toBlob` theo pipeline phù hợp, tránh bật `preserveDrawingBuffer` liên tục gây phí hiệu năng nếu không cần. Xử lý capture sau khi render xong; khôi phục preset, resolution, post processing sau khi chụp.
- Ảnh không dính HUD/menu, có thumbnail và metadata: ngày game, giờ, weather, camera spot, ngày chụp. Không tự tải ảnh lên server.
- Lưu blob/thumbnail vào IndexedDB, giới hạn dung lượng hợp lý, hiển thị số ảnh và tùy chọn xóa từng ảnh với xác nhận. Tải ảnh PNG/JPEG xuống theo thao tác người dùng. Xử lý quota và lỗi encoding không làm mất save.
- Asset cùng origin hoặc CORS hợp lệ để canvas không bị tainted. Không tự cấp quyền camera/microphone.

### 16.2. Test và nghiệm thu

Chụp ít nhất một ảnh desktop từ scene thật, ảnh không đen/trắng, có kích thước hợp lệ, xuất hiện trong album, reload còn ảnh, có thể tải và xóa. Test thoát Photo Mode, preset thấp, resize và trường hợp storage lỗi. Không tuyên bố browser đã được test nếu runner chưa hỗ trợ WebGL thực tế.

---

## 17. AUDIO DESIGN

Âm thanh quan trọng ngang mức chi tiết môi trường. Game có thể đẹp nhưng không chill nếu âm thanh gắt, lặp lộ hoặc vắng hoàn toàn.

### 17.1. Audio buses

`master`, `music`, `ambience`, `weather`, `sfx`, `ui`. Tách volume, mute, fade, ducking nhẹ khi cần. Chỉ mở AudioContext sau user gesture; nếu browser chặn autoplay, game vẫn hoạt động và hiện nút bật âm thanh nếu cần. Không phát nhạc khi tab chưa được người dùng tương tác.

### 17.2. Soundscape

- Ban ngày: gió qua cây, chim có khoảng nghỉ, lá xào xạc, tiếng nước xa.
- Ban đêm: côn trùng, gió nhẹ, nước, tiếng gỗ hoặc lửa. Không phát chim hót như buổi sáng.
- Mưa: loop mưa ngoài trời, mưa trên mái, giọt gần cửa sổ, mưa bên trong được low-pass/giảm gain phù hợp. Sấm xa nếu có phải tùy chọn và volume thấp.
- Interior: lửa, gỗ, cốc, nước sôi, tiếng cửa và bước chân trên sàn.
- Lakeside: sóng nhỏ, ripple, phao, dây câu.
- Footsteps: chọn sound theo surface (wood, grass, dirt, stone), timing dựa trên tốc độ di chuyển, biến thể pitch nhẹ. Không phát bước chân khi đứng yên/đang menu.

### 17.3. Kỹ thuật

Dùng 2D loops cho ambience tổng thể và positional audio cho nguồn gần như lò sưởi, hồ, mèo, cửa. Giới hạn voice đồng thời, pool source phù hợp; fade crossfade 0,5–3 giây tùy nguồn. Tránh discontinuity/loop click, clipping và volume quá lớn. Không tạo AudioContext mới mỗi lần tương tác. Khi pause/hidden/dispose, xử lý gain/suspend đúng. Nhạc tùy chọn, không bắt buộc nghe loop liên tục.

Nếu chưa có audio asset hợp pháp, tạo âm thanh tổng hợp phù hợp bằng script/Web Audio khi khả thi, hoặc ghi rõ blocker. Không dùng file rỗng hoặc silent track rồi báo hoàn thành audio. Ghi license của mọi tài nguyên âm thanh trong manifest.

---

## 18. UI/UX, THIẾT KẾ WEB VÀ ACCESSIBILITY

### 18.1. Ngôn ngữ thiết kế

UI không được giống dashboard quản trị hoặc template SaaS. Sử dụng tông giấy kem, gỗ, xanh rừng và ánh vàng. Panel mờ hoặc nền tối dịu với độ tương phản tốt, viền tinh tế, icon nhất quán, font đọc rõ. Dùng typography có chủ đích, khoảng trắng và animation ngắn. Không dùng emoji làm icon chính. Không thêm gradient, glow, glassmorphism hoặc hiệu ứng hover một cách máy móc. Tránh lạm dụng bo góc và card lồng nhau.

UI phải hòa với cảnh 3D nhưng vẫn đọc được trên nền sáng, mưa và ban đêm. Ưu tiên trải nghiệm toàn màn hình, ít chữ trên HUD, pointer lock và touch hợp lý. Font dùng system font hoặc font đóng gói có license, không phụ thuộc CDN ngoài để game chạy.

### 18.2. Các màn hình bắt buộc

| Màn hình | Nội dung và hành vi thực tế |
|---|---|
| Boot | Kiểm tra khả năng WebGL, storage, khởi tạo cần thiết, fallback lỗi |
| Loading | Progress dựa trên tài nguyên thật, thông điệp ngắn, retry khi lỗi |
| Main menu | Cảnh cabin sống động hoặc ảnh runtime đã tối ưu, New Game, Continue, Settings, About |
| New game | Chọn bắt đầu, tên mèo tùy chọn, xác nhận nếu ghi đè save |
| HUD | Crosshair nhẹ, interaction hint, thời gian hoặc icon tùy chọn, toast gọn |
| Pause | Resume, Settings, Return to Cabin, Save, Main Menu |
| Inventory | Phân loại, số lượng, item detail, thao tác theo context |
| Journal | Cá, cây, địa điểm, milestone, ghi chú |
| Brewing | Công thức, nguyên liệu, từng bước, hủy an toàn |
| Fishing | Hướng dẫn ngắn theo state, thời gian/feedback nhẹ |
| Decoration | Danh sách đồ, preview, đặt, đổi, xoay, hủy |
| Photo | Camera settings, chụp, preview, album |
| Album | Thumbnails, metadata, xem ảnh, tải và xóa |
| Relaxation | Vị trí, thời gian, thời tiết, freeze, ambience-only |
| Settings | Đồ họa, âm thanh, input, accessibility, ngôn ngữ |
| Save management | Export, import, reset có xác nhận, trạng thái lỗi |
| Credits | Tên game, license, attribution, phiên bản |
| Recovery | WebGL/context/storage/network error, retry hoặc hướng dẫn |

Main menu có Continue disabled khi chưa có save hợp lệ, giải thích rõ nếu save không đọc được. New Game không ghi đè save ngay khi mở dialog. Main menu không tải scene hai lần một cách không cần thiết. Nếu dùng scene live, giảm render khi không focus và tránh duplicate renderer/RAF. Không tạo nút Quit giả trên web; dùng Return to Menu.

### 18.3. Settings có tác dụng thật

- Graphics: preset, resolution, shadows, draw distance, foliage, effects, water, FPS cap nếu hỗ trợ, reset defaults.
- Audio: master/music/ambience/weather/SFX/UI, mute. Slider phản hồi tức thời và lưu.
- Controls: sensitivity, invert Y, camera sway, walk speed trong giới hạn, remap phím chính nếu đã hỗ trợ, touch sensitivity.
- Accessibility: giảm chuyển động, tắt flash/thunder, cỡ chữ UI, contrast mode, auto-fishing hoặc timing dễ, keyboard navigation, subtitles/captions cho hướng dẫn âm thanh quan trọng.
- Language: ít nhất tiếng Việt và tiếng Anh. UI text qua dictionary `vi` và `en`, không hard-code câu hiển thị rải rác trong gameplay. Mặc định tiếng Việt hoặc theo navigator language khi phù hợp. Fallback tiếng Anh khi thiếu key, test đồng bộ key. Không dịch sai tên item hoặc làm vỡ layout.

### 18.4. Trải nghiệm người dùng

- Menu semantic HTML, button thực sự là button, có focus visible, tab order, label, dialog focus management. Không giả lập mọi UI bằng canvas khiến không thể dùng bàn phím.
- Dialog có Escape, click phù hợp, xác nhận hành động phá hủy. `aria-live` cho thông báo quan trọng khi phù hợp, không spam mỗi frame.
- Mobile tap target đủ lớn, không bắt buộc hover. CSS responsive có breakpoints cho landscape và portrait, không che toàn bộ game.
- Không để UI layout shift mạnh khi load font/ảnh. Icon có nhãn hoặc tooltip khi cần. Không dùng màu đơn độc để báo valid/invalid.
- Có hướng dẫn phím điều khiển lần đầu, có nút xem lại. Không nhồi 10 popup khi bắt đầu.
- Transition UI khoảng 100–250 ms, tuân thủ `prefers-reduced-motion`. Không dùng animation loop tốn GPU chỉ để trang trí menu.
- Thông báo lỗi dùng câu cụ thể, tránh stack trace trực tiếp cho người chơi. Stack trace chỉ log kỹ thuật phù hợp.

---

## 19. SAVE / LOAD, LOCAL DATA VÀ PHỤC HỒI

### 19.1. Schema

Tạo save schema có `schemaVersion`, `gameVersion`, `saveId`, `createdAt`, `updatedAt`, world seed, game time, weather, player safe transform, inventory, garden plots, decor placements, unlocks, journal, cat state, light/fire state và các trạng thái gameplay bền vững khác. Settings có version riêng. Album metadata và blob nằm trong store riêng.

Ví dụ định hướng:

```ts
interface SaveData {
  schemaVersion: number;
  gameVersion: string;
  saveId: string;
  updatedAt: string;
  worldSeed: number;
  clock: { dayIndex: number; minutesOfDay: number; timeScale: number };
  weather: { stateId: string; seed: number };
  player: { position: [number, number, number]; yaw: number; pitch: number };
  inventory: ItemStack[];
  garden: GardenPlotSave[];
  decoration: DecorationSave[];
  journal: JournalSave;
  unlocks: string[];
  cabin: CabinSave;
  pet: PetSave;
}
```

Định nghĩa các type còn thiếu trong code thực tế. Không cố serialize transient state như GPU object, event listener, timer, camera object, promise, asset cache, pointer lock. Khi load từ giữa minigame, phục hồi về trạng thái an toàn và bảo toàn item theo quy tắc transaction.

### 19.2. Lưu trữ

- IndexedDB là storage chính. Dùng transaction để ghi save, tránh ghi đè bản tốt nếu serialize/validation thất bại.
- Giữ một backup save gần nhất khi khả thi. Validate schema, giới hạn kích thước, migration và dữ liệu trước khi load.
- Auto-save sau giao dịch quan trọng, sleep, unlock, decoration, và định kỳ khi state dirty. Debounce/coalesce để không ghi mỗi frame. Hiển thị trạng thái lưu ngắn, không spam toast.
- Nút Save Now, save trước về main menu. `visibilitychange` có thể trigger save best-effort; không phụ thuộc hoàn toàn vào `beforeunload` vì browser không đảm bảo async save hoàn thành.
- Nếu storage bị chặn, quota đầy, private mode, transaction lỗi: game vẫn chơi được trong memory, báo rõ tiến độ có thể mất khi reload và cho export save nếu khả thi. Không nói đã lưu khi chưa ghi thành công.
- Nếu save lỗi, thử backup, validate, hiển thị lựa chọn phục hồi/new game/export raw phù hợp. Không tự xóa dữ liệu người chơi.
- Nếu có nhiều tab, phát hiện conflict hoặc dùng một cơ chế ownership đơn giản, tránh hai tab ghi đè lẫn nhau không thông báo.

### 19.3. Export/import

Export JSON versioned không chứa secret hoặc dữ liệu ngoài phạm vi game. Import file do người dùng chọn, kiểm tra JSON, schema, ID, số lượng, bounds, kích thước file và migration. Không thực thi code trong save. Không merge mù vào object prototype. Xác nhận trước khi ghi đè, tạo backup. Album có thể xuất riêng để không làm file save quá lớn. Reset save cần xác nhận rõ, không xóa settings/album nếu chưa chọn.

### 19.4. Test bắt buộc

Round-trip, autosave debounce, save sau transaction, migration version cũ, schema lỗi, số lượng âm, item ID lạ, vị trí spawn ngoài map, load backup, import/export, quota simulated, reset cancel/confirm, reload khôi phục thời gian/vườn/decor/inventory, album lưu độc lập.

---

## 20. CẤU TRÚC PROJECT VÀ QUY TẮC CODE

Cấu trúc đề xuất; điều chỉnh nếu repository đã có quy ước tốt hơn. Không tạo folder rỗng và hàng trăm file placeholder chỉ để giống sơ đồ.

```text
little-cabin/
  .github/
    workflows/
      ci.yml
      deploy.yml
  public/
    assets/
      models/
      textures/
      audio/
      hdri/
      icons/
      decoders/
    favicon.svg
  src/
    main.ts
    app/
      GameApp.ts
      GameState.ts
      bootstrap.ts
    core/
      clock/
      events/
      lifecycle/
      rng/
      math/
      config/
    rendering/
      RendererManager.ts
      CameraManager.ts
      LightingSystem.ts
      SkySystem.ts
      WaterSystem.ts
      PostProcessing.ts
      QualityManager.ts
      shaders/
    assets/
      AssetManager.ts
      manifest.ts
      procedural/
    world/
      WorldBuilder.ts
      Terrain.ts
      FoliageSystem.ts
      CabinBuilder.ts
      CollisionWorld.ts
      WorldLayout.ts
      zones/
    player/
      PlayerController.ts
      InputManager.ts
      TouchControls.ts
      InteractionRaycaster.ts
    gameplay/
      interactions/
      inventory/
      fishing/
      gardening/
      brewing/
      decoration/
      pet/
      progression/
      relaxation/
      time/
      weather/
      photo/
    audio/
      AudioManager.ts
      SoundscapeSystem.ts
    persistence/
      SaveManager.ts
      schema.ts
      migrations.ts
      AlbumRepository.ts
      SettingsRepository.ts
    ui/
      screens/
      components/
      styles/
      i18n/
    data/
      items.ts
      recipes.ts
      fish.ts
      plants.ts
      decorations.ts
      milestones.ts
    debug/
      diagnostics.ts
      scenePresets.ts
  tests/
    unit/
    integration/
    e2e/
  scripts/
    verify-assets.mjs
    report-build-size.mjs
    capture-hero-shots.mjs
  docs/
    ARCHITECTURE.md
    ART_DIRECTION.md
    ASSET_LICENSES.md
    DEVELOPMENT_LOG.md
    TASKS.md
    CHECKPOINT.md
    BLOCKERS.md
    QA_REPORT.md
    PERFORMANCE.md
    DEPLOYMENT.md
    screenshots/
  AGENTS.md
  README.md
  CHANGELOG.md
  package.json
  package-lock.json
  tsconfig.json
  vite.config.ts
  playwright.config.ts
  .gitignore
  .env.example
```

### 20.1. Code style

- Mã nguồn và identifier tiếng Anh rõ nghĩa, UI dịch tiếng Việt/Anh. Dùng quy ước formatting thống nhất; nếu repo chưa có, thiết lập Prettier phù hợp TypeScript và ưu tiên không thêm dấu chấm phẩy thừa khi cú pháp an toàn. Không đổi code đang ổn chỉ để làm đẹp diff.
- Tên class/file theo quy ước nhất quán, function và biến camelCase, constant phù hợp. Chú thích giải thích lý do kỹ thuật khó hiểu, không lặp lại từng dòng code.
- Không chèn câu văn máy móc, emoji, banner dài, dấu gạch ngang trang trí, tiêu đề viết hoa tùy tiện hoặc lời tự giới thiệu AI trong UI, README và commit message. Không để Lorem ipsum, TODO vô nghĩa, tên `foo/bar/test123` ở bản release.
- Không obfuscate để che việc sử dụng công cụ hỗ trợ, không giả mạo tác giả. Chất lượng code, tính nhất quán và khả năng bảo trì là mục tiêu.
- Không ghi log quá nhiều trong hot loop, không chứa token/path cá nhân trong log production. Debug log có flag và được loại bỏ/tắt ở production.
- Dùng `import type` khi phù hợp, phân tách data-driven definition và behavior. Không hard-code lặp lại vị trí, màu, thời lượng ở nhiều module; centralize đúng nơi.
- Kiểm tra tài nguyên lifecycle: renderer, controls, materials, geometry, textures, render targets, audio nodes, timers, event listeners, observers, worker, object URLs. Mỗi hệ thống có `init/update/dispose` hoặc pattern tương đương.
- Không rebuild toàn scene khi đổi ngôn ngữ hoặc mở menu. Không gọi React/DOM render mỗi frame nếu chỉ cần update nhỏ. Không cấp phát `Vector3`, `Raycaster` và array lớn lặp lại mỗi frame nếu có thể reuse.

### 20.2. Update loop

Thiết kế một RAF loop duy nhất cho scene hiện hành. Ví dụ:

```text
sample input
-> fixed-step simulation (bounded catch-up)
-> update game clock and weather
-> movement / collision / gameplay systems
-> animation / visual interpolation / audio
-> interaction highlight (throttled if needed)
-> render scene / post processing
-> update diagnostics and UI only when changed
```

Clamp frame delta và giới hạn substep để tránh spiral of death. Simulation có test độc lập renderer. Dừng/giảm loop khi tab ẩn hoặc không chơi; vẫn xử lý UI hợp lệ. Nếu resize, cập nhật camera aspect, renderer size, render targets và DPR có giới hạn. WebGL context loss phải dừng render an toàn, cung cấp retry/reinitialize và phục hồi save tối đa.

---

## 21. PERFORMANCE, WEBGL VÀ CHI PHÍ VẬN HÀNH

### 21.1. Ngân sách hiệu năng mục tiêu

Các con số là mục tiêu cần đo, không phải cam kết trên mọi máy. Sau baseline benchmark, có thể điều chỉnh khi có lý do kỹ thuật và ghi trong `docs/PERFORMANCE.md`.

| Hạng mục | Mục tiêu hướng tới |
|---|---|
| Desktop Balanced, 1080p, RTX 3050 Laptop | Khoảng 45–60 FPS trở lên nếu điều kiện máy phù hợp |
| Desktop High | Hướng tới 45 FPS ổn định hoặc tốt hơn, tránh frame-time spike |
| Mobile Low/Balanced | Hướng tới 25–30 FPS trở lên trên thiết bị tương thích có đủ GPU/RAM |
| Frame pacing | Giảm spike, theo dõi median, p95 và p99 frame time thay vì chỉ FPS trung bình |
| Initial load | Hiện menu/progress sớm, tải critical assets trước, lazy-load nội dung phụ |
| Draw calls | Đo và giảm bằng instancing/batching; tránh tăng theo từng ngọn cỏ |
| Memory | Theo dõi texture/geometry/render target và memory growth khi chuyển scene |
| Asset size | Hướng tới critical assets 10–25 MB nén truyền tải, tổng release gọn nhất có thể; nới ngân sách có lý do nếu art quality cần |

Không giảm chất lượng bằng cách bỏ hết cây, texture và bóng để đạt FPS giả tạo. Tối ưu có thứ tự: tìm bottleneck, đo, thay đổi một nhóm kỹ thuật, đo lại, kiểm tra screenshot trước/sau.

### 21.2. Rendering optimization

- Dùng `renderer.info` hoặc API tương đương để theo dõi draw calls, triangles, texture, geometry. Debug overlay chỉ dev hoặc tùy chọn rõ ràng.
- Chia terrain/foliage thành chunk, frustum culling, distance culling, LOD. Không dùng một InstancedMesh khổng lồ khiến culling kém cho toàn map.
- Giảm số material, texture atlas, shared geometry/material. Reuse texture và resource có owner/ref count rõ.
- Shadow camera tập trung gần vùng chơi, tránh shadow toàn bộ terrain ở độ phân giải cực cao. Foliage xa không cần cast shadow đầy đủ. Đèn nội thất dùng số lượng hợp lý và baked detail.
- Giới hạn DPR, render scale thay đổi được, tránh render 4K ngầm vì `devicePixelRatio` cao.
- Water reflection cập nhật có điều kiện, render target nhỏ hơn ở preset thấp, loại object không cần thiết khỏi reflection nếu phù hợp.
- Post-processing chỉ enable khi preset và GPU đủ. Pass đắt có fallback, dispose đúng khi tắt.
- Shader compile/warmup cho material quan trọng trong loading nếu API hỗ trợ. Tránh compile shader mới liên tục do tạo material variants mỗi frame.
- GPU particles/instanced mesh, object pooling, emission budget. Không tạo hàng nghìn DOM nodes cho hiệu ứng trong scene.
- Async asset decode, loading progress, cache và error handling. Tránh block main thread lâu khi world generation; chia batch hoặc worker nếu thực sự cần.

### 21.3. Browser resource management

- Giảm CPU/GPU khi tab ẩn, pause hoặc main menu tĩnh. Không giữ audio/loop vô ích sau khi người chơi thoát.
- Test restart/New Game nhiều lần, switch quality, resize, photo mode và album. Memory không tăng vô hạn do resource leak.
- Game có thể chạy khi mất kết nối sau khi các asset cần thiết đã được tải; nếu tài nguyên lazy chưa có, hiển thị lỗi và retry phù hợp. Không có network request liên tục mỗi frame hoặc tracking mặc định.
- Không tải asset ngoài origin trong runtime release trừ trường hợp có lý do rõ, CORS và license hợp lệ. Ưu tiên mọi tài nguyên đóng gói cùng website.

### 21.4. Phương án benchmark

Tạo route/dev scenario hoặc script để load cùng seed, cùng giờ, cùng weather, cùng camera. Đo tối thiểu 30–60 giây cho từng scene đại diện: cabin exterior, dense forest, interior night rain, lakeside, photo mode. Ghi máy, GPU, browser, resolution, preset, FPS/frame times, draw calls, build commit, giới hạn của runner. Nếu chỉ có software WebGL/headless, ghi rõ kết quả không đại diện GPU vật lý. Không đo từ FPS tưởng tượng.

---

## 22. KIỂM THỬ VÀ QA GATE

### 22.1. Unit tests

Tập trung vào logic thuần và edge cases:

- RNG deterministic, world layout exclusion masks, math/time interpolation.
- GameClock: pause, freeze, time scale, day rollover, sleep, midnight boundary.
- Weather: transition, restore, invalid state, deterministic schedule.
- Inventory: add/remove/stack, thiếu item, transaction rollback, không âm số, unlock một lần.
- Fishing: state transitions, cancel, timer pause, result transaction, loot table.
- Gardening: seed, water, growth, harvest, rain effect, rollover.
- Brewing: recipe validation, transaction, cancel, output đúng một lần.
- Decoration: valid/invalid slot, occupancy, rotate, reclaim, serialize.
- Pet: state transition đơn giản, safe waypoint, friendship bounded.
- Save schema, migration, validation, backup, import/export, defaults.
- I18n key completeness, settings validation, quality preset mapping.

### 22.2. Integration tests

Kiểm tra hệ thống phối hợp: sleep làm cây lớn và cập nhật weather hợp lệ; câu cá thêm journal và inventory; decoration save và restore; photo metadata phản ánh giờ/weather hiện tại; UI pause dừng movement/game clock; save transaction không nhân bản vật phẩm; đổi quality không làm mất scene state; reset/new game không rò rỉ subscription.

### 22.3. Browser E2E tests

Dùng Playwright với browser thực tế khi có. Có thể dùng test harness/fixture để đặt seed và giờ; không thay thế gameplay bằng mock trong bài kiểm chứng hành vi thật. Test harness chỉ dev/test, không expose hành động cheat trong production nếu chưa có chủ ý thiết kế.

| ID | Kịch bản | Điều kiện pass |
|---|---|---|
| E2E-01 | Mở build | Menu hiện, không lỗi JavaScript nghiêm trọng, canvas khả dụng |
| E2E-02 | New Game | Spawn đúng cabin, scene hiển thị, hướng dẫn có thể skip |
| E2E-03 | Movement | Đi, quay, dừng, collision, pause/resume đúng |
| E2E-04 | Door and lighting | Mở/đóng cửa, toggle đèn, trạng thái thay đổi thật |
| E2E-05 | Fishing | Tương tác bến, hoàn thành lượt, inventory/journal cập nhật |
| E2E-06 | Gardening | Trồng, tưới, sleep/time progression, harvest |
| E2E-07 | Brewing | Pha đồ uống, inventory đúng, cancel không nhân item |
| E2E-08 | Decoration | Đặt món, hủy/đổi, reload vị trí còn đúng |
| E2E-09 | Weather and time | Các trạng thái đổi đúng, effect và audio không lỗi |
| E2E-10 | Photo | Chụp ảnh thực, album, reload, tải/xóa |
| E2E-11 | Save and Continue | Reload, Continue phục hồi time, inventory, garden, decor |
| E2E-12 | Settings | Đổi chất lượng, âm thanh, ngôn ngữ, lưu qua reload |
| E2E-13 | Relaxation | Ngồi, freeze time, weather, thoát về gameplay |
| E2E-14 | Touch/resize | UI vừa màn hình, touch input, không mất control |
| E2E-15 | Recovery | Lỗi asset, WebGL/storage unavailable, retry/fallback rõ |
| E2E-16 | Build subpath | Bản static dưới base path tải đúng asset và decoder |
| E2E-17 | Deployed URL | Nếu có URL thật, HTTP thành công, menu/scene và core smoke pass |

Pointer lock có thể bị giới hạn trong automation/headless. Dùng camera drag fallback hoặc input adapter có test để kiểm tra phần khả thi. Ghi riêng test thủ công chưa chạy. Không tắt kiểm tra chỉ để CI xanh. Browser E2E phải có timeout, screenshot khi fail, log console/network phù hợp.

### 22.4. Visual QA

- Capture hero shots ở mục 3.6, thêm screenshot main menu, inventory, settings, mobile, photo mode.
- Kiểm tra bằng mắt khi môi trường có khả năng render: cabin kín, shadow không acne rõ, cỏ không xuyên sàn, hồ không có seam, trời không quá cháy sáng, mưa không xuyên mái, UI không che nội dung, ảnh không đen.
- Nếu có screenshot tool/browser, dùng screenshot thực tế, xem ảnh và chỉnh scene. Nếu chỉ có CLI không thể quan sát, tạo capture script và ghi rõ kiểm tra hình ảnh chưa xác nhận. Không tự chấm điểm đồ họa từ code.
- Lưu baseline image có seed/camera/preset cố định. Visual regression có tolerance phù hợp với GPU, tránh strict pixel comparison không ổn định giữa driver. Không update baseline tự động để che lỗi.

### 22.5. Gate trước commit/push

Thực hiện các kiểm tra phù hợp với thay đổi. Sau milestone lớn tối thiểu chạy:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

Chạy `npm run test:e2e` ở các milestone ảnh hưởng gameplay/UI/render/deploy khi runner hỗ trợ. Không push milestone chưa qua kiểm tra bắt buộc do lỗi của chính thay đổi. Nếu tool/runner bị chặn, ghi rõ test chưa chạy và lý do; không đánh dấu milestone đã nghiệm thu. Có thể tạo commit/push checkpoint an toàn trên nhánh làm việc nếu cần lưu tiến độ, nhưng phân biệt rõ với release-ready.

### 22.6. QA report

`docs/QA_REPORT.md` ghi phiên bản, commit, test đã chạy, lệnh, kết quả thực tế, test chưa chạy và lý do, known issues, screenshot, môi trường browser. Phân loại blocker/critical/major/minor. Không được còn blocker/critical hoặc lỗi major ảnh hưởng gameplay chính tại release gate. Minor có thể được ghi rõ nếu không cản trải nghiệm và không phá tiêu chí bắt buộc.

---

## 23. ROADMAP THỰC THI THEO DEPENDENCY

Roadmap này là danh sách việc phải triển khai chứ không phải nội dung chỉ cần tóm tắt cho người dùng. Khi bắt đầu, chuyển thành task có ID, dependency, acceptance criteria trong `docs/TASKS.md`. Có thể điều chỉnh thứ tự dựa trên repo thực tế, nhưng không bỏ tính năng bắt buộc để kết thúc sớm.

### M00 — Repository, toolchain, checkpoint

- Kiểm tra `pwd`, tree giới hạn, `git status`, branch, remote, package files, tài liệu tiến độ. Không in secret hoặc URL có credential.
- Giữ nguyên thay đổi chưa commit của người dùng. Nếu project mới, khởi tạo Vite/TypeScript/Three.js, lockfile, scripts, lint, test, .gitignore.
- Tạo AGENTS.md và checkpoint system theo mục 24. Tạo CI cơ bản nếu có quyền.
- Build một canvas scene tối thiểu để xác minh WebGL/toolchain, nhưng không dừng ở đây.
- Gate: dev/build/typecheck/test cơ bản hoạt động hoặc blocker được mô tả cụ thể; commit/push khi milestone hợp lệ; tiếp tục M01.

### M01 — Engine foundation và input

- GameApp, lifecycle, render loop, camera, resize, capability detection, input desktop/touch, state machine, loading/main menu/pause tối thiểu.
- Controller collision, safe spawn, pointer lock fallback, debug camera/seed.
- Gate: điều khiển ổn, không rò loop/listener khi restart, browser smoke; tiếp tục M02.

### M02 — Beautiful outdoor vertical slice

- Terrain, path, hồ, cabin exterior, dock, tree placement, foliage, vật liệu PBR, sky, sunlight, shadows, fog, water.
- Asset manifest/license, texture/model pipeline, hero camera đầu tiên, chất lượng Balanced/High sơ bộ.
- Tạo visual proof thật: cabin + hồ + rừng có bố cục đẹp. Chỉnh art nếu còn dạng blockout.
- Gate: scene đẹp và có thể đi quanh, collision an toàn, load/build hoạt động, capture/benchmark sơ bộ; không coi vertical slice là kết thúc. Tiếp tục M03.

### M03 — Cabin interior và interaction core

- Dựng nội thất hoàn chỉnh, đèn, cửa, lò sưởi, giường, ghế, quầy pha, cửa sổ. Collider và animation.
- Interaction registry, prompt, inventory model, item pickup, UI tối thiểu.
- Gate: vào/ra nhà, mở cửa, bật đèn, ngồi/đứng, nhặt item, không xuyên mesh. Tiếp tục M04.

### M04 — Living world

- GameClock, day/night lighting, sky, weather transitions, rain/fog/wetness, water ripple, wind foliage, ambient birds/fireflies, audio buses và soundscape cơ bản.
- Sleep và safe state transitions, preset/time debug.
- Gate: tất cả weather/time states có hành vi và hình ảnh thực, mưa không xuyên mái, audio autoplay đúng, test clock/weather pass. Tiếp tục M05.

### M05 — Core cozy activities

- Fishing 2 spots/5 loài, gardening 6+ plot/6 loại cây, brewing 3 công thức, fire/campfire, sách, seating và collection.
- Viết unit/integration/e2e tests cho từng system. Không chờ hoàn thành toàn M05 mới lưu tiến độ; commit/push từng feature lớn đã kiểm chứng, rồi triển khai feature còn lại ngay.
- Gate: tất cả hoạt động nối inventory/journal và có feedback. Tiếp tục M06.

### M06 — Personalization và progression

- Decoration 12+ lựa chọn thực, slot validation, cat behavior, feeding/petting, milestone, unlocks, onboarding, journal, khám phá điểm ngắm.
- Gate: progression không trừng phạt, có dữ liệu và UI đầy đủ, core activities không bị regression. Tiếp tục M07.

### M07 — Persistence và photo/relaxation

- Save/load/backup/migration/autosave, settings, export/import, album IndexedDB, photo mode, relaxation mode.
- Gate: reload thực tế giữ tiến độ, capture ảnh thật, photo/relaxation thoát đúng, lỗi storage có fallback. Tiếp tục M08.

### M08 — UI/UX và mobile completeness

- Hoàn thiện main menu, HUD, tất cả panel, credits, recovery, tiếng Việt/Anh, accessibility, touch, responsive.
- Kiểm tra không có button chết, lỗi focus, overflow, xung đột pointer lock, input bị kẹt.
- Gate: toàn bộ luồng chơi từ menu đến game và quay về menu hoạt động, desktop/touch phù hợp. Tiếp tục M09.

### M09 — Art polish và tối ưu

- Hero shots đủ 8 góc, vật liệu, chi tiết nhỏ, lighting, weather, audio, texture, shadow, water, foliage, LOD, batching, asset compression, performance presets.
- Đo bottleneck, sửa visual bugs, thử scene worst-case, test memory/restart/resize/context recovery.
- Gate: có visual QA evidence hoặc ghi cụ thể phần chưa thể xác nhận, benchmark thực tế khi khả thi, không placeholder ở các cảnh chính. Tiếp tục M10.

### M10 — Build, CI/CD, deploy

- Hoàn thiện static build, CI, deploy workflow hoặc config hosting phù hợp. Test root/subpath, cache paths, asset decoders, base URL, production bundle.
- Kiểm tra remote và branch, push tất cả milestone hợp lệ. Deploy khi có quyền/config, xác nhận workflow thành công và URL thật.
- Gate: production build pass, preview pass, deployment ready hoặc live deployment verified. Nếu thiếu quyền hosting, hoàn thiện mọi file và hướng dẫn, ghi `deployment pending authorization`, không giả vờ live. Tiếp tục M11.

### M11 — Release 1.0 verification

- Chạy full regression, release checklist mục 27, review dependency/asset license, repo hygiene, QA report, performance report, documentation.
- Sửa lỗi còn lại, lặp lại gate cho đến khi đạt. Không coi ngày giờ hoặc số lượng commit là lý do kết thúc sớm.
- Tạo release commit/tag `v1.0.0` nếu thật sự đạt và repo policy cho phép. Push tag nếu remote phù hợp. Kiểm chứng remote/CI/deploy sau push khi có quyền.
- Cập nhật final checkpoint: release status, commit, build, test, URL thật hoặc blocker, known issues. Chỉ khi đạt Definition of Done mới báo hoàn thành.

---

## 24. QUẢN LÝ CONTEXT VÀ TIẾP TỤC QUA NHIỀU PHIÊN CODEX

Đây là yêu cầu bắt buộc. Project có thể mất nhiều phiên, nhưng không được lãng phí context đọc lại toàn bộ source mỗi lần mở Codex.

### 24.1. AGENTS.md

Tạo `AGENTS.md` ở root (giữ nguyên quy tắc có sẵn của repository nếu có, tích hợp chỉ thị mới không xóa quy tắc quan trọng). File này phải ngắn, actionable, chứa:

- Tầm nhìn Little Cabin, stack web-native và lệnh dev/check/build.
- Quy tắc làm liên tục: mỗi task xong lấy task tiếp theo, không chờ prompt.
- Đọc `docs/CHECKPOINT.md`, `docs/TASKS.md` và phần tài liệu liên quan trước khi đọc source rộng.
- Quy tắc kiểm thử, commit/push, không ghi đè thay đổi người dùng, không secret.
- Definition of Done và đường dẫn master prompt nếu đã copy vào repository.
- Stop conditions thực tế. Không tự tạo cơ chế vượt giới hạn hệ thống.

Đặt bản master prompt vào `docs/MASTER_PROMPT.md` nếu có thể sao chép file chỉ thị được cung cấp, để phiên sau tham chiếu khi cần. Không yêu cầu đọc lại toàn bộ master prompt 80 KB ở mỗi task; AGENTS/checkpoint phải tóm tắt chỉ thị bất biến.

### 24.2. TASKS.md

Mỗi task có ID ổn định, milestone, title, priority, dependencies, status, files dự kiến, acceptance criteria, test command/verification, blocker nếu có. Status: `TODO`, `READY`, `IN_PROGRESS`, `VERIFYING`, `DONE`, `BLOCKED`. Chỉ một hoặc một nhóm nhỏ task liên quan được đánh `IN_PROGRESS` trong cùng worker; không mở nhiều task vô nghĩa.

Ví dụ:

```md
- [ ] M05-FISH-03 | Implement catch transaction
  - Status: READY
  - Depends on: M05-FISH-02, M03-INV-01
  - Files: src/gameplay/fishing/, tests/unit/fishing.test.ts
  - Accept: catch adds exactly one fish and journal entry; cancel adds none
  - Verify: npm run test -- fishing
```

Sử dụng checkbox hoặc bảng phù hợp, nhưng status và checkbox không được mâu thuẫn. `DONE` chỉ khi có bằng chứng. Task bị blocker không ngăn task không phụ thuộc tiếp tục.

### 24.3. CHECKPOINT.md — nguồn sự thật cho resume

Cập nhật sau mỗi task có thay đổi đáng kể, trước khi commit và trước khi kết thúc phiên. Dùng cấu trúc sau:

```md
# Current checkpoint
- Updated: <actual ISO timestamp>
- Branch: <actual branch>
- Last verified commit: <hash or none>
- Last pushed commit: <hash or none; actual remote status>
- Release status: <in development / verifying / ready / deployed>
- Current milestone: <ID>
- Current task: <ID, status>
- Exact next action: <one concrete action, command, or file to edit>

## Work completed since previous checkpoint
- <only verified changes>

## Relevant files and symbols
- <path>: <symbol / responsibility / state>

## Checks
- <command>: <PASS/FAIL/NOT RUN + actual reason>

## Uncommitted changes and risks
- <owned changes; do not overwrite user's work>

## Active blockers
- <ID and required condition; none if none>

## Next ready tasks in order
1. <task ID + acceptance>
2. <task ID + acceptance>
3. <task ID + acceptance>
```

`Last verified commit` có thể là commit trước đó nếu checkpoint còn nằm trong working tree; không tạo vòng lặp tự tham chiếu hash của chính commit sắp tạo. Sau push, ghi trạng thái theo cách không cần commit lặp vô hạn chỉ để cập nhật hash. Có thể ghi Git state qua script hoặc cập nhật ở checkpoint tiếp theo. Không báo trạng thái remote chưa kiểm chứng.

### 24.4. Quy trình phiên mới

1. Đọc AGENTS.md, CHECKPOINT.md, TASKS.md và BLOCKERS.md nếu tồn tại.
2. Chạy `git status --short`, kiểm tra branch và log gần nhất. Nếu checkpoint stale hoặc có thay đổi người dùng, đối chiếu thực tế trước khi chỉnh.
3. Mở đúng file và symbol trong `Relevant files and symbols`, test liên quan và diff cần thiết. Dùng `rg` để tìm mục tiêu cụ thể.
4. Tiếp tục `Exact next action` hoặc chọn task READY có dependency hoàn thành. Không tạo project mới, không thiết kế lại toàn bộ engine, không cài lại dependency nếu lockfile và node_modules phù hợp.
5. Nếu checkpoint hỏng/thiếu, reconstruct từ git log, diff, task list và test thực tế; ghi checkpoint mới.
6. Lặp vòng thực thi mục 0.1. Chỉ đọc thêm tài liệu/source khi cần hiểu dependency, debug, security hoặc kiểm tra regression.

### 24.5. Development log và architecture decisions

`docs/DEVELOPMENT_LOG.md`: mỗi mốc ghi ngắn ngày, task ID, thay đổi, check, vấn đề, bước sau. Không ghi transcript dài. `docs/ARCHITECTURE.md`: mô tả module graph, lifecycle, state machine, asset pipeline, save schema. Ghi ADR ngắn cho quyết định lớn như collision engine, reflection, deployment base path. Nếu thay đổi kiến trúc, cập nhật tài liệu cùng commit. `CHANGELOG.md`: chỉ ghi thay đổi có ý nghĩa cho release, không liệt kê từng dòng code.

### 24.6. Khi buộc kết thúc do giới hạn phiên

- Ưu tiên hoàn thành hoặc đưa task hiện tại về trạng thái an toàn, chạy check khả thi, lưu diff và checkpoint. Không xóa công việc đang dở.
- Ghi chính xác file nào chưa xong, lỗi hiện tại, lệnh đã chạy, cách tái hiện, bước tiếp theo. Nếu task chưa pass thì không đánh DONE.
- Commit/push checkpoint trên nhánh làm việc khi phù hợp, không ghi đè branch protected hoặc push code lỗi lên release branch. Nếu không thể push, giữ commit/local work và ghi blocker.
- Báo cáo ngắn phần đã xong và việc còn lại. Phiên sau phải tiếp tục ngay từ checkpoint khi được khởi chạy. Không cần tôi viết lại prompt dài hay giải thích lại project.

---

## 25. GIT: TỰ ĐỘNG COMMIT VÀ PUSH SAU MỖI CHỨC NĂNG LỚN

Tôi yêu cầu bạn chủ động commit và push các chức năng đã hoàn thiện trong quá trình làm. Không chờ lệnh `push git` riêng nếu repository, remote và quyền phù hợp đã tồn tại.

### 25.1. Kiểm tra ban đầu

- Kiểm tra `git status --short`, `git branch --show-current`, `git remote`, log gần nhất và branch policy nếu truy cập được. Không in remote URL chứa token/userinfo; sanitize trước khi ghi log/tài liệu.
- Nếu chưa có Git, khởi tạo repository local khi phù hợp. Nếu chưa có remote, không tự đoán URL, không tạo public repository hay thay đổi visibility. Ghi blocker remote chưa cấu hình; vẫn commit local và tiếp tục project.
- Nếu đang có uncommitted change của người dùng, không `git reset --hard`, `git clean -fd`, `git checkout -- .` hoặc stash/xóa mù. Tách file do agent thay đổi và giữ nguyên phần của người dùng. Nếu cùng file có thay đổi chồng lấn, xử lý thận trọng, ghi rõ.
- Dùng branch đang được giao. Nếu repo có protected default branch hoặc quy tắc PR, dùng branch làm việc phù hợp và push branch đó; không bypass protection. Không tự merge PR trừ khi quy trình/repository cho phép và có quyền rõ ràng.

### 25.2. Khi nào commit/push

Mỗi milestone hoặc chức năng lớn hoàn chỉnh và đã kiểm tra, ví dụ: foundation, terrain/forest, cabin, interaction, weather, fishing, gardening, brewing, decoration, save, photo, UI, optimization, deploy. Không đợi đến cuối toàn project mới push. Không commit mỗi dòng code.

Workflow bắt buộc:

```text
1. Review git diff / status and identify owned changes.
2. Run checks required for the completed feature.
3. Update task status, documentation, changelog and checkpoint.
4. Verify no secrets, oversized artifacts, unrelated edits or failing critical checks.
5. Stage the intended files explicitly.
6. Commit with a meaningful message.
7. Push to the configured remote/authorized branch.
8. Verify remote command result and record actual status.
9. Immediately select and implement the next ready task.
```

Lệnh mẫu, điều chỉnh theo branch/remote thực tế, không sao chép placeholder nguyên xi:

```bash
git status --short
git diff --check
# Run typecheck, lint, tests, build as appropriate.
git add <specific-owned-files>
git commit -m "feat: implement fishing and collection journal"
git push -u origin <current-authorized-branch>
```

Nếu upstream đã cấu hình, dùng `git push` phù hợp. Không chạy `git add .` mù khi working tree có file người dùng, secret hoặc build artifact. Kiểm tra `git diff --cached` trước commit. Không force push, không amend commit người khác, không rewrite shared history.

### 25.3. Commit conventions

Ví dụ:

```text
chore: initialize web game toolchain and checkpoint workflow
feat: build forest terrain lake and cabin exterior
feat: add first person movement and interaction registry
feat: complete cabin lighting and interior interactions
feat: implement dynamic day night and weather transitions
feat: implement fishing system and fish collection
feat: implement gardening and plant growth
feat: add brewing and cozy activities
feat: add cabin decoration and pet companion
feat: persist world state and add photo album
feat: complete responsive menus and accessibility settings
perf: optimize foliage shadows and lake reflections
ci: configure static build and deployment workflow
fix: resolve release regression issues
chore: prepare Little Cabin v1.0.0
```

Commit message đúng thay đổi thật, không copy mẫu nếu feature chưa hoàn thành. Changelog ghi những thay đổi hướng người chơi. Không ghi câu quảng cáo AI hoặc thông tin credential.

### 25.4. Push failure policy

- Network/auth failure: kiểm tra lỗi cụ thể, retry hữu hạn khi có lý do (ví dụ 1–2 lần), không spam request. Ghi commit local đã lưu, remote/branch, lỗi đã sanitize, điều kiện cần để push. Tiếp tục task local có thể làm.
- Non-fast-forward: fetch nếu quyền cho phép, xem diverged commits. Không force push. Không tự rebase/merge gây mất dữ liệu hoặc tạo conflict phức tạp trên branch shared khi chưa rõ quyền. Nếu có cách tích hợp an toàn theo repo policy, thực hiện và test lại; nếu không, ghi blocker và tiếp tục ở nhánh phù hợp.
- Protected branch: push nhánh làm việc được phép hoặc tuân thủ PR flow. Không đổi settings repository để né bảo vệ.
- Missing remote/auth: chỉ yêu cầu thông tin cần thiết khi việc đó thực sự là điều kiện để push/deploy; không dừng development vì thiếu remote.
- Push thành công không đồng nghĩa CI/deploy thành công. Kiểm tra từng trạng thái riêng khi có quyền truy cập.

### 25.5. Repository hygiene và bảo mật

`.gitignore` loại trừ `node_modules/`, `dist/`, cache, coverage, playwright report/test results, file env local, credentials, OS/temp files, asset nguồn lớn không cần thiết. Có thể giữ screenshot tài liệu đã tối ưu với kích thước hợp lý. Không commit secret/API keys; web client không được chứa secret dưới bất kỳ tên biến nào. `.env.example` chỉ có placeholder không nhạy cảm nếu cần, ưu tiên không cần env để game chạy. Kiểm tra staged diff cho file `.env`, token, credential, binary lớn. Nếu phát hiện secret đã tồn tại, không đưa vào log/commit; ghi cảnh báo và xử lý theo quyền được giao, không tự ý rewrite lịch sử.

---

## 26. BUILD VÀ DEPLOY WEBSITE

### 26.1. Production build

Bản cuối phải chạy qua static hosting, không phụ thuộc dev server. `npm run build` tạo `dist/index.html` và asset cần thiết. `npm run preview` chạy bản build thật. Kiểm tra console, network 404, MIME types, texture/model/audio load, WebGL decoder path, reload, save, photo. Không dùng đường dẫn `C:\\Users\\...`, localhost URL hoặc filesystem path trong production bundle.

Nếu deploy ở `https://username.github.io/repository/`, cấu hình `base` theo repository path. Nếu custom/root domain, dùng `/` hoặc base phù hợp. Chọn cấu hình qua build env không nhạy cảm hoặc config thực tế. Dùng URL resolver duy nhất cho asset public, tránh `/assets/...` cứng khi base path khác `/`. Test subpath bằng static server/preview phù hợp, không chỉ test dev root.

- Không cần SPA router nếu game một màn hình với state UI; nếu dùng router, cấu hình hash hoặc fallback phù hợp static hosting. Không để reload route 404.
- Kiểm tra `index.html` metadata, title, favicon, mô tả, viewport, theme color. Không tự khai canonical URL/domain khi chưa có URL thật.
- Asset có hash/cache hợp lý. `index.html` không cache quá lâu nếu hosting hỗ trợ config. Không cache lỗi hoặc manifest version cũ vô hạn. Nếu có SW, test update và offline behavior.
- Gỡ debug/dev-only controls khỏi production, không ship test fixture hoặc credentials.

### 26.2. CI workflow

Tạo `.github/workflows/ci.yml` nếu dùng GitHub, trigger push và PR phù hợp repo policy. Dùng Node version tương thích thực tế và action versions đã kiểm chứng. Các job:

1. Checkout.
2. Setup Node và dependency cache phù hợp.
3. `npm ci`.
4. `npm run typecheck`.
5. `npm run lint`.
6. `npm run test`.
7. `npm run build`.
8. Browser tests với Playwright install/dependencies khi runner hỗ trợ; upload report/screenshot khi fail.
9. Build/asset size report hoặc budget check nếu đã thiết lập.

CI không in secrets. Dùng permissions tối thiểu, không dùng `pull_request_target` để chạy code không tin cậy với token có quyền ghi. Không tự thêm secret hoặc thay đổi organization policy.

### 26.3. Deployment workflow

Ưu tiên GitHub Pages khi remote là GitHub và Pages đã được cấu hình phù hợp. Tạo workflow deploy có các bước: checkout, setup Node, npm ci, checks bắt buộc hoặc dependency CI pass, build với đúng base, upload static artifact, deploy bằng action chính thức thích hợp. Dùng permissions phù hợp (ví dụ contents read, pages write, id-token write cho Pages khi cần), concurrency và environment theo tài liệu hiện hành. Không hard-code repo của người khác. Chỉ trigger release/default branch được phép hoặc workflow_dispatch, không deploy nhánh thử nghiệm lên production tùy tiện.

Nếu hosting hiện tại là Cloudflare Pages/Netlify, ưu tiên config đã có. Thiết lập build command `npm run build`, publish directory `dist`, Node version và base path phù hợp. Không yêu cầu backend function nếu gameplay không cần. Không tự tạo paid service, tài khoản mới, public exposure ngoài repo/hosting đã được cấp quyền.

Git push và deploy là hai việc khác nhau. Nếu GitHub Pages chưa bật hoặc cần người dùng xác nhận quyền, hoàn thiện workflow và `docs/DEPLOYMENT.md` trước, ghi rõ thao tác còn thiếu. Không dừng làm game chỉ vì deploy chưa được cấp quyền.

### 26.4. Xác minh deployment

Sau khi release commit được push và workflow chạy, kiểm tra kết quả thật nếu tooling có quyền. Lấy URL từ hosting/workflow/remote config thật, không đoán URL rồi báo thành công. Kiểm tra HTTP status, mở website bằng browser khi có, chạy smoke test scene/assets/gameplay/save, thử reload dưới base path. Ghi URL, commit SHA, build time thực tế, kết quả CI và test. Nếu chỉ kiểm tra local build thì status là `deploy-ready`, không phải `deployed`.

### 26.5. README hướng dẫn deploy thủ công

Ghi ngắn, chính xác: prerequisites, cài dependency, dev, check, build, preview, cách cấu hình GitHub Pages/static hosting, base path, output directory, save local theo origin, asset license, troubleshoot. Người dùng chỉ cần làm thao tác cấp quyền còn thiếu nếu agent không thể thực hiện. Không yêu cầu trả phí để chạy core game. Chi phí hosting thực tế phụ thuộc provider, băng thông và giới hạn hiện hành.

---

## 27. DEFINITION OF DONE — RELEASE GATE 1.0

Chỉ báo dự án hoàn thành khi kiểm tra tất cả mục dưới đây. Không đổi tiêu chí chỉ để đạt trạng thái DONE. Nếu mục bắt buộc chưa thể kiểm chứng vì công cụ/quyền, ghi `NOT VERIFIED` hoặc `BLOCKED` và phân biệt với `PASS`. Deploy live có thể pending quyền ngoài repository, nhưng phải hoàn thành deploy-ready thực tế. Release không được đánh đã live nếu chưa có URL kiểm chứng.

### 27.1. Sản phẩm và trải nghiệm

- [ ] Website mở được trên browser hỗ trợ WebGL2, có menu/loading/recovery hoạt động.
- [ ] New Game, Continue, Pause, Resume, Return to Menu và Return to Cabin hoạt động thật.
- [ ] Có world nhỏ hoàn chỉnh gồm cabin có nội thất, hiên, vườn, hồ, bến gỗ, rừng, lối mòn, campfire, viewpoint.
- [ ] Controller mượt, collision hợp lý, không rơi xuyên đất, pointer lock và fallback có thể sử dụng.
- [ ] Cabin có cửa, đèn, lò sưởi, giường, ghế, quầy pha đồ uống và tương tác thực tế.
- [ ] Ngày đêm và 5 trạng thái weather hoạt động, transition mượt, rain indoor/outdoor hợp lý.
- [ ] Fishing: 2 spot, ít nhất 5 loài, transaction và journal đúng.
- [ ] Gardening: ít nhất 6 plot, 6 loại cây, trồng/tưới/lớn/thu hoạch hoạt động.
- [ ] Brewing: ít nhất 3 công thức, feedback, nguyên liệu/đồ uống đúng.
- [ ] Decoration: ít nhất 12 lựa chọn có thể nhìn thấy, placement/save đúng.
- [ ] Mèo có hành vi cơ bản, pet/feed thực tế, không xuyên vật thể nghiêm trọng.
- [ ] Journal, unlocks, ít nhất 10 milestone, onboarding có thể bỏ qua.
- [ ] Photo mode, album, capture ảnh thật, lưu/tải/xóa.
- [ ] Relaxation Mode có vị trí ngồi, thời gian/weather, freeze, ẩn HUD và thoát an toàn.
- [ ] Âm thanh môi trường theo khu vực/thời gian/weather, âm lượng điều chỉnh, autoplay đúng.
- [ ] Không có combat, game over, áp lực thời gian bắt buộc, quảng cáo, login hoặc backend để chơi core game.

### 27.2. Đồ họa và audio polish

- [ ] Art direction thống nhất, cabin không phải hộp sơ sài, cây/cỏ/đá/nước có chi tiết.
- [ ] PBR/materials/texture đúng, ánh sáng cinematic, shadow và fog hợp lý, lake shader/reflection thực tế.
- [ ] Tối thiểu 8 hero shots được kiểm tra từ scene thật hoặc mục chưa kiểm tra được đánh dấu minh bạch.
- [ ] Không còn asset missing, texture lỗi, object nổi, terrain seam, mưa xuyên mái, UI placeholder nghiêm trọng.
- [ ] Low/Balanced/High/Ultra và Photo preset có khác biệt thật, setting hoạt động.
- [ ] Không còn music/asset không rõ license; attribution đầy đủ.

### 27.3. Data, UI và accessibility

- [ ] Save/load/auto-save hoạt động qua reload, backup/migration/validation có test.
- [ ] Export/import/reset có xác nhận và xử lý lỗi.
- [ ] Inventory/garden/decor/unlock/time/weather/pet được restore đúng dữ liệu cần thiết.
- [ ] Menu đầy đủ, nút không chết, keyboard/touch input phù hợp, UI responsive.
- [ ] Tiếng Việt và Anh, settings đồ họa/âm thanh/input/accessibility thực sự tác dụng.
- [ ] Không lộ secret, không thu thập dữ liệu riêng tư không cần thiết, ảnh/save lưu local.

### 27.4. Kỹ thuật và deployment

- [ ] `npm ci`, typecheck, lint, unit tests, production build chạy thành công trong môi trường hỗ trợ.
- [ ] Browser smoke/E2E chạy thành công ở các luồng bắt buộc trong môi trường hỗ trợ; test chưa chạy được ghi rõ, không đánh PASS.
- [ ] Production preview và base path static được kiểm tra, không lỗi asset 404 nghiêm trọng.
- [ ] Performance report có kết quả đo thật khi có runner phù hợp, preset thấp và fallback không phá gameplay.
- [ ] Không còn blocker/critical hoặc major bug ảnh hưởng chức năng bắt buộc do code có thể sửa.
- [ ] CI/CD hoặc config deploy hoàn chỉnh, build output deploy-ready.
- [ ] Mỗi chức năng lớn đã commit, push remote khi có quyền; commit chưa push được ghi rõ blocker.
- [ ] Nếu deploy có quyền: URL live thật đã được xác minh, CI/deploy status rõ. Nếu chưa có quyền: ghi chính xác điều kiện còn thiếu.
- [ ] README, AGENTS, TASKS, CHECKPOINT, CHANGELOG, QA, PERFORMANCE, DEPLOYMENT, ASSET_LICENSES được cập nhật chính xác.

### 27.5. Final report

Khi thật sự kết thúc, báo cáo ngắn gọn nhưng đủ xác minh:

```text
Little Cabin — release status: <actual status>
Repository/branch: <actual non-sensitive value>
Last commit: <SHA>
Push: <actual outcome>
Deployment: <verified URL or deploy-ready + exact blocker>
Checks: <actual commands and results>
Implemented: <major systems actually complete>
Visual QA: <actual screenshots/check results>
Performance: <actual benchmark + hardware, or not measured>
Known issues/blockers: <specific items or none verified>
Resume: docs/CHECKPOINT.md (if not fully complete)
```

Không liệt kê hàng trăm file hoặc đưa lời chúc. Không kết thúc bằng câu hỏi muốn làm tiếp phần nào. Nếu còn task khả thi, chưa được gửi báo cáo final thay cho việc thực hiện.

---

## 28. CÁC ƯU TIÊN KHI PHẢI ĐÁNH ĐỔI

Khi có nhiều phương án, quyết định theo thứ tự:

1. Game thực sự chạy và deploy được trên web, không cần server GPU/backend cho core gameplay.
2. Hình ảnh đẹp nhất có thể trên ngân sách web, có bản render thực tế để kiểm chứng.
3. Cảm giác chill, môi trường sống động, audio chất lượng, điều khiển mượt.
4. Hoàn thiện chức năng bắt buộc, dữ liệu không mất/hỏng, UI rõ ràng.
5. Tối ưu hiệu năng và khả năng chạy ở máy tầm trung/mobile phù hợp.
6. Kiến trúc bảo trì được, chi phí vận hành thấp, license hợp lệ.
7. Mở rộng tính năng tùy chọn chỉ khi không làm trì hoãn các yêu cầu trên.

Nếu hiệu ứng đẹp quá nặng, giữ nó ở Ultra/Photo và dùng fallback đẹp nhưng nhẹ hơn ở Balanced/Low. Nếu asset ngoài chưa có, làm hệ thống procedural hoặc dùng asset hợp pháp phù hợp, không ngừng mọi việc. Nếu deploy/push thiếu quyền, hoàn thiện code, local commit và deploy configuration trước, không tạo thông tin giả. Nếu feature tùy chọn đe dọa scope, ghi backlog sau release, không bỏ yêu cầu bắt buộc.

Không chọn giải pháp tốn phí định kỳ chỉ vì tiện cho agent. Không phụ thuộc một API hoặc một máy riêng để người chơi mở game. Không ưu tiên số lượng task DONE hơn chất lượng hành vi và hình ảnh thực tế.

---

## 29. LỆNH KHỞI ĐỘNG — THỰC THI NGAY

Bây giờ hãy bắt đầu làm việc trực tiếp trong repository được cung cấp.

1. Kiểm tra trạng thái repository, quyền, tooling và checkpoint hiện tại.
2. Nếu chưa có project, tạo nền tảng Vite + TypeScript + Three.js web-native, cấu hình Git, scripts và tài liệu quản lý tiến độ.
3. Nếu đã có project, chỉ đọc checkpoint, task list và file liên quan cần thiết; tiếp tục task chưa hoàn thành.
4. Triển khai ngay task đầu tiên có thể thực hiện, không chỉ viết kế hoạch.
5. Kiểm thử, sửa lỗi, ghi checkpoint, commit và push Git sau mỗi chức năng lớn đã kiểm chứng.
6. Tự chuyển sang task tiếp theo trong cùng phiên, lặp lại đến khi release gate đạt, tôi yêu cầu dừng hoặc có điều kiện dừng thực sự theo mục 0.
7. Khi đủ quyền, tự build, deploy và xác minh URL website. Nếu thiếu quyền, ghi blocker chính xác và tiếp tục mọi phần còn khả thi.

**Tôi không muốn phải nhập thêm prompt sau mỗi task. Bạn phải tự chủ động tiếp tục toàn bộ roadmap, không dừng ở bản demo, không dừng ở một tính năng đơn lẻ và không coi việc push Git là kết thúc nhiệm vụ.**
