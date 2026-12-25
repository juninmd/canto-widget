<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · **Nederlands** · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Taken met herinneringen, notities, klembordgeschiedenis, een agenda met vergaderingswaarschuwingen, transcripties en uw GitHub PRs
> in een klein venster vastgemaakt aan de hoek van het scherm.** Verschijnt met `Ctrl+Alt+C`, verbergt wanneer je het niet nodig hebt
> het en houdt alles gecodeerd op uw machine, zonder account en zonder server.

## 🌐 Talen

Canto biedt **42 interfacetalen**, elk met zijn eigen README. Kies de jouwe in **Instellingen → Taal**;
de doorzoekbare kiezer gebruikt namen in de moedertaal, en de automatische modus volgt uw primaire systeemtaal.
Arabisch, Hebreeuws en Perzisch gebruiken tekst van rechts naar links. Extra taalcatalogi worden op aanvraag geladen.

De 40 nieuwe interfacecatalogi en 31 nieuwe README-vertalingen zijn machinevertalingen en dat is niet zo geweest
beoordeeld door moedertaalsprekers. Portugees en Engels blijven de oorspronkelijke interfacecatalogi. Ladelabels en
notificatiekoppen volgen de geselecteerde taal; sommige details van integratiewaarschuwingen vallen terug naar het Engels,
en backend-fouten blijven in het Portugees. De syntaxis van de taaktitel behoudt de bestaande Portugese en Engelse trefwoorden.


## ✨ Waarom Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Als je tussen vergaderingen, PRs en kleine openstaande items leeft, heb je uiteindelijk vijf apps geopend. Canto stopt het allemaal
één plaats.

🔒 **Standaard gecodeerd.** Argon2id + AES-256-GCM met een hoofdwachtwoord; de sleutel bestaat alleen in RAM.
Windows Hello optioneel.

🏠 **Uw gegevens blijven bij u.** Geen telemetrie, geen server, geen account vereist. Back-up is een enkele gecodeerd
`.canto` bestand.

⏰ **Je zult het niet missen.** 1 minuut vóór een vergadering en ter herinnering verschijnt de widget, speelt een geluid af en
stuurt een melding, met **snooze 10 min**.

🪶 **Light.** Tauri v2 (Rust + de systeemwebweergave) in plaats van Electron: een installatieprogramma van 9,7 MB.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Altijd up-to-date.** Updates vanuit de app en installeert alleen wat is ondertekend door de eigen sleutel van het project.

</td>
</tr>
</table>

## 🧰 Kenmerken

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Taken die u eraan herinneren

Een dagelijkse checklist met tijd en herhaling (elke dag, weekdagen of wekelijks). Typ **`Daily at 9:30am`** en de
herinnering is al ingesteld; voeg **`!high`** (of `!alta`, `!média`, `!baixa`) toe voor de prioriteit, of klik op de stip op de rij om deze te doorlopen. Lange titels worden omhuld in plaats van afgekapt. **Focustimer** voor elke taak: geef er een schatting van, druk op ▶ en een balk onder elk tabblad telt de tijd af (rood zodra je eroverheen gaat); de tijd wordt elke minuut in de kluis opgeslagen. **Dagsamenvatting** klaar om te plakken (taken, gefocuste tijd, vergaderingen met totale tijd, PRs/MRs geopend, samengevoegd, beoordeeld en gesloten zonder samen te voegen), een **wekelijks en maandelijks rapport** in prijsverlaging, en **openstaande items** van gisteren. **Snel vastleggen** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` op macOS) noteert een taak of notitie vanuit elke app, zonder de widget te openen.

</td>
</tr>
<tr>
<td>

### 📅Vergadering begint? Het vertelt je.

Neem deel aan de volgende vergadering met `Ctrl+Alt+M` (`Ctrl+Cmd+M` op macOS). Als de registratie mislukt, probeert Canto het
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` op macOS); het lademenu blijft beschikbaar als beide niet beschikbaar zijn.

De gebeurtenissen van vandaag zijn afkomstig uit Google Agenda (alleen-lezen). Een minuut eerder springt de widget op het scherm met
**word lid van Meet**, speelt een geluid af en verzendt een systeemmelding, op welk tabblad je ook zit of zelfs als het verborgen is.
Op elke kaart staat een badge met uw antwoord (geaccepteerd, misschien geweigerd, in afwachting). Klik op het evenement om te zien wie er heeft georganiseerd
het, de agenda, elke gast met een initialen-avatar en hun antwoord, en bijlagen, zoals de aantekeningen van Gemini.
In de bovenste regel staat het **volgende gratis slot** van minimaal 15 minuten (geweigerde uitnodigingen en evenementen die de hele dag duren niet
tellen), en evenementen die elkaar overlappen, krijgen een **conflict**-badge met de naam van de andere gebeurtenis. De weergave **Vandaag** begint met de vergadering die aan de gang is (resterende tijd, knop Deelnemen, botsingswaarschuwing) of de volgende, en vervolgens **de dag op één regel** (vergaderingen, taken en vrije tijd over de werkuren, waarbij vergadertijd, vrije tijd en conflicten worden meegeteld) en één tijdlijn waar vergaderingen, taken met een tijd en de vrije gaten rijen op zichzelf zijn: een kloof biedt ruimte voor een taak die nog niet is getimed, en wat al voorbij is, vouwt zich weg.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Notities als kaarten

Doorzoekbare kaarten met `#tags`, vastzetten naar boven en tagfilter met één klik; elke kaart toont het begin van de **weergegeven** notitie (titels, checklists, code, links), geen ruwe prijsverlaging. Een **WYSIWYG-editor** met een compact
opmaakbalk (vet, cursief, code, kop, lijsten, checklists die je direct in de tekst aanvinkt, codeblokken met syntaxis
markeren, links, afbeeldingen) en sneltoetsen voor markeringen terwijl u typt (`# `, `- `, `[ ] `, ` ``` `); een **MD**-schakelaar
toont de onbewerkte prijsverlaging, wat nog steeds de manier is waarop notities worden opgeslagen, doorzocht, gesynchroniseerd en geëxporteerd. Links openen met
`Ctrl`+klik, alleen http(s). Afbeeldingen plakken, neerzetten of bijvoegen (PNG, JPEG, GIF, WebP tot 2 MB), elk op zichzelf verzegeld
gecodeerd bestand, weergegeven in de notitie en als miniaturen op de kaart; ze blijven op deze machine, buiten `.canto`
back-ups. Verwerkt duizenden notities: de lijst is gepagineerd en de zoekopdracht omvat ze allemaal.

</td>
</tr>
<tr>
<td>

### 📋 Klembord dat nooit vergeet (of lekt)

Versleutelde geschiedenis met zoeken en pincode; herkent koppelingen, kleuren en code. Beweeg de muis over een item om het te **kopiëren, herschreven**:
JSON opgemaakt of compact, tekst op één regel, HOOFDLETTERS of kleine letters (het geschiedenisitem blijft zoals het was). Een gigantische kopie (een log van 100 MB) doet dat niet
alles bevriezen: het houdt de start vast en waarschuwt u. In Windows slaat het alle wachtwoordmanagers over die dit markeren
gevoelig.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 Uw GitHub in één oogopslag

**Beoordeling van mij aangevraagd**, toegewezen aan mij, PRs en nummers die ik heb geopend, met een PR of nummerpictogram en wie de problemen heeft geopend
het. Concepten, PRs **wachten op uw beoordeling** en PRs **een week lang vastgelopen** vallen op, en elke PR heeft een kleine
**CI-badge** (geslaagd, mislukt, actief of geen CI) van de controles van de hoofdcommit. Wanneer iemand **uw verzoekt
review**, meldt een OS-melding (standaard ingeschakeld, schakel dit uit in Instellingen). Filter op tekst, `repo:` of `label:`, alleen PRs of alleen problemen, sorteer op update, creatie of commentaar, en
scroll met **toon meer**. Schakel over naar de weergave **Opmerkingen** om een ​​rooster van de **Reageerderscatalogus** te zien van iedereen die heeft gereageerd op uw PRs (avatars, mens versus bot-badges, aantal reacties, zoeken, botfilter, progressieve paginering) en hun opmerkingen. Ondersteunt ook **GitLab.com en zelfgehoste GitLab**, met een cache van 5 minuten
respecteert de tarieflimiet. Meld u aan met een alleen-lezen persoonlijk token of vanuit de browser (apparaatstroom).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam zonder de widget te verlaten

Vier subtabbladen voor Steam: **verlanglijstaanbiedingen** (grootste korting eerst, elk met wat het bespaart), de **bestsellers**
gerangschikt, **speel nu** (elke game Steam rapporteert over de afgelopen twee weken) en de **catalogus geordend op beoordeling**, op pagina's
met **laad meer** zodat het de rest van de winkel bereikt. Elke rij bevat de **capsulekunst**, de **beoordelingsscore**
met de eigen bewoording van Steam en hoeveel beoordelingen het telt, de doorgestreepte prijs, de prijs in reais en wat de
korting bespaart - en de lijst telt de totale besparing op. De openbare lijsten hebben alleen uw **SteamID64** nodig; een optioneel
**Steam Web API sleutel** voegt de recente games met hun speeltijden toe. Het tabblad begint standaard, één selectievakje verderop
in Instellingen.

</td>
</tr>
<tr>
<td>

### ⚙️ Instellingen en automatische updates

Hoofdwachtwoord wijzigen, Windows Hello, `.canto` back-up, een gesynchroniseerde map met automatische samenvoeging (Dropbox,
OneDrive, Syncthing...), begin met het systeem en de sectie **Updates**, met de **geïnstalleerde versie** en
de **laatst gepubliceerde** naast elkaar en een knop om bij te werken en opnieuw te starten.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Heeft ook 🎙️ **Vergaderingen**, een subtabblad van de Agenda naast Lijst en Dag: Gemini's aantekeningen en transcripties van
de afgelopen twee weken, plus `.vtt`, `.srt`, `.txt` en `.md` transcripties uit een lokale map, opgeschoond en doorzoekbaar.

🤖 **AI-modellen** (standaard op de tabbladbalk, **geen API sleutel of account**): LLM's gerangschikt op basis van
[Artificial Analysis](https://artificialanalysis.ai) **Intelligence Index**, gelezen vanaf de openbare scorebordpagina,
met een scorebalk, maker, prijs per 1 miljoen tokens en snelheid, sorteerbaar op intelligentie, prijs of snelheid. Het haalt bij
meestal eens per 3 uur, en de opt-in 🔔 geeft u een melding wanneer een
model **komt in de top 10** of **klimt erin** (elke 6 uur gecontroleerd terwijl de kluis ontgrendeld is), met
"nieuwe" en "up" badges voor een week.

🌙 **Niet storen:** in Instellingen of in de lade kunt u vergaderingswaarschuwingen, taakherinneringen, statuswaarschuwingen en elke
systeemmelding gedurende 30 min, 1 uur, 2 uur, tot morgen of totdat u het uitschakelt. Er verschijnt een maan in de bovenste balk
wanneer het eindigt; met één klik wordt het weer uitgeschakeld. Het overleeft een herstart en eindigt vanzelf.

🔔 **Elke waarschuwing in één scherm:** de bel in de kop (tel en kleur wanneer er iets in behandeling is) opent de
waarschuwingen over het hele venster in elke modus: één kaart per waarschuwing met zijn acties, **alles negeren** en wat er was
vandaag onder hen opgelost - zonder dat er nog iets in behandeling is, zo bereik je nog steeds het logboek van vandaag. Vanuit het dock: één klik
opent nog steeds die ene waarschuwing bovenop het normale venster.

⌨️ **Alles via toetsenbord:** `Alt+1`…`Alt+9` van tabblad wisselen, `N` maakt, `/` zoekopdrachten, `F11` volledig scherm, `Alt+L`
vergrendelt en `?` geeft de snelkoppelingen weer. `Ctrl+Shift+P` (`Cmd+Shift+P` op macOS) opent een **opdrachtenpalet** bij elke
actie op naam: ga naar een tabblad, nieuwe taak of notitie, neem deel aan de volgende vergadering, kopieer het dagoverzicht, wissel van skin, vergrendel.

## 🎨 Zes huiden

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Standaard</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Glas</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Licht</b></td>
</tr>
</table>

En **Volg-systeem**, dat samen met het besturingssysteem tussen licht en donker schakelt. Ze passeren allemaal AA-contrast.

## ⬇️ Installeren

Download het installatieprogramma voor uw platform van **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Systeem | Bestand |
|---|---|
| 🪟Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (aanbevolen) of `.msi` |
| 🍎 macOS | `.dmg` voor Apple Silicon of Intel |
| 🐧Linux | `.AppImage`, `.deb` of `.rpm` |

1. Bij de eerste run maakt u het **hoofdwachtwoord** aan. Er is geen herstel: verlies het wachtwoord, verlies de gegevens.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` op macOS) toont en verbergt de widget.
3. Klaar. Wanneer er een nieuwe versie wordt verzonden, waarschuwt Canto u en wordt **Instellingen → Updates** met één klik bijgewerkt.

> [!NOTE]
> De installatieprogramma's zijn nog niet met code ondertekend: SmartScreen (Windows) en Gatekeeper (macOS) waarschuwen bij de eerste keer opstarten.
> Automatische updates worden vóór uitvoering geverifieerd aan de hand van de eigen handtekening van het project.

Kant-en-klare manifesten voor winget en Homebrew (plus een skelet voor Flatpak, momenteel geblokkeerd) leven erin
[`packaging/`](packaging/README.md) — lokaal opgesteld en geverifieerd, maar nog niet voor hen gepubliceerd
repositories: publiceren is een handmatige beslissing en actie van de beheerder.

## 🔒 Beveiliging in één oogopslag

| Laag | Bescherming |
|---|---|
| Kluis | Argon2id (19 MiB, t=2) → AES-256-GCM, een nieuwe nonce bij elke schrijfbeurt, atomaire schrijfactie met `fsync` |
| Sleutel | Alleen RAM, op ​​nul gezet bij vergrendeling; configureerbare automatische vergrendeling (5 tot 60 minuten inactief, standaard 15 minuten) |
| Netwerk | alleen het Rust-proces praat met het netwerk; de webview heeft geen externe oorsprong (CSP) en ziet nooit tokens |
| Google | optioneel, alleen `calendar.events.readonly`, `directory.readonly` (foto's van Workspace-collega's in de gastenlijst) plus profiel, OAuth met PKCE en loopback |
| GitHub | optioneel, gecodeerd token; items zijn alleen geopend als de link `https://github.com/` | is
| GitLab | optioneel, gecodeerd adres en token; Alleen `https://`, geen omleidingen, alleen links vanaf de geconfigureerde instantie |
| Updates | installeert alleen een pakket dat is ondertekend door de sleutel van het project; een gemanipuleerde download wordt verwijderd voordat |

Volledig model, back-up, samenvoeging tussen machines en waar elk bestand zich bevindt: [docs/seguranca.md](../seguranca.md).
Een fout gevonden? [SECURITY.md](../../SECURITY.md).

## 📚 Documentatie

| Document | Wat zit erin |
|---|---|
| 📖 [User guide](../uso.md) | tabbladen, terugkerende taken, snelkoppelingen, skins, toegankelijkheid, venster, updates en begin met het systeem |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google agenda en GitHub (persoonlijke token- of apparaatstroom) |
| 🛡️ [Security and data](../seguranca.md) | bedreigingsmodel, `.canto` back-up, samenvoegen, wachtwoord wijzigen, bestanden op schijf |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify en volumetests |
| 📝 [CHANGELOG](../../CHANGELOG.md) | wat is er in elke versie veranderd |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | omgeving, tests, PRs en hoe u een release publiceert |
| 🤖 [Agent guide](../../AGENTS.md) | contracten en vallen voor iedereen die de code bewerkt met AI |
| ⬇️ [Installation](../instalacao.md) | Installeren |
| 🗂️ [Tabs](../abas.md) | Zichtbare tabbladen |
| ⚙️ [Settings](../ajustes.md) | Instellingen |
| ⌨️ [Shortcuts](../atalhos.md) | Sneltoetsen |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Talen |

## 🛠️ Ontwikkeling

Vereisten: [Bun](https://bun.sh) ≥ 1,2, stabiel Rust ≥ 1,85 en de
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) voor uw systeem.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Webviews worden gemaakt nadat de status Rust is ingesteld en de lade is geïnitialiseerd, zodat bij het opstarten van IPC-oproepen geen race-installatie mogelijk is.

Elke PR draait CI op Windows, macOS en Linux. Conventionele `fix`, `feat` en brekende commits samengevoegd in `main`
ontvang een SemVer-tag, gegenereerde release-opmerkingen en ondertekende installatieprogramma's die parallel zijn gebouwd; de release wordt na verificatie gepubliceerd (details in
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Licentie

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Gemaakt met 🦀 Rust, ⚛️ React en ☕ voor degenen die tussen vergaderingen leven.</sub></div>
