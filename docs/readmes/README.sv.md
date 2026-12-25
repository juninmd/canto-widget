<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · **Svenska** · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Uppgifter med påminnelser, anteckningar, urklippshistorik, en agenda med mötesvarningar, utskrifter och din GitHub PRs
> i ett litet fönster fäst i hörnet av skärmen.** Dyker upp med `Ctrl+Alt+C`, gömmer sig när du inte behöver
> det och håller allt krypterat på din maskin, utan konto och ingen server.

## 🌐 Språk

Canto erbjuder **42 gränssnittsspråk**, alla med sin egen README. Välj ditt i **Inställningar → Språk**;
den sökbara väljaren använder modersmålsnamn, och automatiskt läge följer ditt primära systemspråk.
Arabiska, hebreiska och persiska använder text från höger till vänster. Ytterligare språkkataloger laddas vid behov.

De 40 nya gränssnittskatalogerna och 31 nya README-översättningarna är maskinöversättningar och har inte blivit
granskas av infödda talare. Portugisiska och engelska förblir de ursprungliga gränssnittskatalogerna. Bricketiketter och
meddelanderubriker följer det valda språket; vissa integrationsvarningsdetaljer faller tillbaka till engelska,
och backend-fel kvarstår på portugisiska. Syntaxen för uppgiftstiteln behåller de befintliga portugisiska och engelska nyckelorden.


## ✨ Varför Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Om du lever mellan möten, PRs och små väntande föremål, slutar du med fem appar öppna. Canto lägger in allt
ett ställe.

🔒 **Krypterad som standard.** Argon2id + AES-256-GCM med ett huvudlösenord; nyckeln finns bara i RAM.
Windows Hello valfritt.

🏠 **Din data stannar hos dig.** Noll telemetri, noll server, inget konto krävs. Säkerhetskopiering är en enda krypterad
`.canto` fil.

⏰ **Du kommer inte att missa det.** 1 minut före ett möte och vid påminnelsetid, dyker widgeten upp, spelar ett ljud och
skickar ett meddelande, med **snooze 10 min**.

🪶 **Lätt.** Tauri v2 (Rust + systemets webbvy) istället för Electron: ett 9,7 MB installationsprogram.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Alltid uppdaterad.** Uppdaterar inifrån appen och installerar bara det som är signerat av projektets egen nyckel.

</td>
</tr>
</table>

## 🧰 Funktioner

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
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
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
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
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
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
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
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
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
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
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Standard</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Glas</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Light</b></td>
</tr>
</table>

Och **Följ system**, som växlar mellan ljust och mörkt tillsammans med operativsystemet. Alla klarar AA-kontrast.

## ⬇️ Installera

Ladda ner installationsprogrammet för din plattform från **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| System | Arkiv |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (rekommenderas) eller `.msi` |
| 🍎 macOS | `.dmg` för Apple Silicon eller Intel |
| 🐧 Linux | `.AppImage`, `.deb` eller `.rpm` |

1. Vid första körningen skapar du **huvudlösenordet**. Det finns ingen återställning: förlora lösenordet, förlora data.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` på macOS) visar och döljer widgeten.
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
| ⬇️ [Installation](../instalacao.md) | Installera |
| 🗂️ [Tabs](../abas.md) | Synliga flikar |
| ⚙️ [Settings](../ajustes.md) | Inställningar |
| ⌨️ [Shortcuts](../atalhos.md) | Kortkommandon |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Språk |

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
