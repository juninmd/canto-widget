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




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · **Svenska** · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="docs/prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Uppgifter med påminnelser, anteckningar, urklippshistorik, en agenda med mötesvarningar, utskrifter och din GitHub PRs
> i ett litet fönster fäst i hörnet av skärmen.** Dyker upp med `Ctrl+Alt+Space`, gömmer sig när du inte behöver
> det och håller allt krypterat på din maskin, utan konto och ingen server.

## 🌐 Språk

Canto erbjuder **42 gränssnittsspråk**, alla med sin egen README. Välj ditt i **Inställningar → Språk**;
den sökbara väljaren använder modersmålsnamn, och automatiskt läge följer ditt primära systemspråk.
Arabiska, hebreiska och persiska använder text från höger till vänster. Ytterligare språkkataloger laddas vid behov.

De 40 nya gränssnittskatalogerna och 31 nya README-översättningarna är maskinöversättningar och har inte blivit
granskas av infödda talare. Portugisiska och engelska förblir de ursprungliga gränssnittskatalogerna. Bricketiketter och
meddelanderubriker följer det valda språket; vissa integrationsvarningsdetaljer faller tillbaka till engelska,
och backend-fel kvarstår på portugisiska. Syntaxen för uppgiftstiteln behåller de befintliga portugisiska och engelska nyckelorden.

![Searchable language picker](../prints/languages-picker.png)
![Arabic interface with right-to-left text](../prints/languages-ar.png)

## ✨ Varför Canto

<table>
<tr>
<td width="44%" align="center"><img src="docs/prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Om du lever mellan möten, PRs och små väntande föremål, slutar du med fem appar öppna. Canto lägger in allt
ett ställe.

🔒 **Krypterad som standard.** Argon2id + AES-256-GCM med ett huvudlösenord; nyckeln finns bara i RAM.
Windows Hello valfritt.

🏠 **Din data stannar hos dig.** Noll telemetri, noll server, inget konto krävs. Säkerhetskopiering är en enda krypterad
`.canto` fil.

⏰ **Du kommer inte att missa det.** 1 minut före ett möte och vid påminnelsetid, dyker widgeten upp, spelar ett ljud och
skickar ett meddelande, med **snooze 10 min**.

🪶 **Lätt.** Tauri v2 (Rust + systemets webbvy) istället för Electron: ett 3,5 MB installationsprogram.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Alltid uppdaterad.** Uppdaterar inifrån appen och installerar bara det som är signerat av projektets egen nyckel.

</td>
</tr>
</table>

## 🧰 Funktioner

<table>
<tr>
<td width="36%"><img src="docs/prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Uppgifter som påminner dig

En daglig checklista med tid och återkommande (varje dag, vardagar eller veckovis). Skriv **`Daily at 9:30am`** och
påminnelse är redan inställd; lägg till **`!high`** (eller `!alta`, `!média`, `!baixa`) för prioritet, eller klicka på pricken på raden för att växla den. Långa titlar lindas istället för att skäras av. **Fokustimer** på vilken uppgift som helst: ge den en uppskattning, tryck på ▶ och en stapel under varje flik räknar tiden mot den (röd när du går över); tiden sparas till valvet varje minut. **Dagssammanfattning** redo att klistra in (uppgifter, fokuserad tid, möten med total tid, PRs/MRs öppnade, sammanslagna, granskade och stängda utan sammanslagning), en **vecko- och månadsrapport** i markdown, och **överdrag väntande objekt** från igår. **Snabbfångst** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` på macOS) skriver en uppgift eller en anteckning från valfri app utan att öppna widgeten.

</td>
</tr>
<tr>
<td>

### 📅 Börjar möte? Det säger dig.

Gå med i nästa möte med `Ctrl+Alt+M` (`Ctrl+Cmd+M` på macOS). Om registreringen misslyckas, försöker Canto
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` på macOS); fackmenyn förblir tillgänglig om båda inte är tillgängliga.

Dagens händelser kommer från Google Kalender (skrivskyddad). En minut innan hoppar widgeten upp på skärmen med
**gå med i Meet**, spelar upp ett ljud och skickar ett systemmeddelande, oavsett vilken flik du är på eller även om den är dold.
Varje kort visar ett märke med ditt svar (accepterat, kanske, avslagit, väntar). Klicka på evenemanget för att se vem som organiserade
det, agendan, varje gäst med en initialavatar och deras svar, och bilagor, som Tvillingarnas anteckningar.
Den översta raden talar om för dig **nästa gratis slot** på minst 15 minuter (avvisade inbjudningar och heldagsevenemang gör det inte
räknas), och händelser som överlappar får ett **konflikt**-märke som namnger den andra händelsen. Vyn **Idag** leder med mötet som pågår (tid kvar, gå med-knapp, kollisionsvarning) eller nästa, sedan **dagen på en rad** (möten, uppgifter och ledig tid över hela arbetstiden, med mötestid, ledig tid och konflikter räknade) och en tidslinje där möten, uppgifter med en tid och de fria luckorna är rader för sig själva: vad som redan finns kvar för att få plats, en uppgift som redan finns kvar.

</td>
<td width="36%"><img src="docs/prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="docs/prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Anteckningar som kort

Sökbara kort med `#tags`, nåla till toppen och ett-klick-taggfilter; varje kort visar början på noten **återgiven** (titlar, checklistor, kod, länkar), inte råmarkering. En **WYSIWYG-redigerare** med en kompakt
formateringsstapel (fet, kursiv, kod, rubrik, listor, checklistor du markerar direkt i texten, kodblock med syntax
markering, länkar, bilder) och markdown-genvägar medan du skriver (`# `, `- `, `[ ] `, ` ``` `); en **MD**-växling
visar den råa markdown, som fortfarande är hur anteckningar lagras, söks, synkroniseras och exporteras. Länkar öppnas med
`Ctrl`+klick, endast http(s). Klistra in, släpp eller bifoga bilder (PNG, JPEG, GIF, WebP upp till 2 MB), var och en förseglad i sin egen
krypterad fil, visad inuti anteckningen och som miniatyrer på kortet; de stannar på den här maskinen, utanför `.canto`
säkerhetskopior. Hanterar tusentals anteckningar: listan är bläddrad och sökningen täcker alla.

</td>
</tr>
<tr>
<td>

### 📋 Urklipp som aldrig glömmer (eller läcker)

Krypterad historik med sökning och pin; känner igen länkar, färger och kod. Håll muspekaren över ett objekt för att **kopiera det omskrivet**:
JSON-formaterad eller kompakt, text på en rad, VERSALER eller gemener (historikposten förblir som den var). En jättekopia (en 100 MB logg) gör det inte
frys allt: det håller starten och varnar dig. På Windows hoppar den över vad lösenordshanterare markerar som
känslig.

</td>
<td><img src="docs/prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="docs/prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 Din GitHub i ett ögonkast

**Recension begärd från mig**, tilldelad till mig, PRs och frågor jag öppnade, med en PR eller ärendeikon och vem som öppnade
det. Utkast, PRs **väntar på din recension** och PRs **stoppad** i en vecka sticker ut, och varje PR har en liten
**CI-märke** (godkänd, misslyckad, igång eller ingen CI) från sina huvudbevakningskontroller. När någon **begär din
recension**, berättar en OS-avisering (på som standard, stäng av den i Inställningar). Filtrera efter text, `repo:` eller `label:`, PRs endast eller endast problem, sortera efter uppdatering, skapande eller kommentarer, och
scrolla med **visa mer**. Växla till vyn **Kommentarer** för att se en **Kommentarkatalog**-rutnät med alla som kommenterat din PRs (avatarer, mänskliga vs bot-märken, antal kommentarer, sökning, botfilter, progressiv paginering) och deras kommentarer. Stöder även **GitLab.com och självvärd GitLab**, med en 5-minuters cache som
respekterar taxegränsen. Logga in med en skrivskyddad personlig token eller från webbläsaren (enhetsflöde).

</td>
</tr>
<tr>
<td><img src="docs/prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam utan att lämna widgeten

Fyra underflikar för Steam: **önskeerbjudanden** (största rabatten först, var och en med vad den sparar), **bästsäljarna**
rankad, **spela nu** (varje spel Steam rapporterar de senaste två veckorna) och **katalogen sorterad efter betyg**, sökt
med **ladda mer** så den når resten av butiken. Varje rad har **kapselkonsten**, **recensionspoängen**
med Steams egen formulering och hur många recensioner det räknas, det överstrukna priset, priset i reais och vad
rabattbesparingar - och listan summerar det totala sparandet. De offentliga listorna behöver bara din **SteamID64**; en valfri
**Steam Web API nyckel** lägger till de senaste spelen med deras speltider. Fliken startar som standard, en kryssruta bort
i Inställningar.

</td>
</tr>
<tr>
<td>

### ⚙️ Inställningar och automatiska uppdateringar

Byte av huvudlösenord, Windows Hello, `.canto` backup, en synkroniserad mapp med automatisk sammanslagning (Dropbox,
OneDrive, Syncthing...), börja med systemet och avsnittet **Uppdateringar**, med den **installerade versionen** och
den **senast publicerade** sida vid sida och en knapp för att uppdatera och starta om.

</td>
<td><img src="docs/prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Har även 🎙️ **Möten**, en underflik till Agenda bredvid Lista och Dag: Tvillingarnas anteckningar och avskrifter från
de senaste två veckorna, plus `.vtt`, `.srt`, `.txt` och `.md` avskrifter från en lokal mapp, rensade och sökbara.

🤖 **AI-modeller** (på flikfältet som standard, **ingen API-nyckel eller konto**): LLM:er rankade efter
[Artificial Analysis](https://artificialanalysis.ai) **Intelligence Index**, läst från dess offentliga leaderboard-sida,
med en poängstapel, skapare, pris per 1M tokens och hastighet, sorterbara efter intelligens, pris eller hastighet. Den hämtar kl
mest en gång var tredje timme, och opt-in 🔔 meddelar dig när en
modell **går in i topp 10** eller **klättrar inom den** (kontrolleras var 6:e timme medan valvet är upplåst), med
"nya" och "upp" märken i en vecka.

🌙 **Stör ej:** i Inställningar eller facket, tysta mötesvarningar, uppgiftspåminnelser, statusvarningar och varje
systemavisering i 30 min, 1 h, 2 h, tills imorgon eller tills du stänger av den. En måne i den översta fältet visar
när det tar slut; ett klick stänger av den igen. Den överlever en omstart och slutar av sig själv.

🔔 **Varje varning på en skärm:** klockan i rubriken (räkning och färg när något väntar) öppnar
varningar över hela fönstret i valfritt läge: ett kort per varning med dess åtgärder, **avvisa alla** och vad som var
löst i dag under dem — utan att något väntar, det är hur du fortfarande når dagens logg. Från kajen, ett klick
öppnar fortfarande den enda varningen ovanpå det vanliga fönstret.

⌨️ **Allt med tangentbord:** `Alt+1`...`Alt+9` byter flikar, `N` skapar, `/` söker, `F11` helskärm, `Alt+L`
låser och `?` listar genvägarna. `Ctrl+Shift+P` (`Cmd+Shift+P` på macOS) öppnar en **kommandopalett** med varje
action by name: gå till en flik, ny uppgift eller anteckning, gå med i nästa möte, kopiera dagens sammanfattning, byt skal, lås.

## 🎨 Sex skinn

<table>
<tr>
<td align="center"><img src="docs/prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Standard</b></td>
<td align="center"><img src="docs/prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="docs/prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="docs/prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Glas</b></td>
<td align="center"><img src="docs/prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="docs/prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Light</b></td>
</tr>
</table>

Och **Följ system**, som växlar mellan ljust och mörkt tillsammans med operativsystemet. Alla klarar AA-kontrast.

<details>
<summary>🖥️ Fler skärmar: onboarding, global sökning, kommandopalett, GitLab, deluppgifter, anteckningsredigerare, säkerhet, synkronisering, densitet och mer</summary>

<br>

![GitHub tab in fullscreen](../prints/app/12-tela-cheia.png)

![Quick capture window: a text field with the hint and the task and note buttons](../prints/app/85-captura-rapida.png)

| Första gången välkommen | Global sökning (`Ctrl+K`) | Egen värd fliken GitLab | Mötesvarning |
|---|---|---|---|
| ![Onboarding with the essential shortcuts](../prints/app/19-onboarding.png) | ![Search across today's tasks, agenda, notes, transcripts and clipboard at once](../prints/melhorias/busca-global-fontes.png) | ![Review requested, assigned and issues on self-hosted GitLab](../prints/app/21-gitlab.png) | ![Meeting alert with join Meet and snooze](../prints/app/07-aviso-reuniao.png) |

| Context reminder on a task | Search result jumping to a transcript |
|---|---|
| ![Tasks waiting for an app or a Wi-Fi, with the app picker open on a task](../prints/melhorias/lembrete-por-contexto.png) | ![A transcript picked in the global search opens the Meetings view with the query filled in](../prints/melhorias/busca-global-transcricao.png) |

| Uppgift med deluppgifter, prioritet och PR | Anteckningsredigerare | Fler typer av urklipp | Säkerhet: automatisk låsning och upplåsning |
|---|---|---|---|
| ![Checklist, priority and PR link on a task](../prints/app/23-tarefas-detalhes.png) | ![Note editor with a checklist and a highlighted SQL block](../prints/app/24-notas-markdown.png) | ![Clipboard recognizing link, color, json, e-mail and phone](../prints/app/25-clipboard-tipos.png) | ![Configurable auto-lock and a log of the latest unlocks](../prints/app/26-ajustes-seguranca.png) |

| Synkroniserad mapp | Kompakt densitet | Låst valv | Anslut GitHub |
|---|---|---|---|
| ![Settings pointing at a Dropbox folder](../prints/app/27-ajustes-sync.png) | ![Compact interface on the Tasks tab](../prints/app/28-densidade-compacta.png) | ![Password screen with Windows Hello](../prints/app/09-cofre-trancado.png) | ![Connect with a token or from the browser](../prints/app/10-github-conectar.png) |

| Inställningar i grupper, med sök | Sök filtrerar grupperna | Offline-chip i rubriken | Bekräfta innan du rensar urklippet |
|---|---|---|---|
| ![Settings grouped into Appearance, Notifications, Privacy and security, Data and accounts, and App](../prints/ux-melhorias/ajustes-grupos.png) | ![The "buscar ajuste" field opening only the Notifications group](../prints/ux-melhorias/ajustes-busca.png) | ![A "sem conexão" chip beside the title when the network drops](../prints/ux-melhorias/sem-conexao.png) | ![An inline bar asks to clear 2 items and keeps the pinned one](../prints/ux-melhorias/clipboard-limpar.png) |

| Släng ett osparat anteckningsutkast |
|---|
| ![Esc on a changed note asks to discard or keep editing](../prints/ux-melhorias/notas-descartar.png) |

| Lägen: Mini, Dold, Normal, Maximerad | Miniläge: varningar på skärmens kant |
|---|---|
| ![The mode icon in the header opens a menu with Mini, Hidden, Normal and Maximized](../prints/app/62-modos-menu.png) | ![The edge dock: one colored bar per pending alert, with icons on hover and the text of the one under the pointer](../prints/app/63-modo-mini.png) |

| Klicka på en varning i dockan | Maximerad: hela fönstret för den öppna fliken |
|---|---|
| ![The normal window opens with the meeting alert on top: join Meet, snooze and close](../prints/app/64-aviso-em-foco.png) | ![Fullscreen with the task list across the whole window and a bell in the header counting the pending alerts](../prints/app/65-modo-maximizado.png) |

| Klockan öppnar varningarna över hela fönstret |
|---|
| ![Pending alerts as cards with their actions over the whole window, "dismiss all" and, below, what was resolved today](../prints/app/86-avisos.png) |

| Mini: lägesmenyn öppnas i dockningsfönstret |
|---|
| ![The mode menu in the dock window: Mini, Hidden, Normal and Maximized, fully visible beside the alert icons](../prints/app/67-modo-mini-menu.png) |

| Flikar som inte passar väntar i en "mer"-meny |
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

| GitHub: PRs från andra personer | En tredje part PR anländer som en varning |
|---|---|
| ![GitHub med rutan "från andra personer" vald och en PR öppnad av en annan person, som visar dess CI-piller, referens och författare](../prints/app/164-github-terceiros.png) | ![Popup-fönster för en pull-begäran som öppnats av någon annan, namnger författaren och erbjuder sig att öppna PR](../prints/app/165-aviso-pr-terceiro.png) |

| Status API: my endpoints | AI models: sort chips | Activity: the focus goal |
|---|---|---|
| ![My endpoints worst first, with state pills, a plus-address button and the add form](../prints/app/112-status-endpoints.png) | ![AI models with Intelligence, Price and Speed chips and a rank block](../prints/app/106-modelos-chips.png) | ![Activity with the focus goal card and a pill with the minutes left](../prints/app/107-atividade-meta.png) |

| AI models: the full sheet | AI models: Compare | AI models: metric by metric |
|---|---|---|
| ![AI models with one model opened: release, context, weights, input, output and blended price, speed, first token, reasoning, the three indexes with their place and the modalities](../prints/app/116-modelos-ficha.png) | ![The Compare sub-tab with three picked models, presets, a summary in sentences and a radar](../prints/app/117-modelos-comparar.png) | ![Compare: one bar per metric with the best starred and the full side-by-side table](../prints/app/118-modelos-comparar-metricas.png) |

| Spel och helskärm: varningar vänta tills du lämnar |
|---|
| ![Settings with the Games and full screen option: wait for full screen to end before alerting, so a pop-up or toast never minimizes a game](../prints/app/68-ajustes-tela-cheia.png) |

| Snooze: 1, 5 eller 10 min |
|---|
| ![Task reminder with a snooze button split in two: the main value and a dropdown with 1, 5 and 10 minutes](../prints/app/58-adiar-opcoes.png) |

| A window that fails shows itself instead of blocking clicks invisibly |
|---|
| ![The alert window after a rendering error: a solid panel with the error, "try again" and "close"](../prints/app/100-janela-com-erro.png) |

| Uppgiftspåminnelse | Ändra huvudlösenord | Status API (flik för opt-in) | Språk: engelska, portugisiska eller spanska |
|---|---|---|---|
| ![Reminder with complete and snooze](../prints/app/08-lembrete-tarefa.png) | ![Password change form](../prints/app/13-trocar-senha.png) | ![Status API as a grid of mini cards: down, degraded, maintenance and operational services, with a bell to get notified, Magalu Cloud included](../prints/app/29-status-api.png) | ![Settings in English with the language picker: automatic, Português (Brasil), English](../prints/app/30-idioma-ingles.png) |

| Kopiera ett klipp omskrivet | Mötesvarning med prep |
|---|---|
| ![Hovering a text clip offers one line, UPPERCASE and lowercase](../prints/app/29-clipboard-transformar.png) | ![The meeting alert lists earlier notes with the same title and offers to create today's note](../prints/app/07-aviso-reuniao.png) |

| Omdesign: fliken Uppgifter, före och efter |
|---|
| ![Before and after of the Tasks tab: header with icons, tabs with an underline, progress bar, round checkbox, priority rail and metadata pills](../prints/app/59-antes-depois-tarefas.png) |

| Redesign: varje flik, före (överst) och efter (nederst) |
|---|
| ![Tasks, Notes, Clipboard, Agenda, GitHub, Status, Models and Settings before and after the redesign](../prints/app/60-antes-depois-todas-as-abas.png) |

| CI misslyckades, med de trasiga jobben | Någon nämnde mig | Deras växlar i Inställningar |
|---|---|---|
| ![Pop-up with a pull request whose CI failed, listing the failed jobs and their steps](../prints/app/55-aviso-meus-prs.png) | ![Pop-up when someone mentions me on GitLab, with the text and the link](../prints/app/57-aviso-mencao.png) | ![Settings: one switch per alert about my own work (CI, review, approval, merge state, comments, assignments, replies), plus mentions and team mentions](../prints/app/56-ajustes-meus-prs.png) |

| Nämn varning med vem som skrev det |
|---|
| ![Mention pop-up showing the author's photo, name and @login; the strip shows each author's name, with initials when there is no photo](../prints/app/79-aviso-mencao-com-autor.png) |

| Nämn varning med en förhandsgranskning av texten |
|---|
| ![GitHub mention pop-up with the author and a preview of the comment that mentions me, cut around the @login](../prints/app/80-aviso-mencao-previa.png) |

| Fler varningar om mitt eget arbete |
|---|
| ![Pop-up for an approved pull request showing the reviewer's name and what they wrote; the strip also lists a conflict, which ranks first](../prints/app/82-aviso-pr-aprovado.png) |

| PR assigned to me |
|---|
| ![PR assigned to me](../prints/app/95-aviso-pr-atribuido.png) |

| Dagssammanfattning varning | Dagssammanfattningsinställning |
|---|---|
| ![Day summary pop-up listing the meetings, open tasks, review requests and unread mentions waiting](../prints/app/83-aviso-resumo-do-dia.png) | ![Settings: day summary switch, the hour it starts at and a working-days switch](../prints/app/84-ajustes-resumo-do-dia.png) |

| Underfliken nämner (GitHub och GitLab) |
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

| Lösenordet ändrat, en fil väntar | Dagssammanfattning |
|---|---|
| ![Toast asking to lock and unlock to finish updating one file](../prints/app/31-senha-pendente.png) | ![Day summary with tasks, meetings and their total time, opened, merged and reviewed PRs/MRs](../prints/app/32-resumo-do-dia.png) |

| Veckorapport | Agenda: nästa lediga tid och konflikter |
|---|---|
| ![Weekly report in markdown: totals, one line per workday, tasks done, notes, meetings grouped by title and PRs/MRs](../prints/app/40-relatorio-semanal.png) | ![Agenda with "next free time: 09:45–10:00 (15 min)" on top and two overlapping events marked as conflict](../prints/app/33-agenda-tempo-livre.png) |

| Agenda: gratis just nu | Kommandopalett (`Ctrl+Shift+P`) |
|---|---|
| ![Agenda saying "free now until 13:00" because the lunch invite was declined](../prints/app/34-agenda-livre-agora.png) | ![Command palette listing tabs, new task, global search, join the next meeting and skins, with their shortcuts](../prints/app/38-paleta-comandos.png) |

| Stör ej | Bild i en anteckning |
|---|---|
| ![Top-bar moon showing the end time and the Do not disturb section in Settings, on until 15:30](../prints/app/39-nao-perturbe.png) | ![Note editor with an attached whiteboard sketch between the text and a checklist](../prints/app/37-notas-imagem.png) |

| CI-märke på varje PR | Granskningsförfrågningsmeddelanden |
|---|---|
| ![GitHub tab where each PR shows a CI badge: passed, running and failed](../prints/app/35-ci-no-card.png) | ![Settings with the switch to be notified when someone requests your review on GitHub](../prints/app/36-ajustes-revisao.png) |

| Notera bilder som miniatyrer | WYSIWYG anteckningsredigerare |
|---|---|
| ![Notes list where cards show their attached images as thumbnails under the text](../prints/app/41-notas-miniaturas.png) | ![Note editor with the formatting bar, a heading, a checklist, a SQL block and an attached sketch](../prints/app/42-notas-editor.png) |

| Note editor: rå markdown (MD) | Anteckningsredigerare på det ljusa skinnet |
|---|---|
| ![The same note in the raw markdown mode, with the image reference and its thumbnail](../prints/app/43-notas-editor-markdown.png) | ![The WYSIWYG note editor on the light skin](../prints/app/44-notas-editor-claro.png) |

| Uppgifter: prioritet på raden, långa titlar omsluter | Anteckningslista med renderad markdown |
|---|---|
| ![Task list where each row shows its priority dot, a long title wraps over several lines and the time sits under the title](../prints/app/45-tarefas-prioridade.png) | ![Note cards showing a heading, a checklist, a code block and a numbered list rendered instead of raw markdown](../prints/app/46-notas-card-markdown.png) |

| AI-modeller rankade av Intelligence Index |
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

| En varningsöverlagring för allt som väntar: avbrott, möten, uppgifter och nya AI-modeller |
|---|
| ![Alert overlay with mini cards for a service outage, a meeting starting and a new model; the outage is detailed with its state, since when and the status page button](../prints/app/51-avisos-pendentes.png) |

</details>

| Mina slutpunkter: brickor med den senaste latensen | En öppen slutpunkt: latensdiagram, gräns- och varningsinställningar | Lägga till en DNS + certifikatkontroll |
|---|---|---|
| ![Status API, My endpoints sub-tab: a grid of tiles with latency, recent readings and certificate days](../prints/app/76-endpoints-grade.png) | ![An endpoint open over the whole row with the latency chart, the limit line and the stats](../prints/app/77-endpoints-aberto.png) | ![The new endpoint form with the DNS + certificate kind selected](../prints/app/78-endpoints-novo.png) |

| Agenda för vilken dag som helst: föregående och nästa pilar, en datumväljare och en tillbaka-till-idag-knapp |
|---|
| ![Agenda tab on tomorrow with the day stepper, the first meeting and the day in one line](../prints/app/75-agenda-dia.png) |

| Tasks: a task typed for another day says where it went | Agenda without a Google account: the day's tasks and an offer to connect |
|---|---|
| ![Tasks tab with a toast saying the task was created for another day](../prints/app/168-tarefa-outro-dia.png) | ![Agenda tab with a timed task on the day line and a link to Settings to connect Google](../prints/app/169-agenda-sem-google.png) |

| Uppgifter: den aktuella uppgiften med timer och grupperad lista | GitHub: sammanfattningsremsa ovanför listorna | GitLab: samma remsa, utan CI-brickan |
|---|---|---|
| ![Tasks tab with a card for the next task, its timer and estimate, and the list split into pending and done](../prints/app/72-tarefas-agora.png) | ![GitHub tab with reviews, my PRs, failed CI and my issues counted above the lists](../prints/app/73-github-resumo.png) | ![GitLab tab with the same summary strip, without CI](../prints/app/74-gitlab-resumo.png) |

| Fokustimer fäst under varje flik | Agenda som dag, uppgifter vid sidan av möten |
|---|---|
| ![Task list with estimates, the time spent on each and a bar pinned at the bottom counting the task in focus](../prints/app/47-tarefas-foco.png) | ![Agenda Today view: the meeting in progress with time left and a conflict warning, then the day in one line with meeting time, free time and conflicts](../prints/app/54-agenda-hoje.png) |

| Dagvy: överlappande händelser delar bredden sida vid sida |
|---|
| ![Agenda timeline: meetings, a task with a time and the free gaps as rows, each gap offering to fit an untimed task](../prints/app/55-agenda-linha.png) |

| Granska radar: äldsta begäran först, försenad i rött, snooze |
|---|
| ![GitHub tab where review requests are listed oldest first, the one past 48 hours in red, each with a snooze 4 h link](../prints/app/54-radar-de-revisao.png) |

| Möten som en underflik till Agenda, bredvid Lista och Dag |
|---|
| ![Agenda tab with the Today and Meetings sub-tabs, the Meetings one selected: folder, search box and three fictitious transcripts](../prints/app/52-agenda-reunioes.png) |

| Fliken Aktivitet (av som standard) | Sammanfattning med fokuserad tid och stängd PRs/MRs |
|---|---|
| ![Activity tab redesigned: a donut by category with the total inside and a legend that filters, the daily code-focus goal with its streak dots, three highlights, a timeline on one time axis and the lists of applications and tasks, marked as local-only](../prints/app/49-atividade.png) | ![Day summary listing focused time per task and the PRs/MRs opened, merged, reviewed and closed without merging](../prints/app/50-resumo-encerrados.png) |

| Fliken Aktivitet, senaste 7 dagarna | Fliken Aktivitet, avstängd | Aktivitetsfliken på ett brett fönster |
|---|---|---|
| ![Activity tab on the week view: stacked columns per day with the average line and a dot under each day that met the goal, then the hour heat map](../prints/app/69-atividade-semana.png) | ![Activity tab turned off: what is kept and what never is, then the button to turn tracking on](../prints/app/70-atividade-desligada.png) | ![Activity tab on a wide window: summary and goal on the left, timeline and lists on the right](../prints/app/71-atividade-janela-larga.png) |

Fliken **Aktivitet** börjar dold (aktivera den under Inställningar → synliga flikar). Den registrerar endast namnet på
fokuserad applikation medan du använder datorn, i en förseglad lokal fil som aldrig når säkerhetskopior eller synkronisering (Wayland
kan inte rapportera det fokuserade fönstret, så det förblir otillgängligt där). Av tills du väljer att delta och den första skärmen säger vad
hålls och det som aldrig finns.

- **Dag**: en munk per kategori med summan inuti, vars förklaring döljer en kategori, förändringen mot dagen
före och vilotiden (inget tangentbord eller mus under 2 minuter). Under det, ett dagligt kodfokusmål med dess streak och
en prick per dag, tre höjdpunkter (längsta sträckan i en app, appväxlar, peak hour), en tidslinje där hela
dag, tomgången sträcker sig och de mest trafikerade apparna delar en tidsaxel med en "nu"-markör och en lista över applikationer
(tryck på en för att ändra dess kategori) eller av uppgifterna som fokustimern körde på.
- **Vecka**: staplade kolumner per dag med medellinjen och en prick under varje dag som uppfyllde målet, en timmes värmekarta
med din topp, och samma listor för hela veckan.
- **Layout och skal**: en kolumn i standardfönstret, två när den är bred (maximerad); varje hud har sin egen
kategorifärger, kontrollerade för kontrast. Menyn bredvid dagen kopierar den som text.

<sub>Alla skärmdumpar använder fiktiva data.</sub>

## ⚖️ Jämfört med vad som finns där ute

Inget av de undersökta verktygen täcker mer än två av dessa fronter samtidigt. Källor och detaljer i
[docs/benchmark.md](../benchmark.md).

| | Uppgifter + påminnelse | Anteckningar | Urklipp | Möten | GitHub | Lokal kryptering som standard |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| **Canto** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Todoist / TickTick | ✅ | ➖ | — | — | — | — |
| Obsidian / Joplin | ➖ | ✅ | — | — | — | ➖ endast synkronisering |
| Raycast | ➖ | ✅ | ✅ | ➖ | ➖ | ? |
| CopyQ / Ditto | — | — | ✅ | — | — | ➖ valfritt |
| MeetingBar | — | — | — | ✅ | — | n/a |
| Gitify | — | — | — | — | ✅ | n/a |

<sub>✅ inbyggt · ➖ partiell, via tillägg eller valfritt · — inga · ? opublicerad · n/a lagrar inte användardata</sub>

Vad riktmärket förde hit: **tid rätt i uppgiftens titel** (Todoist/TickTick), **snooza varningen**
(TickTick) och **klippbord som respekterar lösenordshanterare** (CopyQ/Ditto).

## ⬇️ Installera

Ladda ner installationsprogrammet för din plattform från **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| System | Arkiv |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (rekommenderas) eller `.msi` |
| 🍎 macOS | `.dmg` för Apple Silicon eller Intel |
| 🐧 Linux | `.AppImage`, `.deb` eller `.rpm` |

1. Vid första körningen skapar du **huvudlösenordet**. Det finns ingen återställning: förlora lösenordet, förlora data.
2. `Ctrl+Alt+Space` (`Cmd+Shift+Space` på macOS) visar och döljer widgeten.
3. Klart. När en ny version skickas meddelar Canto dig och **Inställningar → Uppdateringar** uppdateras med ett klick.

> [!OBS]
> Installationsprogrammen är inte kodsignerade ännu: SmartScreen (Windows) och Gatekeeper (macOS) varnar vid första lanseringen.
> Automatiska uppdateringar verifieras mot projektets egen signatur innan de körs.

Färdiga manifest för winget och Homebrew (plus ett skelett för Flatpak, för närvarande blockerad) bor i
[`packaging/`](packaging/README.md) — förberedd och verifierad lokalt, men ännu inte publicerad för dessa
arkiv: publicering är ett manuellt beslut och åtgärd av underhållaren.

## 🔒 Säkerhet i korthet

| Lager | Skydd |
|---|---|
| Valv | Argon2id (19 MiB, t=2) → AES-256-GCM, en ny nonce på varje skrivning, atomic skrivning med `fsync` |
| Nyckel | Endast RAM, nollställt vid lås; konfigurerbart autolås (5 till 60 min tomgång, 15 min som standard) |
| Nätverk | endast Rust-processen pratar med nätverket; webbvyn har inget fjärrursprung (CSP) och ser aldrig tokens |
| Google | valfritt, endast `calendar.events.readonly`, `directory.readonly` (Arbetsplatskollegornas foton i gästlistan) plus profil, OAuth med PKCE och loopback |
| GitHub | valfri, krypterad token; objekt öppnas endast om länken är `https://github.com/` |
| GitLab | valfri, krypterad adress och token; Endast `https://`, inga omdirigeringar, länkar endast från den konfigurerade instansen |
| Uppdateringar | installerar endast ett paket signerat av projektets nyckel; en manipulerad nedladdning kasseras innan den körs |

Fullständig modell, säkerhetskopiering, sammanfogning mellan maskiner och var varje fil finns: [docs/seguranca.md](../seguranca.md).
Hittade ett fel? [SECURITY.md](../../SECURITY.md).

## 📚 Dokumentation

| Dokument | Vad finns i den |
|---|---|
| 📖 [User guide](../uso.md) | flikar, återkommande uppgifter, genvägar, skal, tillgänglighet, fönster, uppdateringar och börja med systemet |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google agenda och GitHub (personlig token eller enhetsflöde) |
| 🛡️ [Security and data](../seguranca.md) | hotmodell, `.canto` säkerhetskopiering, sammanfogning, lösenordsändring, filer på disk |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify och volymtester |
| 📝 [CHANGELOG](../../CHANGELOG.md) | vad ändrades i varje version |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | miljö, tester, PRs och hur man publicerar en utgåva |
| 🤖 [Agent guide](../../AGENTS.md) | kontrakt och fällor för alla som redigerar koden med AI |

## 🛠️ Utveckling

Förkunskaper: [Bun](https://bun.sh) ≥ 1,2, stabil Rust ≥ 1,85 och
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) för ditt system.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Webbvyer skapas efter Rust-tillståndet och facket initieras, så startup-IPC-anrop kan inte konfigureras.

Varje PR kör CI på Windows, macOS och Linux. Konventionella `fix`, `feat` och breaking commits sammanslagna till `main`
få en SemVer-tagg, genererade release notes och signerade installationsprogram byggda parallellt; releasen publiceras efter verifiering (detaljer i
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Licens

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Gjord med 🦀 Rust, ⚛️ React och ☕ för dig som bor mellan mötena.</sub></div>
