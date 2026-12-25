<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · **Magyar** · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Feladatok emlékeztetőkkel, jegyzetekkel, vágólap előzményekkel, napirend értekezletekkel, átiratokkal és a GitHub PRs
> a képernyő sarkára rögzített kis ablakban.** Megjelenik a `Ctrl+Alt+C`, és elrejti, ha nincs szüksége
> és mindent titkosítva tart a gépeden, fiók és szerver nélkül.

## 🌐 Nyelvek

A Canto **42 interfésznyelvet** kínál, mindegyik saját README-val. Válassza ki a sajátját a **Beállítások → Nyelv** menüpontban;
a kereshető választó anyanyelvi neveket használ, az automatikus mód pedig az elsődleges rendszernyelvet követi.
Az arab, a héber és a perzsa nyelven jobbról balra haladó szöveget használnak. Igény szerint további nyelvi katalógusok tölthetők be.

A 40 új interfészkatalógus és 31 új README-fordítás gépi fordítás, és nem is az
anyanyelvi beszélők véleményezték. A portugál és az angol továbbra is az eredeti interfészkatalógus. Tálcacímkék és
az értesítési fejlécek a kiválasztott nyelvet követik; egyes integrációs figyelmeztetések részlete angol nyelvű,
és a háttérhibák portugálul maradnak. A feladatcím szintaxisa megtartja a meglévő portugál és angol kulcsszavakat.


## ✨ Miért Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Ha megbeszélések, PRs és kisebb függőben lévő elemek között él, akkor végül öt alkalmazás nyílik meg. A Canto mindent belead
egy hely.

🔒 **Alapértelmezés szerint titkosítva.** Argon2id + AES-256-GCM fő jelszóval; a kulcs mindig csak a RAM-ban létezik.
Windows Hello opcionális.

🏠 **Az adatok nálad maradnak.** Nulla telemetria, nulla szerver, nincs szükség fiókra. A biztonsági mentés egyetlen titkosított
`.canto` fájl.

⏰ **Nem fogsz lemaradni.** 1 perccel a megbeszélés előtt és az emlékeztető idején a widget felugrik, lejátszik egy hangot és
értesítést küld, **szundi 10 perc**.

🪶 **Light.** Tauri v2 (Rust + a rendszer webnézete) a Electron helyett: 9,7 MB-os telepítő.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Mindig naprakész.** Az alkalmazáson belül frissít, és csak azt telepíti, amit a projekt saját kulcsa aláírt.

</td>
</tr>
</table>

## 🧰 Jellemzők

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Feladatok, amelyek emlékeztetnek

Napi ellenőrző lista idővel és ismétlődéssel (minden nap, hétköznap vagy hetente). Írja be a **`Daily at 9:30am`** parancsot, majd a
emlékeztető már be van állítva; adja hozzá a **`!high`** (vagy `!alta`, `!média`, `!baixa`) értéket a prioritásként, vagy kattintson a pontra a sorban a váltáshoz. A hosszú címek ahelyett, hogy levágnák őket, burkolnak. **Fókuszálás az időzítőre** bármilyen feladatra: adja meg a becslést, nyomja meg a ▶ gombot, és a minden fül alatt rögzített sáv számolja az időt (piros, ha áthalad); az időt percenként menti a trezor. **Napi összefoglaló** beillesztésre készen (feladatok, koncentrált idő, értekezletek teljes idővel, PRs/MRs megnyitott, egyesített, áttekintett és összevonás nélkül lezárt), **heti és havi jelentés** leértékelésben, és **a függőben lévő tételek áthúzása** tegnapról. **Gyors rögzítés** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` macOS-en) a widget megnyitása nélkül rögzít egy feladatot vagy jegyzetet bármely alkalmazásból.

</td>
</tr>
<tr>
<td>

### 📅 Kezdődik a találkozó? Azt mondja neked.

Csatlakozzon a következő megbeszéléshez a következővel: `Ctrl+Alt+M` (`Ctrl+Cmd+M` macOS-en). Ha a regisztráció sikertelen, a Canto megpróbálja
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` macOS-en); a tálca menü elérhető marad, ha mindkettő nem elérhető.

A mai események a Google Naptárból származnak (csak olvasható). Egy perccel azelőtt a widget a következővel ugrik a képernyőre
**csatlakozik a Meet**-hoz, hangot ad le, és rendszerértesítést küld, függetlenül attól, hogy melyik lapon van, vagy ha rejtve van.
Minden kártyán egy jelvény látható a válaszoddal (elfogadva, esetleg, elutasítva, vár). Kattintson az eseményre, hogy megtudja, ki szervezte
ez, a napirend, minden vendég kezdőbetűs avatarral és válaszukkal, valamint mellékletekkel, például Ikrek jegyzeteivel.
A felső sorban a **következő ingyenes idő** legalább 15 perce látható (az elutasított meghívók és az egész napos események nem
szám), és az egymást átfedő események **konfliktus** jelvényt kapnak a másik esemény megnevezésével. A **Ma** nézet a folyamatban lévő értekezletre (még hátralévő idő, csatlakozási gomb, összecsapásra figyelmeztetés) vagy a következőre vezet, majd **a nap egy sorban** (az értekezletek, feladatok és szabadidő a munkaidőn keresztül, az értekezletek, a szabadidő és a konfliktusok számlálásával) és egy idővonal, ahol az értekezletek, a feladatok egy időponttal és a szabad hézagok már sorakoznak a feladaton, hogy összeillessze a s ga istime.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Jegyzetek kártyaként

Kereshető kártyák `#tags`, rögzítéssel a tetejére és egy kattintásos címkeszűrővel; minden kártya a **megjelenített** jegyzet elejét mutatja (címek, ellenőrző listák, kód, linkek), nem pedig nyers leértékelés. Egy **WYSIWYG szerkesztő** kompakttal
formázási sáv (félkövér, dőlt, kód, címsor, listák, ellenőrző listák, amelyeket közvetlenül a szövegben pipál ki, kódblokkok szintaxissal
kiemelés, linkek, képek) és leíró parancsikonok gépelés közben (`# `, `- `, `[ ] `, ` ``` `); egy **MD** kapcsoló
A nyers leértékelést mutatja, amely továbbra is a jegyzetek tárolásának, keresésének, szinkronizálásának és exportálásának módja. A hivatkozások nyílnak meg
`Ctrl`+kattintás, csak http(ek) Illesszen be, dobjon be vagy csatoljon képeket (PNG, JPEG, GIF, WebP legfeljebb 2 MB-ig), mindegyiket külön zárva
titkosított fájl, amely a jegyzet belsejében és a kártyán miniatűrökként jelenik meg; ezen a gépen maradnak, `.canto` kívül
biztonsági mentések. Több ezer jegyzetet kezel: a lista lapozva van, és a keresés mindegyikre kiterjed.

</td>
</tr>
<tr>
<td>

### 📋 Vágólap, amely soha nem felejt (vagy kiszivárog)

Titkosított előzmények kereséssel és PIN-kóddal; felismeri a hivatkozásokat, a színeket és a kódot. Vigye az egérmutatót egy elemre, hogy **átírva másolja**:
JSON formázott vagy kompakt, szöveg egy sorban, NAGYBETŰ vagy kisbetű (az előzmények bejegyzése a régiben marad). Egy óriási példány (100 MB-os napló) nem
lefagy bármit: megtartja az indítást és figyelmeztet. Windows rendszeren kihagyja a jelszókezelők által megjelölteket
érzékeny.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 A GitHub egy pillantásra

**Felülvizsgálatot kértek tőlem**, hozzám rendelve, PRs és az általam megnyitott problémák, PR vagy probléma ikonnal és ki nyitotta meg
azt. A piszkozatok, a PRs **az értékelésére várva** és a PRs **egy hétig leállt** kiemelkedik, és mindegyik PR tartalmaz egy kis
**CI-jelvény** (megfelelt, megbukott, fut vagy nincs CI) a fő-kötelezettségi ellenőrzésekből. Amikor valaki **kéri Önt
felülvizsgálat**, az operációs rendszer értesítése közli (alapértelmezés szerint be, kapcsolja ki a Beállításokban). Szűrés szöveg szerint, csak `repo:` vagy `label:`, PRs vagy csak problémák, rendezés frissítés, létrehozás vagy megjegyzések szerint, és
görgessen a **show more** gombbal. Váltson a **Megjegyzések** nézetre, hogy megtekinthesse a **Hozzászólók katalógusának** rácsát mindenkiről, aki megjegyzést fűzött a PRs-hoz (avatarok, ember és bot jelvények, megjegyzések számlálása, keresés, botszűrő, progresszív oldalszámozás) és azok megjegyzései. Támogatja a **GitLab.com-ot és a saját üzemeltetésű GitLab** webhelyet is, 5 perces gyorsítótárral
tiszteletben tartja a díjszabást. Jelentkezzen be csak olvasható személyes tokennel vagy a böngészőből (eszközfolyamat).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam a widget elhagyása nélkül

Négy allap a Steam számára: **kívánságlista-ajánlatok** (első a legnagyobb kedvezmény, mindegyik azzal, amit megtakarít), a **legkeresettebb**
rangsorolt, **játssz most** (minden játék Steam jelentése az elmúlt két hétről) és a **katalógus értékelés szerint rendezve**, lapozva
a **tölts be többet**, hogy elérje az üzlet többi részét. Minden sor tartalmazza a **kapszula festményt**, a **áttekintési pontszámot**
Steam saját megfogalmazásával, és hány véleményt számít, az áthúzott árral, reálban kifejezett árral és
kedvezményes megtakarítások — és a lista összeadja a teljes megtakarítást. A nyilvános listákhoz csak a **SteamID64**; egy opcionális
**Steam Web API kulcs** hozzáadja a legutóbbi játékokat a játékidővel együtt. A lap alapértelmezés szerint egy jelölőnégyzettől távolabb indul
a Beállításokban.

</td>
</tr>
<tr>
<td>

### ⚙️ Beállítások és automatikus frissítések

Fő jelszómódosítás, Windows Hello, `.canto` biztonsági mentés, szinkronizált mappa automatikus egyesítéssel (Dropbox,
OneDrive, Syncthing...), kezdje a rendszerrel és a **Frissítések** szakaszsal, a **telepített verzióval** és
a **legutóbbi közzététel** egymás mellett, és egy gomb a frissítéshez és újraindításhoz.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Ezenkívül a 🎙️ **Meetings**, a Napirend allapja a Lista és a nap mellett: Ikrek jegyzetei és átiratai
az elmúlt két hét, valamint `.vtt`, `.srt`, `.txt` és `.md` átiratok egy helyi mappából, megtisztítva és kereshetően.

🤖 **AI modellek** (alapértelmezés szerint a lapsávon, **nincs API kulcs vagy fiók**): LLM-ek rangsorolása
[Artificial Analysis](https://artificialanalysis.ai) **Intelligencia-index**, olvasható a nyilvános ranglista oldalán,
pontozósávval, készítővel, 1 millió tokenenkénti árral és sebességgel, intelligencia, ár vagy sebesség szerint rendezve. Elhozza a
leggyakrabban 3 óránként, és az opt-in 🔔 értesíti Önt, ha a
a modell **bekerül a legjobb 10-be** vagy **felmászik azon** (6 óránként ellenőrzik, amíg a páncélszekrény nincs zárolva),
"új" és "feljebb" jelvények egy hétig.

🌙 **Ne zavarjanak:** a Beállításokban vagy a tálcán, elnémíthatja a megbeszélések figyelmeztetéseit, feladatemlékeztetőit, állapotfigyelmeztetéseit és minden
rendszerértesítés 30 percig, 1 óráig, 2 óráig, holnapig vagy amíg ki nem kapcsolja. A felső sávban egy hold látható
amikor véget ér; egy kattintás visszakapcsolja. Túlél egy újraindítást és magától véget ér.

🔔 **Minden riasztás egy képernyőn:** a fejlécben lévő csengő (számlálás és színezés, ha valami függőben van) megnyitja a
riasztások az egész ablakban, bármilyen módban: riasztásonként egy kártya a műveletekkel, **minden elvetése** és mi volt
ma megoldódott alattuk – nincs függőben semmi, így érheti el a mai naplót. A dokkolóból egy kattintás
továbbra is ezt az egyetlen figyelmeztetést nyitja meg a normál ablak tetején.

⌨️ **Minden a billentyűzet segítségével:** `Alt+1`…`Alt+9` lapváltás, `N` létrehozás, `/` keresés, `F11` teljes képernyő, `Alt+L`
zárolja és a `?` listázza a parancsikonokat. `Ctrl+Shift+P` (`Cmd+Shift+P` macOS-en) megnyit egy **parancspalettát** minden
művelet név szerint: ugrás egy lapra, új feladatra vagy jegyzetre, csatlakozzon a következő értekezlethez, másolja a napi összefoglalót, cserélje ki a felületet, zárolja.

## 🎨 Hat skin

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Alapértelmezett</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Üveg</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Light</b></td>
</tr>
</table>

És a **Follow system**, amely az operációs rendszerrel együtt vált a világos és a sötét között. Mindegyik átmegy AA kontraszton.

## ⬇️ Telepítés

Töltse le a platform telepítőjét a **[Releases](https://github.com/juninmd/canto-widget/releases)** webhelyről:

| Rendszer | Fájl |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (ajánlott) vagy `.msi` |
| 🍎 macOS | `.dmg` Apple Silicon vagy Intel |
| 🐧 Linux | `.AppImage`, `.deb` vagy `.rpm` |

1. Első futtatáskor létrehozza a **fő jelszót**. Nincs helyreállítás: elveszíti a jelszót, elveszíti az adatokat.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` macOS-en) megjeleníti és elrejti a widgetet.
3. Kész. Amikor egy új verzió érkezik, a Canto értesíti Önt, és a **Beállítások → Frissítések** egy kattintással frissít.

> [!MEGJEGYZÉS]
> A telepítők még nincsenek kóddal aláírva: a SmartScreen (Windows) és a Gatekeeper (macOS) figyelmeztet az első indításkor.
> Az automatikus frissítések ellenőrzése a projekt saját aláírása alapján történik futás előtt.

A winget és a Homebrew kész manifesztjei (plusz egy csontváz a Flatpakhoz, jelenleg blokkolva) élnek
[`packaging/`](packaging/README.md) — helyileg elkészítve és ellenőrzött, de még nem publikálva
adattárak: a közzététel a fenntartó kézi döntése és tevékenysége.

## 🔒 Biztonság egy pillantással

| Réteg | Védelem |
|---|---|
| Vault | Argon2id (19 MiB, t=2) → AES-256-GCM, minden írásnál friss nonce, atomi írás `fsync` |
| Kulcs | Csak RAM, zároláskor nullázva; konfigurálható automatikus zárolás (5–60 perc üresjárat, alapértelmezés szerint 15 perc) |
| Hálózat | csak a Rust folyamat beszél a hálózattal; a webnézetnek nincs távoli eredete (CSP), és soha nem lát tokeneket |
| Google | opcionális, csak `calendar.events.readonly`, `directory.readonly` (Munkaterületi kollégák fényképei a vendéglistában) plusz profil, OAuth PKCE és loopback |
| GitHub | opcionális, titkosított token; az elemek csak akkor nyílnak meg, ha a hivatkozás `https://github.com/` |
| GitLab | opcionális, titkosított cím és token; Csak `https://`, nincs átirányítás, csak hivatkozások a beállított példányból |
| Frissítések | csak a projekt kulcsával aláírt csomagot telepíti; a manipulált letöltést a rendszer a futtatás előtt elveti |

Teljes modell, biztonsági mentés, gépek egyesítése és az egyes fájlok helye: [docs/seguranca.md](../seguranca.md).
Hibát talált? [SECURITY.md](../../SECURITY.md).

## 📚 Dokumentáció

| dokumentum | Mi van benne |
|---|---|
| 📖 [User guide](../uso.md) | lapok, ismétlődő feladatok, parancsikonok, felszínek, kisegítő lehetőségek, ablak, frissítések és kezdés a rendszerrel |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google napirend és GitHub (személyes token vagy eszközfolyam) |
| 🛡️ [Security and data](../seguranca.md) | fenyegetési modell, `.canto` biztonsági mentés, összevonás, jelszómódosítás, fájlok a lemezen |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify és hangerőtesztek |
| 📝 [CHANGELOG](../../CHANGELOG.md) | mi változott az egyes verziókban |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | környezet, tesztek, PRs és a kiadás közzététele |
| 🤖 [Agent guide](../../AGENTS.md) | szerződések és csapdák mindenki számára, aki AI segítségével szerkeszti a kódot |
| ⬇️ [Installation](../instalacao.md) | Telepítés |
| 🗂️ [Tabs](../abas.md) | Látható lapok |
| ⚙️ [Settings](../ajustes.md) | Beállítások elemre |
| ⌨️ [Shortcuts](../atalhos.md) | Billentyűparancsok |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Nyelvek |

## 🛠️ Fejlesztés

Előfeltételek: [Bun](https://bun.sh) ≥ 1.2, stabil Rust ≥ 1.85 és a
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) az Ön rendszeréhez.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

A webnézetek a Rust állapot után jönnek létre, és a tálca inicializálva van, így az indítási IPC-hívások nem versenyezhetnek a beállítással.

Minden PR CI-t futtat Windows, macOS és Linux rendszeren. A hagyományos `fix`, `feat` és a feltörő véglegesítések egyesültek a `main`-ba
kap egy SemVer címkét, generált kiadási megjegyzéseket és párhuzamosan épített aláírt telepítőket; a kiadást ellenőrzés után teszik közzé (részletek itt
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Licenc

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Készült: 🦀 Rust, ⚛️ React és ☕ azoknak, akik találkozások között élnek.</sub></div>
