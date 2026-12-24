<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · **Bahasa Melayu** · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Tugas dengan peringatan, nota, sejarah papan keratan, agenda dengan makluman mesyuarat, transkrip dan GitHub PRs anda
> dalam tetingkap kecil yang disematkan pada penjuru skrin.** Muncul dengan `Ctrl+Alt+C`, bersembunyi apabila anda tidak perlu
> ia dan memastikan segala-galanya disulitkan pada mesin anda, tanpa akaun dan pelayan.

## 🌐 Bahasa

Canto menawarkan **42 bahasa antara muka**, setiap satu dengan README sendiri. Pilih milik anda dalam **Tetapan → Bahasa**;
pemilih yang boleh dicari menggunakan nama bahasa ibunda dan mod automatik mengikut bahasa sistem utama anda.
Arab, Ibrani dan Parsi menggunakan teks kanan ke kiri. Katalog bahasa tambahan dimuatkan atas permintaan.

40 katalog antara muka baharu dan 31 terjemahan README baharu ialah terjemahan mesin dan belum
disemak oleh penutur asli. Portugis dan Inggeris kekal sebagai katalog antara muka asal. Label dulang dan
tajuk pemberitahuan mengikut bahasa yang dipilih; beberapa butiran amaran penyepaduan kembali kepada bahasa Inggeris,
dan ralat bahagian belakang kekal dalam bahasa Portugis. Sintaks tajuk tugasan mengekalkan kata kunci bahasa Portugis dan Inggeris sedia ada.


## ✨ Mengapa Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Jika anda tinggal di antara mesyuarat, PRs dan item kecil yang belum selesai, anda akan mendapat lima apl dibuka. Canto meletakkan semuanya
satu tempat.

🔒 **Disulitkan secara lalai.** Argon2id + AES-256-GCM dengan kata laluan induk; kunci hanya wujud dalam RAM.
Windows Hello pilihan.

🏠 **Data anda kekal bersama anda.** Telemetri sifar, pelayan sifar, tiada akaun diperlukan. Sandaran ialah satu yang disulitkan
`.canto` fail.

⏰ **Anda tidak akan terlepasnya.** 1 minit sebelum mesyuarat dan pada masa peringatan, widget muncul, memainkan bunyi dan
menghantar pemberitahuan, dengan **tunda 10 min**.

🪶 **Ringan.** Tauri v2 (Rust + paparan web sistem) dan bukannya Electron: pemasang 9.7 MB.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Sentiasa terkini.** Kemas kini dari dalam apl dan hanya memasang apa yang ditandatangani oleh kunci projek itu sendiri.

</td>
</tr>
</table>

## 🧰 Ciri-ciri

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Tugasan yang mengingatkan anda

Senarai semak harian dengan masa dan berulang (setiap hari, hari bekerja atau mingguan). Taip **`Daily at 9:30am`** dan
peringatan telah ditetapkan; tambah **`!high`** (atau `!alta`, `!média`, `!baixa`) untuk keutamaan, atau klik titik pada baris untuk mengitarnya. Tajuk panjang membalut bukannya dipotong. **Pemasa fokus** pada sebarang tugasan: berikan anggaran, tekan ▶ dan bar yang disematkan di bawah setiap tab mengira masa menentangnya (merah sebaik sahaja anda melepasi); masa disimpan ke bilik kebal setiap minit. **Ringkasan hari** sedia untuk ditampal (tugas, masa yang difokuskan, mesyuarat dengan jumlah masa, PRs/MRs dibuka, digabungkan, disemak dan ditutup tanpa digabungkan), **laporan mingguan dan bulanan** dalam penurunan nilai dan **tarik semula item yang belum selesai** dari semalam. **Tangkapan pantas** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` pada macOS) mencatat tugas atau nota daripada mana-mana apl, tanpa membuka widget.

</td>
</tr>
<tr>
<td>

### 📅 Mesyuarat bermula? Ia memberitahu anda.

Sertai mesyuarat seterusnya dengan `Ctrl+Alt+M` (`Ctrl+Cmd+M` pada macOS). Jika pendaftaran gagal, Canto cuba
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` pada macOS); menu dulang kekal tersedia jika kedua-duanya tidak tersedia.

Acara hari ini datang daripada Google Kalendar (baca sahaja). Satu minit sebelum itu, widget melompat ke skrin dengan
**sertai Meet**, memainkan bunyi dan menghantar pemberitahuan sistem, mana-mana tab yang anda gunakan atau walaupun ia disembunyikan.
Setiap kad menunjukkan lencana dengan jawapan anda (diterima, mungkin, ditolak, menunggu). Klik acara untuk melihat siapa yang menganjurkan
ia, agenda, setiap tetamu dengan avatar inisial dan jawapan mereka, dan lampiran, seperti nota Gemini.
Baris teratas memberitahu anda **slot percuma seterusnya** sekurang-kurangnya 15 minit (jemputan ditolak dan acara sepanjang hari tidak
kiraan), dan acara yang bertindih mendapat lencana **konflik** yang menamakan acara lain. Pandangan **Hari ini** mendahului dengan mesyuarat sedang berlangsung (tinggal masa, butang sertai, amaran pertembungan) atau yang seterusnya, kemudian **hari dalam satu baris** (mesyuarat, tugasan dan masa lapang sepanjang waktu kerja, dengan masa mesyuarat, masa lapang dan konflik dikira) dan satu garis masa di mana mesyuarat, tugasan dengan masa dan ruang kosong adalah barisan mereka sendiri: satu jurang yang ditawarkan untuk memenuhinya.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Nota sebagai kad

Kad yang boleh dicari dengan `#tags`, pin ke atas dan penapis teg satu klik; setiap kad menunjukkan permulaan nota **diberikan** (tajuk, senarai semak, kod, pautan), bukan penurunan harga mentah. **Editor WYSIWYG** dengan padat
bar pemformatan (tebal, condong, kod, tajuk, senarai, senarai semak yang anda tandakan terus dalam teks, blok kod dengan sintaks
penonjolan, pautan, imej) dan pintasan markdown semasa anda menaip (`# `, `- `, `[ ] `, ` ``` `); togol **MD**
menunjukkan penurunan harga mentah, iaitu cara nota disimpan, dicari, disegerakkan dan dieksport. Pautan dibuka dengan
`Ctrl`+klik, http(s) sahaja. Tampal, lepaskan atau lampirkan imej (PNG, JPEG, GIF, WebP sehingga 2 MB), setiap satu dimeterai dalam imejnya sendiri
fail yang disulitkan, ditunjukkan di dalam nota dan sebagai lakaran kecil pada kad; mereka kekal di mesin ini, di luar `.canto`
sandaran. Mengendalikan beribu-ribu nota: senarai dihalakan halaman dan carian meliputi kesemuanya.

</td>
</tr>
<tr>
<td>

### 📋 Papan klip yang tidak pernah lupa (atau bocor)

Sejarah yang disulitkan dengan carian dan pin; mengenali pautan, warna dan kod. Tuding item untuk **menyalinnya ditulis semula**:
JSON berformat atau padat, teks pada satu baris, HURUF BESAR atau huruf kecil (entri sejarah kekal seperti sedia ada). Salinan gergasi (log 100 MB) tidak
bekukan apa-apa: ia mengekalkan permulaan dan memberi amaran kepada anda. Pada Windows, ia melangkau sebarang tanda pengurus kata laluan sebagai
sensitif.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 GitHub anda sekali imbas

**Semakan diminta daripada saya**, diberikan kepada saya, PRs dan isu yang saya buka, dengan ikon PR atau isu dan siapa yang membuka
ia. Draf, PRs **menunggu semakan anda** dan PRs **terhenti** selama seminggu terserlah, dan setiap PR membawa sekeping kecil
**Lencana CI** (lulus, gagal, berjalan atau tiada CI) daripada semakan komit utamanya. Apabila seseorang **meminta anda
semakan**, pemberitahuan OS memberitahu anda (dihidupkan secara lalai, matikannya dalam Tetapan). Tapis mengikut teks, `repo:` atau `label:`, PRs sahaja atau isu sahaja, mengisih mengikut kemas kini, penciptaan atau ulasan dan
tatal dengan **tunjukkan lagi**. Beralih ke paparan **Ulasan** untuk melihat grid **Katalog Pengulas** semua orang yang mengulas pada PRs anda (avatar, lencana manusia lwn bot, kiraan ulasan, carian, penapis bot, penomboran progresif) dan ulasan mereka. Juga menyokong **GitLab.com dan GitLab** yang dihoskan sendiri, dengan cache 5 minit yang
menghormati had kadar. Log masuk dengan token peribadi baca sahaja atau daripada penyemak imbas (aliran peranti).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam tanpa meninggalkan widget

Empat subtab untuk Steam: **tawaran senarai keinginan** (diskaun terbesar dahulu, setiap satu dengan apa yang jimat), **terlaris**
berperingkat, **main sekarang** (setiap perlawanan Steam melaporkan selama dua minggu lepas) dan **katalog yang dipesan mengikut rating**, dihalakan halaman
dengan **muatkan lebih** supaya ia sampai ke seluruh kedai. Setiap baris membawa **seni kapsul**, **skor ulasan**
dengan perkataan Steam sendiri dan berapa banyak ulasan yang dikira, harga yang dicoret, harga dalam reais dan berapa
penjimatan diskaun — dan senarai itu menambah jumlah penjimatan. Senarai awam hanya memerlukan **SteamID64** anda; pilihan
**Steam Web API kunci** menambahkan permainan terbaru dengan masa permainan mereka. Tab bermula secara lalai, satu kotak pilihan lagi
dalam Tetapan.

</td>
</tr>
<tr>
<td>

### ⚙️ Tetapan dan kemas kini automatik

Tukar kata laluan induk, Windows Hello, sandaran `.canto`, folder yang disegerakkan dengan gabungan automatik (Dropbox,
OneDrive, Syncthing...), mulakan dengan sistem dan bahagian **Kemas kini**, dengan **versi terpasang** dan
**terbaru diterbitkan** sebelah menyebelah dan butang untuk mengemas kini dan memulakan semula.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Juga mempunyai 🎙️ **Mesyuarat**, sub-tab Agenda di sebelah Senarai dan Hari: nota dan transkrip Gemini daripada
dua minggu lepas, ditambah `.vtt`, `.srt`, `.txt` dan `.md` transkrip daripada folder setempat, dibersihkan dan boleh dicari.

🤖 **Model AI** (pada bar tab secara lalai, **tiada kunci atau akaun API**): LLM ditarafkan mengikut
[Artificial Analysis](https://artificialanalysis.ai) **Indeks Perisikan**, baca dari halaman papan pendahulu awamnya,
dengan bar skor, pencipta, harga setiap token 1M dan kelajuan, boleh diisih mengikut kecerdasan, harga atau kelajuan. Ia diambil pada
kebanyakannya sekali setiap 3 jam, dan ikut serta 🔔 memberitahu anda apabila a
model **masuk 10 teratas** atau **mendaki di dalamnya** (diperiksa setiap 6 jam semasa peti besi tidak berkunci), dengan
lencana "baharu" dan "atas" selama seminggu.

🌙 **Jangan ganggu:** dalam Tetapan atau dulang, senyapkan makluman mesyuarat, peringatan tugas, makluman status dan setiap
pemberitahuan sistem selama 30 minit, 1 jam, 2 jam, sehingga esok atau sehingga anda mematikannya. Bulan di bar atas menunjukkan
apabila ia berakhir; satu klik mematikannya kembali. Ia bertahan apabila dimulakan semula dan berakhir dengan sendirinya.

🔔 **Setiap makluman dalam satu skrin:** loceng dalam pengepala (kira dan warna apabila ada yang belum selesai) membuka
makluman pada seluruh tetingkap dalam mana-mana mod: satu kad setiap makluman dengan tindakannya, **tolak semua** dan apa yang
diselesaikan hari ini di bawah mereka — tanpa menunggu apa-apa, begitulah cara anda masih mencapai log hari ini. Dari dok, satu klik
masih membuka amaran tunggal itu di atas tetingkap biasa.

⌨️ **Semuanya mengikut papan kekunci:** `Alt+1`…`Alt+9` tukar tab, `N` mencipta, `/` carian, `F11` skrin penuh, `Alt+L`
kunci dan `?` menyenaraikan pintasan. `Ctrl+Shift+P` (`Cmd+Shift+P` pada macOS) membuka **palet arahan** dengan setiap
tindakan mengikut nama: pergi ke tab, tugasan baharu atau nota, sertai mesyuarat seterusnya, salin ringkasan hari itu, tukar kulit, kunci.

## 🎨 Enam kulit

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Default</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Glass</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Light</b></td>
</tr>
</table>

Dan **Ikuti sistem**, yang bertukar antara terang dan gelap bersama-sama dengan OS. Semua melepasi kontras AA.

## ⬇️ Pasang

Muat turun pemasang untuk platform anda daripada **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Sistem | Fail |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (disyorkan) atau `.msi` |
| 🍎 macOS | `.dmg` untuk Apple Silicon atau Intel |
| 🐧 Linux | `.AppImage`, `.deb` atau `.rpm` |

1. Pada larian pertama anda mencipta **kata laluan induk**. Tiada pemulihan: hilang kata laluan, hilang data.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` pada macOS) menunjukkan dan menyembunyikan widget.
3. Selesai. Apabila versi baharu dihantar, Canto memberitahu anda dan **Tetapan → Kemas Kini** mengemas kini dengan satu klik.

> [!CATATAN]
> Pemasang belum ditandatangani kod lagi: SmartScreen (Windows) dan Gatekeeper (macOS) memberi amaran pada pelancaran pertama.
> Kemas kini automatik disahkan terhadap tandatangan projek sendiri sebelum dijalankan.

Manifes siap sedia untuk winget dan Homebrew (serta rangka untuk Flatpak, sedang disekat) tinggal di
[`packaging/`](packaging/README.md) — disediakan dan disahkan secara tempatan, tetapi belum diterbitkan kepada mereka
repositori: penerbitan adalah keputusan dan tindakan manual oleh penyelenggara.

## 🔒 Keselamatan sekilas pandang

| Lapisan | Perlindungan |
|---|---|
| Bilik kebal | Argon2id (19 MiB, t=2) → AES-256-GCM, nonce baru pada setiap tulisan, tulisan atom dengan `fsync` |
| Kunci | RAM sahaja, disifarkan pada kunci; kunci auto boleh dikonfigurasikan (5 hingga 60 min melahu, 15 min secara lalai) |
| Rangkaian | hanya proses Rust bercakap dengan rangkaian; paparan web tidak mempunyai asal jauh (CSP) dan tidak pernah melihat token |
| Google | pilihan, hanya `calendar.events.readonly`, `directory.readonly` (Foto rakan sekerja di ruang kerja dalam senarai tetamu) serta profil, OAuth dengan PKCE dan gelung balik |
| GitHub | token pilihan, disulitkan; item hanya dibuka jika pautan adalah `https://github.com/` |
| GitLab | pilihan, alamat dan token yang disulitkan; `https://` sahaja, tiada ubah hala, pautan hanya dari contoh yang dikonfigurasikan |
| Kemas kini | hanya memasang pakej yang ditandatangani oleh kunci projek; muat turun yang diusik dibuang sebelum menjalankan |

Model penuh, sandaran, cantum merentasi mesin dan tempat tinggal setiap fail: [docs/seguranca.md](../seguranca.md).
Terjumpa kecacatan? [SECURITY.md](../../SECURITY.md).

## 📚 Dokumentasi

| Dokumen | Apa yang ada di dalamnya |
|---|---|
| 📖 [User guide](../uso.md) | tab, tugasan berulang, pintasan, kulit, kebolehcapaian, tetingkap, kemas kini dan mulakan dengan sistem |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google agenda dan GitHub (token peribadi atau aliran peranti) |
| 🛡️ [Security and data](../seguranca.md) | model ancaman, `.canto` sandaran, cantum, tukar kata laluan, fail pada cakera |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify dan ujian volum |
| 📝 [CHANGELOG](../../CHANGELOG.md) | apa yang berubah dalam setiap versi |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | persekitaran, ujian, PRs dan cara menerbitkan keluaran |
| 🤖 [Agent guide](../../AGENTS.md) | kontrak dan perangkap untuk sesiapa yang mengedit kod dengan AI |
| ⬇️ [Installation](../instalacao.md) | Pasang |
| 🗂️ [Tabs](../abas.md) | Tab yang boleh dilihat |
| ⚙️ [Settings](../ajustes.md) | tetapan |
| ⌨️ [Shortcuts](../atalhos.md) | Pintasan papan kekunci |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Bahasa |

## 🛠️ Pembangunan

Prasyarat: [Bun](https://bun.sh) ≥ 1.2, stabil Rust ≥ 1.85 dan
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) untuk sistem anda.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Paparan web dibuat selepas keadaan Rust dan dulang dimulakan, jadi panggilan IPC permulaan tidak boleh berlumba persediaan.

Setiap PR menjalankan CI pada Windows, macOS dan Linux. Konvensional `fix`, `feat` dan melanggar komitmen digabungkan menjadi `main`
dapatkan teg SemVer, nota keluaran yang dijana dan pemasang yang ditandatangani dibina selari; keluaran diterbitkan selepas pengesahan (butiran dalam
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Lesen

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Dibuat dengan 🦀 Rust, ⚛️ React dan ☕ untuk mereka yang tinggal di antara mesyuarat.</sub></div>
