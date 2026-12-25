<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · **Norsk bokmål** · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Oppgaver med påminnelser, notater, utklippstavlehistorikk, en agenda med møtevarsler, transkripsjoner og din GitHub PRs
> i et lite vindu festet til hjørnet av skjermen.** Dukker opp med `Ctrl+Alt+C`, skjuler seg når du ikke trenger
> den og holder alt kryptert på maskinen din, uten konto og ingen server.

## 🌐 Språk

Canto tilbyr **42 grensesnittspråk**, hver med sin egen README. Velg ditt i **Innstillinger → Språk**;
den søkbare velgeren bruker morsmålsnavn, og automatisk modus følger ditt primære systemspråk.
Arabisk, hebraisk og persisk bruker tekst fra høyre til venstre. Ytterligere språkkataloger lastes inn ved behov.

De 40 nye grensesnittkatalogene og 31 nye README-oversettelsene er maskinoversettelser og har ikke blitt
anmeldt av morsmål. Portugisisk og engelsk forblir de originale grensesnittkatalogene. Skuffetiketter og
varslingsoverskrifter følger det valgte språket; noen integrasjonsvarseldetaljer faller tilbake til engelsk,
og backend-feil forblir på portugisisk. Syntaks for oppgavetittel beholder eksisterende portugisiske og engelske søkeord.


## ✨ Hvorfor Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Hvis du lever mellom møter, PRs og små ventende gjenstander, ender du opp med fem apper åpne. Canto legger alt inn
ett sted.

🔒 **Kryptert som standard.** Argon2id + AES-256-GCM med et hovedpassord; nøkkelen eksisterer bare i RAM.
Windows Hello valgfritt.

🏠 **Dataene dine forblir hos deg.** Null telemetri, null server, ingen konto nødvendig. Backup er en enkelt kryptert
`.canto` fil.

⏰ **Du vil ikke gå glipp av det.** 1 minutt før et møte og på påminnelsestidspunktet dukker widgeten opp, spiller av en lyd og
sender et varsel, med **slumre 10 min**.

🪶 **Lys.** Tauri v2 (Rust + systemets webvisning) i stedet for Electron: et 9,7 MB installasjonsprogram.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Alltid oppdatert.** Oppdaterer fra appen og installerer kun det som er signert med prosjektets egen nøkkel.

</td>
</tr>
</table>

## 🧰 Funksjoner

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Oppgaver som minner deg på

En daglig sjekkliste med tid og gjentakelse (hver dag, ukedager eller ukentlig). Skriv inn **`Daily at 9:30am`** og
påminnelse er allerede satt; legg til **`!high`** (eller `!alta`, `!média`, `!baixa`) for prioritet, eller klikk på prikken på raden for å bla gjennom den. Lange titler pakkes inn i stedet for å bli kuttet av. **Fokustimer** på enhver oppgave: gi den et estimat, trykk på ▶ og en stolpe festet under hver fane teller tiden mot den (rød når du går over); tiden lagres til hvelvet hvert minutt. **Dagsoppsummering** klar til å lime inn (oppgaver, fokusert tid, møter med total tid, PRs/MRs åpnet, slått sammen, gjennomgått og lukket uten sammenslåing), en **ukentlig og månedlig rapport** i nedtelling, og **trekk over ventende elementer** fra i går. **Rask fangst** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` på macOS) skriver en oppgave eller et notat fra en hvilken som helst app, uten å åpne widgeten.

</td>
</tr>
<tr>
<td>

### 📅 Starter møtet? Det forteller deg.

Bli med på neste møte med `Ctrl+Alt+M` (`Ctrl+Cmd+M` på macOS). Hvis registreringen mislykkes, prøver Canto
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` på macOS); skuffmenyen forblir tilgjengelig hvis begge ikke er tilgjengelige.

Dagens hendelser kommer fra Google Kalender (skrivebeskyttet). Ett minutt før hopper widgeten inn på skjermen med
**bli med i Meet**, spiller av en lyd og sender et systemvarsel, uansett hvilken fane du er på eller til og med om den er skjult.
Hvert kort viser et merke med svaret ditt (godkjent, kanskje, avslått, venter). Klikk på arrangementet for å se hvem som har organisert
det, agendaen, hver gjest med en initialavatar og deres svar, og vedlegg, som Geminis notater.
Den øverste linjen forteller deg **neste gratis spilleautomat** på minst 15 minutter (avslåtte invitasjoner og heldagsarrangementer gjør det ikke
teller), og hendelser som overlapper får et **konflikt**-merke som navngir den andre hendelsen. **I dag**-visningen fører med møtet som pågår (tid igjen, bli med-knapp, kollisjonsadvarsel) eller det neste, deretter **dagen på én linje** (møter, oppgaver og fritid på tvers av arbeidstiden, med møtetid, fritid og konflikter regnet) og én tidslinje der møter, oppgaver med en tid og de ledige hullene er rader for seg selv: det er en oppgave som allerede er oppløst, og en oppgave som allerede finnes.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Notater som kort

Søkbare kort med `#tags`, pin til toppen og ett-klikks tag-filter; hvert kort viser starten på notatet **gjengitt** (titler, sjekklister, kode, lenker), ikke rå nedtelling. En **WYSIWYG-editor** med en kompakt
formateringsstrek (fet, kursiv, kode, overskrift, lister, sjekklister du krysser av rett i teksten, kodeblokker med syntaks
utheving, lenker, bilder) og snarveier mens du skriver (`# `, `- `, `[ ] `, ` ``` `); en **MD** bryter
viser den rå markdown, som fortsatt er hvordan notater lagres, søkes, synkroniseres og eksporteres. Lenker åpnes med
`Ctrl`+klikk, kun http(er). Lim inn, slipp eller legg ved bilder (PNG, JPEG, GIF, WebP opptil 2 MB), hver forseglet i sin egen
kryptert fil, vist inne i notatet og som miniatyrbilder på kortet; de blir på denne maskinen, utenfor `.canto`
sikkerhetskopier. Håndterer tusenvis av notater: listen bladres og søket dekker alle.

</td>
</tr>
<tr>
<td>

### 📋 Utklippstavle som aldri glemmer (eller lekker)

Kryptert historikk med søk og pin; gjenkjenner lenker, farger og kode. Hold markøren over et element for å **kopiere det omskrevet**:
JSON-formatert eller kompakt, tekst på én linje, STORE BOKSTAVER eller små bokstaver (historikkoppføringen forblir som den var). En gigantisk kopi (en 100 MB logg) gjør det ikke
frys alt: det holder starten og advarer deg. På Windows hopper den over det passordbehandlere merker som
sensitive.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 Din GitHub på et øyeblikk

**Evaluering forespurt fra meg**, tildelt meg, PRs og problemer jeg åpnet, med et PR eller problemikon og hvem som åpnet
det. Utkast, PRs **venter på vurderingen din** og PRs **stoppet** i en uke skiller seg ut, og hver PR har en liten
**CI-merke** (bestått, mislyktes, løpende eller ingen CI) fra kontrollene til hovedkommisjonen. Når noen ** ber om din
anmeldelse**, forteller en OS-varsling deg (på som standard, slå den av i Innstillinger). Filtrer etter tekst, `repo:` eller `label:`, PRs bare eller kun problemer, sorter etter oppdatering, opprettelse eller kommentarer, og
bla med **vis mer**. Bytt til **Kommentarer**-visningen for å se et **Kommentarkatalog**-rutenett over alle som kommenterte PRs (avatarer, menneskelige vs bot-merker, antall kommentarer, søk, botfilter, progressiv paginering) og deres kommentarer. Støtter også **GitLab.com og selvvertsbasert GitLab**, med en 5-minutters hurtigbuffer som
respekterer takstgrensen. Logg på med et skrivebeskyttet personlig token eller fra nettleseren (enhetsflyt).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam uten å forlate widgeten

Fire underfaner for Steam: **ønskelistetilbud** (største rabatt først, hver med det den sparer), **toppselgerne**
rangert, **spill nå** (hvert spill Steam rapporterer de siste to ukene) og **katalogen sortert etter rangering**, sidesøkt
med **last mer** så den når resten av butikken. Hver rad har **kapselkunst**, **anmeldelsesresultatet**
med Steams egen ordlyd og hvor mange anmeldelser den teller, prisen som er krysset ut, prisen i reais og hva
rabattbesparelser - og listen summerer den totale besparelsen. De offentlige listene trenger bare din **SteamID64**; en valgfri
**Steam Web API nøkkel** legger til de siste spillene med spilletidene deres. Fanen starter som standard, én avmerkingsboks unna
i Innstillinger.

</td>
</tr>
<tr>
<td>

### ⚙️ Innstillinger og automatiske oppdateringer

Endring av hovedpassord, Windows Hello, `.canto` backup, en synkronisert mappe med automatisk sammenslåing (Dropbox,
OneDrive, Syncthing...), start med systemet og delen **Oppdateringer**, med **installert versjon** og
den **sist publiserte** side ved side og en knapp for å oppdatere og starte på nytt.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Har også 🎙️ **Møter**, en underfane til Agendaen ved siden av Liste og Dag: Geminis notater og utskrifter fra
de siste to ukene, pluss `.vtt`, `.srt`, `.txt` og `.md` transkripsjoner fra en lokal mappe, ryddet opp og søkbare.

🤖 **AI-modeller** (på fanelinjen som standard, **ingen API-nøkkel eller konto**): LLM-er rangert etter
[Artificial Analysis](https://artificialanalysis.ai) **Intelligence Index**, lest fra den offentlige leaderboard-siden,
med en resultatlinje, skaper, pris per 1M-poletter og hastighet, sorterbar etter intelligens, pris eller hastighet. Den henter kl
mest én gang hver tredje time, og påmeldingen 🔔 varsler deg når en
modellen **kommer inn i topp 10** eller **klatrer innenfor den** (kontrolleres hver 6. time mens hvelvet er ulåst), med
«nye» og «opp»-merker i en uke.

🌙 **Ikke forstyrr:** i innstillingene eller skuffen, slå av møtevarsler, oppgavepåminnelser, statusvarsler og hver
systemvarsling i 30 min, 1 t, 2 t, til i morgen eller til du slår den av. En måne i den øverste linjen viser
når det slutter; ett klikk slår den av igjen. Den overlever en omstart og slutter av seg selv.

🔔 **Hvert varsel på én skjerm:** bjellen i overskriften (tell og farge når noe venter) åpner
varsler over hele vinduet i alle moduser: ett kort per varsel med handlingene, **avvis alle**, og hva som var
løst i dag under dem — uten at noe venter, er det slik du fortsatt når dagens logg. Fra kaien, et klikk
åpner fortsatt det ene varselet på toppen av det vanlige vinduet.

⌨️ **Alt med tastatur:** `Alt+1`...`Alt+9` bytt fane, `N` oppretter, `/` søker, `F11` fullskjerm, `Alt+L`
låser og `?` viser snarveiene. `Ctrl+Shift+P` (`Cmd+Shift+P` på macOS) åpner en **kommandopalett** med hver
handling etter navn: gå til en fane, ny oppgave eller notat, bli med på neste møte, kopier dagens sammendrag, bytt hud, lås.

## 🎨 Seks skinn

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Standard</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Glass</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Light</b></td>
</tr>
</table>

Og **Følg system**, som bytter mellom lys og mørk sammen med OS. Alle passerer AA-kontrast.

## ⬇️ Installer

Last ned installasjonsprogrammet for plattformen din fra **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| System | Fil |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (anbefalt) eller `.msi` |
| 🍎 macOS | `.dmg` for Apple Silicon eller Intel |
| 🐧 Linux | `.AppImage`, `.deb` eller `.rpm` |

1. Ved første kjøring oppretter du **hovedpassordet**. Det er ingen gjenoppretting: mister passordet, mister dataene.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` på macOS) viser og skjuler widgeten.
3. Ferdig. Når en ny versjon sendes, varsler Canto deg, og **Innstillinger → Oppdateringer** oppdateres med ett klikk.

> [!MERK]
> Installasjonsprogrammene er ikke kodesignert ennå: SmartScreen (Windows) og Gatekeeper (macOS) advarer ved første oppstart.
> Automatiske oppdateringer verifiseres mot prosjektets egen signatur før de kjøres.

Ferdige manifester for winget og Homebrew (pluss et skjelett for Flatpak, for øyeblikket blokkert) bor i
[`packaging/`](packaging/README.md) — utarbeidet og verifisert lokalt, men ennå ikke publisert til disse
repositories: publisering er en manuell beslutning og handling av vedlikeholderen.

## 🔒 Sikkerhet på et øyeblikk

| Lag | Beskyttelse |
|---|---|
| Hvelv | Argon2id (19 MiB, t=2) → AES-256-GCM, en ny nonce på hver skriving, atomskriving med `fsync` |
| Nøkkel | Kun RAM, nullstilt på lås; konfigurerbar autolås (5 til 60 min inaktiv, 15 min som standard) |
| Nettverk | bare Rust-prosessen snakker med nettverket; webvisningen har ingen ekstern opprinnelse (CSP) og ser aldri tokens |
| Google | valgfritt, kun `calendar.events.readonly`, `directory.readonly` (Arbeidsområde-kollegers bilder i gjestelisten) pluss profil, OAuth med PKCE og loopback |
| GitHub | valgfritt, kryptert token; elementer åpnes bare hvis lenken er `https://github.com/` |
| GitLab | valgfri, kryptert adresse og token; Bare `https://`, ingen omdirigeringer, kun lenker fra den konfigurerte forekomsten |
| Oppdateringer | installerer kun en pakke signert med prosjektets nøkkel; en tuklet nedlasting forkastes før den kjøres |

Full modell, sikkerhetskopiering, slå sammen på tvers av maskiner og hvor hver fil bor: [docs/seguranca.md](../seguranca.md).
Har du funnet en feil? [SECURITY.md](../../SECURITY.md).

## 📚 Dokumentasjon

| Dokument | Hva er i den |
|---|---|
| 📖 [User guide](../uso.md) | faner, tilbakevendende oppgaver, snarveier, skinn, tilgjengelighet, vindu, oppdateringer og start med systemet |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google agenda og GitHub (personlig token eller enhetsflyt) |
| 🛡️ [Security and data](../seguranca.md) | trusselmodell, `.canto` sikkerhetskopiering, sammenslåing, endring av passord, filer på disk |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify og volumtester |
| 📝 [CHANGELOG](../../CHANGELOG.md) | hva endret seg i hver versjon |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | miljø, tester, PRs og hvordan publisere en utgivelse |
| 🤖 [Agent guide](../../AGENTS.md) | kontrakter og feller for alle som redigerer koden med AI |
| ⬇️ [Installation](../instalacao.md) | Installer |
| 🗂️ [Tabs](../abas.md) | Synlige faner |
| ⚙️ [Settings](../ajustes.md) | Innstillinger |
| ⌨️ [Shortcuts](../atalhos.md) | Tastatursnarveier |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Språk |

## 🛠️ Utvikling

Forutsetninger: [Bun](https://bun.sh) ≥ 1.2, stabil Rust ≥ 1.85 og
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) for systemet ditt.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Webvisninger opprettes etter tilstanden Rust og skuffen er initialisert, så oppstarts-IPC-anrop kan ikke settes opp.

Hver PR kjører CI på Windows, macOS og Linux. Konvensjonelle `fix`, `feat` og brytende forpliktelser slått sammen til `main`
få en SemVer-tag, genererte utgivelsesnotater og signerte installatører bygget parallelt; utgivelsen publiseres etter bekreftelse (detaljer i
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Lisens

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Laget med 🦀 Rust, ⚛️ React og ☕ for de som bor mellom møtene.</sub></div>
