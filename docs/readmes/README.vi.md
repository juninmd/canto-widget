<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · **Tiếng Việt** · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Nhiệm vụ có lời nhắc, ghi chú, lịch sử clipboard, chương trình làm việc có cảnh báo cuộc họp, bản ghi và GitHub PRs của bạn
> trong một cửa sổ nhỏ được ghim vào góc màn hình.** Bật lên với `Ctrl+Alt+C`, ẩn khi bạn không cần
> nó và giữ mọi thứ được mã hóa trên máy của bạn, không cần tài khoản và không cần máy chủ.

## 🌐 Ngôn ngữ

Canto cung cấp **42 ngôn ngữ giao diện**, mỗi ngôn ngữ có README riêng. Chọn của bạn trong **Cài đặt → Ngôn ngữ**;
bộ chọn có thể tìm kiếm sử dụng tên ngôn ngữ bản địa và chế độ tự động tuân theo ngôn ngữ hệ thống chính của bạn.
Tiếng Ả Rập, tiếng Do Thái và tiếng Ba Tư sử dụng văn bản từ phải sang trái. Danh mục ngôn ngữ bổ sung tải theo yêu cầu.

40 danh mục giao diện mới và 31 bản dịch README mới là bản dịch máy và chưa được
được người bản ngữ đánh giá. Tiếng Bồ Đào Nha và tiếng Anh vẫn là danh mục giao diện ban đầu. Nhãn khay và
tiêu đề thông báo tuân theo ngôn ngữ đã chọn; một số chi tiết cảnh báo tích hợp chuyển sang tiếng Anh,
và lỗi phụ trợ vẫn còn bằng tiếng Bồ Đào Nha. Cú pháp tiêu đề nhiệm vụ giữ nguyên các từ khóa tiếng Bồ Đào Nha và tiếng Anh hiện có.


## ✨ Tại sao Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Nếu bạn đang bận giữa các cuộc họp, PRs và các mục nhỏ đang chờ xử lý thì bạn sẽ mở được năm ứng dụng. Canto đặt tất cả vào
một nơi.

🔒 **Được mã hóa theo mặc định.** Argon2id + AES-256-GCM bằng mật khẩu chính; chìa khóa chỉ tồn tại trong RAM.
Windows Hello tùy chọn.

🏠 **Dữ liệu của bạn luôn ở bên bạn.** Không cần đo từ xa, không cần máy chủ, không cần tài khoản. Bản sao lưu được mã hóa duy nhất
`.canto` tệp.

⏰ **Bạn sẽ không bỏ lỡ.** 1 phút trước cuộc họp và vào thời điểm nhắc nhở, tiện ích này sẽ bật lên, phát âm thanh và
gửi thông báo với **báo lại 10 phút**.

🪶 **Light.** Tauri v2 (Rust + chế độ xem web hệ thống) thay vì Electron: trình cài đặt 9,7 MB.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Luôn cập nhật.** Cập nhật từ bên trong ứng dụng và chỉ cài đặt những gì được ký bởi khóa riêng của dự án.

</td>
</tr>
</table>

## 🧰 Tính năng

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Nhiệm vụ nhắc nhở bạn

Danh sách kiểm tra hàng ngày với thời gian và tần suất lặp lại (hàng ngày, các ngày trong tuần hoặc hàng tuần). Nhập **`Daily at 9:30am`** và
lời nhắc đã được đặt; thêm **`!high`** (hoặc `!alta`, `!média`, `!baixa`) cho mức độ ưu tiên hoặc nhấp vào dấu chấm trên hàng để xoay vòng. Tiêu đề dài được bọc lại thay vì bị cắt bỏ. **Đồng hồ hẹn giờ tập trung** vào bất kỳ tác vụ nào: đưa ra ước tính cho tác vụ đó, nhấn vào phím ► và một thanh được ghim bên dưới mỗi tab sẽ đếm thời gian thực hiện tác vụ đó (màu đỏ khi bạn thực hiện xong); thời gian được lưu vào vault mỗi phút. **Tóm tắt ngày** sẵn sàng để dán (nhiệm vụ, thời gian tập trung, cuộc họp với tổng thời gian, PRs/MRs đã mở, hợp nhất, xem xét và đóng mà không hợp nhất), **báo cáo hàng tuần và hàng tháng** trong phần đánh dấu và **kéo qua các mục đang chờ xử lý** từ ngày hôm qua. **Chụp nhanh** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` trên macOS) ghi lại một tác vụ hoặc ghi chú từ bất kỳ ứng dụng nào mà không cần mở tiện ích.

</td>
</tr>
<tr>
<td>

### 📅 Cuộc họp bắt đầu? Nó cho bạn biết.

Tham gia cuộc họp tiếp theo với `Ctrl+Alt+M` (`Ctrl+Cmd+M` trên macOS). Nếu đăng ký không thành công, Canto sẽ thử
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` trên macOS); menu khay vẫn khả dụng nếu cả hai đều không khả dụng.

Sự kiện hôm nay đến từ Lịch Google (chỉ đọc). Một phút trước, tiện ích sẽ nhảy lên màn hình với
**tham gia Meet**, phát âm thanh và gửi thông báo hệ thống, cho dù bạn đang truy cập tab nào hay ngay cả khi tab đó bị ẩn.
Mỗi thẻ hiển thị một huy hiệu có câu trả lời của bạn (được chấp nhận, có thể, bị từ chối, đang chờ). Bấm vào sự kiện để xem ai tổ chức
nó, chương trình nghị sự, mỗi vị khách có hình đại diện viết tắt và câu trả lời của họ cũng như các tệp đính kèm, chẳng hạn như ghi chú của Song Tử.
Dòng trên cùng cho bạn biết **vị trí miễn phí tiếp theo** kéo dài ít nhất 15 phút (lời mời bị từ chối và sự kiện cả ngày không
count) và các sự kiện trùng nhau sẽ nhận được huy hiệu **xung đột** khi đặt tên cho sự kiện khác. Chế độ xem **Hôm nay** dẫn đến cuộc họp đang diễn ra (thời gian còn lại, nút tham gia, cảnh báo xung đột) hoặc cuộc họp tiếp theo, sau đó là **ngày trên một dòng** (các cuộc họp, nhiệm vụ và thời gian rảnh trong suốt giờ làm việc, với thời gian họp, thời gian rảnh và xung đột được tính) và một dòng thời gian trong đó các cuộc họp, nhiệm vụ có thời gian và khoảng trống còn trống là các hàng riêng: một khoảng trống đưa ra để phù hợp với một nhiệm vụ chưa được tính thời gian và những gì đã quá hạn sẽ được gấp lại.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Ghi chú dưới dạng thẻ

Thẻ có thể tìm kiếm được với `#tags`, ghim lên đầu và bộ lọc thẻ bằng một cú nhấp chuột; mỗi thẻ hiển thị phần đầu của ghi chú **được hiển thị** (tiêu đề, danh sách kiểm tra, mã, liên kết), không phải đánh dấu thô. **Trình soạn thảo WYSIWYG** với thiết kế nhỏ gọn
thanh định dạng (in đậm, in nghiêng, mã, tiêu đề, danh sách, danh sách kiểm tra bạn đánh dấu ngay trong văn bản, khối mã có cú pháp
đánh dấu, liên kết, hình ảnh) và các phím tắt đánh dấu khi bạn nhập (`# `, `- `, `[ ] `, ` ``` `); nút chuyển đổi **MD**
hiển thị đánh dấu thô, đây vẫn là cách ghi chú được lưu trữ, tìm kiếm, đồng bộ hóa và xuất. Liên kết mở bằng
`Ctrl`+nhấp chuột, chỉ http(s). Dán, thả hoặc đính kèm hình ảnh (PNG, JPEG, GIF, WebP tối đa 2 MB), mỗi hình ảnh được niêm phong riêng
tập tin được mã hóa, hiển thị bên trong ghi chú và dưới dạng hình thu nhỏ trên thẻ; họ ở trên máy này, bên ngoài `.canto`
bản sao lưu. Xử lý hàng nghìn ghi chú: danh sách được phân trang và tìm kiếm bao gồm tất cả chúng.

</td>
</tr>
<tr>
<td>

### 📋 Clipboard không bao giờ quên (hoặc rò rỉ)

Lịch sử được mã hóa với tìm kiếm và ghim; nhận ra các liên kết, màu sắc và mã. Di chuột một mục để **sao chép nó được viết lại**:
JSON được định dạng hoặc thu gọn, văn bản trên một dòng, CHỮ HOA hoặc chữ thường (mục lịch sử vẫn giữ nguyên). Một bản sao khổng lồ (nhật ký 100 MB) không
đóng băng mọi thứ: nó giữ nguyên sự khởi đầu và cảnh báo bạn. Trên Windows, nó bỏ qua mọi thứ mà trình quản lý mật khẩu đánh dấu là
nhạy cảm.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 Sơ lược về GitHub của bạn

**Yêu cầu xem xét từ tôi**, được chỉ định cho tôi, PRs và các vấn đề tôi đã mở, với PR hoặc biểu tượng vấn đề và ai đã mở
nó. Bản nháp, PRs **đang chờ bạn xem xét** và PRs **bị đình trệ** trong một tuần và mỗi bản PR đều mang theo một bản nháp nhỏ
**Huy hiệu CI** (đạt, không thành công, đang chạy hoặc không có CI) từ các lần kiểm tra của người đứng đầu. Khi ai đó ** yêu cầu bạn
review**, một thông báo của hệ điều hành sẽ cho bạn biết (bật theo mặc định, tắt trong Cài đặt). Lọc theo văn bản, chỉ `repo:` hoặc `label:`, PRs hoặc chỉ các vấn đề, sắp xếp theo cập nhật, sáng tạo hoặc nhận xét và
cuộn với **hiển thị thêm**. Chuyển sang chế độ xem **Nhận xét** để xem lưới **Danh mục người nhận xét** gồm tất cả những người đã nhận xét về PRs của bạn (hình đại diện, huy hiệu con người và bot, số lượng nhận xét, tìm kiếm, bộ lọc bot, phân trang lũy ​​tiến) và nhận xét của họ. Đồng thời hỗ trợ **GitLab.com và GitLab** tự lưu trữ, với bộ đệm 5 phút
tôn trọng giới hạn tỷ lệ. Đăng nhập bằng mã thông báo cá nhân chỉ đọc hoặc từ trình duyệt (luồng thiết bị).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam mà không cần rời khỏi tiện ích

Bốn tab phụ dành cho Steam: **giao dịch trong danh sách yêu thích** (giảm giá lớn nhất trước, mỗi tab sẽ tiết kiệm được), **sản phẩm bán chạy nhất**
được xếp hạng, **chơi ngay** (mọi trận đấu Steam báo cáo trong hai tuần qua) và **danh mục được sắp xếp theo xếp hạng**, được phân trang
với **tải thêm** để nó đến được phần còn lại của cửa hàng. Mỗi hàng đều có **capsule art**, **điểm đánh giá**
với cách diễn đạt của chính Steam và số lượng bài đánh giá được tính, giá bị gạch bỏ, giá bằng reais và giá trị
giảm giá tiết kiệm - và danh sách cộng tổng số tiền tiết kiệm được. Danh sách công khai chỉ cần **SteamID64** của bạn; một tùy chọn
**Steam Phím API trên web** thêm các trò chơi gần đây cùng với thời gian chơi của chúng. Tab bắt đầu theo mặc định, cách một hộp kiểm
trong Cài đặt.

</td>
</tr>
<tr>
<td>

### ⚙️ Cài đặt và cập nhật tự động

Thay đổi mật khẩu chính, sao lưu Windows Hello, `.canto`, thư mục được đồng bộ hóa với tính năng hợp nhất tự động (Dropbox,
OneDrive, Syncthing...), hãy bắt đầu với hệ thống và phần **Cập nhật**, với **phiên bản đã cài đặt** và
**xuất bản mới nhất** đặt cạnh nhau và một nút để cập nhật và khởi động lại.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Ngoài ra còn có 🎙️ **Cuộc họp**, một tab phụ của Chương trình nghị sự bên cạnh Danh sách và Ngày: Ghi chú và bản ghi của Song Tử từ
hai tuần qua, cùng với các bản ghi `.vtt`, `.srt`, `.txt` và `.md` từ một thư mục cục bộ, đã được dọn dẹp và có thể tìm kiếm được.

🤖 **Mô hình AI** (trên thanh tab theo mặc định, **không có khóa hoặc tài khoản API**): LLM được xếp hạng theo
[Artificial Analysis](https://artificialanalysis.ai) **Chỉ số thông minh**, đọc từ trang bảng xếp hạng công khai của nó,
với thanh điểm, người tạo, giá trên mỗi 1 triệu token và tốc độ, có thể sắp xếp theo mức độ thông minh, giá cả hoặc tốc độ. Nó lấy lúc
hầu hết 3 giờ một lần và tính năng chọn tham gia 🔔 sẽ thông báo cho bạn khi có
mô hình **lọt vào top 10** hoặc **leo vào trong đó** (được kiểm tra 6 giờ một lần khi kho tiền được mở khóa), với
huy hiệu "mới" và "lên" trong một tuần.

🌙 **Không làm phiền:** trong Cài đặt hoặc khay, tắt tiếng cảnh báo cuộc họp, lời nhắc nhiệm vụ, cảnh báo trạng thái và mọi thứ
thông báo hệ thống trong 30 phút, 1 giờ, 2 giờ, cho đến ngày mai hoặc cho đến khi bạn tắt nó đi. Một mặt trăng ở thanh trên cùng hiển thị
khi nó kết thúc; một cú nhấp chuột sẽ tắt nó đi. Nó tồn tại khi khởi động lại và tự kết thúc.

🔔 **Mọi cảnh báo trong một màn hình:** chuông trong tiêu đề (đếm và tô màu khi có nội dung đang chờ xử lý) sẽ mở ra
cảnh báo trên toàn bộ cửa sổ ở bất kỳ chế độ nào: một thẻ cho mỗi cảnh báo với các hành động của nó, **loại bỏ tất cả** và những gì đã được
đã được giải quyết hôm nay theo chúng - không có gì đang chờ xử lý, đó là cách bạn vẫn đạt được nhật ký của ngày hôm nay. Từ bến tàu, một cú nhấp chuột
vẫn mở cảnh báo duy nhất đó trên đầu cửa sổ bình thường.

⌨️ **Mọi thứ bằng bàn phím:** `Alt+1`…`Alt+9` chuyển tab, `N` tạo, `/` tìm kiếm, `F11` toàn màn hình, `Alt+L`
khóa và `?` liệt kê các phím tắt. `Ctrl+Shift+P` (`Cmd+Shift+P` trên macOS) mở **bảng lệnh** với mọi
hành động theo tên: chuyển đến tab, nhiệm vụ hoặc ghi chú mới, tham gia cuộc họp tiếp theo, sao chép tóm tắt trong ngày, chuyển đổi giao diện, khóa.

## 🎨 Sáu giao diện

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Mặc định</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Kính</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Ánh sáng</b></td>
</tr>
</table>

Và **Theo dõi hệ thống**, hệ thống chuyển đổi giữa ánh sáng và bóng tối cùng với hệ điều hành. Tất cả đều vượt qua độ tương phản AA.

## ⬇️ Cài đặt

Tải xuống trình cài đặt cho nền tảng của bạn từ **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Hệ thống | Tập tin |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (được khuyến nghị) hoặc `.msi` |
| 🍎 macOS | `.dmg` cho Apple Silicon hoặc Intel |
| 🐧 Linux | `.AppImage`, `.deb` hoặc `.rpm` |

1. Trong lần chạy đầu tiên, bạn tạo **mật khẩu chính**. Không có cách nào cứu vãn được: mất mật khẩu, mất dữ liệu.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` trên macOS) hiển thị và ẩn tiện ích.
3. Xong. Khi có phiên bản mới xuất xưởng, Canto sẽ thông báo cho bạn và **Cài đặt → Cập nhật** cập nhật chỉ bằng một cú nhấp chuột.

> [!LƯU Ý]
> Trình cài đặt chưa được ký mã: SmartScreen (Windows) và Gatekeeper (macOS) cảnh báo trong lần khởi chạy đầu tiên.
> Cập nhật tự động được xác minh dựa trên chữ ký của chính dự án trước khi chạy.

Các bản kê khai được tạo sẵn cho Winget và Homebrew (cộng với bộ xương cho Flatpak, hiện bị chặn) tồn tại
[`packaging/`](packaging/README.md) — được chuẩn bị và xác minh cục bộ nhưng chưa được xuất bản cho những người đó
kho lưu trữ: xuất bản là một quyết định và hành động thủ công của người bảo trì.

## 🔒 Sơ lược về bảo mật

| Lớp | Bảo vệ |
|---|---|
| Kho tiền | Argon2id (19 MiB, t=2) → AES-256-GCM, một điểm mới trên mỗi lần viết, viết nguyên tử với `fsync` |
| Chìa khóa | Chỉ RAM, bằng 0 khi khóa; tự động khóa có thể định cấu hình (5 đến 60 phút không hoạt động, 15 phút theo mặc định) |
| Mạng | chỉ tiến trình Rust mới kết nối với mạng; chế độ xem web không có Nguồn gốc từ xa (CSP) và không bao giờ thấy mã thông báo |
| Google | tùy chọn, chỉ `calendar.events.readonly`, `directory.readonly` (ảnh của đồng nghiệp Workspace trong danh sách khách mời) cùng với hồ sơ, OAuth với PKCE và loopback |
| GitHub | mã thông báo tùy chọn, được mã hóa; các mục chỉ mở nếu liên kết là `https://github.com/` |
| GitLab | địa chỉ và mã thông báo tùy chọn, được mã hóa; Chỉ `https://`, không chuyển hướng, chỉ liên kết từ phiên bản đã định cấu hình |
| Cập nhật | chỉ cài đặt gói được ký bởi khóa của dự án; một bản tải xuống giả mạo sẽ bị loại bỏ trước khi chạy |

Mô hình đầy đủ, sao lưu, hợp nhất giữa các máy và nơi mỗi tệp tồn tại: [docs/seguranca.md](../seguranca.md).
Tìm thấy một lỗ hổng? [SECURITY.md](../../SECURITY.md).

## 📚 Tài liệu

| Tài liệu | Có gì trong đó |
|---|---|
| 📖 [User guide](../uso.md) | tab, tác vụ định kỳ, phím tắt, giao diện, khả năng truy cập, cửa sổ, cập nhật và bắt đầu với hệ thống |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google chương trình làm việc và GitHub (mã thông báo cá nhân hoặc luồng thiết bị) |
| 🛡️ [Security and data](../seguranca.md) | mô hình mối đe dọa, sao lưu `.canto`, hợp nhất, thay đổi mật khẩu, tập tin trên đĩa |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetBar, Gitify và kiểm tra âm lượng |
| 📝 [CHANGELOG](../../CHANGELOG.md) | những gì đã thay đổi trong mỗi phiên bản |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | môi trường, kiểm tra, PRs và cách xuất bản bản phát hành |
| 🤖 [Agent guide](../../AGENTS.md) | hợp đồng và bẫy cho bất kỳ ai chỉnh sửa mã bằng AI |
| ⬇️ [Installation](../instalacao.md) | Cài đặt |
| 🗂️ [Tabs](../abas.md) | Các tab hiển thị |
| ⚙️ [Settings](../ajustes.md) | Cài đặt |
| ⌨️ [Shortcuts](../atalhos.md) | Phím tắt |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Ngôn ngữ |

## 🛠️ Phát triển

Điều kiện tiên quyết: [Bun](https://bun.sh) ≥ 1,2, ổn định Rust ≥ 1,85 và
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) cho hệ thống của bạn.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Các lượt xem web được tạo sau trạng thái Rust và khay được khởi tạo, do đó, các cuộc gọi IPC khởi động không thể thiết lập cuộc đua.

Mọi PR đều chạy CI trên Windows, macOS và Linux. `fix`, `feat` thông thường và các cam kết vi phạm được hợp nhất thành `main`
nhận thẻ SemVer, ghi chú phát hành được tạo và trình cài đặt đã ký được xây dựng song song; bản phát hành được xuất bản sau khi xác minh (chi tiết trong
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Giấy phép

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Được tạo bằng 🦀 Rust, ⚛️ React và ☕ dành cho những người sống giữa các cuộc họp.</sub></div>
