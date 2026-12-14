const rows = `
bed|Ngủ đến sáng|Sleep until morning
sleep|Ngủ đến 06:30 ngày mai?|Sleep until 06:30 tomorrow?
yes|Đồng ý|Confirm
clear|Trời trong|Clear
clouds|Có mây|Partly cloudy
fog|Sương mù|Foggy
drizzle|Mưa nhẹ|Light rain
rain|Mưa lớn|Heavy rain
sound|Âm thanh|Sound
mute|Tắt âm thanh|Mute
silent|Không mở được âm thanh. Dùng nút loa để thử lại.|Audio unavailable. Use the speaker to retry.
perch|Cá rô|Perch
carp|Cá chép|Carp
trout|Cá hồi hồ|Lake trout
silver|Cá ánh bạc|Silverside
glowfin|Cá vây trăng|Moonfin
dockFish|Câu cá ở bến|Fish at the pier
bankFish|Câu cá bên bờ|Fish on the bank
cast|Đang thả câu…|Casting…
waiting|Hãy để phao trôi…|Watch the float…
bite|Cá cắn câu!|A bite!
reel|Thu dây|Reel in
reeling|Đang thu dây…|Reeling…
release|Thả cá|Release
releasing|Cá trở về hồ…|Back to the lake…
keep|Giữ cá|Keep
tank|Bể cá|Aquarium
toTank|Thả vào bể|Add to tank
toBag|Đưa về túi|Return to bag
feedFish|Cho ăn|Feed
feedHint|Mỗi bữa giúp cá lớn dần suốt 1 giờ trong game.|One meal supports growth for one in-game hour.
fishName|Tên cá|Fish name
nameFish|Đặt tên|Name fish
renameFish|Đổi tên|Rename
nameHint|Để trống để xóa tên|Leave blank to clear
saveName|Lưu tên|Save name
adult|Đã trưởng thành|Fully grown
mealLeft|phút nữa|in-game min left
toLake|Thả về hồ|Release to lake
lakeConfirm|Thả cá này về hồ? Bạn sẽ không thể lấy lại cá.|Release this fish into the lake? You cannot take it back.
confirmRelease|Xác nhận thả|Confirm release
lakeDone|Đã về hồ|Back in the lake
catchLength|Lúc câu|Caught at
inTank|Trong bể|In tank
tankFull|Bể đã đầy|Tank full
tankEmpty|Câu cá ở hồ rồi chọn Thả vào bể.|Catch a fish at the lake, then choose Add to tank.
tankHint|Bể cá cạnh cửa sổ bên trái khi vào nhà.|Find the tank by the window on your left as you enter.
fishEstimate|≈ Chiều dài ước tính từ bản lưu cũ|≈ Estimated length from an older save
tankArrival|Đã thả vào bể|Added to the tank
fishBag|Cá trong túi|Fish in your bag
cancel|Hủy|Cancel
sow|Gieo hạt|Sow seeds
water|Tưới cây|Water
growing|Đang lớn|Growing
harvest|Thu hoạch|Harvest
garden|Khu vườn|Garden
wet|Đất còn ẩm|Still damp
kettle|Pha đồ uống|Brew a drink
tea|Trà bạc hà|Mint tea
coffee|Cà phê|Coffee
cocoa|Cacao nóng|Hot chocolate
pour|Rót nước nóng|Pour hot water
stir|Khuấy đều|Stir
sip|Nhấp một ngụm|Take a sip
shelf|Đọc sách|Read a book
book1|Những vòng cây|Tree rings
book2|Mặt hồ|The lake
book3|Dấu chân|Footprints
page1|Dưới lớp vỏ sẫm màu là từng vòng nắng cũ. Mùa hè năm ấy mưa nhiều, vòng gỗ rộng bằng đầu ngón tay.|Past the dark bark lie circles of old sunlight. That summer the rains came often, and the ring grew a finger wide.
page2|Gió ngừng thổi. Mỗi chiếc lá rơi vẽ lên mặt nước một đường tròn, rồi trả lại bầu trời cho hồ.|The wind fell still. Each leaf drew a circle on the water, then gave the sky back to the lake.
page3|Sáng nay có bốn dấu chân nhỏ trên bậc thềm. Đến trưa, chủ nhân của chúng đã ngủ say trên ghế của tôi.|Four small prints marked the step this morning. By noon their owner was sound asleep in my chair.
desk|Trang trí nhà|Decorate cabin
cat|Vuốt ve|Pet
bowl|Cho mèo ăn|Feed cat
journal|Nhật ký|Journal
places|Điểm khám phá|Places
milestones|Kỷ niệm|Milestones
moments|Khoảnh khắc|Moments
pier|Bến gỗ|Pier
meadow|Đồng hoa|Wildflower meadow
ridge|Đỉnh đồi|Ridge
elder|Cây cổ thụ|Old tree
path|Đường rừng|Forest trail
shore|Ven hồ|Shore
friend|Bạn nhỏ|Little companion
catch|Mẻ cá đầu|First catch
brew|Tách đầu tiên|First cup
decorate|Dấu ấn riêng|Make it yours
photo|Chụp ảnh|Photo
rest|Phút nghỉ ngơi|A quiet moment
reader|Trang sách|A page turned
mat|Sàn nhà|Floor
wall|Tường sau|Back wall
tabletop|Bàn viết|Desk
sill|Bậu cửa|Sill
patio|Góc hiên|Porch corner
pillow|Ghế hiên|Porch bench
rack|Trên kệ|Top shelf
entry|Lối vào|Entrance
place|Đặt|Place
replace|Thay món|Replace
remove|Cất vào túi|Reclaim
rotate|Xoay|Rotate
variant|Đổi màu|Colour
resetDecor|Cất mọi đồ trang trí|Reclaim all decorations
confirmDecor|Cất toàn bộ đồ trang trí vào túi?|Return all decorations to your bag?
locked|Chưa có trong túi|Not in inventory
near|Đến gần căn nhà để trang trí.|Approach the cabin to decorate.
reward|Quà mới|New gift
hints|Mở cửa, ghé bến, gieo hạt, pha trà hoặc ngồi nghỉ.|Open the door, visit the pier, sow a seed, brew tea or take a seat.
findSeeds|Mở cửa và ghé bến để tìm hạt giống mới.|Open the door and visit the pier to find new seeds.
save|Lưu ngay|Save now
saved|Đã lưu trên thiết bị|Saved on this device
data|Dữ liệu|Save data
export|Xuất tệp lưu|Export save
import|Nhập tệp lưu|Import save
reset|Xóa tiến trình|Reset progress
resetConfirm|Xóa tiến trình và bản dự phòng? Ảnh và cài đặt vẫn được giữ.|Delete progress and its backup? Your settings and photos will be kept.
overwrite|Thay thế tiến trình hiện tại?|Replace your current progress?
memory|Chưa lưu được trên thiết bị. Hãy xuất tệp trước khi tải lại.|Cannot save on this device. Export your progress before reloading.
conflict|Tab khác đã lưu. Hãy xuất tiến trình rồi tải lại.|Another tab saved first. Export this session and reload.
badSave|Không đọc được tệp lưu. Kiểm tra phiên bản và nội dung tệp.|Cannot read the save. Check its version and contents.
restore|Phục hồi bản dự phòng|Restore backup
raw|Xuất dữ liệu gốc|Export original data
album|Album ảnh|Photo album
take|Chụp|Capture
download|Tải ảnh|Download
delete|Xóa ảnh|Delete photo
sure|Xóa vĩnh viễn ảnh này?|Permanently delete this photo?
photoError|Không lưu được ảnh. Kiểm tra dung lượng và giới hạn 36 ảnh.|Photo could not be saved. Check storage and the 36 photo limit.
photoSaved|Đã thêm vào album|Added to album
cabin|Căn nhà|Cabin
grid|Lưới|Grid
fov|Góc nhìn|Field of view
exposure|Phơi sáng|Exposure
filter|Bộ lọc|Filter
natural|Tự nhiên|Natural
golden|Nắng vàng|Golden
cool|Sương lạnh|Cool mist
warm|Gỗ ấm|Warm cabin
mono|Đơn sắc|Monochrome
hide|Ẩn giao diện|Hide controls
relax|Phút thảnh thơi|Quiet moments
preview|Thời gian và thời tiết ở đây không ảnh hưởng đến tiến trình.|Time and weather here leave your progress unchanged.
seat|Chỗ ngồi|Seat
time|Thời gian|Time
weather|Thời tiết|Weather
current|Hiện tại|Current
morning|Bình minh|Sunrise
sunset|Hoàng hôn|Sunset
night|Đêm trăng|Moonlight
freeze|Dừng thời gian|Freeze time
ambientOnly|Chỉ nghe thiên nhiên|Ambience only
master|Âm lượng|Volume
reduce|Giảm chuyển động|Reduced motion
settings|Cài đặt|Settings
graphics|Đồ họa|Graphics
controls|Điều khiển|Controls
accessibility|Trợ năng|Accessibility
preset|Chất lượng|Quality
low|Thấp|Low
balanced|Cân bằng|Balanced
high|Cao|High
ultra|Rất cao|Ultra
print|Ảnh tĩnh|Photo
scale|Tỉ lệ hiển thị|Render scale
dpr|Giới hạn điểm ảnh|DPR limit
shadows|Độ nét bóng|Shadow map
density|Mật độ cây cỏ|Foliage
range|Tầm nhìn|View distance
effects|Hiệu chỉnh màu|Colour grade
reflections|Phản chiếu hồ|Lake reflection
cap|Giới hạn FPS|FPS cap
muted|Tắt tiếng|Mute all
music|Âm lượng nhạc|Music volume
chill|Nhạc thư giãn|Chill music
musicOn|Bật nhạc thư giãn|Turn on chill music
musicOff|Tắt nhạc thư giãn|Turn off chill music
ambience|Môi trường|Ambience
sfx|Hiệu ứng|Effects
ui|Giao diện|Interface
lang|Ngôn ngữ|Language
vi|Tiếng Việt|Tiếng Việt
en|English|English
sensitivity|Độ nhạy chuột|Mouse sensitivity
touch|Độ nhạy cảm ứng|Touch sensitivity
invert|Đảo trục dọc|Invert vertical
speed|Tốc độ đi bộ|Walk speed
sway|Nhịp bước camera|Head bob
timescale|Tốc độ thời gian|Clock speed
font|Cỡ chữ|Text size
contrast|Tương phản cao|High contrast
autoFish|Tự thu dây|Auto reel
simple|Tự pha đồ uống|Simple brewing
defaults|Khôi phục mặc định|Reset defaults
help|Cách chơi|How to play
full|Toàn màn hình|Full screen
touchGuide|Kéo bên trái để đi, bên phải để nhìn. Chạm tên đồ vật để tương tác.|Drag left to walk and right to look. Tap a prompt to interact.
keys|Shift đi nhanh · I túi đồ · J nhật ký · F máy ảnh · B trang trí · M nhạc · H ẩn giao diện. Bấm biểu tượng chuột để khóa con trỏ.|Shift to walk faster · I inventory · J journal · F camera · B decorate · M music · H hide controls. Use the mouse icon to lock the pointer.
route|Vườn nằm bên hông nhà, kho củi ở phía đối diện. Theo lối đất xuống hồ hoặc đi qua rừng sau nhà để lên đồi.|The garden is beside the cabin, across from the woodshed. Follow the path down to the lake or walk behind the cabin to reach the ridge.
preferencesError|Không lưu được cài đặt trên thiết bị.|Settings cannot be saved on this device.
controlsHint|Nhìn về phía đồ vật để tương tác. Chạm màn hình để hiện lại giao diện đã ẩn.|Look towards an object to interact. Tap the scene to restore hidden controls.
start|Bắt đầu|New game
resume|Tiếp tục|Resume
continue|Chơi tiếp|Continue
pause|Tạm dừng|Pause
home|Về hiên nhà|Return to cabin
menu|Về màn hình chính|Main menu
close|Đóng|Close
back|Quay lại|Back
door|Mở cửa|Open door
shut|Đóng cửa|Close door
porch|Đèn hiên|Porch lights
lamp|Đèn bàn|Table lamp
woodpile|Lấy củi và nguyên liệu|Gather wood and supplies
fire|Lò sưởi|Fireplace
camp|Lửa trại|Campfire
curtain|Rèm cửa|Curtains
porchSeat|Ngồi ở hiên|Sit on the porch
jetty|Ngồi ở bến|Sit on the pier
lookout|Ngắm thung lũng|Valley overlook
log|Ngồi bên lửa|Sit by the fire
reading|Ghế đọc sách|Reading chair
stand|Đứng lên|Stand up
radio|Radio|Radio
on|Bật|On
off|Tắt|Off
missingWood|Cần củi từ kho cạnh hiên nhà.|Get wood from the shed beside the porch.
tomorrow|Ngày mai sẽ có thêm đồ.|More supplies arrive tomorrow.
move|Lùi lại một bước để mở lối.|Step back to clear the door.
drag|Kéo để nhìn quanh|Drag to look around
lock|Điều khiển bằng chuột|Lock mouse
bag|Túi đồ|Inventory
all|Tất cả|All
supplies|Vật dụng|Supplies
seeds|Hạt giống|Seeds
seed|Hạt|Seed
plants|Cây|Plants
fish|Cá|Fish
drinks|Đồ uống|Drinks
decor|Trang trí|Decoration
wood|Củi|Firewood
beans|Hạt cà phê|Coffee beans
cacao|Bột cacao|Cocoa powder
mint|Bạc hà|Mint
rod|Cần câu|Fishing rod
can|Bình tưới|Watering can
daisy|Cúc trắng|Daisy
lavender|Oải hương|Lavender
sunflower|Hướng dương|Sunflower
berry|Dâu tây|Strawberry
aster|Thạch thảo|Wild aster
rug|Thảm dệt|Woven rug
picture|Tranh núi|Mountain print
cushion|Gối tựa|Cushion
pot|Chậu cây|Potted plant
books|Chồng sách|Books
chair|Ghế gỗ|Wooden chair
mug|Tách sứ|Ceramic mug
vase|Lọ hoa|Flower vase
wreath|Vòng lá|Leaf wreath
candle|Nến|Candle
basket|Giỏ mây|Basket
day|Ngày|Day
empty|Chưa có gì ở đây.|Nothing here yet.
new|Một khởi đầu mới|A fresh start
catName|Tên chú mèo của bạn|Your cat's name
enter|Đến căn nhà|Enter the cabin
about|Giới thiệu|About
credits|Một kỳ nghỉ nhỏ bên hồ. Hình ảnh và âm thanh được tạo riêng cho Little Cabin. Game sử dụng Three.js theo giấy phép MIT.|A small retreat on the lakeshore. Original art and sound for Little Cabin. Made with Three.js under the MIT license.
error|Không thể mở cảnh 3D. Hãy bật tăng tốc đồ họa, kiểm tra WebGL2 và tải lại.|The 3D scene could not start. Enable graphics acceleration, check WebGL2 and reload.
retry|Thử lại|Retry
loading|Đang mở lối vào rừng|Preparing the forest
guide|WASD để đi · Kéo để nhìn · E để tương tác · Esc để nghỉ|WASD to walk · Drag to look · E to interact · Esc to pause
skip|Bỏ qua|Skip
`
  .trim()
  .split('\n')
  .map((row) => row.split('|'))
export const vi: Record<string, string> = Object.fromEntries(rows.map(([id, v]) => [id, v]))
export const en: Record<string, string> = Object.fromEntries(rows.map(([id, , v]) => [id, v]))
export type Language = 'vi' | 'en'
export function label(id: string, lang: Language = 'vi'): string {
  if (id.startsWith('seed-')) return label('seed', lang) + ' · ' + label(id.slice(5), lang)
  return (lang === 'vi' ? vi : en)[id] || en[id] || id
}
export const escapeHtml = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
