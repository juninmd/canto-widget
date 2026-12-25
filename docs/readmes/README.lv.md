<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · **Latviešu** · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Uzdevumi ar atgādinājumiem, piezīmēm, starpliktuves vēsturi, darba kārtību ar sapulces brīdinājumiem, stenogrammām un jūsu GitHub PRs
> mazā logā, kas piesprausts ekrāna stūrī.** Tiek parādīts ar `Ctrl+Alt+C`, tiek paslēpts, kad tas nav nepieciešams
> tas un viss tiek šifrēts jūsu datorā bez konta un servera.

## 🌐 Valodas

Canto piedāvā **42 saskarnes valodas**, katrai no tām ir savs README. Izvēlieties savu sadaļā **Iestatījumi → Valoda**;
meklēšanas atlasītājs izmanto dzimto valodu nosaukumus, un automātiskais režīms seko jūsu primārajai sistēmas valodai.
Arābu, ebreju un persiešu valodā tiek izmantots teksts no labās puses uz kreiso. Papildu valodu katalogi tiek ielādēti pēc pieprasījuma.

40 jaunie saskarnes katalogi un 31 jaunais README tulkojums ir mašīntulkojumi, un tādi nav bijuši
pārskatījuši dzimtā valoda. Portugāļu un angļu valodas joprojām ir sākotnējie interfeisa katalogi. Paplātes etiķetes un
paziņojumu virsraksti seko atlasītajai valodai; dažas integrācijas brīdinājuma detaļas ir angļu valodā,
un aizmugursistēmas kļūdas paliek portugāļu valodā. Uzdevuma nosaukuma sintakse saglabā esošos portugāļu un angļu valodas atslēgvārdus.


## ✨ Kāpēc Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Ja dzīvojat starp sapulcēm, PRs un maziem neapstiprinātiem vienumiem, tiks atvērtas piecas lietotnes. Canto ievieto visu
viena vieta.

🔒 **Pēc noklusējuma šifrēts.** Argon2id + AES-256-GCM ar galveno paroli; atslēga vienmēr pastāv tikai RAM.
Windows Hello nav obligāta.

🏠 **Jūsu dati paliek pie jums.** Nulle telemetrijas, nulles servera, nav nepieciešams konts. Dublējums ir viens šifrēts
`.canto` failu.

⏰ **Jūs to nepalaidīsit garām.** 1 minūti pirms sapulces un atgādinājuma laikā logrīks tiek parādīts, atskaņo skaņu un
nosūta paziņojumu ar **atlikt 10 min**.

🪶 **Light.** Tauri v2 (Rust + sistēmas tīmekļa skats) Electron vietā: 9,7 MB instalēšanas programma.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Vienmēr atjaunināts.** Atjaunina no lietotnes un instalē tikai to, kas ir parakstīts ar paša projekta atslēgu.

</td>
</tr>
</table>

## 🧰 Funkcijas

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Uzdevumi, kas atgādina

Ikdienas kontrolsaraksts ar laiku un atkārtošanos (katru dienu, darba dienas vai nedēļu). Ierakstiet **`Daily at 9:30am`** un
atgādinājums jau ir iestatīts; pievienojiet **`!high`** (vai `!alta`, `!média`, `!baixa`) kā prioritāti vai noklikšķiniet uz punkta uz rindas, lai to pārvietotu. Garie nosaukumi iesaiņo, nevis tiek nogriezti. **Fokusējiet taimeri** uz jebkuru uzdevumu: sniedziet to aptuvenu, nospiediet ▶, un zem katras cilnes piespraustā josla uzskaita laiku (sarkans, kad esat pārvarējis); laiks tiek saglabāts glabātavā katru minūti. **Dienas kopsavilkums** gatavs ielīmēšanai (uzdevumi, koncentrētais laiks, sapulces ar kopējo laiku, PRs/MRs atvērts, sapludināts, pārskatīts un aizvērts bez sapludināšanas), **nedēļas un mēneša pārskats** ar atlaidi un **neapstiprinātus vienumus** no vakardienas. **Ātrā tveršana** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` operētājsistēmā macOS) ieraksta uzdevumu vai piezīmi no jebkuras lietotnes, neatverot logrīku.

</td>
</tr>
<tr>
<td>

### 📅 Tikšanās sākas? Tas jums saka.

Pievienojieties nākamajai sapulcei, izmantojot `Ctrl+Alt+M` (`Ctrl+Cmd+M` operētājsistēmā macOS). Ja reģistrācija neizdodas, Canto mēģina
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` operētājsistēmā macOS); teknes izvēlne paliek pieejama, ja abi nav pieejami.

Šodienas notikumi nāk no Google Kalendāra (tikai lasāms). Pirms minūtes logrīks tiek parādīts ekrānā ar
**pievienojieties Meet**, atskaņo skaņu un nosūta sistēmas paziņojumu neatkarīgi no jūsu atvērtās cilnes vai pat tad, ja tā ir paslēpta.
Katrā kartītē ir redzama emblēma ar jūsu atbildi (pieņemta, varbūt, noraidīta, gaida). Noklikšķiniet uz pasākuma, lai redzētu, kas to organizēja
tā, darba kārtība, katrs viesis ar iniciāļu iemiesojumu un atbildi, kā arī pielikumi, piemēram, Dvīņu piezīmes.
Augšējā rindiņā ir norādīts **nākamais bezmaksas laiks** vismaz 15 minūšu garumā (noraidīti ielūgumi un visas dienas pasākumi netiek rādīti
skaits), un notikumi, kas pārklājas, saņem emblēmu **konflikts**, nosaucot otru notikumu. Skats **Šodien** tiek atvērts ar notiekošo sapulci (atlicis laiks, pievienošanās poga, brīdinājums par sadursmi) vai nākamo, pēc tam — diena vienā rindā** (sapulces, uzdevumi un brīvais laiks darba laikā, skaitot sapulces laiku, brīvo laiku un konfliktus) un vienu laika skalu, kurā sapulces, uzdevumi ar laiku un brīvās nepilnības jau piedāvā rindas, lai pielāgotos uzdevumam.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Piezīmes kā kartītes

Meklējamas kartītes ar `#tags`, piespraudiet augšpusē un ar viena klikšķa tagu filtru; katrā kartītē tiek rādīts piezīmes sākums **renderēts** (nosaukumi, kontrolsaraksti, kods, saites), nevis neapstrādāta atzīme. **WYSIWYG redaktors** ar kompaktu
formatēšanas josla (treknraksts, slīpraksts, kods, virsraksts, saraksti, kontrolsaraksti, kurus atzīmējat tieši tekstā, kodu bloki ar sintaksi
izcelšana, saites, attēli) un atzīmes saīsnes, rakstot (`# `, `- `, `[ ] `, ` ``` `); **MD** pārslēgs
parāda neapstrādāto cenu samazinājumu, kas joprojām ir veids, kā piezīmes tiek saglabātas, meklētas, sinhronizētas un eksportētas. Saites atveras ar
`Ctrl`+klikšķis, tikai http(s). Ielīmējiet, nometiet vai pievienojiet attēlus (PNG, JPEG, GIF, WebP līdz 2 MB), katrs aizzīmogots atsevišķi
šifrēts fails, kas parādīts piezīmē un kā sīktēli kartē; viņi paliek šajā iekārtā ārpus `.canto`
dublējumkopijas. Apstrādā tūkstošiem piezīmju: saraksts ir lappuses, un meklēšana aptver tās visas.

</td>
</tr>
<tr>
<td>

### 📋 Starpliktuve, kas nekad neaizmirst (vai nenoplūst)

Šifrēta vēsture ar meklēšanu un pin; atpazīst saites, krāsas un kodu. Virziet kursoru uz vienuma, lai **kopētu to pārrakstītu**:
JSON formatēts vai kompakts, teksts vienā rindā, LIELIE vai mazie burti (vēstures ieraksts paliek tāds, kāds tas bija). Milzu kopija (100 MB žurnāls) nav
iesaldēt jebko: tas saglabā startu un brīdina. Operētājsistēmā Windows tas izlaiž visus paroļu pārvaldniekus, ko atzīmē kā
jūtīgs.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 Jūsu GitHub īsumā

**No manis pieprasīta pārskatīšana**, piešķirta man, PRs un manis atvērtie jautājumi, ar PR vai problēmas ikonu un kas atvēra
to. Melnraksti, PRs **gaida jūsu atsauksmi** un PRs **apstājās** nedēļu, un katrs PR nes nelielu
**CI emblēma** (nokārtota, neizdevusies, darbojas vai nav CI) no tās galvenās veiktās pārbaudes. Kad kāds **pieprasa jūsu
pārskatīt**, OS paziņojums informē (ieslēgts pēc noklusējuma, izslēdziet to sadaļā Iestatījumi). Filtrējiet pēc teksta, tikai `repo:` vai `label:`, PRs vai tikai problēmām, kārtojiet pēc atjauninājuma, izveides vai komentāriem un
ritiniet ar **rādīt vairāk**. Pārslēdzieties uz skatu **Komentāri**, lai skatītu **Komentētāju kataloga** režģi ar visiem, kas komentēja jūsu PRs (iemiesojumi, cilvēka un robota emblēmas, komentāru skaits, meklēšana, robotu filtrs, progresīvā lappušu šķirošana) un viņu komentārus. Atbalsta arī **GitLab.com un pašmitināto GitLab** ar 5 minūšu kešatmiņu, kas
ievēro likmes ierobežojumu. Pierakstieties, izmantojot tikai lasāmu personīgo pilnvaru vai pārlūkprogrammu (ierīces plūsma).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam, neizejot no logrīka

Četras Steam apakšcilnes: **vēlmju saraksta piedāvājumi** (vispirms lielākā atlaide, katra ar ietaupījumu), **pārdevēji**
ranžēts, **spēlē tagad** (katras spēles Steam ziņo par pēdējām divām nedēļām) un **katalogs sakārtots pēc vērtējuma**, lappuse
ar **ielādēt vairāk**, lai tas sasniegtu pārējo veikalu. Katrā rindā ir **kapsulas noformējums**, **pārskata rezultāts**
ar paša Steam formulējumu un to atsauksmju skaitu, izsvītroto cenu, cenu reālos un
atlaides ietaupījumi — un saraksts saskaita kopējo ietaupījumu. Publiskajiem sarakstiem nepieciešama tikai jūsu **SteamID64**; neobligāts
**Steam Web API taustiņš** pievieno jaunākās spēles ar to atskaņošanas laiku. Cilne sākas pēc noklusējuma, vienas izvēles rūtiņas attālumā
sadaļā Iestatījumi.

</td>
</tr>
<tr>
<td>

### ⚙️ Iestatījumi un automātiskie atjauninājumi

Galvenā paroles maiņa, Windows Hello, `.canto` dublējums, sinhronizēta mape ar automātisku sapludināšanu (Dropbox,
OneDrive, sinhronizēšana...), sāciet ar sistēmu un sadaļu **Atjauninājumi**, ar **instalēto versiju** un
**jaunākais publicētais** viens pie otra un poga atjaunināšanai un restartēšanai.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Ir arī 🎙️ **Sapulces**, darba kārtības apakšcilne blakus sarakstam un dienai: Dvīņu piezīmes un atšifrējumi no plkst.
pēdējās divas nedēļas, kā arī `.vtt`, `.srt`, `.txt` un `.md` atšifrējumi no vietējās mapes, iztīrīti un meklējami.

🤖 **AI modeļi** (pēc noklusējuma ciļņu joslā, **nav atslēgas API vai konta**): LLM sarindoti pēc
[Artificial Analysis](https://artificialanalysis.ai) **Intelligence Index**, lasiet no tā publiskā līderu saraksta lapas,
ar rezultātu joslu, veidotāju, cenu par 1 miljonu marķieru un ātrumu, ko var kārtot pēc informācijas, cenas vai ātruma. Tas ienes plkst
visbiežāk reizi 3 stundās, un pieteikšanās 🔔 informē jūs, kad a
modelis **iekļūst top 10** vai **uzkāpj tajā** (pārbauda ik pēc 6 stundām, kamēr glabātuve ir atbloķēta), ar
nozīmītes "jaunas" un "uz augšu" uz nedēļu.

🌙 **Netraucēt:** sadaļā Iestatījumi vai paplātē apklusiniet sapulces brīdinājumus, uzdevumu atgādinājumus, statusa brīdinājumus un citus
sistēmas paziņojums 30 min, 1 h, 2 h, līdz rītdienai vai līdz brīdim, kad to izslēgsiet. Parādās mēness augšējā joslā
kad tas beidzas; viens klikšķis to atkal izslēdz. Tas pārdzīvo restartēšanu un beidzas pats no sevis.

🔔 **Katrs brīdinājums vienā ekrānā:** zvans galvenē (skaitiet un krāsojiet, ja kaut kas gaida), atver
brīdinājumi visā logā jebkurā režīmā: viena kartīte katram brīdinājumam ar tā darbībām, **noraidīt visu** un to, kas bija
šodien tika atrisināts saskaņā ar tiem — nekas nav gaidīts, tādējādi jūs joprojām sasniedzat šodienas žurnālu. No doka — klikšķis
joprojām atver šo vienu brīdinājumu parastā loga augšpusē.

⌨️ **Viss, izmantojot tastatūru:** `Alt+1`…`Alt+9` pārslēgt cilnes, `N` veido, `/` meklē, `F11` pilnekrāna režīmu, `Alt+L`
bloķē un `?` uzskaita īsceļus. `Ctrl+Shift+P` (`Cmd+Shift+P` operētājsistēmā macOS) atver **komandu paleti** ar katru
darbība pēc nosaukuma: dodieties uz cilni, jaunu uzdevumu vai piezīmi, pievienojieties nākamajai sapulcei, kopējiet dienas kopsavilkumu, mainiet apvalku, bloķējiet.

## 🎨 Sešas ādas

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Noklusējums</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Drakula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Stikls</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Gaišs</b></td>
</tr>
</table>

Un **Sekojiet sistēmai**, kas kopā ar operētājsistēmu pārslēdzas starp gaišo un tumšo. Visi iztur AA kontrastu.

## ⬇️ Instalējiet

Lejupielādējiet savas platformas instalēšanas programmu no **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Sistēma | Fails |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (ieteicams) vai `.msi` |
| 🍎 macOS | `.dmg` Apple Silicon vai Intel |
| 🐧 Linux | `.AppImage`, `.deb` vai `.rpm` |

1. Pirmajā palaišanas reizē jūs izveidojat **galveno paroli**. Nav atkopšanas: pazaudējiet paroli, pazaudējiet datus.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` operētājsistēmā macOS) parāda un paslēpj logrīku.
3. Gatavs. Kad tiek piegādāta jauna versija, Canto informē jūs, un **Iestatījumi → Atjauninājumi** tiek atjaunināti ar vienu klikšķi.

> [!PIEZĪME]
> Instalēšanas programmas vēl nav parakstītas ar kodu: SmartScreen (Windows) un Gatekeeper (macOS) brīdina pirmajā palaišanas reizē.
> Pirms palaišanas automātiskie atjauninājumi tiek pārbaudīti pēc paša projekta paraksta.

Gatavi winget un Homebrew manifesti (kā arī Flatpak skelets, pašlaik bloķēts) dzīvo
[`packaging/`](packaging/README.md) — sagatavots un pārbaudīts lokāli, bet vēl nav publicēts tiem
repozitoriji: publicēšana ir uzturētāja manuāls lēmums un darbība.

## 🔒 Drošība īsumā

| Slānis | Aizsardzība |
|---|---|
| Velve | Argon2id (19 MiB, t=2) → AES-256-GCM, jauns ieraksts katrā rakstīšanas reizē, atomu rakstīšana ar `fsync` |
| Atslēga | Tikai operatīvā atmiņa, bloķēta nulle; konfigurējama automātiskā bloķēšana (5 līdz 60 min dīkstāve, 15 min pēc noklusējuma) |
| Tīkls | tikai process Rust sazinās ar tīklu; tīmekļa skatam nav attālās izcelsmes (CSP), un tas nekad neredz marķierus |
| Google | pēc izvēles, tikai `calendar.events.readonly`, `directory.readonly` (Darbvietas kolēģu fotogrāfijas viesu sarakstā) plus profils, OAuth ar PKCE un cilpu |
| GitHub | neobligāts, šifrēts marķieris; vienumi tiek atvērti tikai tad, ja saite ir `https://github.com/` |
| GitLab | izvēles, šifrēta adrese un marķieris; Tikai `https://`, bez novirzīšanas, saites tikai no konfigurētās instances |
| Atjauninājumi | instalē tikai pakotni, kas parakstīta ar projekta atslēgu; manipulēta lejupielāde tiek atmesta pirms |

Pilns modelis, dublēšana, sapludināšana dažādās iekārtās un katra faila atrašanās vieta: [docs/seguranca.md](../seguranca.md).
Vai atradāt trūkumu? [SECURITY.md](../../SECURITY.md).

## 📚 Dokumentācija

| Dokuments | Kas tajā ir |
|---|---|
| 📖 [User guide](../uso.md) | cilnes, periodiski uzdevumi, saīsnes, apvalki, pieejamība, logs, atjauninājumi un sāciet ar sistēmu |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google darba kārtība un GitHub (personīgā pilnvara vai ierīces plūsma) |
| 🛡️ [Security and data](../seguranca.md) | draudu modelis, `.canto` dublēšana, sapludināšana, paroles maiņa, faili diskā |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify un skaļuma testi |
| 📝 [CHANGELOG](../../CHANGELOG.md) | kas mainījās katrā versijā |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | vide, testi, PRs un laidiena publicēšana |
| 🤖 [Agent guide](../../AGENTS.md) | līgumi un slazdi ikvienam, kas rediģē kodu ar AI |
| ⬇️ [Installation](../instalacao.md) | Instalējiet |
| 🗂️ [Tabs](../abas.md) | Redzamās cilnes |
| ⚙️ [Settings](../ajustes.md) | Iestatījumi |
| ⌨️ [Shortcuts](../atalhos.md) | Tastatūras īsinājumtaustiņi |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Valodas |

## 🛠️ Attīstība

Priekšnosacījumi: [Bun](https://bun.sh) ≥ 1,2, stabils Rust ≥ 1,85 un
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) jūsu sistēmai.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Tīmekļa skati tiek izveidoti pēc Rust stāvokļa, un tekne ir inicializēta, tāpēc startēšanas IPC izsaukumi nevar veikt iestatīšanu.

Katrs PR palaiž CI operētājsistēmās Windows, macOS un Linux. Parastās `fix`, `feat` un laužošās saistības ir apvienotas `main`
iegūstiet SemVer tagu, ģenerētas izlaiduma piezīmes un parakstītus instalētājus, kas izveidoti paralēli; laidiens tiek publicēts pēc pārbaudes (sīkāka informācija ir
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Licence

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Izgatavots ar 🦀 Rust, ⚛️ React un ☕ tiem, kas dzīvo starp sapulcēm.</sub></div>
