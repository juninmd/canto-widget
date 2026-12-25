<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · **فارسی** · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> ** وظایف با یادآوری، یادداشت، تاریخچه کلیپ بورد، دستور کار با هشدارهای جلسه، رونوشت ها و GitHub PRs شما
> در یک پنجره کوچک که به گوشه صفحه سنجاق شده است.** با `Ctrl+Alt+C` ظاهر می شود، در صورت عدم نیاز پنهان می شود
> و همه چیز را بدون حساب و سرور روی دستگاه شما رمزگذاری می کند.

## 🌐 زبانها

Canto **42 زبان رابط** را ارائه می دهد که هر کدام README مخصوص به خود را دارند. مورد خود را در **تنظیمات → زبان** انتخاب کنید.
انتخابگر قابل جستجو از نام های زبان مادری استفاده می کند و حالت خودکار از زبان سیستم اصلی شما پیروی می کند.
عربی، عبری و فارسی از متن راست به چپ استفاده می کنند. کاتالوگ های زبان اضافی بر حسب تقاضا بارگذاری می شوند.

40 کاتالوگ رابط جدید و 31 ترجمه جدید README ترجمه ماشینی هستند و تاکنون انجام نشده است.
توسط افراد بومی بررسی شده است. پرتغالی و انگلیسی کاتالوگ های رابط اصلی باقی می مانند. برچسب سینی و
عناوین اعلان ها از زبان انتخاب شده پیروی می کنند. برخی از جزئیات هشدار ادغام به انگلیسی باز می گردد،
و خطاهای باطن در پرتغالی باقی می مانند. نحو عنوان کار، کلمات کلیدی پرتغالی و انگلیسی موجود را حفظ می کند.


## ✨ چرا Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

اگر بین جلسات، PRs و موارد معلق کوچک زندگی می کنید، در نهایت پنج برنامه باز خواهید داشت. Canto همه چیز را وارد می کند
یک مکان

🔒 **به طور پیش فرض رمزگذاری شده است.** Argon2id + AES-256-GCM با رمز عبور اصلی؛ کلید فقط در RAM وجود دارد.
Windows Hello اختیاری است.

🏠 **اطلاعات شما نزد شما می ماند.** تله متری صفر، سرور صفر، بدون نیاز به حساب کاربری. پشتیبان گیری یک رمزگذاری شده است
فایل `.canto`.

⏰ **شما آن را از دست نخواهید داد.** 1 دقیقه قبل از جلسه و در زمان یادآوری، ویجت ظاهر می شود، یک صدا پخش می شود و
یک اعلان با **تعویق 10 دقیقه** ارسال می کند.

🪶 **Light.** Tauri v2 (Rust + نمای وب سیستم) به جای Electron: یک نصب کننده 9.7 مگابایتی.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **همیشه به روز است.** از داخل برنامه به روز می شود و فقط مواردی را که با کلید پروژه امضا شده است نصب می کند.

</td>
</tr>
</table>

## 🧰 ویژگی ها

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ وظایفی که به شما یادآوری می کنند

چک لیست روزانه با زمان و تکرار (هر روز، روزهای هفته یا هفتگی). **`Daily at 9:30am`** را تایپ کنید و
یادآوری قبلاً تنظیم شده است. **`!high`** (یا `!alta`، `!média`، `!baixa`) را برای اولویت اضافه کنید، یا روی نقطه روی ردیف کلیک کنید تا آن را چرخه کنید. عناوین طولانی به جای قطع شدن، بسته می شوند. **تمرکز تایمر** روی هر کاری: آن را تخمین بزنید، ▶ را فشار دهید و نواری که در زیر هر برگه سنجاق شده است، زمان را در مقابل آن می شمارد (به محض رفتن قرمز). زمان در هر دقیقه در خرک ذخیره می شود. **خلاصه روز** آماده چسباندن (وظایف، زمان متمرکز، جلسات با کل زمان، PRs/MRs باز، ادغام، بازبینی و بسته شدن بدون ادغام)، **گزارش هفتگی و ماهانه** در علامت گذاری، و **از دیروز موارد معلق** را جمع آوری کنید. **عکسبرداری سریع** (`Ctrl+Alt+N`، `Ctrl+Cmd+N` در macOS) بدون باز کردن ویجت، یک کار یا یادداشت را از هر برنامه ای یادداشت می کند.

</td>
</tr>
<tr>
<td>

### 📅 جلسه شروع شد؟ به شما می گوید.

به جلسه بعدی با `Ctrl+Alt+M` (`Ctrl+Cmd+M` در macOS) بپیوندید. اگر ثبت نام انجام نشد، Canto تلاش می کند
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` در macOS)؛ اگر هر دو در دسترس نباشند، منوی سینی در دسترس باقی می ماند.

رویدادهای امروز از تقویم Google (فقط خواندنی) می آیند. یک دقیقه قبل از آن، ویجت با پرش روی صفحه نمایش
**به Meet** بپیوندید، یک صدا پخش می کند و یک اعلان سیستم ارسال می کند، هر برگه ای که در آن هستید یا حتی اگر پنهان باشد.
هر کارت نشانی با پاسخ شما نشان می دهد (پذیرفته شده، شاید رد شده، در انتظار). روی رویداد کلیک کنید تا ببینید چه کسی سازماندهی کرده است
آن، دستور کار، هر مهمان با یک آواتار حروف اول و پاسخ آنها، و پیوست‌ها، مانند یادداشت‌های جمینی.
خط برتر **موقعیت رایگان بعدی** حداقل 15 دقیقه ای را به شما می گوید (دعوت های رد شده و رویدادهای تمام روز اینطور نیست
شمارش)، و رویدادهایی که همپوشانی دارند، نشان **تعارض** به نام رویداد دیگر دریافت می کنند. نمای **امروز** با جلسه در حال انجام است (زمان باقی مانده، دکمه پیوستن، هشدار برخورد) یا جلسه بعدی، سپس **روز در یک خط** (جلسات، وظایف و زمان آزاد در ساعات کاری، با شمارش زمان جلسه، زمان آزاد و درگیری ها) و یک جدول زمانی که در آن جلسات، وظایف با یک زمان و شکاف های رایگان، ردیف هایی هستند که از قبل با یک کار کنار گذاشته شده اند.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ یادداشت ها به عنوان کارت

کارت‌های قابل جستجو با `#tags`، پین کردن به بالا و فیلتر برچسب با یک کلیک؛ هر کارت شروع یادداشت **ارائه شده** (عناوین، چک لیست ها، کدها، پیوندها) را نشان می دهد، نه علامت گذاری خام. یک **ویرایشگر WYSIWYG** با یک ویرایشگر فشرده
نوار قالب بندی (پررنگ، مورب، کد، عنوان، لیست ها، چک لیست هایی که درست در متن تیک می زنید، بلوک های کد با نحو
برجسته کردن، پیوندها، تصاویر) و میانبرهای علامت گذاری در حین تایپ (`# `، `- `، `[ ] `، ` ``` `). ضامن **MD**
علامت گذاری خام را نشان می دهد، که همچنان نحوه ذخیره، جستجو، همگام سازی و صادر کردن یادداشت ها است. پیوندها با باز می شوند
`Ctrl`+ کلیک کنید، فقط http(s). چسباندن، رها کردن یا پیوست کردن تصاویر (PNG، JPEG، GIF، WebP تا 2 مگابایت)، که هر کدام به تنهایی مهر و موم شده است
فایل رمزگذاری شده، در داخل یادداشت و به صورت ریز عکسها روی کارت نشان داده شده است. آنها در این دستگاه، خارج از `.canto` می مانند
پشتیبان گیری هزاران یادداشت را مدیریت می کند: فهرست صفحه بندی شده است و جستجو همه آنها را پوشش می دهد.

</td>
</tr>
<tr>
<td>

### 📋 کلیپ‌بوردی که هرگز فراموش نمی‌شود (یا درز نمی‌کند)

تاریخچه رمزگذاری شده با جستجو و پین. پیوندها، رنگ ها و کدها را تشخیص می دهد. یک مورد را برای **کپی بازنویسی** نگه دارید:
فرمت JSON یا فشرده، نوشتار در یک خط، حروف بزرگ یا کوچک (ورود تاریخچه همانطور که بود باقی می ماند). یک کپی غول پیکر (یک لاگ 100 مگابایتی) اینطور نیست
فریز کردن هر چیزی: شروع را حفظ می کند و به شما هشدار می دهد. در ویندوز، از هر چیزی که مدیران رمز عبور به عنوان علامت گذاری می کنند، صرف نظر می کند
حساس

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 GitHub شما در یک نگاه

**بازبینی از من درخواست شد**، به من اختصاص داده شد، PRs و مسائلی که باز کردم، با نماد PR یا شماره و اینکه چه کسی باز شد
آن را پیش‌نویس‌ها، PRs **منتظر بازبینی شما** و PRs ** متوقف شده** به مدت یک هفته برجسته هستند، و هر PR مقدار کمی را به همراه دارد
**نشان CI** (گذرانده، ناموفق، در حال اجرا یا عدم وجود CI) از چک های اصلی آن. وقتی کسی ** از شما درخواست می کند
بررسی **، یک اعلان سیستم عامل به شما می گوید (به طور پیش فرض روشن است، آن را در تنظیمات خاموش کنید). فیلتر بر اساس متن، `repo:` یا `label:`، PRs فقط یا فقط مشکلات، مرتب‌سازی بر اساس به‌روزرسانی، ایجاد یا نظرات، و
با **نمایش بیشتر** پیمایش کنید. به نمای **نظرات** بروید تا یک شبکه **کاتالوگ نظرات** از همه کسانی که روی PRs شما نظر داده اند (آواتارها، نشان های انسان در مقابل ربات، تعداد نظرات، جستجو، فیلتر ربات، صفحه بندی پیشرونده) و نظرات آنها را مشاهده کنید. همچنین از **GitLab.com و میزبانی خود GitLab** پشتیبانی می کند، با یک کش 5 دقیقه ای که
محدودیت نرخ را رعایت می کند. با یک نشانه شخصی فقط خواندنی یا از مرورگر (جریان دستگاه) وارد شوید.

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam بدون خروج از ویجت

چهار زبانه فرعی برای Steam: **تخفیف های لیست آرزوها** (بزرگترین تخفیف در ابتدا، هر کدام با چیزی که پس انداز می کند)، **فروشندگان برتر**
رتبه‌بندی شده، **اکنون بازی کنید** (هر بازی Steam گزارش‌های دو هفته گذشته را گزارش می‌کند) و **کاتالوگ به ترتیب رتبه‌بندی**، صفحه‌بندی شده
با **بار بیشتر** تا به بقیه فروشگاه برسد. هر ردیف دارای **هنر کپسولی**، **نمره نقد** است.
با عبارات خود Steam و تعداد بررسی ها، قیمت خط خورده، قیمت واقعی و مقدار
تخفیف صرفه جویی می کند - و فهرست کل پس انداز را جمع می کند. لیست های عمومی فقط به **SteamID64** شما نیاز دارند. یک اختیاری
**Steam کلید وب API** بازی های اخیر را با زمان پخش آنها اضافه می کند. برگه به طور پیش فرض شروع می شود، یک کادر انتخاب دورتر
در تنظیمات

</td>
</tr>
<tr>
<td>

### ⚙️ تنظیمات و به روز رسانی خودکار

تغییر رمز اصلی، Windows Hello، پشتیبان گیری `.canto`، یک پوشه همگام سازی شده با ادغام خودکار (Dropbox،
OneDrive، Syncthing...)، با سیستم و بخش **به روز رسانی** شروع کنید، با **نسخه نصب شده** و
**آخرین منتشر شده** در کنار هم و دکمه ای برای به روز رسانی و راه اندازی مجدد.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

همچنین دارای 🎙️ **جلسات**، یک برگه فرعی از دستور کار در کنار لیست و روز: یادداشت ها و رونوشت های جمینی از
دو هفته گذشته، به‌علاوه رونوشت‌های `.vtt`، `.srt`، `.txt` و `.md` از یک پوشه محلی، پاکسازی شده و قابل جستجو هستند.

🤖 **مدل‌های هوش مصنوعی** (به طور پیش‌فرض در نوار برگه، **بدون کلید API یا حساب**): LLM‌های رتبه‌بندی شده توسط
[Artificial Analysis](https://artificialanalysis.ai) **شاخص هوش**، از صفحه تابلوی امتیازات عمومی آن بخوانید،
با نوار امتیاز، سازنده، قیمت هر 1 میلیون توکن و سرعت، قابل مرتب‌سازی بر اساس هوش، قیمت یا سرعت. در واکشی می شود
اکثراً هر 3 ساعت یک بار، و انتخاب کردن 🔔 به شما اطلاع می دهد که یک
مدل ** وارد 10 برتر می شود** یا **در داخل آن صعود می کند** (هر 6 ساعت یکبار در حالی که قفل خرک باز است بررسی می شود)، با
نشان های "جدید" و "بالا" برای یک هفته.

🌙 **مزاحم نشوید:** در تنظیمات یا سینی، بی‌صدا کردن هشدارهای جلسه، یادآوری‌های کار، هشدارهای وضعیت و هر
اعلان سیستم به مدت 30 دقیقه، 1 ساعت، 2 ساعت، تا فردا یا تا زمانی که آن را خاموش کنید. یک ماه در نوار بالا نشان می دهد
وقتی تمام می شود؛ یک کلیک آن را خاموش می کند. از راه اندازی مجدد جان سالم به در می برد و خود به خود به پایان می رسد.

🔔 **هر هشدار در یک صفحه:** زنگ در هدر (شمارش و رنگ در زمانی که چیزی در انتظار است) باز می شود
هشدارها در کل پنجره در هر حالت: یک کارت در هر هشدار با اقداماتش، **رد کردن همه**، و آنچه بود
امروز تحت آنها حل شد - بدون هیچ چیز معلق، اینگونه است که شما هنوز به گزارش امروز می رسید. از بارانداز، یک کلیک
همچنان آن هشدار واحد را در بالای پنجره معمولی باز می کند.

⌨️ **همه چیز بر اساس صفحه کلید:** `Alt+1`…`Alt+9` تغییر زبانه ها، `N` ایجاد، `/` جستجو، `F11` تمام صفحه، `Alt+L`
قفل می کند و `?` میانبرها را فهرست می کند. `Ctrl+Shift+P` (`Cmd+Shift+P` در macOS) یک **پالت فرمان** را با هر
اقدام بر اساس نام: رفتن به یک برگه، کار یا یادداشت جدید، پیوستن به جلسه بعدی، کپی کردن خلاصه روز، تغییر پوسته، قفل کردن.

## 🎨 شش پوست

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>پیش فرض</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Glass</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Light</b></td>
</tr>
</table>

و **سیستم را دنبال کنید** که به همراه سیستم عامل بین روشن و تاریک سوئیچ می کند. همه از کنتراست AA عبور می کنند.

## ⬇️ نصب کنید

نصب کننده پلتفرم خود را از **[Releases](https://github.com/juninmd/canto-widget/releases)** دانلود کنید:

| سیستم | فایل |
|---|---|
| 🪟 ویندوز 10/11 | `Canto_x.y.z_x64-setup.exe` (توصیه می شود) یا `.msi` |
| 🍎 macOS | `.dmg` برای Apple Silicon یا Intel |
| 🐧 لینوکس | `.AppImage`، `.deb` یا `.rpm` |

1. در اولین اجرا، **رمز عبور اصلی** را ایجاد می کنید. هیچ بازیابی وجود ندارد: رمز عبور را گم کنید، داده ها را از دست بدهید.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` در macOS) ویجت را نشان داده و پنهان می کند.
3. انجام شد. هنگامی که نسخه جدید ارسال می شود، Canto به شما اطلاع می دهد و **تنظیمات → به روز رسانی** با یک کلیک به روز می شود.

> [!توجه]
> نصب‌کننده‌ها هنوز با کد امضا نشده‌اند: SmartScreen (ویندوز) و Gatekeeper (macOS) در اولین راه‌اندازی هشدار می‌دهند.
> به‌روزرسانی‌های خودکار قبل از اجرا با امضای خود پروژه تأیید می‌شوند.

مانیفست های آماده برای winget و Homebrew (به علاوه یک اسکلت برای Flatpak، در حال حاضر مسدود شده) زندگی می کنند
[`packaging/`](packaging/README.md) - به صورت محلی آماده و تأیید شده است، اما هنوز برای آن ها منتشر نشده است
مخازن: انتشار یک تصمیم و اقدام دستی توسط نگهدارنده است.

## 🔒 امنیت در یک نگاه

| لایه | حفاظت |
|---|---|
| طاق | Argon2id (19 مگابایت، t=2) → AES-256-GCM، یک نوبت جدید در هر نوشتن، نوشتن اتمی با `fsync` |
| کلید | فقط RAM، در حالت قفل صفر شده است. قفل خودکار قابل تنظیم (5 تا 60 دقیقه بیکار، 15 دقیقه به طور پیش فرض) |
| شبکه | فقط فرآیند Rust با شبکه صحبت می کند. webview منشأ راه دور (CSP) ندارد و هرگز توکن ها را نمی بیند |
| Google | اختیاری، فقط `calendar.events.readonly`، `directory.readonly` (عکس های همکاران فضای کاری در لیست مهمان) به علاوه نمایه، OAuth با PKCE و حلقه بک |
| GitHub | توکن اختیاری و رمزگذاری شده موارد فقط در صورتی باز می شوند که پیوند `https://github.com/` |
| GitLab | آدرس و رمز اختیاری، رمزگذاری شده؛ فقط `https://`، بدون تغییر مسیر، پیوندها فقط از نمونه پیکربندی شده |
| به روز رسانی | فقط بسته ای را نصب می کند که توسط کلید پروژه امضا شده باشد. دانلود دستکاری شده قبل از اجرا حذف می شود |

مدل کامل، پشتیبان گیری، ادغام بین ماشین ها و محل زندگی هر فایل: [docs/seguranca.md](../seguranca.md).
ایرادی پیدا کردی؟ [SECURITY.md](../../SECURITY.md).

## 📚 مستندات

| سند | چه چیزی در آن است |
|---|---|
| 📖 [User guide](../uso.md) | زبانه ها، وظایف تکرار شونده، میانبرها، پوسته ها، دسترسی، پنجره، به روز رسانی و شروع با سیستم |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | دستور کار Google و GitHub (توکن شخصی یا جریان دستگاه) |
| 🛡️ [Security and data](../seguranca.md) | مدل تهدید، `.canto` پشتیبان گیری، ادغام، تغییر رمز عبور، فایل های روی دیسک |
| 📊 [Benchmark](../benchmark.md) | تست های Todoist، TickTick، Obsidian، Joplin، Raycast، PowerToys، CopyQ، Ditto، MeetingBar، Gitify و حجم |
| 📝 [CHANGELOG](../../CHANGELOG.md) | آنچه در هر نسخه تغییر کرد |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | محیط، آزمایشات، PRs و نحوه انتشار نسخه |
| 🤖 [Agent guide](../../AGENTS.md) | قراردادها و تله ها برای هر کسی که کد را با هوش مصنوعی ویرایش می کند |
| ⬇️ [Installation](../instalacao.md) | نصب کنید |
| 🗂️ [Tabs](../abas.md) | برگه های قابل مشاهده |
| ⚙️ [Settings](../ajustes.md) | تنظیمات |
| ⌨️ [Shortcuts](../atalhos.md) | میانبرهای صفحه کلید |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | زبانها |

## 🛠️ توسعه

پیش نیازها: [Bun](https://bun.sh) ≥ 1.2، پایدار Rust ≥ 1.85 و
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) برای سیستم شما.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

وب‌نماها پس از حالت Rust ایجاد می‌شوند و سینی اولیه می‌شود، بنابراین تماس‌های IPC راه‌اندازی نمی‌توانند با راه‌اندازی رقابت کنند.

هر PR CI را در Windows، macOS و Linux اجرا می کند. مرسوم `fix`، `feat` و commit های شکستن در `main` ادغام شدند
یک تگ SemVer، یادداشت‌های انتشار تولید شده و نصب‌کننده‌های امضا شده که به صورت موازی ساخته شده‌اند را دریافت کنید. انتشار پس از تأیید منتشر می شود (جزئیات در
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 مجوز

[MIT](../../LICENSE) © آنتونیو کارلوس

<div align="center"><sub>ساخته شده با 🦀 Rust، ⚛️ React و ☕ برای کسانی که بین جلسات زندگی می کنند.</sub></div>
