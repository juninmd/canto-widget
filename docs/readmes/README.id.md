<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · **Bahasa Indonesia** · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Tugas dengan pengingat, catatan, riwayat papan klip, agenda dengan peringatan rapat, transkrip, dan GitHub PRs Anda
> di jendela kecil yang disematkan di sudut layar.** Muncul dengan `Ctrl+Alt+C`, bersembunyi saat Anda tidak membutuhkannya
> dan menjaga semuanya tetap terenkripsi di mesin Anda, tanpa akun dan tanpa server.

## 🌐 Bahasa

Canto menawarkan **42 bahasa antarmuka**, masing-masing dengan README-nya sendiri. Pilih milik Anda di **Pengaturan → Bahasa**;
pemilih yang dapat dicari menggunakan nama bahasa asli, dan mode otomatis mengikuti bahasa sistem utama Anda.
Arab, Ibrani dan Persia menggunakan teks kanan ke kiri. Katalog bahasa tambahan dimuat sesuai permintaan.

40 katalog antarmuka baru dan 31 terjemahan README baru adalah terjemahan mesin dan belum pernah ada
ditinjau oleh penutur asli. Bahasa Portugis dan Inggris tetap menjadi katalog antarmuka asli. Label baki dan
judul pemberitahuan mengikuti bahasa yang dipilih; beberapa detail peringatan integrasi kembali ke bahasa Inggris,
dan kesalahan backend tetap dalam bahasa Portugis. Sintaks judul tugas mempertahankan kata kunci Portugis dan Inggris yang ada.


## ✨ Mengapa Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Jika Anda tinggal di antara rapat, PRs, dan item kecil yang tertunda, Anda akan mendapatkan lima aplikasi yang terbuka. Canto memasukkan semuanya
satu tempat.

🔒 **Terenkripsi secara default.** Argon2id + AES-256-GCM dengan kata sandi utama; kuncinya hanya ada di RAM.
Windows Hello opsional.

🏠 **Data Anda tetap bersama Anda.** Tanpa telemetri, tanpa server, tanpa perlu akun. Cadangan adalah satu-satunya yang terenkripsi
`.canto` berkas.

⏰ **Anda tidak akan melewatkannya.** 1 menit sebelum rapat dan pada waktu pengingat, widget muncul, memutar suara dan
mengirimkan notifikasi, dengan **tunda 10 menit**.

🪶 **Ringan.** Tauri v2 (Rust + tampilan web sistem) alih-alih Electron: penginstal 9,7 MB.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Selalu terkini.** Pembaruan dari dalam aplikasi dan hanya menginstal apa yang ditandatangani oleh kunci proyek itu sendiri.

</td>
</tr>
</table>

## 🧰 Fitur

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Tugas yang mengingatkan Anda

Daftar periksa harian dengan waktu dan pengulangan (setiap hari, hari kerja, atau mingguan). Ketik **`Daily at 9:30am`** dan
pengingat sudah disetel; tambahkan **`!high`** (atau `!alta`, `!média`, `!baixa`) untuk prioritas, atau klik titik pada baris untuk memutarnya. Judul yang panjang dibungkus bukannya dipotong. **Pengatur waktu fokus** pada tugas apa pun: berikan perkiraan, tekan ▶ dan bilah yang disematkan di bawah setiap tab menghitung waktu yang dibutuhkan (berwarna merah setelah Anda menyelesaikannya); waktu disimpan ke brankas setiap menit. **Ringkasan hari** siap untuk ditempel (tugas, waktu fokus, rapat dengan total waktu, PRs/MRs dibuka, digabungkan, ditinjau, dan ditutup tanpa digabungkan), **laporan mingguan dan bulanan** dalam penurunan harga, dan **menarik item yang tertunda** dari kemarin. **Pengambilan cepat** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` di macOS) mencatat tugas atau catatan dari aplikasi apa pun, tanpa membuka widget.

</td>
</tr>
<tr>
<td>

### 📅 Rapat dimulai? Ini memberitahu Anda.

Bergabunglah dalam pertemuan berikutnya dengan `Ctrl+Alt+M` (`Ctrl+Cmd+M` di macOS). Jika pendaftaran gagal, Canto mencoba
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` di macOS); menu baki tetap tersedia jika keduanya tidak tersedia.

Acara hari ini berasal dari Kalender Google (hanya baca). Satu menit sebelumnya, widget melompat ke layar dengan
**bergabung dengan Meet**, memutar suara dan mengirimkan pemberitahuan sistem, di tab mana pun Anda berada atau meskipun tab itu tersembunyi.
Setiap kartu menunjukkan lencana dengan jawaban Anda (diterima, mungkin, ditolak, menunggu). Klik acara tersebut untuk melihat siapa yang menyelenggarakannya
itu, agendanya, setiap tamu dengan inisial avatar dan jawabannya, serta lampirannya, seperti catatan Gemini.
Baris paling atas memberi tahu Anda **slot gratis berikutnya** setidaknya 15 menit (undangan yang ditolak dan acara sepanjang hari tidak
count), dan acara yang tumpang tindih akan mendapatkan lencana **konflik** yang memberi nama acara lainnya. Tampilan **Hari ini** dimulai dengan rapat yang sedang berlangsung (waktu tersisa, tombol gabung, peringatan bentrok) atau tampilan berikutnya, lalu **hari dalam satu baris** (rapat, tugas, dan waktu luang sepanjang jam kerja, dengan waktu rapat, waktu luang, dan konflik dihitung) dan satu garis waktu tempat rapat, tugas dengan waktu, dan jeda kosong adalah barisnya sendiri: jeda menawarkan untuk menyesuaikan tugas yang belum waktunya, dan apa yang sudah terlampaui.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Catatan sebagai kartu

Kartu yang dapat dicari dengan `#tags`, sematkan ke atas dan filter tag sekali klik; setiap kartu menunjukkan awal catatan **yang diberikan** (judul, daftar periksa, kode, tautan), bukan penurunan harga mentah. **Editor WYSIWYG** dengan compact
bilah pemformatan (tebal, miring, kode, judul, daftar, daftar periksa yang Anda centang tepat di teks, blok kode dengan sintaksis
penyorotan, tautan, gambar) dan pintasan penurunan harga saat Anda mengetik (`# `, `- `, `[ ] `, ` ``` `); tombol **MD**
menunjukkan penurunan harga mentah, yang masih merupakan cara catatan disimpan, dicari, disinkronkan, dan diekspor. Tautan terbuka dengan
`Ctrl`+klik, http(s) saja. Tempel, jatuhkan, atau lampirkan gambar (PNG, JPEG, GIF, WebP hingga 2 MB), masing-masing disegel tersendiri
file terenkripsi, ditampilkan di dalam catatan dan sebagai thumbnail di kartu; mereka tetap berada di mesin ini, di luar `.canto`
cadangan. Menangani ribuan catatan: daftarnya diberi halaman dan pencarian mencakup semuanya.

</td>
</tr>
<tr>
<td>

### 📋 Papan klip yang tidak pernah lupa (atau bocor)

Riwayat terenkripsi dengan pencarian dan pin; mengenali tautan, warna, dan kode. Arahkan kursor ke item untuk **menyalinnya dan menulis ulang**:
Berformat JSON atau ringkas, teks dalam satu baris, HURUF BESAR atau huruf kecil (entri riwayat tetap seperti semula). Salinan raksasa (log 100 MB) tidak
membekukan apa pun: ia terus memulai dan memperingatkan Anda. Di Windows, ia melewatkan apa pun yang ditandai oleh pengelola kata sandi
sensitif.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 Sekilas GitHub Anda

**Peninjauan diminta dari saya**, diberikan kepada saya, PRs dan terbitan yang saya buka, dengan PR atau ikon terbitan dan siapa yang membuka
itu. Draf, PRs **menunggu tinjauan Anda** dan PRs **terhenti** selama seminggu menonjol, dan masing-masing PR membawa sedikit
**Lencana CI** (lulus, gagal, berjalan, atau tidak ada CI) dari pemeriksaan penerapan utamanya. Ketika seseorang **meminta Anda
review**, pemberitahuan OS memberitahu Anda (diaktifkan secara default, nonaktifkan di Pengaturan). Filter menurut teks, `repo:` atau `label:`, hanya PRs atau hanya masalah, urutkan berdasarkan pembaruan, pembuatan atau komentar, dan
gulir dengan **tampilkan lebih banyak**. Beralih ke tampilan **Komentar** untuk melihat kisi **Katalog komentator** berisi semua orang yang mengomentari PRs Anda (avatar, lencana manusia vs bot, jumlah komentar, penelusuran, filter bot, penomoran halaman progresif) dan komentar mereka. Juga mendukung **GitLab.com dan GitLab** yang dihosting sendiri, dengan cache 5 menit yang
menghormati batas tarif. Masuk dengan token pribadi hanya-baca atau dari browser (alur perangkat).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam tanpa meninggalkan widget

Empat sub-tab untuk Steam: **penawaran daftar keinginan** (diskon terbesar terlebih dahulu, masing-masing dengan penghematannya), **penjual teratas**
diberi peringkat, **main sekarang** (setiap game Steam melaporkan selama dua minggu terakhir) dan **katalog diurutkan berdasarkan peringkat**, diberi halaman
dengan **memuat lebih banyak** sehingga menjangkau seluruh toko. Setiap baris membawa **seni kapsul**, **skor ulasan**
dengan kata-kata Steam sendiri dan berapa banyak ulasan yang dihitung, harga yang dicoret, harga dalam reais dan berapa
penghematan diskon — dan daftarnya menjumlahkan total penghematan. Daftar publik hanya memerlukan **SteamID64**; sebuah opsional
**Steam Kunci web API** menambahkan game terbaru dengan waktu bermainnya. Tab dimulai secara default, hanya berjarak satu kotak centang
di Pengaturan.

</td>
</tr>
<tr>
<td>

### ⚙️ Pengaturan dan pembaruan otomatis

Perubahan kata sandi utama, Windows Hello, cadangan `.canto`, folder yang disinkronkan dengan penggabungan otomatis (Dropbox,
OneDrive, Syncthing...), mulai dengan sistem dan bagian **Pembaruan**, dengan **versi terinstal** dan
**terbaru diterbitkan** satu sisi dan tombol untuk memperbarui dan memulai ulang.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Juga memiliki 🎙️ **Rapat**, sub-tab Agenda di sebelah Daftar dan Hari: Catatan dan transkrip Gemini dari
dua minggu terakhir, ditambah transkrip `.vtt`, `.srt`, `.txt` dan `.md` dari folder lokal, dibersihkan dan dapat dicari.

🤖 **Model AI** (di bilah tab secara default, **tidak ada kunci atau akun API**): LLM diberi peringkat berdasarkan
[Artificial Analysis](https://artificialanalysis.ai) **Indeks Intelijen**, dibaca dari halaman papan peringkat publiknya,
dengan bilah skor, pencipta, harga per 1 juta token dan kecepatan, dapat diurutkan berdasarkan kecerdasan, harga atau kecepatan. Itu diambil pada
paling banyak sekali setiap 3 jam, dan keikutsertaan 🔔 memberi tahu Anda ketika a
model **masuk 10 teratas** atau **naik ke dalamnya** (diperiksa setiap 6 jam saat brankas tidak terkunci), dengan
lencana "baru" dan "naik" selama seminggu.

🌙 **Jangan ganggu:** di Pengaturan atau baki, senyapkan peringatan rapat, pengingat tugas, peringatan status, dan lainnya
notifikasi sistem selama 30 menit, 1 jam, 2 jam, hingga besok atau hingga Anda mematikannya. Bulan di bilah atas muncul
kapan itu berakhir; satu klik mematikannya kembali. Ia bertahan jika dimulai ulang dan berakhir dengan sendirinya.

🔔 **Setiap peringatan dalam satu layar:** bel di header (hitung dan warnai ketika ada sesuatu yang tertunda) membuka
peringatan di seluruh jendela dalam mode apa pun: satu kartu per peringatan dengan tindakannya, **tutup semua**, dan apa yang terjadi
diselesaikan hari ini di bawah mereka — tanpa ada yang tertunda, begitulah cara Anda masih mencapai catatan hari ini. Dari dok, sekali klik
masih membuka satu peringatan di atas jendela normal.

⌨️ **Semuanya dengan keyboard:** `Alt+1`…`Alt+9` beralih tab, `N` membuat, `/` penelusuran, `F11` layar penuh, `Alt+L`
kunci dan `?` mencantumkan pintasan. `Ctrl+Shift+P` (`Cmd+Shift+P` di macOS) membuka **palet perintah** dengan setiap
tindakan berdasarkan nama: buka tab, tugas atau catatan baru, bergabung ke rapat berikutnya, salin ringkasan hari itu, ganti kulit, kunci.

## 🎨 Enam kulit

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Default</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Drakula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Kaca</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Cahaya</b></td>
</tr>
</table>

Dan **Ikuti sistem**, yang beralih antara terang dan gelap seiring dengan OS. Semua melewati kontras AA.

## ⬇️ Instal

Unduh penginstal untuk platform Anda dari **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Sistem | Berkas |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (disarankan) atau `.msi` |
| 🍎 macOS | `.dmg` untuk Apple Silicon atau Intel |
| 🐧Linux | `.AppImage`, `.deb` atau `.rpm` |

1. Saat pertama kali dijalankan, Anda membuat **kata sandi utama**. Tidak ada pemulihan: kehilangan kata sandi, kehilangan data.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` di macOS) menampilkan dan menyembunyikan widget.
3. Selesai. Saat versi baru dikirimkan, Canto akan memberi tahu Anda, dan **Pengaturan → Pembaruan** diperbarui dengan satu klik.

> [!CATATAN]
> Pemasang belum menandatangani kode: SmartScreen (Windows) dan Gatekeeper (macOS) memperingatkan pada peluncuran pertama.
> Pembaruan otomatis diverifikasi berdasarkan tanda tangan proyek sebelum dijalankan.

Manifes siap pakai untuk winget dan Homebrew (ditambah kerangka untuk Flatpak, saat ini diblokir) sudah ada
[`packaging/`](packaging/README.md) — disiapkan dan diverifikasi secara lokal, namun belum dipublikasikan kepada mereka
repositori: penerbitan adalah keputusan dan tindakan manual oleh pengelola.

## 🔒 Sekilas tentang keamanan

| Lapisan | Perlindungan |
|---|---|
| Gudang | Argon2id (19 MiB, t=2) → AES-256-GCM, nilai baru pada setiap penulisan, penulisan atom dengan `fsync` |
| Kunci | Hanya RAM, memusatkan perhatian pada kunci; kunci otomatis yang dapat dikonfigurasi (5 hingga 60 menit menganggur, 15 menit secara default) |
| Jaringan | hanya proses Rust yang berbicara ke jaringan; tampilan web tidak memiliki asal jarak jauh (CSP) dan tidak pernah melihat token |
| Google | opsional, hanya `calendar.events.readonly`, `directory.readonly` (Foto rekan kerja di daftar tamu) ditambah profil, OAuth dengan PKCE dan loopback |
| GitHub | opsional, token terenkripsi; item hanya terbuka jika linknya `https://github.com/` |
| GitLab | opsional, alamat dan token terenkripsi; `https://` saja, tidak ada pengalihan, tautan hanya dari instance yang dikonfigurasi |
| Pembaruan | hanya menginstal paket yang ditandatangani oleh kunci proyek; unduhan yang dirusak dibuang sebelum dijalankan |

Model lengkap, pencadangan, penggabungan antar mesin dan tempat setiap file berada: [docs/seguranca.md](../seguranca.md).
Menemukan cacat? [SECURITY.md](../../SECURITY.md).

## 📚 Dokumentasi

| Dokumen | Apa isinya |
|---|---|
| 📖 [User guide](../uso.md) | tab, tugas berulang, pintasan, skin, aksesibilitas, jendela, pembaruan, dan mulai dengan sistem |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Agenda Google dan GitHub (aliran token atau perangkat pribadi) |
| 🛡️ [Security and data](../seguranca.md) | model ancaman, pencadangan `.canto`, penggabungan, perubahan kata sandi, file di disk |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify dan tes volume |
| 📝 [CHANGELOG](../../CHANGELOG.md) | apa yang berubah di setiap versi |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | lingkungan, pengujian, PRs dan cara mempublikasikan rilis |
| 🤖 [Agent guide](../../AGENTS.md) | kontrak dan jebakan bagi siapa pun yang mengedit kode dengan AI |
| ⬇️ [Installation](../instalacao.md) | Instal |
| 🗂️ [Tabs](../abas.md) | Tab yang terlihat |
| ⚙️ [Settings](../ajustes.md) | Pengaturan |
| ⌨️ [Shortcuts](../atalhos.md) | Pintasan keyboard |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Bahasa |

## 🛠️ Perkembangan

Prasyarat: [Bun](https://bun.sh) ≥ 1.2, stabil Rust ≥ 1.85 dan
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) untuk sistem Anda.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Tampilan web dibuat setelah status Rust dan baki diinisialisasi, sehingga panggilan IPC startup tidak dapat mempercepat pengaturan.

Setiap PR menjalankan CI di Windows, macOS, dan Linux. `fix` konvensional, `feat` dan komitmen yang melanggar digabung menjadi `main`
dapatkan tag SemVer, catatan rilis yang dibuat, dan penginstal bertanda tangan yang dibuat secara paralel; rilis diterbitkan setelah verifikasi (detailnya ada di
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Lisensi

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Dibuat dengan 🦀 Rust, ⚛️ React dan ☕ bagi mereka yang tinggal di sela-sela pertemuan.</sub></div>
