<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · **Lietuvių** · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Užduotys su priminimais, pastabomis, iškarpinės istorija, darbotvarke su įspėjimais apie susitikimą, stenogramomis ir jūsų GitHub PRs
> mažame lange, prisegtame prie ekrano kampo.** Pasirodo su `Ctrl+Alt+C`, pasislepia, kai nereikia
> jį ir išlaiko viską užšifruotą jūsų kompiuteryje, be paskyros ir jokio serverio.

## 🌐 Kalbos

Canto siūlo **42 sąsajos kalbas**, kurių kiekviena turi savo README. Pasirinkite savo skiltyje **Nustatymai → Kalba**;
Paieškos rinkiklis naudoja gimtosios kalbos pavadinimus, o automatinis režimas atitinka jūsų pagrindinę sistemos kalbą.
Arabų, hebrajų ir persų kalbomis vartojamas tekstas iš dešinės į kairę. Papildomi kalbų katalogai įkeliami pagal poreikį.

40 naujų sąsajų katalogų ir 31 naujas README vertimas yra mašininiai vertimai ir dar nebuvo
peržiūrėjo gimtakalbiai. Portugalų ir anglų kalbos išlieka originaliais sąsajų katalogais. Padėklų etiketės ir
pranešimų antraštės seka pasirinkta kalba; kai kurios integracijos įspėjimų detalės grįžta į anglų kalbą,
ir backend klaidos lieka portugalų kalba. Užduoties pavadinimo sintaksėje išlaikomi esami portugalų ir anglų kalbos raktiniai žodžiai.


## ✨ Kodėl Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Jei gyvenate tarp susitikimų, PRs ir nedidelių laukiančių elementų, atidarysite penkias programas. Canto pateikia viską
viena vieta.

🔒 **Šifruota pagal numatytuosius nustatymus.** Argon2id + AES-256-GCM su pagrindiniu slaptažodžiu; raktas visada egzistuoja tik RAM.
Windows Hello neprivaloma.

🏠 **Jūsų duomenys lieka su jumis.** Nulinė telemetrija, nulis serverio, nereikia paskyros. Atsarginė kopija yra viena užšifruota
`.canto` failą.

⏰ **Nepraleisite.** Likus 1 minutei iki susitikimo ir priminimo metu, valdiklis iššoka, paleidžia garsą ir
siunčia pranešimą su **snausti 10 min**.

🪶 **Light.** Tauri v2 (Rust + sistemos žiniatinklio rodinys) vietoj Electron: 9,7 MB diegimo programa.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Visada atnaujinama.** Atnaujinama iš programos ir įdiegiama tik tai, kas pasirašyta paties projekto raktu.

</td>
</tr>
</table>

## 🧰 ypatybės

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Užduotys, kurios jums primena

Kasdieninis kontrolinis sąrašas su laiku ir pasikartojimu (kasdien, darbo dienomis arba kas savaitę). Įveskite **`Daily at 9:30am`** ir
priminimas jau nustatytas; pridėkite **`!high`** (arba `!alta`, `!média`, `!baixa`) kaip prioritetą arba spustelėkite tašką eilutėje, kad ją pakeistumėte. Ilgi pavadinimai apvyniojami, o ne nukirpti. **Sufokusuokite laikmatį** atliekant bet kokią užduotį: pateikite įvertinimą, paspauskite ▶ ir po kiekvienu skirtuku prisegta juosta skaičiuos laiką (raudona, kai peržengsite); kas minutę laikas išsaugomas saugykloje. **Dienos suvestinė** paruošta įklijuoti (užduotys, skirtas laikas, susitikimai su visu laiku, PRs/MRs atidarytas, sujungtas, peržiūrėtas ir uždarytas nesujungus), **savaitės ir mėnesio ataskaita** sumažinta ir **atsitraukti laukiančius elementus** nuo vakar. **Greitas fiksavimas** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` sistemoje „MacOS“) įrašo užduotį arba pastabą iš bet kurios programos neatidarius valdiklio.

</td>
</tr>
<tr>
<td>

### 📅 Susitikimas prasideda? Tai tau sako.

Prisijunkite prie kito susitikimo naudodami `Ctrl+Alt+M` (`Ctrl+Cmd+M` sistemoje „macOS“). Jei registracija nepavyksta, Canto bando
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` „MacOS“); dėklo meniu lieka pasiekiamas, jei abu nepasiekiami.

Šios dienos įvykiai pateikiami iš Google Kalendoriaus (tik skaitoma). Prieš minutę valdiklis peršoka į ekraną su
**prisijunkite prie Meet**, paleidžia garsą ir siunčia sistemos pranešimą, neatsižvelgiant į tai, kuriame skirtuke esate arba net jei jis paslėptas.
Kiekvienoje kortelėje rodomas ženklelis su jūsų atsakymu (priimta, galbūt, atmesta, laukiama). Spustelėkite įvykį, kad pamatytumėte, kas jį organizavo
tai, dienotvarkė, kiekvienas svečias su inicialais avataras ir jų atsakymas bei priedai, kaip Dvynių užrašai.
Viršutinėje eilutėje nurodomas **kitas nemokamas laikas** mažiausiai 15 minučių (atmesti kvietimai ir visos dienos renginiai
skaičius), o įvykiai, kurie sutampa, gauna **konflikto** ženklelį, įvardijantį kitą įvykį. Rodinyje **Šiandien** rodomas vykstantis susitikimas (liko laikas, prisijungimo mygtukas, įspėjimas apie susidūrimą) arba kitas, tada **diena vienoje eilutėje** (susitikimai, užduotys ir laisvas laikas darbo valandomis, skaičiuojant susitikimo laiką, laisvą laiką ir konfliktus) ir viena laiko juosta, kurioje susitikimai, užduotys su laiku ir laisvos spragos jau siūlo savo užduočių eilutes.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Užrašai kaip kortelės

Ieškomos kortelės su `#tags`, smeigtuku viršuje ir žymos filtru vienu spustelėjimu; kiekvienoje kortelėje rodoma užrašo pradžia **pateikta** (pavadinimai, kontroliniai sąrašai, kodas, nuorodos), o ne neapdorotas žymėjimas. **WYSIWYG redaktorius** su kompaktiškumu
formatavimo juosta (pusjuodis, kursyvas, kodas, antraštė, sąrašai, kontroliniai sąrašai, kuriuos pažymite tiesiai tekste, kodų blokai su sintaksė
paryškinimas, nuorodos, vaizdai) ir žymėjimo spartieji klavišai vedant tekstą (`# `, `- `, `[ ] `, ` ``` `); **MD** jungiklis
rodo neapdorotą žymėjimą, kuris vis dar yra kaip užrašai saugomi, ieškomi, sinchronizuojami ir eksportuojami. Nuorodos atidaromos su
`Ctrl`+paspaudimas, tik http (-iai). Įklijuokite, numeskite arba pridėkite vaizdus (PNG, JPEG, GIF, WebP iki 2 MB), kiekvienas uždarytas atskirai
užšifruotas failas, rodomas užrašo viduje ir kaip miniatiūros kortelėje; jie lieka šiame įrenginyje, už `.canto`
atsargines kopijas. Tvarko tūkstančius užrašų: sąrašas yra puslapiuose, o paieška apima juos visus.

</td>
</tr>
<tr>
<td>

### 📋 Iškarpinė, kuri niekada nepamiršta (arba nenuteka)

Šifruota istorija su paieška ir PIN kodu; atpažįsta nuorodas, spalvas ir kodą. Užveskite žymeklį ant elemento, kad **nukopijuotumėte jį perrašytą**:
JSON formatuotas arba kompaktiškas, tekstas vienoje eilutėje, DIDŽIOSIOS arba mažosios raidės (istorijos įrašas lieka toks, koks buvo). Milžiniška kopija (100 MB žurnalas) ne
užšaldyti bet ką: išlaiko pradžią ir įspėja. Sistemoje „Windows“ jis praleidžia bet kokius slaptažodžių tvarkykles kaip pažymėtus
jautrus.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 Jūsų GitHub žvilgsnis

**Manęs paprašytas peržiūrėti**, priskirtas man, PRs ir mano atidarytos problemos su PR arba problemos piktograma ir kas atidarė
tai. Juodraščiai, PRs **laukiu jūsų peržiūros** ir PRs **užstojo** savaitei, išsiskiria ir kiekvienas PR turi mažą
**CI ženklelis** (išlaikytas, neišlaikytas, veikia arba nėra CI) iš pagrindinio atlikto patikrinimo. Kai kas nors ** prašo jūsų
peržiūra**, apie tai praneš OS pranešimas (įjungta pagal numatytuosius nustatymus, išjunkite jį nustatymuose). Filtruokite pagal tekstą, tik `repo:` arba `label:`, PRs arba tik problemas, rūšiuokite pagal naujinimą, kūrimą ar komentarus ir
slinkite naudodami **rodyti daugiau**. Perjunkite į **Komentarų** rodinį, kad pamatytumėte **Komentatorių katalogo** tinklelį su visų, kurie pakomentavo jūsų PRs (avatarai, žmogaus ir roboto ženkleliai, komentarų skaičius, paieška, robotų filtras, laipsniškas puslapių rūšiavimas) ir jų komentarus. Taip pat palaiko **GitLab.com ir savarankiškai priglobtą GitLab** su 5 minučių talpykla, kuri
laikosi normos ribos. Prisijunkite naudodami tik skaitomą asmeninį prieigos raktą arba naudodami naršyklę (įrenginio srautas).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam neišeinant iš valdiklio

Keturi Steam antriniai skirtukai: **pageidavimų sąrašo pasiūlymai** (pirmiausia didžiausia nuolaida, su kiekvienu sutaupoma), **perkamiausi**
reitinguojamas, **žaisk dabar** (paskutines dvi savaites praneša apie kiekvieną žaidimą Steam) ir **katalogas, išdėstytas pagal įvertinimą**, puslapiuose
su **įkelkite daugiau**, kad pasiektų likusią parduotuvės dalį. Kiekvienoje eilutėje yra **kapsulės paveikslėlis**, **apžvalgos balas**
su paties Steam formuluote ir kiek atsiliepimų ji skaičiuojama, perbraukta kaina, kaina realais ir kokia
sutaupo nuolaida – ir sąraše pridedama visa sutaupyta suma. Viešiesiems sąrašams reikia tik jūsų **SteamID64**; neprivalomas
**Steam Žiniatinklio API klavišas** prideda naujausius žaidimus su jų žaidimo laiku. Skirtukas paleidžiamas pagal numatytuosius nustatymus, už vieno žymės langelio
nustatymuose.

</td>
</tr>
<tr>
<td>

### ⚙️ Nustatymai ir automatiniai atnaujinimai

Pagrindinis slaptažodžio keitimas, Windows Hello, `.canto` atsarginė kopija, sinchronizuotas aplankas su automatiniu sujungimu (Dropbox,
OneDrive, sinchronizavimas...), pradėkite nuo sistemos ir skyriaus **Atnaujinimai**, **įdiegta versija** ir
**naujausias paskelbtas** vienas šalia kito ir mygtukas atnaujinti ir paleisti iš naujo.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Taip pat yra 🎙️ **Susitikimai**, darbotvarkės antrinis skirtukas šalia Sąrašas ir diena: Dvynių užrašai ir nuorašai iš
paskutines dvi savaites, taip pat `.vtt`, `.srt`, `.txt` ir `.md` nuorašus iš vietinio aplanko, išvalyti ir galima ieškoti.

🤖 **AI modeliai** (pagal numatytuosius nustatymus skirtukų juostoje, **nėra API rakto ar paskyros**): LLM reitinguojami pagal
[Artificial Analysis](https://artificialanalysis.ai) **Intelligence Index**, skaitomas iš jo viešo pirmaujančiųjų sąrašo puslapio,
su taškų juosta, kūrėju, kaina už 1 mln. žetonų ir greičiu, rūšiuojama pagal intelektą, kainą arba greitį. Jis atsineša
dažniausiai kartą per 3 valandas, o pasirinkimo funkcija 🔔 praneša, kai a
modelis **patenka į 10 geriausių** arba **lipa į jį** (tikrinama kas 6 valandas, kol saugykla atrakinta), su
ženkleliai „nauji“ ir „aukštyn“ savaitei.

🌙 **Netrukdyti:** nustatymuose arba dėkle nutildykite susitikimo įspėjimus, užduočių priminimus, būsenos įspėjimus ir kiekvieną
sistemos pranešimas 30 min., 1 val., 2 val., iki rytojaus arba kol jį išjungsite. Viršutinėje juostoje rodomas mėnulis
kai jis baigiasi; vienu paspaudimu jis vėl išjungiamas. Jis išgyvena iš naujo ir baigiasi savaime.

🔔 **Kiekvienas įspėjimas viename ekrane:** varpelis antraštėje (skaičiuokite ir nuspalvinkite, kai laukiama) atidaro
įspėjimai visame lange bet kuriuo režimu: viena kortelė kiekvienam įspėjimui su jo veiksmais, **atmesti visus** ir kas buvo
išspręsta šiandien pagal juos – nieko nelaukiant, taip vis dar pasieksite šiandienos žurnalą. Iš doko spustelėjimas
vis tiek atidaro tą vienintelį įspėjimą įprasto lango viršuje.

⌨️ **Viskas naudojant klaviatūrą:** `Alt+1`…`Alt+9` perjunkite skirtukus, `N` kuria, `/` ieško, `F11` viso ekrano, `Alt+L`
užrakina ir `?` pateikia sparčiųjų klavišų sąrašą. `Ctrl+Shift+P` (`Cmd+Shift+P` sistemoje „MacOS“) atidaro **komandų paletę** su kiekviena
veiksmas pagal pavadinimą: eikite į skirtuką, naują užduotį ar pastabą, prisijunkite prie kito susitikimo, nukopijuokite dienos suvestinę, pakeiskite apvalkalą, užrakinkite.

## 🎨 Šeši skinai

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Numatytasis</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Stiklas</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Light</b></td>
</tr>
</table>

Ir **Sekite sistemą**, kuri kartu su OS persijungia iš šviesios ir tamsios. Visi praeina AA kontrastą.

## ⬇️ Įdiegti

Atsisiųskite savo platformos diegimo programą iš **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Sistema | Failas |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (rekomenduojama) arba `.msi` |
| 🍎 macOS | `.dmg` Apple Silicon arba Intel |
| 🐧 Linux | `.AppImage`, `.deb` arba `.rpm` |

1. Pirmą kartą paleidus sukuriate **pagrindinį slaptažodį**. Atkūrimo nėra: pameskite slaptažodį, praraskite duomenis.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` sistemoje „macOS“) rodo ir paslepia valdiklį.
3. Atlikta. Kai pristatoma nauja versija, Canto praneš apie tai, o **Nustatymai → Atnaujinimai** atnaujina vienu paspaudimu.

> [!PASTABA]
> Diegimo programos dar nepasirašytos kodu: „SmartScreen“ („Windows“) ir „Gatekeeper“ („MacOS“) įspėja pirmą kartą paleidžiant.
> Prieš paleidžiant, automatiniai naujinimai tikrinami pagal paties projekto parašą.

Paruošti winget ir Homebrew manifestai (taip pat Flatpak skeletas, šiuo metu užblokuotas) gyvena
[`packaging/`](packaging/README.md) – parengta ir patikrinta vietoje, bet dar nepaskelbta tiems
saugyklos: publikavimas yra prižiūrėtojo rankinis sprendimas ir veiksmas.

## 🔒 Apsauga iš pirmo žvilgsnio

| Sluoksnis | Apsauga |
|---|---|
| Skliautas | Argon2id (19 MiB, t = 2) → AES-256-GCM, naujas įrašas kiekvieno rašymo metu, atominis rašymas su `fsync` |
| Raktas | Tik RAM, užrakintas nulis; konfigūruojamas automatinis užraktas (nuo 5 iki 60 min. tuščiąja eiga, 15 min pagal numatytuosius nustatymus) |
| Tinklas | tik Rust procesas bendrauja su tinklu; žiniatinklio rodinys neturi nuotolinės kilmės (CSP) ir niekada nemato prieigos raktų |
| Google | neprivaloma, tik `calendar.events.readonly`, `directory.readonly` (darbo vietos kolegų nuotraukos svečių sąraše) plius profilis, OAuth su PKCE ir atgalinis ryšys |
| GitHub | neprivalomas, šifruotas prieigos raktas; elementai atidaromi tik tada, jei nuoroda yra `https://github.com/` |
| GitLab | neprivalomas, užšifruotas adresas ir prieigos raktas; Tik `https://`, jokių peradresavimų, nuorodos tik iš sukonfigūruoto egzemplioriaus |
| Atnaujinimai | diegia tik paketą, pasirašytą projekto raktu; sugadintas atsisiuntimas atmetamas prieš paleidžiant |

Visas modelis, atsarginė kopija, sujungimas įrenginiuose ir kiekvieno failo buvimo vieta: [docs/seguranca.md](../seguranca.md).
Radai trūkumą? [SECURITY.md](../../SECURITY.md).

## 📚 Dokumentacija

| Dokumentas | Kas jame |
|---|---|
| 📖 [User guide](../uso.md) | skirtukai, pasikartojančios užduotys, spartieji klavišai, apvalkalai, pasiekiamumas, langas, naujinimai ir pradžia nuo sistemos |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google darbotvarkė ir GitHub (asmeninis prieigos raktas arba įrenginio srautas) |
| 🛡️ [Security and data](../seguranca.md) | grėsmės modelis, `.canto` atsarginė kopija, sujungimas, slaptažodžio keitimas, failai diske |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify ir apimties testai |
| 📝 [CHANGELOG](../../CHANGELOG.md) | kas pasikeitė kiekvienoje versijoje |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | aplinka, testai, PRs ir kaip paskelbti leidimą |
| 🤖 [Agent guide](../../AGENTS.md) | sutartys ir spąstai visiems, redaguojantiems kodą su AI |
| ⬇️ [Installation](../instalacao.md) | Įdiegti |
| 🗂️ [Tabs](../abas.md) | Matomi skirtukai |
| ⚙️ [Settings](../ajustes.md) | Nustatymai |
| ⌨️ [Shortcuts](../atalhos.md) | Spartieji klavišai |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Kalbos |

## 🛠️ Plėtra

Būtinos sąlygos: [Bun](https://bun.sh) ≥ 1,2, stabilus Rust ≥ 1,85 ir
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) jūsų sistemai.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Žiniatinklio rodiniai sukuriami po Rust būsenos, o dėklas inicijuojamas, todėl paleisties IPC skambučiai negali varžytis.

Kiekviename PR veikia CI „Windows“, „MacOS“ ir „Linux“. Įprasti `fix`, `feat` ir pažeidimai sujungti į `main`
gauti SemVer žymą, sugeneruotas laidos pastabas ir pasirašytas diegimo programas, sukurtas lygiagrečiai; leidimas paskelbiamas po patikrinimo (išsamiau
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Licencija

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Sukurta naudojant 🦀 Rust, ⚛️ React ir ☕ tiems, kurie gyvena tarp susitikimų.</sub></div>
