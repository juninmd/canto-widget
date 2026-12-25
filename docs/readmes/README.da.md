<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · **Dansk** · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Opgaver med påmindelser, noter, klippebordshistorik, en dagsorden med mødeadvarsler, transskriptioner og din GitHub PRs
> i et lille vindue fastgjort til hjørnet af skærmen.** Dukker op med `Ctrl+Alt+C`, gemmer sig, når du ikke har brug for
> det og holder alt krypteret på din maskine, uden konto og ingen server.

## 🌐 Sprog

Canto tilbyder **42 grænsefladesprog**, hver med sin egen README. Vælg din i **Indstillinger → Sprog**;
den søgbare vælger bruger modersmålsnavne, og automatisk tilstand følger dit primære systemsprog.
Arabisk, hebraisk og persisk bruger tekst fra højre mod venstre. Yderligere sprogkataloger indlæses efter behov.

De 40 nye grænsefladekataloger og 31 nye README-oversættelser er maskinoversættelser og er ikke blevet
gennemgået af indfødte. Portugisisk og engelsk forbliver de originale grænsefladekataloger. Bakkeetiketter og
meddelelsesoverskrifter følger det valgte sprog; nogle integrationsalarmdetaljer falder tilbage til engelsk,
og backend-fejl forbliver på portugisisk. Syntaks for opgavetitel beholder de eksisterende portugisiske og engelske søgeord.


## ✨ Hvorfor Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Hvis du bor mellem møder, PRs og små ventende elementer, ender du med fem åbne apps. Canto sætter det hele ind
ét sted.

🔒 **Krypteret som standard.** Argon2id + AES-256-GCM med en hovedadgangskode; nøglen eksisterer kun i RAM.
Windows Hello valgfri.

🏠 **Dine data bliver hos dig.** Nul telemetri, nul server, ingen konto påkrævet. Backup er en enkelt krypteret
`.canto` fil.

⏰ **Du vil ikke gå glip af det.** 1 minut før et møde og på påmindelsestidspunktet dukker widgetten op, afspiller en lyd og
sender en notifikation med **snooze 10 min**.

🪶 **Lys.** Tauri v2 (Rust + systemets webvisning) i stedet for Electron: et 9,7 MB installationsprogram.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Altid opdateret.** Opdaterer inde fra appen og installerer kun det, der er signeret af projektets egen nøgle.

</td>
</tr>
</table>

## 🧰 Funktioner

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Opgaver, der minder dig om

En daglig tjekliste med tid og gentagelse (hver dag, hverdage eller ugentligt). Skriv **`Daily at 9:30am`** og
påmindelsen er allerede indstillet; tilføj **`!high`** (eller `!alta`, `!média`, `!baixa`) som prioritet, eller klik på prikken på rækken for at skifte mellem den. Lange titler ombrydes i stedet for at blive skåret af. **Fokustimer** på enhver opgave: giv den et estimat, tryk på ▶ og en bjælke fastgjort under hver fane tæller tiden imod den (rød, når du går over); tiden gemmes til boksen hvert minut. **Dagsoversigt** klar til at indsætte (opgaver, fokuseret tid, møder med samlet tid, PRs/MRs åbnet, flettet, gennemgået og lukket uden sammenlægning), en **ugentlig og månedlig rapport** i markdown, og **træk over afventende varer** fra i går. **Hurtig optagelse** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` på macOS) skriver en opgave eller en note fra enhver app uden at åbne widgetten.

</td>
</tr>
<tr>
<td>

### 📅 Starter møde? Det fortæller dig.

Deltag i det næste møde med `Ctrl+Alt+M` (`Ctrl+Cmd+M` på macOS). Hvis registreringen mislykkes, prøver Canto
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` på macOS); bakkemenuen forbliver tilgængelig, hvis begge ikke er tilgængelige.

Dagens begivenheder kommer fra Google Kalender (skrivebeskyttet). Et minut før hopper widgetten ind på skærmen med
**tilmeld dig Meet**, afspiller en lyd og sender en systemmeddelelse, uanset hvilken fane du er på, eller selvom den er skjult.
Hvert kort viser en badge med dit svar (accepteret, måske, afvist, afventer). Klik på begivenheden for at se, hvem der arrangerede
det, dagsordenen, hver gæst med en initialavatar og deres svar, og vedhæftede filer, som Geminis noter.
Den øverste linje fortæller dig det **næste gratis slot** på mindst 15 minutter (afviste invitationer og heldagsbegivenheder gør det ikke
tæller), og begivenheder, der overlapper, får et **konflikt**-badge, der navngiver den anden begivenhed. **I dag**-visningen fører med det igangværende møde (tid tilbage, deltagelsesknap, sammenstødsadvarsel) eller det næste, derefter **dagen på én linje** (møder, opgaver og fritid på tværs af arbejdstiden, med mødetid, fritid og konflikter optællet) og én tidslinje, hvor møder, opgaver med en tid og de frie huller er rækker af deres egne: en tid, der allerede byder op over, og en tid, der allerede byder op over, og som er ledige.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Noter som kort

Søgbare kort med `#tags`, pin til top og et-klik-tag-filter; hvert kort viser starten på noten **gengivet** (titler, tjeklister, kode, links), ikke rå markdown. En **WYSIWYG-editor** med en kompakt
formateringslinje (fed, kursiv, kode, overskrift, lister, tjeklister du krydser af lige i teksten, kodeblokke med syntaks
fremhævelse, links, billeder) og markdown-genveje, mens du skriver (`# `, `- `, `[ ] `, ` ``` `); en **MD**-knap
viser den rå markdown, som stadig er, hvordan noter gemmes, søges, synkroniseres og eksporteres. Links åbnes med
`Ctrl`+klik, kun http(er). Indsæt, slip eller vedhæft billeder (PNG, JPEG, GIF, WebP op til 2 MB), hver forseglet i sin egen
krypteret fil, vist inde i noten og som thumbnails på kortet; de bliver på denne maskine udenfor `.canto`
sikkerhedskopier. Håndterer tusindvis af noter: Listen bladres, og søgningen dækker dem alle.

</td>
</tr>
<tr>
<td>

### 📋 Udklipsholder, der aldrig glemmer (eller lækker)

Krypteret historie med søgning og pin; genkender links, farver og kode. Hold markøren over et element for at **kopiere det omskrevet**:
JSON-formateret eller kompakt, tekst på én linje, STORE BOGSTAVER eller små bogstaver (historikindtastningen forbliver, som den var). En kæmpe kopi (en 100 MB log) gør det ikke
frys alt: det holder starten og advarer dig. På Windows springer den over, hvad adgangskodeadministratorer markerer som
følsomme.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 Din GitHub på et øjeblik

**Anmodning om gennemgang fra mig**, tildelt til mig, PRs og problemer, jeg har åbnet, med et PR eller problemikon og hvem der åbnede
det. Udkast, PRs **venter på din anmeldelse** og PRs **stoppet** i en uge skiller sig ud, og hver PR bærer en lille
**CI-emblem** (bestået, mislykket, kørende eller ingen CI) fra dets head commits kontroller. Når nogen **anmoder om din
anmeldelse**, fortæller en OS-notifikation dig (til som standard, sluk det i Indstillinger). Filtrer efter tekst, `repo:` eller `label:`, PRs kun eller kun problemer, sorter efter opdatering, oprettelse eller kommentarer, og
rul med **vis mere**. Skift til visningen **Kommentarer** for at se et **Kommentarkatalog**-gitter med alle, der kommenterede dine PRs (avatarer, menneskelige vs bot-badges, antal kommentarer, søgning, botfilter, progressiv sideopdeling) og deres kommentarer. Understøtter også **GitLab.com og selv-hostet GitLab**, med en 5-minutters cache, der
respekterer takstgrænsen. Log ind med et skrivebeskyttet personligt token eller fra browseren (enhedsflow).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam uden at forlade widgetten

Fire underfaner til Steam: **ønskelistetilbud** (største rabat først, hver med hvad den sparer), **topsælgere**
rangeret, **spil nu** (hvert spil Steam rapporterer i de sidste to uger) og **kataloget sorteret efter vurdering**, sidet
med **indlæs mere**, så den når resten af butikken. Hver række bærer **kapselkunsten**, **anmeldelsesresultatet**
med Steams egen formulering og hvor mange anmeldelser det tæller, den overstregede pris, prisen i reais og hvad
rabatbesparelser - og listen summerer den samlede besparelse. De offentlige lister behøver kun din **SteamID64**; en valgfri
**Steam Web API nøgle** tilføjer de seneste spil med deres spilletider. Fanen starter som standard, et afkrydsningsfelt væk
i Indstillinger.

</td>
</tr>
<tr>
<td>

### ⚙️ Indstillinger og automatiske opdateringer

Ændring af hovedadgangskode, Windows Hello, `.canto` backup, en synkroniseret mappe med automatisk fletning (Dropbox,
OneDrive, Syncthing...), start med systemet og sektionen **Opdateringer**, med den **installerede version** og
den **senest offentliggjorte** side om side og en knap til at opdatere og genstarte.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Har også 🎙️ **Møder**, en underfane til dagsordenen ved siden af Liste og Dag: Geminis notater og udskrifter fra
de sidste to uger, plus `.vtt`, `.srt`, `.txt` og `.md` transskriptioner fra en lokal mappe, ryddet op og søgbart.

🤖 **AI-modeller** (på fanelinjen som standard, **ingen API nøgle eller konto**): LLM'er rangeret efter
[Artificial Analysis](https://artificialanalysis.ai) **Intelligence Index**, læst fra dens offentlige ranglisteside,
med en scorebar, skaber, pris pr. 1M tokens og hastighed, sorterbar efter intelligens, pris eller hastighed. Den henter kl
mest én gang hver 3. time, og tilmeldingen 🔔 giver dig besked, når en
model **kommer ind i top 10** eller **klatrer inden for den** (kontrolleres hver 6. time, mens hvælvingen er ulåst), med
"nye" og "op" badges i en uge.

🌙 **Forstyr ikke:** i Indstillinger eller bakken, dæmp mødeadvarsler, opgavepåmindelser, statusadvarsler og hver
systembesked i 30 min, 1 t, 2 t, indtil i morgen, eller indtil du slukker det. En måne i den øverste bjælke viser
når det slutter; et klik slår den fra igen. Den overlever en genstart og ender af sig selv.

🔔 **Hver advarsel på én skærm:** klokken i overskriften (tæller og farve, når noget afventer) åbner
advarsler over hele vinduet i enhver tilstand: et kort pr. advarsel med dets handlinger, **afvis alle**, og hvad der var
løst i dag under dem - uden noget afventende, det er sådan, du stadig når dagens log. Fra kajen, et klik
åbner stadig den enkelte advarsel oven på det normale vindue.

⌨️ **Alt med tastatur:** `Alt+1`...`Alt+9` skifter fane, `N` opretter, `/` søger, `F11` fuldskærm, `Alt+L`
låser og `?` viser genvejene. `Ctrl+Shift+P` (`Cmd+Shift+P` på macOS) åbner en **kommandopalet** med hver
handling efter navn: gå til en fane, ny opgave eller note, deltag i næste møde, kopier dagens opsummering, skift skin, lås.

## 🎨 Seks skins

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Standard</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Glas</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Lys</b></td>
</tr>
</table>

Og **Følg system**, som skifter mellem lys og mørk sammen med OS. Alle passerer AA-kontrast.

## ⬇️ Installer

Download installationsprogrammet til din platform fra **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| System | Fil |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (anbefales) eller `.msi` |
| 🍎 macOS | `.dmg` til Apple Silicon eller Intel |
| 🐧 Linux | `.AppImage`, `.deb` eller `.rpm` |

1. Ved første kørsel opretter du **hovedadgangskoden**. Der er ingen genoprettelse: mister adgangskoden, mister dataene.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` på macOS) viser og skjuler widgetten.
3. Færdig. Når en ny version sendes, giver Canto dig besked, og **Indstillinger → Opdateringer** opdaterer med et enkelt klik.

> [!BEMÆRK]
> Installationsprogrammerne er ikke kodesigneret endnu: SmartScreen (Windows) og Gatekeeper (macOS) advarer ved første lancering.
> Automatiske opdateringer verificeres mod projektets egen signatur, før de køres.

Færdiglavede manifester til winget og Homebrew (plus et skelet til Flatpak, i øjeblikket blokeret) bor i
[`packaging/`](packaging/README.md) — forberedt og verificeret lokalt, men endnu ikke offentliggjort til disse
repositories: publicering er en manuel beslutning og handling fra vedligeholderen.

## 🔒 Sikkerhed på et øjeblik

| Lag | Beskyttelse |
|---|---|
| Hvælving | Argon2id (19 MiB, t=2) → AES-256-GCM, en frisk nonce på hver skrivning, atomisk skrivning med `fsync` |
| Nøgle | Kun RAM, nulstillet ved lås; konfigurerbar autolås (5 til 60 min i tomgang, 15 min som standard) |
| Netværk | kun Rust processen taler til netværket; webvisningen har ingen ekstern oprindelse (CSP) og ser aldrig tokens |
| Google | valgfrit, kun `calendar.events.readonly`, `directory.readonly` (Workspace-kollegers billeder på gæstelisten) plus profil, OAuth med PKCE og loopback |
| GitHub | valgfri, krypteret token; elementer åbnes kun, hvis linket er `https://github.com/` |
| GitLab | valgfri, krypteret adresse og token; Kun `https://`, ingen omdirigeringer, kun links fra den konfigurerede instans |
| Opdateringer | installerer kun en pakke signeret af projektets nøgle; en manipuleret download kasseres før kørsel |

Fuld model, backup, flet på tværs af maskiner og hvor hver fil bor: [docs/seguranca.md](../seguranca.md).
Har du fundet en fejl? [SECURITY.md](../../SECURITY.md).

## 📚 Dokumentation

| Dokument | Hvad er der i det |
|---|---|
| 📖 [User guide](../uso.md) | faner, tilbagevendende opgaver, genveje, skins, tilgængelighed, vindue, opdateringer og start med systemet |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google dagsorden og GitHub (personligt token eller enhedsflow) |
| 🛡️ [Security and data](../seguranca.md) | trusselmodel, `.canto` backup, fletning, ændring af adgangskode, filer på disk |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify og volumentest |
| 📝 [CHANGELOG](../../CHANGELOG.md) | hvad ændrede sig i hver version |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | miljø, test, PRs og hvordan man udgiver en udgivelse |
| 🤖 [Agent guide](../../AGENTS.md) | kontrakter og fælder for alle, der redigerer koden med AI |
| ⬇️ [Installation](../instalacao.md) | Installer |
| 🗂️ [Tabs](../abas.md) | Synlige faner |
| ⚙️ [Settings](../ajustes.md) | Indstillinger |
| ⌨️ [Shortcuts](../atalhos.md) | Tastaturgenveje |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Sprog |

## 🛠️ Udvikling

Forudsætninger: [Bun](https://bun.sh) ≥ 1,2, stabil Rust ≥ 1,85 og
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) til dit system.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Webvisninger oprettes efter tilstanden Rust, og bakken initialiseres, så opstarts-IPC-kald kan ikke opsætte race.

Hver PR kører CI på Windows, macOS og Linux. Konventionelle `fix`, `feat` og breaking commits slået sammen til `main`
få et SemVer tag, genererede release notes og signerede installatører bygget parallelt; udgivelsen offentliggøres efter verifikation (detaljer i
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Licens

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Lavet med 🦀 Rust, ⚛️ React og ☕ for dem, der bor mellem møderne.</sub></div>
