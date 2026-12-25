<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · **Eesti** · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Meeldetuletuste, märkmete, lõikepuhvri ajaloo, koosolekumärguannete päevakava, ärakirjade ja teie GitHub PRs ülesanded
> väikeses aknas, mis on kinnitatud ekraani nurka.** Ilmub koos `Ctrl+Alt+C`, peidab, kui te ei vaja
> seda ja hoiab kõik teie arvutis krüpteerituna ilma konto ja serverita.

## 🌐 Keeled

Canto pakub **42 liidese keelt**, millest igaühel on oma README. Valige oma menüüs **Seaded → Keel**;
otsitav valija kasutab emakeele nimesid ja automaatrežiim järgib teie peamist süsteemikeelt.
Araabia, heebrea ja pärsia keeles kasutatakse paremalt vasakule kirjutatavat teksti. Täiendavad keelekataloogid laaditakse nõudmisel.

40 uut liideste kataloogi ja 31 uut README tõlget on masintõlked ja seda pole olnud
üle vaadanud emakeelena kõnelejad. Algseteks liidesekataloogideks jäävad portugali ja inglise keel. Salve sildid ja
teatiste pealkirjad järgivad valitud keelt; osa integratsioonihoiatuste üksikasju on inglise keeles,
ja taustaprogrammi vead jäävad portugali keelde. Ülesande pealkirja süntaks säilitab olemasolevad portugali ja inglise keele märksõnad.


## ✨ Miks Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Kui elate koosolekute, PRs ja väikeste ootel olevate üksuste vahel, on lõpuks avatud viis rakendust. Canto paneb selle kõik sisse
üks koht.

🔒 **Vaikimisi krüptitud.** Argon2id + AES-256-GCM põhiparooliga; võti eksisteerib ainult RAM-is.
Windows Hello valikuline.

🏠 **Teie andmed jäävad teie juurde.** Null telemeetriat, null server, kontot pole vaja. Varukoopia on üks krüpteeritud
`.canto` faili.

⏰ **Te ei jää sellest ilma.** 1 minut enne koosolekut ja meeldetuletuse ajal avaneb vidin, esitab heli ja
saadab märguande **lükka 10 min**.

🪶 **Light.** Tauri v2 (Rust + süsteemi veebivaade) Electron asemel: 9,7 MB installiprogramm.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Alati ajakohane.** Värskendab rakenduse seest ja installib ainult selle, mis on allkirjastatud projekti enda võtmega.

</td>
</tr>
</table>

## 🧰 Funktsioonid

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Ülesanded, mis meenutavad

Igapäevane kontrollnimekiri aja ja kordusega (iga päev, nädalapäevad või nädalad). Tippige **`Daily at 9:30am`** ja
meeldetuletus on juba seatud; lisage prioriteediks **`!high`** (või `!alta`, `!média`, `!baixa`) või klõpsake selle tsükli muutmiseks real punkti. Pikad pealkirjad mähivad selle asemel, et neid ära lõigata. **Fokustage taimer** mis tahes ülesandele: andke sellele hinnang, vajutage ▶ ja iga vahelehe alla kinnitatud riba arvestab aega selle vastu (punane, kui üle lähete); iga minut salvestatakse aeg varahoidlasse. **Päeva kokkuvõte** on kleepimiseks valmis (ülesanded, keskendunud aeg, koosolekud koguajaga, PRs/MRs avatud, liidetud, üle vaadatud ja suletud ilma ühendamiseta), **nädala- ja kuuaruanne** allahindluses ja **ootelolevate üksuste eemaldamine** eilsest. **Kiire jäädvustamine** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` macOS-is) salvestab ülesande või märkme mis tahes rakendusest ilma vidinat avamata.

</td>
</tr>
<tr>
<td>

### 📅 Kohtumine algab? See ütleb teile.

Liituge järgmise koosolekuga rakendusega `Ctrl+Alt+M` (`Ctrl+Cmd+M` macOS-is). Kui registreerimine ebaõnnestub, proovib Canto
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` macOS-is); salve menüü jääb kättesaadavaks, kui mõlemad pole saadaval.

Tänased sündmused pärinevad Google kalendrist (kirjutuskaitstud). Minut enne hüppab vidin ekraanile klahviga
**liituge rakendusega Meet**, esitab heli ja saadab süsteemi teatise olenevalt sellest, millisel vahekaardil olete või isegi kui see on peidetud.
Igal kaardil on teie vastusega märk (aktsepteeritud, võib-olla, tagasi lükatud, ootel). Klõpsake sündmusel, et näha, kes korraldas
see, päevakava, iga külaline koos initsiaalidega avatari ja nende vastusega ning manused, nagu Kaksikute märkmed.
Ülemine rida näitab vähemalt 15-minutilist **järgmist tasuta pesa** (keeldud kutsetest ja kogu päeva kestvatest sündmustest
count) ja kattuvad sündmused saavad **konflikt** märgi, mis nimetab teist sündmust. Vaade **Täna** kuvab poolelioleva koosoleku (jäänud aega, liitumisnupp, kokkupõrkehoiatus) või järgmisega, seejärel **päev ühel real** (koosolekud, ülesanded ja vaba aeg töötundide lõikes koos koosolekuaja, vaba aja ja konfliktide loendamisega) ja ühe ajaskaala, kus koosolekud, ülesanded koos ajaga ja vabad lüngad pakuvad juba ridamisi, et sobitada ülesanded, a s.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Märkmed kaartidena

Otsitavad kaardid `#tags`, nööpnõelaga ja ühe klõpsuga sildifiltriga; iga kaart näitab märkme algust **renderdatud** (pealkirjad, kontrollnimekirjad, kood, lingid), mitte töötlemata allahindlust. **WYSIWYG-redaktor** koos kompaktse seadmega
vormindusriba (paks, kaldkiri, kood, pealkiri, loendid, kontrollnimekirjad, mille märgistate otse tekstis, koodiplokid koos süntaksiga
esiletõstmine, lingid, pildid) ja allahindluste otseteed tippimise ajal (`# `, `- `, `[ ] `, ` ``` `); **MD** lüliti
näitab töötlemata allahindlust, mis on ikkagi see, kuidas märkmeid salvestatakse, otsitakse, sünkroonitakse ja eksporditakse. Lingid avanevad
`Ctrl`+klõps, ainult http(id). Kleepige, pukseerige või lisage pilte (PNG, JPEG, GIF, WebP kuni 2 MB), igaüks eraldi suletud
krüptitud fail, mida näidatakse märkme sees ja pisipiltidena kaardil; nad jäävad sellesse masinasse, väljaspool `.canto`
varukoopiad. Käsitseb tuhandeid märkmeid: loend on leheküljeline ja otsing hõlmab neid kõiki.

</td>
</tr>
<tr>
<td>

### 📋 Lõikelaud, mis ei unusta kunagi (või lekib)

Krüpteeritud ajalugu otsingu ja PIN-koodiga; tunneb ära lingid, värvid ja koodi. Hõljutage kursorit üksuse **ümberkirjutatuna kopeerimiseks**:
JSON-vormingus või kompaktne, tekst ühel real, SUURTÄHED või väiketähed (ajaloo kirje jääb samaks). Hiiglaslik koopia (100 MB logi) seda ei tee
külmutada kõik: see hoiab algust ja hoiatab teid. Windowsis jätab see vahele kõik, mis paroolihaldurid märgivad
tundlik.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 Teie GitHub lühidalt

**Minult taotleti ülevaatust**, määratud mulle, PRs ja minu avatud probleemid, PR või probleemiikooniga ja kes avas
seda. Mustandid, PRs **ootavad teie arvustust** ja PRs **seiskunud** nädalaks paistavad silma ning igal PR on väike
**CI-märk** (läbitud, ebaõnnestunud, töötab või puudub CI) oma peamiste kontrollide kaudu. Kui keegi **soovib teie
ülevaade**, teatab OS-i märguanne (vaikimisi sees, lülitage see seadetes välja). Filtreerige teksti järgi, ainult `repo:` või `label:`, PRs või ainult probleemide järgi, sortige värskenduse, loomise või kommentaaride järgi ja
kerige nupuga **näita rohkem**. Lülituge vaatele **Kommentaarid**, et näha **Kommenteerijate kataloogi** võrgustikku kõigist, kes kommenteerisid teie PRs (avatarid, inimeste ja robotite märgid, kommentaaride arv, otsing, robotite filter, järkjärguline lehekülgede järjekord) ja nende kommentaare. Toetab ka **GitLab.com ja isehostitavat GitLab** 5-minutilise vahemäluga
austab intressipiirangut. Logige sisse kirjutuskaitstud isikliku loaga või brauserist (seadme voog).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam vidinast lahkumata

Neli alamvahekaarti Steam jaoks: **sooviloendi pakkumised** (kõigepealt suurim allahindlus, millest igaühel on kokkuhoid), **enimmüüdud**
järjestatud, **mängige kohe** (iga mäng Steam kajastab viimase kahe nädala jooksul) ja **reitingu järgi järjestatud kataloog**, lehel
**laadige rohkem**, et see jõuaks ülejäänud poodi. Igal real on **kapsli kujundus**, **ülevaate skoor**
Steam enda sõnastusega ja arvustuste arvuga, läbikriipsutatud hinnaga, reaalides oleva hinnaga ja
allahindlussäästu — ja loend liidab kogu säästu. Avalikud loendid vajavad ainult teie **SteamID64**; valikuline
**Steam Veebiklahv API** lisab hiljutised mängud koos nende mänguaegadega. Vaikimisi algab vahekaart ühe märkeruudu kaugusel
jaotises Seaded.

</td>
</tr>
<tr>
<td>

### ⚙️ Seaded ja automaatsed värskendused

Põhiparooli muutmine, Windows Hello, `.canto` varukoopia, automaatse liitmisega sünkroonitud kaust (Dropbox,
OneDrive, sünkroonimine...), alustage süsteemist ja jaotisest **Uuendused**, **installitud versioonist** ja
**viimati avaldatud** kõrvuti ja nupp värskendamiseks ja taaskäivitamiseks.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Seal on ka 🎙️ **Koosolekud**, päevakorra alamvahekaart loendi ja päeva kõrval: Kaksikute märkmed ja ärakirjad alates
viimased kaks nädalat, lisaks `.vtt`, `.srt`, `.txt` ja `.md` ärakirjad kohalikust kaustast, puhastatud ja otsitavad.

🤖 **AI mudelid** (vaikimisi vahekaardiribal, **ei API võtit ega kontot**): LLM-id järjestatakse
[Artificial Analysis](https://artificialanalysis.ai) **Intelligentsusindeks**, loe selle avalikult edetabeli lehelt,
koos tulemusriba, looja, 1 miljoni märgi hinna ja kiirusega, sorteeritav intelligentsuse, hinna või kiiruse järgi. See saabub kell
kõige sagedamini iga 3 tunni järel ja luba 🔔 annab teile teada, kui a
mudel **saab 10 parima hulka** või **ronib selle sees** (kontrollitakse iga 6 tunni järel, kui varahoidla on lukustamata),
"uued" ja "üles" märgid nädalaks.

🌙 **Mitte segada:** menüüs Seaded või salves vaigistage koosoleku märguanded, ülesannete meeldetuletused, olekuteated ja kõik
süsteemi märguanne 30 min, 1 h, 2 h homseni või kuni selle välja lülitate. Kuu ülemisel ribal näitab
kui see lõpeb; üks klõps lülitab selle uuesti välja. See elab üle taaskäivitamise ja lõpeb iseenesest.

🔔 **Iga märguanne ühel ekraanil:** päises olev kelluke (loendage ja värvige, kui midagi on ootel) avab
hoiatused kogu aknas mis tahes režiimis: üks kaart hoiatuse kohta koos selle toimingutega, **loobu kõik** ja mis oli
lahendatud täna nende all — kui midagi pole pooleli, nii jõuad ikka tänase logini. Dokilt klõps
avab ikkagi selle ühe hoiatuse tavalise akna peal.

⌨️ **Kõik klaviatuuri abil:** `Alt+1`…`Alt+9` vahekaartide vahetamine, `N` loomine, `/` otsimine, `F11` täisekraan, `Alt+L`
lukustab ja `?` loetleb otseteed. `Ctrl+Shift+P` (`Cmd+Shift+P` macOS-is) avab **käsupaleti** iga
toiming nime järgi: minge vahekaardile, uuele ülesandele või märkmele, liituge järgmise koosolekuga, kopeerige päeva kokkuvõte, vahetage nahka, lukustage.

## 🎨 Kuus nahka

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Vaikimisi</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Klaas</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Light</b></td>
</tr>
</table>

Ja **Jälgi süsteemi**, mis lülitub koos OS-iga heleda ja tumeda vahel. Kõik läbivad AA kontrasti.

## ⬇️ Installige

Laadige oma platvormi installiprogramm alla saidilt **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Süsteem | Fail |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (soovitatav) või `.msi` |
| 🍎 macOS | `.dmg` Apple Siliconile või Intelile |
| 🐧 Linux | `.AppImage`, `.deb` või `.rpm` |

1. Esimesel käivitamisel loote **peaparooli**. Taastamist pole: kaotage parool, kaotage andmed.
2. `Ctrl+Alt+C` (macOS-is `Cmd+Shift+Space`) näitab ja peidab vidina.
3. Valmis. Uue versiooni tarnimisel Canto teavitab teid ja **Seaded → Värskendused** värskendab ühe klõpsuga.

> [!MÄRKUS]
> Installerid pole veel koodiga allkirjastatud: SmartScreen (Windows) ja Gatekeeper (macOS) hoiatavad esimesel käivitamisel.
> Automaatsed värskendused kontrollitakse enne käivitamist projekti enda allkirja alusel.

Valmis manifestid wingeti ja Homebrew jaoks (pluss Flatpaki skelett, praegu blokeeritud) elavad
[`packaging/`](packaging/README.md) – kohapeal koostatud ja kinnitatud, kuid neile pole veel avaldatud
hoidlad: avaldamine on hooldaja käsitsi tehtud otsus ja tegevus.

## 🔒 Turvalisus lühidalt

| Kiht | Kaitse |
|---|---|
| Vault | Argon2id (19 MiB, t=2) → AES-256-GCM, värske nonce igal kirjutamisel, aatomi kirjutamine `fsync` |
| Võti | Ainult RAM, lukustatud nulliga; konfigureeritav automaatne lukustus (5–60 min tühikäigul, vaikimisi 15 min) |
| Võrk | ainult protsess Rust räägib võrguga; veebivaatel puudub kauglähtekoht (CSP) ja see ei näe kunagi märke |
| Google | valikuline, ainult `calendar.events.readonly`, `directory.readonly` (Külaliste loendis on tööruumi kolleegide fotod) pluss profiil, OAuth koos PKCE ja loopbackiga |
| GitHub | valikuline krüptitud žetoon; üksused avanevad ainult siis, kui link on `https://github.com/` |
| GitLab | valikuline krüptitud aadress ja tunnus; Ainult `https://`, ümbersuunamisi pole, lingid ainult konfigureeritud eksemplarilt |
| Värskendused | installib ainult projekti võtmega allkirjastatud paketi; rikutud allalaadimine visatakse enne | käivitamist kõrvale

Täielik mudel, varundamine, masinate ühendamine ja iga faili asukoht: [docs/seguranca.md](../seguranca.md).
Leidsid vea? [SECURITY.md](../../SECURITY.md).

## 📚 Dokumentatsioon

| Dokument | Mis selles on |
|---|---|
| 📖 [User guide](../uso.md) | vahelehed, korduvad ülesanded, otseteed, nahad, juurdepääsetavus, aken, värskendused ja alustage süsteemiga |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google päevakord ja GitHub (isiklik luba või seadme voog) |
| 🛡️ [Security and data](../seguranca.md) | ohumudel, `.canto` varundamine, ühendamine, parooli muutmine, failid kettal |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify ja helitugevuse testid |
| 📝 [CHANGELOG](../../CHANGELOG.md) | mis igas versioonis muutus |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | keskkond, testid, PRs ja väljalase avaldamine |
| 🤖 [Agent guide](../../AGENTS.md) | lepingud ja lõksud kõigile, kes redigeerivad koodi AI-ga |
| ⬇️ [Installation](../instalacao.md) | Installige |
| 🗂️ [Tabs](../abas.md) | Nähtavad vahelehed |
| ⚙️ [Settings](../ajustes.md) | Seaded |
| ⌨️ [Shortcuts](../atalhos.md) | Klaviatuuri otseteed |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Keeled |

## 🛠️ Areng

Eeltingimused: [Bun](https://bun.sh) ≥ 1,2, stabiilne Rust ≥ 1,85 ja
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) teie süsteemi jaoks.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Veebivaated luuakse pärast oleku Rust olekut ja salv initsialiseeritakse, nii et käivitus-IPC-kutsed ei saa häälestusega rassida.

Igas PR töötab Windowsis, macOS-is ja Linuxis CI. Tavalised `fix`, `feat` ja rikkuvad kohustused liideti `main`
hankige paralleelselt ehitatud SemVer silt, genereeritud väljalaskemärkmed ja allkirjastatud installiprogrammid; väljaanne avaldatakse pärast kinnitamist (üksikasjad
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Litsents

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Tehtud: 🦀 Rust, ⚛️ React ja ☕ neile, kes elavad koosolekute vahepeal.</sub></div>
