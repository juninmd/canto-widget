<div align="center">

<img src="docs/prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=white&labelColor=0f172a)](../../src)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · **Nederlands** · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="docs/prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Taken met herinneringen, notities, klembordgeschiedenis, een agenda met vergaderingswaarschuwingen, transcripties en uw GitHub PRs
> in een klein venster vastgemaakt aan de hoek van het scherm.** Verschijnt met `Ctrl+Alt+Space`, verbergt wanneer je het niet nodig hebt
> het en houdt alles gecodeerd op uw machine, zonder account en zonder server.

## 🌐 Talen

Canto biedt **42 interfacetalen**, elk met zijn eigen README. Kies de jouwe in **Instellingen → Taal**;
de doorzoekbare kiezer gebruikt namen in de moedertaal, en de automatische modus volgt uw primaire systeemtaal.
Arabisch, Hebreeuws en Perzisch gebruiken tekst van rechts naar links. Extra taalcatalogi worden op aanvraag geladen.

De 40 nieuwe interfacecatalogi en 31 nieuwe README-vertalingen zijn machinevertalingen en dat is niet zo geweest
beoordeeld door moedertaalsprekers. Portugees en Engels blijven de oorspronkelijke interfacecatalogi. Ladelabels en
notificatiekoppen volgen de geselecteerde taal; sommige details van integratiewaarschuwingen vallen terug naar het Engels,
en backend-fouten blijven in het Portugees. De syntaxis van de taaktitel behoudt de bestaande Portugese en Engelse trefwoorden.

![Searchable language picker](../prints/languages-picker.png)
![Arabic interface with right-to-left text](../prints/languages-ar.png)

## ✨ Waarom Canto

<table>
<tr>
<td width="44%" align="center"><img src="docs/prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Als je tussen vergaderingen, PRs en kleine openstaande items leeft, heb je uiteindelijk vijf apps geopend. Canto stopt het allemaal
één plaats.

🔒 **Standaard gecodeerd.** Argon2id + AES-256-GCM met een hoofdwachtwoord; de sleutel bestaat alleen in RAM.
Windows Hello optioneel.

🏠 **Uw gegevens blijven bij u.** Geen telemetrie, geen server, geen account vereist. Back-up is een enkele gecodeerd
`.canto` bestand.

⏰ **Je zult het niet missen.** 1 minuut vóór een vergadering en ter herinnering verschijnt de widget, speelt een geluid af en
stuurt een melding, met **snooze 10 min**.

🪶 **Light.** Tauri v2 (Rust + de systeemwebweergave) in plaats van Electron: een installatieprogramma van 3,5 MB.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Altijd up-to-date.** Updates vanuit de app en installeert alleen wat is ondertekend door de eigen sleutel van het project.

</td>
</tr>
</table>

## 🧰 Kenmerken

<table>
<tr>
<td width="36%"><img src="docs/prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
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
<td width="36%"><img src="docs/prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="docs/prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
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
<td><img src="docs/prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="docs/prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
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
<td><img src="docs/prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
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
<td><img src="docs/prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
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
<td align="center"><img src="docs/prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Standaard</b></td>
<td align="center"><img src="docs/prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="docs/prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="docs/prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Glas</b></td>
<td align="center"><img src="docs/prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="docs/prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Licht</b></td>
</tr>
</table>

En **Volg-systeem**, dat samen met het besturingssysteem tussen licht en donker schakelt. Ze passeren allemaal AA-contrast.

<details>
<summary>🖥️ Meer schermen: onboarding, globaal zoeken, opdrachtenpalet, GitLab, subtaken, notitie-editor, beveiliging, synchronisatie, dichtheid en meer</summary>

<br>

![GitHub tab in fullscreen](../prints/app/12-tela-cheia.png)

![Quick capture window: a text field with the hint and the task and note buttons](../prints/app/85-captura-rapida.png)

| Welkom bij de eerste run | Globaal zoeken (`Ctrl+K`) | Zelf-gehost tabblad GitLab | Vergaderingswaarschuwing |
|---|---|---|---|
| ![Onboarding with the essential shortcuts](../prints/app/19-onboarding.png) | ![Search across today's tasks, agenda, notes, transcripts and clipboard at once](../prints/melhorias/busca-global-fontes.png) | ![Review requested, assigned and issues on self-hosted GitLab](../prints/app/21-gitlab.png) | ![Meeting alert with join Meet and snooze](../prints/app/07-aviso-reuniao.png) |

| Context reminder on a task | Search result jumping to a transcript |
|---|---|
| ![Tasks waiting for an app or a Wi-Fi, with the app picker open on a task](../prints/melhorias/lembrete-por-contexto.png) | ![A transcript picked in the global search opens the Meetings view with the query filled in](../prints/melhorias/busca-global-transcricao.png) |

| Taak met subtaken, prioriteit en PR | Notitie-editor | Meer soorten klemborden | Beveiliging: automatisch vergrendelen en ontgrendelen |
|---|---|---|---|
| ![Checklist, priority and PR link on a task](../prints/app/23-tarefas-detalhes.png) | ![Note editor with a checklist and a highlighted SQL block](../prints/app/24-notas-markdown.png) | ![Clipboard recognizing link, color, json, e-mail and phone](../prints/app/25-clipboard-tipos.png) | ![Configurable auto-lock and a log of the latest unlocks](../prints/app/26-ajustes-seguranca.png) |

| Gesynchroniseerde map | Compacte dichtheid | Vergrendelde kluis | Verbind GitHub |
|---|---|---|---|
| ![Settings pointing at a Dropbox folder](../prints/app/27-ajustes-sync.png) | ![Compact interface on the Tasks tab](../prints/app/28-densidade-compacta.png) | ![Password screen with Windows Hello](../prints/app/09-cofre-trancado.png) | ![Connect with a token or from the browser](../prints/app/10-github-conectar.png) |

| Instellingen in groepen, met zoeken | Zoekfilters de groepen | Offline chip in de header | Bevestig voordat u het klembord wist |
|---|---|---|---|
| ![Settings grouped into Appearance, Notifications, Privacy and security, Data and accounts, and App](../prints/ux-melhorias/ajustes-grupos.png) | ![The "buscar ajuste" field opening only the Notifications group](../prints/ux-melhorias/ajustes-busca.png) | ![A "sem conexão" chip beside the title when the network drops](../prints/ux-melhorias/sem-conexao.png) | ![An inline bar asks to clear 2 items and keeps the pinned one](../prints/ux-melhorias/clipboard-limpar.png) |

| Een niet-opgeslagen notitieconcept weggooien |
|---|
| ![Esc on a changed note asks to discard or keep editing](../prints/ux-melhorias/notas-descartar.png) |

| Modi: Mini, Verborgen, Normaal, Gemaximaliseerd | Minimodus: waarschuwingen aan de schermrand |
|---|---|
| ![The mode icon in the header opens a menu with Mini, Hidden, Normal and Maximized](../prints/app/62-modos-menu.png) | ![The edge dock: one colored bar per pending alert, with icons on hover and the text of the one under the pointer](../prints/app/63-modo-mini.png) |

| Klik op een waarschuwing in het dock | Gemaximaliseerd: het hele venster voor het geopende tabblad |
|---|---|
| ![The normal window opens with the meeting alert on top: join Meet, snooze and close](../prints/app/64-aviso-em-foco.png) | ![Fullscreen with the task list across the whole window and a bell in the header counting the pending alerts](../prints/app/65-modo-maximizado.png) |

| De bel opent de waarschuwingen over het hele venster |
|---|
| ![Pending alerts as cards with their actions over the whole window, "dismiss all" and, below, what was resolved today](../prints/app/86-avisos.png) |

| Mini: het modusmenu wordt geopend in het dockvenster |
|---|
| ![The mode menu in the dock window: Mini, Hidden, Normal and Maximized, fully visible beside the alert icons](../prints/app/67-modo-mini-menu.png) |

| Tabbladen die niet passen, wachten in een "meer"-menu |
|---|
| ![On a narrow window the last tabs go to a more menu instead of being cut; the open tab always stays on the bar](../prints/app/66-abas-mais.png) |

| Vertical tabs: every tab in reach, in groups | Settings > Appearance: pick the tab layout |
|---|---|
| ![The vertical tab bar opened over the window: My day, Code and Explore groups, Settings at the bottom](../prints/app/102-abas-verticais.png) | ![Tab layout in Settings: two previews, Horizontal and Vertical, and a checkbox to keep the side bar open](../prints/app/103-abas-layout-ajustes.png) |

| Settings > Tabs: drag a tab by its handle or use the arrows to reorder | The bar follows the new order, and so do Alt+1, Alt+2… |
|---|---|
| ![Tab order in Settings: each visible tab with a drag handle, its icon, its Alt shortcut and up and down arrows, Agenda moved to the top](../prints/readme/settings-tab-order.webp) | ![The tab bar with Agenda first, then Tasks, Notes, Clipboard and Home](../prints/readme/tabs-reordered.webp) |

| Home: the day's brief, with the meeting under way and the next one; the hour-by-hour day stays in Agenda |
|---|
| ![Home tab: greeting, the four numbers and the Agenda block with the meeting under way, a join button and the next meeting in 24 minutes](../prints/readme/home-today.webp) |

| Dock layout: a floating bar with the main tabs and a grid with every tab, shown in the new Aurora skin |
|---|
| ![The dock layout with the grid of all tabs open over the Tasks tab, in the Aurora skin](../prints/app/106-dock-aurora.png) |

| Tasks: progress ring, priority chips, a menu for the rest | Notes: tag chips with counts, list or grid |
|---|---|
| ![Tasks with a progress ring, Todas/Alta/Média/Baixa chips, a more-actions menu and priority pills](../prints/app/104-tarefas-refresh.png) | ![Notes with a tag chip row, Pinned and Recent sections and a list/grid toggle](../prints/app/105-notas-tags.png) |

| Notes: duplicate a card with one click |
|---|
| ![Notes list after duplicating a card: the copy keeps the body and tags, appears under Recentes and a status confirms the duplicate](../prints/app/185-notas-duplicar.png) |

| Clipboard: type chips and cards by kind | Agenda: one control row and a countdown ring |
|---|---|
| ![Clipboard with a lock badge, chips by type with counts and cards with a colored type tile](../prints/app/113-clipboard-chips.png) | ![Agenda with a single control row and a countdown ring on the meeting in progress](../prints/app/114-agenda-anel.png) |

| GitHub: the numbers are filters | Status API: services by severity |
|---|---|
| ![GitHub with four toggle tiles, a compact sort button and CI and waiting-time pills](../prints/app/110-github-tiles.png) | ![Status API services sorted by severity, with a summary bar, filter chips and a state pill](../prints/app/111-status-servicos.png) |

| GitHub: PRs van andere mensen | Een PR van een derde partij arriveert als waarschuwing |
|---|---|
| ![GitHub met de tegel "van andere mensen" geselecteerd en een PR geopend door een andere persoon, met de CI-pil, referentie en auteur ervan](../prints/app/164-github-terceiros.png) | ![Pop-up voor een pull-verzoek dat door iemand anders is geopend, met de naam van de auteur en het aanbieden om de PR te openen](../prints/app/165-aviso-pr-terceiro.png) |

| Status API: my endpoints | AI models: sort chips | Activity: the focus goal |
|---|---|---|
| ![My endpoints worst first, with state pills, a plus-address button and the add form](../prints/app/112-status-endpoints.png) | ![AI models with Intelligence, Price and Speed chips and a rank block](../prints/app/106-modelos-chips.png) | ![Activity with the focus goal card and a pill with the minutes left](../prints/app/107-atividade-meta.png) |

| AI models: the full sheet | AI models: Compare | AI models: metric by metric |
|---|---|---|
| ![AI models with one model opened: release, context, weights, input, output and blended price, speed, first token, reasoning, the three indexes with their place and the modalities](../prints/app/116-modelos-ficha.png) | ![The Compare sub-tab with three picked models, presets, a summary in sentences and a radar](../prints/app/117-modelos-comparar.png) | ![Compare: one bar per metric with the best starred and the full side-by-side table](../prints/app/118-modelos-comparar-metricas.png) |

| Games en volledig scherm: waarschuwingen wachten tot je weggaat |
|---|
| ![Settings with the Games and full screen option: wait for full screen to end before alerting, so a pop-up or toast never minimizes a game](../prints/app/68-ajustes-tela-cheia.png) |

| Snooze: 1, 5 of 10 min |
|---|
| ![Task reminder with a snooze button split in two: the main value and a dropdown with 1, 5 and 10 minutes](../prints/app/58-adiar-opcoes.png) |

| A window that fails shows itself instead of blocking clicks invisibly |
|---|
| ![The alert window after a rendering error: a solid panel with the error, "try again" and "close"](../prints/app/100-janela-com-erro.png) |

| Taakherinnering | Hoofdwachtwoord wijzigen | Status API (tabblad aanmelden) | Taal: Engels, Portugees of Spaans |
|---|---|---|---|
| ![Reminder with complete and snooze](../prints/app/08-lembrete-tarefa.png) | ![Password change form](../prints/app/13-trocar-senha.png) | ![Status API as a grid of mini cards: down, degraded, maintenance and operational services, with a bell to get notified, Magalu Cloud included](../prints/app/29-status-api.png) | ![Settings in English with the language picker: automatic, Português (Brasil), English](../prints/app/30-idioma-ingles.png) |

| Kopieer een herschreven clip | Vergaderingswaarschuwing met voorbereiding |
|---|---|
| ![Hovering a text clip offers one line, UPPERCASE and lowercase](../prints/app/29-clipboard-transformar.png) | ![The meeting alert lists earlier notes with the same title and offers to create today's note](../prints/app/07-aviso-reuniao.png) |

| Herontwerp: het tabblad Taken, voor en na |
|---|
| ![Before and after of the Tasks tab: header with icons, tabs with an underline, progress bar, round checkbox, priority rail and metadata pills](../prints/app/59-antes-depois-tarefas.png) |

| Herontwerp: elk tabblad, voor (boven) en na (onder) |
|---|
| ![Tasks, Notes, Clipboard, Agenda, GitHub, Status, Models and Settings before and after the redesign](../prints/app/60-antes-depois-todas-as-abas.png) |

| CI mislukt, met de kapotte banen | Iemand heeft mij genoemd | Hun schakelaars in Instellingen |
|---|---|---|
| ![Pop-up with a pull request whose CI failed, listing the failed jobs and their steps](../prints/app/55-aviso-meus-prs.png) | ![Pop-up when someone mentions me on GitLab, with the text and the link](../prints/app/57-aviso-mencao.png) | ![Settings: one switch per alert about my own work (CI, review, approval, merge state, comments, assignments, replies), plus mentions and team mentions](../prints/app/56-ajustes-meus-prs.png) |

| Vermeld alert met wie het heeft geschreven |
|---|
| ![Mention pop-up showing the author's photo, name and @login; the strip shows each author's name, with initials when there is no photo](../prints/app/79-aviso-mencao-com-autor.png) |

| Vermeld alert met een voorbeeld van de tekst |
|---|
| ![GitHub mention pop-up with the author and a preview of the comment that mentions me, cut around the @login](../prints/app/80-aviso-mencao-previa.png) |

| Meer alerts over mijn eigen werk |
|---|
| ![Pop-up for an approved pull request showing the reviewer's name and what they wrote; the strip also lists a conflict, which ranks first](../prints/app/82-aviso-pr-aprovado.png) |

| PR assigned to me |
|---|
| ![PR assigned to me](../prints/app/95-aviso-pr-atribuido.png) |

| Dagoverzichtwaarschuwing | Instelling dagoverzicht |
|---|---|
| ![Day summary pop-up listing the meetings, open tasks, review requests and unread mentions waiting](../prints/app/83-aviso-resumo-do-dia.png) | ![Settings: day summary switch, the hour it starts at and a working-days switch](../prints/app/84-ajustes-resumo-do-dia.png) |

| Vermeldt subtabblad (GitHub en GitLab) |
|---|
| ![GitHub tab, mentions subtab: unread dot, author's photo, name and @login, a preview of the text that mentions me, the thread's link, and actions to mark read or mute the thread or the person; the subtab shows the unread count](../prints/app/81-aba-mencoes.png) |

| Repositories subtab (GitHub and GitLab) |
|---|
| ![GitHub tab, repositories subtab: a tree of "pessoais" and each organization, a repository selected with its about, topics and README below, and a local search above](../prints/app/148-aba-repositorios.png) |
| ![Repositories subtab as a flat list, searched locally by name, about or topic](../prints/app/149-repositorios-grade.png) |
| ![Repositories subtab with one repository pinned (star in its details) and the "pinned" filter on, showing only the pins](../prints/app/154-repositorios-fixados.png) |

| PRs and issues (GitHub and GitLab): news and drafts |
|---|
| ![GitHub tab: a "+3 comments" badge on a PR that got comments since it was last opened, and the "ocultar rascunhos" toggle hiding draft PRs](../prints/app/153-forge-novidades-rascunhos.png) |
| ![GitHub tab: each PR shows its approvals, "mudanças pedidas" and the size of its diff next to the CI badge, and the "precisa de mim" button keeps only overdue reviews and my stalled PRs](../prints/app/155-forge-aprovacoes-precisa-de-mim.png) |
| ![GitHub tab: clicking a PR opens it over the whole Canto window, with tabs Geral, Conversa, Pipeline, Arquivos, Diff, Revisores and Comentar; here the Conversa tab groups each thread with its diff excerpt and replies, with filters and a switch to hide bots](../prints/app/169-forge-pr-conversa.png) |
| ![GitHub tab: the Diff tab shows every changed file with line numbers and the review threads left on their lines](../prints/app/170-forge-pr-diff.png) |
| ![GitLab tab: a merge request opens the same view; the Pipeline tab lists the jobs of each stage with their time and a link to the log](../prints/app/171-forge-mr-pipeline.png) |
| ![GitHub tab: the Revisores tab shows who answered and the two verdicts, "aprovar" and "pedir mudanças", each asking for confirmation before writing](../prints/app/172-forge-pr-revisores.png) |
| ![GitHub: avisar CI e adiar](../prints/app/157-forge-avisar-ci-adiar.png) |
| ![GitHub: perfil](../prints/app/158-forge-perfil-pessoa.png) |

| Wachtwoord gewijzigd, één bestand in behandeling | Dagoverzicht |
|---|---|
| ![Toast asking to lock and unlock to finish updating one file](../prints/app/31-senha-pendente.png) | ![Day summary with tasks, meetings and their total time, opened, merged and reviewed PRs/MRs](../prints/app/32-resumo-do-dia.png) |

| Wekelijks rapport | Agenda: volgende vrije tijd en conflicten |
|---|---|
| ![Weekly report in markdown: totals, one line per workday, tasks done, notes, meetings grouped by title and PRs/MRs](../prints/app/40-relatorio-semanal.png) | ![Agenda with "next free time: 09:45–10:00 (15 min)" on top and two overlapping events marked as conflict](../prints/app/33-agenda-tempo-livre.png) |

| Agenda: nu gratis | Commandopalet (`Ctrl+Shift+P`) |
|---|---|
| ![Agenda saying "free now until 13:00" because the lunch invite was declined](../prints/app/34-agenda-livre-agora.png) | ![Command palette listing tabs, new task, global search, join the next meeting and skins, with their shortcuts](../prints/app/38-paleta-comandos.png) |

| Niet storen | Afbeelding in een notitie |
|---|---|
| ![Top-bar moon showing the end time and the Do not disturb section in Settings, on until 15:30](../prints/app/39-nao-perturbe.png) | ![Note editor with an attached whiteboard sketch between the text and a checklist](../prints/app/37-notas-imagem.png) |

| CI-badge op elke PR | Meldingen van beoordelingsverzoeken |
|---|---|
| ![GitHub tab where each PR shows a CI badge: passed, running and failed](../prints/app/35-ci-no-card.png) | ![Settings with the switch to be notified when someone requests your review on GitHub](../prints/app/36-ajustes-revisao.png) |

| Noteer afbeeldingen als miniaturen | WYSIWYG-notitie-editor |
|---|---|
| ![Notes list where cards show their attached images as thumbnails under the text](../prints/app/41-notas-miniaturas.png) | ![Note editor with the formatting bar, a heading, a checklist, a SQL block and an attached sketch](../prints/app/42-notas-editor.png) |

| Notitie-editor: onbewerkte prijsverlaging (MD) | Notitie-editor op de lichte huid |
|---|---|
| ![The same note in the raw markdown mode, with the image reference and its thumbnail](../prints/app/43-notas-editor-markdown.png) | ![The WYSIWYG note editor on the light skin](../prints/app/44-notas-editor-claro.png) |

| Taken: prioriteit op de rij, lange titels wrap | Notitielijst met weergegeven prijsverlaging |
|---|---|
| ![Task list where each row shows its priority dot, a long title wraps over several lines and the time sits under the title](../prints/app/45-tarefas-prioridade.png) | ![Note cards showing a heading, a checklist, a code block and a numbered list rendered instead of raw markdown](../prints/app/46-notas-card-markdown.png) |

| AI-modellen gerangschikt volgens de Intelligence Index |
|---|
| ![AI models tab with fictitious models ranked by Intelligence Index: rank, creator, "new" and "up" badges, score bar, price per 1M tokens and tokens per second, sort toggle and alert bell](../prints/app/47-modelos-ia.png) |

| Steam: the changelog of your games' updates | Steam: the wishlist with sales of 75% or more highlighted |
|---|---|
| ![Steam tab, updates sub-tab: fictitious patch notes with game art, unread dots, how long ago, one expanded with its list of changes and a link to the full notes](../prints/app/120-steam-atualizacoes.png) | ![Steam tab, wishlist sub-tab: counters for games on the list, on sale and at 75% or more, sort chips and fictitious games with discount badges, old and new prices and what each saves](../prints/app/121-steam-desejos.png) |

| Steam: the most played games right now | Steam: play now as a list and as a grid |
|---|---|
| ![Steam tab, most played sub-tab: total players in the top 100, an only mine toggle and fictitious games ranked with player counts, today's peak, rank movement and a badge on the ones you own](../prints/app/122-steam-mais-jogados.png) | ![Steam tab, play now sub-tab in the grid view: fictitious game covers in columns with recent and installed badges](../prints/app/98-steam-biblioteca.png) |

| Steam: wishlist deals | Steam: the top sellers, numbered |
|---|---|
| ![Steam tab, deals sub-tab: fictitious games with capsule art, review score, discount badges, crossed-out prices and the new price in the chosen currency](../prints/app/87-steam.png) | ![Steam tab, trending sub-tab: fictitious games ranked with capsule art, review score, review count and price](../prints/app/88-steam-em-alta.png) |

| Eén waarschuwingsoverlay voor alles wat in behandeling is: storingen, vergaderingen, taken en nieuwe AI-modellen |
|---|
| ![Alert overlay with mini cards for a service outage, a meeting starting and a new model; the outage is detailed with its state, since when and the status page button](../prints/app/51-avisos-pendentes.png) |

</details>

| Mijn eindpunten: tegels met de nieuwste latentie | Een open eindpunt: latentiegrafiek, limiet- en waarschuwingsinstellingen | Een DNS + certificaatcontrole toevoegen |
|---|---|---|
| ![Status API, My endpoints sub-tab: a grid of tiles with latency, recent readings and certificate days](../prints/app/76-endpoints-grade.png) | ![An endpoint open over the whole row with the latency chart, the limit line and the stats](../prints/app/77-endpoints-aberto.png) | ![The new endpoint form with the DNS + certificate kind selected](../prints/app/78-endpoints-novo.png) |

| Agenda van elke dag: vorige en volgende pijlen, een datumkiezer en een terug-naar-vandaag-knop |
|---|
| ![Agenda tab on tomorrow with the day stepper, the first meeting and the day in one line](../prints/app/75-agenda-dia.png) |

| Tasks: a task typed for another day says where it went | Agenda without a Google account: the day's tasks and an offer to connect |
|---|---|
| ![Tasks tab with a toast saying the task was created for another day](../prints/app/168-tarefa-outro-dia.png) | ![Agenda tab with a timed task on the day line and a link to Settings to connect Google](../prints/app/169-agenda-sem-google.png) |

| Taken: de huidige taak met timer en gegroepeerde lijst | GitHub: overzichtsstrook boven de lijsten | GitLab: dezelfde strook, zonder de CI-tegel |
|---|---|---|
| ![Tasks tab with a card for the next task, its timer and estimate, and the list split into pending and done](../prints/app/72-tarefas-agora.png) | ![GitHub tab with reviews, my PRs, failed CI and my issues counted above the lists](../prints/app/73-github-resumo.png) | ![GitLab tab with the same summary strip, without CI](../prints/app/74-gitlab-resumo.png) |

| Focustimer vastgezet onder elk tabblad | Agenda als dag, taken naast vergaderingen |
|---|---|
| ![Task list with estimates, the time spent on each and a bar pinned at the bottom counting the task in focus](../prints/app/47-tarefas-foco.png) | ![Agenda Today view: the meeting in progress with time left and a conflict warning, then the day in one line with meeting time, free time and conflicts](../prints/app/54-agenda-hoje.png) |

| Dagweergave: overlappende gebeurtenissen delen de breedte naast elkaar |
|---|
| ![Agenda timeline: meetings, a task with a time and the free gaps as rows, each gap offering to fit an untimed task](../prints/app/55-agenda-linha.png) |

| Bekijk radar: oudste verzoek eerst, te laat in rood, snooze |
|---|
| ![GitHub tab where review requests are listed oldest first, the one past 48 hours in red, each with a snooze 4 h link](../prints/app/54-radar-de-revisao.png) |

| Vergaderingen als subtabblad van de Agenda, naast Lijst en Dag |
|---|
| ![Agenda tab with the Today and Meetings sub-tabs, the Meetings one selected: folder, search box and three fictitious transcripts](../prints/app/52-agenda-reunioes.png) |

| Tabblad Activiteit (standaard uitgeschakeld) | Samenvatting met gerichte tijd en gesloten PRs/MRs |
|---|---|
| ![Activity tab redesigned: a donut by category with the total inside and a legend that filters, the daily code-focus goal with its streak dots, three highlights, a timeline on one time axis and the lists of applications and tasks, marked as local-only](../prints/app/49-atividade.png) | ![Day summary listing focused time per task and the PRs/MRs opened, merged, reviewed and closed without merging](../prints/app/50-resumo-encerrados.png) |

| Tabblad Activiteit, afgelopen 7 dagen | Tabblad Activiteit, uitgeschakeld | Tabblad Activiteit in een breed venster |
|---|---|---|
| ![Activity tab on the week view: stacked columns per day with the average line and a dot under each day that met the goal, then the hour heat map](../prints/app/69-atividade-semana.png) | ![Activity tab turned off: what is kept and what never is, then the button to turn tracking on](../prints/app/70-atividade-desligada.png) | ![Activity tab on a wide window: summary and goal on the left, timeline and lists on the right](../prints/app/71-atividade-janela-larga.png) |

Het tabblad **Activiteit** wordt verborgen (schakel het in onder Instellingen → zichtbare tabbladen). Het registreert alleen de naam van de
gerichte toepassing terwijl u de computer gebruikt, in een verzegeld lokaal bestand dat nooit back-ups of synchronisatie bereikt (Wayland
kan het gefocuste venster niet rapporteren, dus het blijft daar niet beschikbaar). Uit totdat u zich aanmeldt en het eerste scherm zegt wat
wordt bewaard en wat nooit wordt bewaard.

- **Dag**: een donut per categorie met het totaal erin, waarvan de legenda een categorie verbergt, de verandering ten opzichte van de dag
voor en de inactieve tijd (geen toetsenbord of muis gedurende 2 minuten). Daaronder een dagelijks codefocusdoel met zijn streak en
één stip per dag, drie highlights (langste traject in één app, app-switches, piekuur), een tijdlijn waar het geheel
Op een dag delen de inactieve delen en de drukste apps één tijdas met een 'nu'-markering en een lijst met applicaties
(tik er één om de categorie te wijzigen) of van de taken waarop de focustimer is uitgevoerd.
- **Week**: gestapelde kolommen per dag met de gemiddelde lijn en een punt onder elke dag die het doel heeft bereikt, een hittekaart van een uur
met je piek, en dezelfde lijsten voor de hele week.
- **Lay-out en skins**: één kolom in het standaardvenster, twee zodra deze breed is (gemaximaliseerd); elke huid heeft zijn eigen
categoriekleuren, gecontroleerd op contrast. Het menu naast de dag kopieert deze als tekst.

<sub>Alle screenshots gebruiken fictieve gegevens.</sub>

## ⚖️Vergeleken met wat er is

Geen van de onderzochte instrumenten bestrijkt meer dan twee van deze fronten tegelijk. Bronnen en details in
[docs/benchmark.md](../benchmark.md).

| | Taken + herinnering | Opmerkingen | Klembord | Vergaderingen | GitHub | Standaard lokale codering |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| **Canto** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Todoist / TickTick | ✅ | ➖ | — | — | — | — |
| Obsidiaan / Joplin | ➖ | ✅ | — | — | — | ➖ alleen synchroniseren |
| Raycast | ➖ | ✅ | ✅ | ➖ | ➖ | ? |
| CopyQ / Idem | — | — | ✅ | — | — | ➖ optioneel |
| MeetingBar | — | — | — | ✅ | — | n.v.t. |
| Gitificeren | — | — | — | — | ✅ | n.v.t. |

<sub>✅ native · ➖ gedeeltelijk, via extensie of optioneel · — geen · ? niet gepubliceerd · n.v.t. slaat geen gebruikersgegevens op</sub>

Wat de benchmark hier heeft gebracht: **tijd goed in de taaktitel** (Todoist/TickTick), **de waarschuwing snoozen**
(TickTick) en **klembord dat wachtwoordbeheerders respecteert** (CopyQ/Ditto).

## ⬇️ Installeren

Download het installatieprogramma voor uw platform van **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Systeem | Bestand |
|---|---|
| 🪟Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (aanbevolen) of `.msi` |
| 🍎 macOS | `.dmg` voor Apple Silicon of Intel |
| 🐧Linux | `.AppImage`, `.deb` of `.rpm` |

1. Bij de eerste run maakt u het **hoofdwachtwoord** aan. Er is geen herstel: verlies het wachtwoord, verlies de gegevens.
2. `Ctrl+Alt+Space` (`Cmd+Shift+Space` op macOS) toont en verbergt de widget.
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
