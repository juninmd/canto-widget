<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · **Română** · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> ** Sarcini cu mementouri, note, istoric clipboard, o agendă cu alerte de întâlnire, transcrieri și GitHub PRs
> într-o fereastră mică fixată în colțul ecranului.** Apare cu `Ctrl+Alt+C`, se ascunde când nu aveți nevoie
> acesta și păstrează totul criptat pe mașina dvs., fără cont și fără server.

## 🌐 Limbi

Canto oferă **42 de limbi de interfață**, fiecare cu propriul README. Alegeți-l pe **Setări → Limbă**;
selectorul de căutare folosește nume de limbi materne, iar modul automat urmează limba principală a sistemului.
Arabă, ebraică și persană folosesc text de la dreapta la stânga. Cataloage de limbi suplimentare se încarcă la cerere.

Cele 40 de cataloage noi de interfață și 31 de noi traduceri README sunt traduceri automate și nu au fost
revizuit de vorbitori nativi. Portugheză și engleză rămân cataloagele originale de interfață. etichete pentru tavi si
titlurile de notificare urmează limba selectată; unele detalii de alertă de integrare revin în limba engleză,
iar erorile de backend rămân în portugheză. Sintaxa titlului sarcinii păstrează cuvintele cheie existente în portugheză și engleză.


## ✨ De ce Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Dacă locuiți între întâlniri, PRs și articole mici în așteptare, ajungeți să aveți cinci aplicații deschise. Canto pune totul
un loc.

🔒 **Ccriptat implicit.** Argon2id + AES-256-GCM cu o parolă principală; cheia există doar în RAM.
Windows Hello opțional.

🏠 **Datele tale rămân cu tine.** Telemetrie zero, server zero, nu este necesar un cont. Backup-ul este un singur criptat
`.canto` fișier.

⏰ **Nu o veți rata.** Cu 1 minut înainte de o întâlnire și la ora de memento, widget-ul apare, redă un sunet și
trimite o notificare, cu **amânare 10 min**.

🪶 **Ușoară.** Tauri v2 (Rust + vizualizarea web a sistemului) în loc de Electron: un program de instalare de 9,7 MB.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Întotdeauna la zi.** Actualizează din interiorul aplicației și instalează doar ceea ce este semnat de propria cheie a proiectului.

</td>
</tr>
</table>

## 🧰 Caracteristici

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Sarcini care îți amintesc

O listă de verificare zilnică cu timpul și recurența (în fiecare zi, în zilele lucrătoare sau săptămânal). Tastați **`Daily at 9:30am`** și
memento-ul este deja setat; adăugați **`!high`** (sau `!alta`, `!média`, `!baixa`) pentru prioritate sau faceți clic pe punctul de pe rând pentru a-l ciclă. Titlurile lungi se împachetează în loc să fie tăiate. **Cronometrul de focalizare** pe orice sarcină: dați-i o estimare, apăsați ▶ și o bară fixată sub fiecare filă numără timpul față de ea (roșu odată ce treceți peste); timpul este salvat în seif în fiecare minut. **Rezumatul zilei** gata de inserat (sarcini, timp concentrat, întâlniri cu timpul total, PRs/MRs deschise, îmbinate, revizuite și închise fără îmbinare), un **raport săptămânal și lunar** în reducere și **retragerea articolelor în așteptare** de ieri. **Captură rapidă** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` pe macOS) notează o sarcină sau o notă din orice aplicație, fără a deschide widget-ul.

</td>
</tr>
<tr>
<td>

### 📅 Începe întâlnirea? Îți spune.

Alăturați-vă următoarei întâlniri cu `Ctrl+Alt+M` (`Ctrl+Cmd+M` pe macOS). Dacă înregistrarea eșuează, Canto încearcă
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` pe macOS); meniul tavă rămâne disponibil dacă ambele nu sunt disponibile.

Evenimentele de astăzi provin din Google Calendar (numai în citire). Cu un minut înainte, widget-ul sare pe ecran cu
**alăturați-vă Meet**, redă un sunet și trimite o notificare de sistem, indiferent de fila în care vă aflați sau chiar dacă este ascunsă.
Fiecare card prezintă o insignă cu răspunsul dvs. (acceptat, poate, refuzat, în așteptare). Faceți clic pe eveniment pentru a vedea cine a organizat
acesta, agenda, fiecare invitat cu un avatar cu inițialele și răspunsul lor și atașamente, cum ar fi notele Gemeni.
Linia de sus vă arată **următorul slot gratuit** de cel puțin 15 minute (invitațiile refuzate și evenimentele de toată ziua nu
numără), iar evenimentele care se suprapun primesc o insignă **conflict** care denumește celălalt eveniment. Vizualizarea **Azi** conduce cu întâlnirea în desfășurare (timp rămas, butonul de alăturare, avertisment de ciocnire) sau următoarea, apoi **ziua într-o singură linie** (întâlniri, sarcini și timp liber pe parcursul orelor de lucru, cu timpul de întâlnire, timpul liber și conflictele luate în considerare) și o cronologie în care întâlnirile, sarcinile cu un timp și golurile libere sunt rânduri proprii, se potrivesc cu o sarcină deja depășită: departe.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Note ca cartonașe

Carduri care pot fi căutate cu `#tags`, fixare în partea de sus și filtru de etichete cu un singur clic; fiecare card afișează începutul notei **redate** (titluri, liste de verificare, cod, linkuri), nu reducere brută. Un **editor WYSIWYG** cu un format compact
bară de formatare (bold, italic, cod, titlu, liste, liste de verificare pe care le bifați chiar în text, blocuri de cod cu sintaxă
evidențieri, link-uri, imagini) și comenzi rapide de reducere pe măsură ce tastați (`# `, `- `, `[ ] `, ` ``` `); un comutator **MD**
arată reducerea brută, care este în continuare modul în care notele sunt stocate, căutate, sincronizate și exportate. Link-urile se deschid cu
`Ctrl`+clic, numai http(e). Lipiți, plasați sau atașați imagini (PNG, JPEG, GIF, WebP de până la 2 MB), fiecare sigilată în sine
fișier criptat, afișat în interiorul notei și ca miniaturi pe card; ei rămân pe această mașină, în afara `.canto`
copii de rezervă. Gestionează mii de note: lista este paginată și căutarea le acoperă pe toate.

</td>
</tr>
<tr>
<td>

### 📋 Clipboard care nu uită niciodată (sau scurge)

Istoric criptat cu căutare și PIN; recunoaște legăturile, culorile și codul. Treceți cu mouse-ul pe un articol pentru a-l **copiați rescris**:
Format JSON sau compact, text pe o singură linie, MAJUSCULE sau minuscule (intrarea istoricului rămâne așa cum era). O copie uriașă (un jurnal de 100 MB) nu
îngheață orice: păstrează startul și te avertizează. Pe Windows, omite orice marca managerii de parole ca
sensibile.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 GitHub al tău dintr-o privire

**Recenzie solicitată de la mine**, atribuită mie, PRs și problemele pe care le-am deschis, cu o pictogramă PR sau problema și cine a deschis
ea. Schițele, PRs **așteaptă recenzia dvs.** și PRs **blocat** pentru o săptămână ies în evidență, iar fiecare PR poartă un mic
**Insigna CI** (procesată, eșuată, rulând sau fără CI) din verificările sale de comitere principală. Când cineva ** vă cere
revizuire**, vă spune o notificare a sistemului de operare (activată în mod implicit, dezactivați-o în Setări). Filtrați după text, `repo:` sau `label:`, numai PRs sau numai probleme, sortați după actualizare, creare sau comentarii și
derulați cu **afișați mai multe**. Treceți la vizualizarea **Comentarii** pentru a vedea o grilă **Catalog de comentarii** a tuturor celor care au comentat la PRs dvs. (avatare, insigne uman vs bot, număr de comentarii, căutare, filtru bot, paginare progresivă) și comentariile acestora. De asemenea, acceptă **GitLab.com și GitLab** auto-găzduit, cu un cache de 5 minute care
respectă limita de rată. Conectați-vă cu un token personal numai pentru citire sau din browser (flux de dispozitiv).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam fără a părăsi widget-ul

Patru sub-file pentru Steam: **oferte pe lista de dorințe** (cea mai mare reducere mai întâi, fiecare cu ceea ce economisește), **cele mai vândute**
clasat, **joacă acum** (fiecare joc Steam raportează pentru ultimele două săptămâni) și **catalog ordonat după evaluare**, paginat
cu **incarca mai mult** ca sa ajunga in restul magazinului. Fiecare rând conține **capsule art**, **score review**
cu formularea propriei Steam și câte recenzii contează, prețul tăiat, prețul în reali și cât
economii cu reducere — iar lista adună economiile totale. Listele publice au nevoie doar de **SteamID64**; un optional
Tasta **Steam Web API** adaugă jocurile recente cu timpul lor de joacă. Fila începe în mod implicit, la o casetă de selectare distanță
în Setări.

</td>
</tr>
<tr>
<td>

### ⚙️ Setări și actualizări automate

Schimbarea parolei principale, copie de rezervă Windows Hello, `.canto`, un folder sincronizat cu îmbinare automată (Dropbox,
OneDrive, Syncthing...), începeți cu sistemul și secțiunea **Actualizări**, cu **versiunea instalată** și
**cel mai recent publicat** unul lângă altul și un buton pentru a actualiza și a reporni.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Are, de asemenea, 🎙️ **Întâlniri**, o subfilă a Agendei lângă Listă și Zi: notele Gemeni și transcrierile din
ultimele două săptămâni, plus transcrierile `.vtt`, `.srt`, `.txt` și `.md` dintr-un folder local, curățate și care pot fi căutate.

🤖 **Modele AI** (în bara de file în mod implicit, **fără cheie API sau cont**): LLM-uri clasate după
[Artificial Analysis](https://artificialanalysis.ai) **Intelligence Index**, citit de pe pagina sa publică de clasament,
cu o bară de scor, creator, preț pe 1 milion de jetoane și viteză, sortabil după inteligență, preț sau viteză. Se aduce la
cel mai mult o dată la 3 ore, iar opt-in-ul 🔔 vă anunță când a
modelul **intră în primele 10** sau **urcă în el** (verificat la fiecare 6 ore în timp ce seiful este deblocat), cu
insigne „nou” și „up” timp de o săptămână.

🌙 **Nu deranjați:** în Setări sau în tavă, opriți alertele de întâlnire, mementouri de sarcini, alerte de stare și fiecare
notificare de sistem timp de 30 min, 1 h, 2 h, până mâine sau până când îl opriți. În bara de sus apare o lună
când se termină; un clic îl oprește înapoi. Supraviețuiește unei reporniri și se termină de la sine.

🔔 **Fiecare alertă într-un singur ecran:** clopoțelul din antet (numărează și colorează când ceva este în așteptare) deschide
alerte pe întreaga fereastră în orice mod: un card pe alertă cu acțiunile sale, **închideți toate** și ce a fost
rezolvat astăzi sub ele - fără nimic în așteptare, așa mai ajungeți la jurnalul de astăzi. Din andocare, un clic
încă deschide acea alertă unică deasupra ferestrei normale.

⌨️ **Totul prin tastatură:** `Alt+1`…`Alt+9` comută filele, `N` creează, `/` caută, `F11` ecran complet, `Alt+L`
blochează și `?` listează comenzile rapide. `Ctrl+Shift+P` (`Cmd+Shift+P` pe macOS) deschide o **paleta de comenzi** cu fiecare
acțiune după nume: accesați o filă, o nouă sarcină sau o notă, alăturați-vă la următoarea întâlnire, copiați rezumatul zilei, schimbați skinul, blocați.

## 🎨 Şase piei

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Implicit</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Sticlă</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Lumină</b></td>
</tr>
</table>

Și **Follow system**, care comută între lumină și întuneric împreună cu sistemul de operare. Toate trec contrastul AA.

## ⬇️ Instalează

Descărcați programul de instalare pentru platforma dvs. de pe **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Sistem | Fișier |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (recomandat) sau `.msi` |
| 🍎 macOS | `.dmg` pentru Apple Silicon sau Intel |
| 🐧 Linux | `.AppImage`, `.deb` sau `.rpm` |

1. La prima rulare, creați **parola principală**. Nu există recuperare: pierdeți parola, pierdeți datele.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` pe macOS) afișează și ascunde widgetul.
3. Gata. Când se livrează o nouă versiune, Canto vă anunță, iar **Setări → Actualizări** se actualizează cu un singur clic.

> [!NOTĂ]
> Programele de instalare nu sunt încă semnate prin cod: SmartScreen (Windows) și Gatekeeper (macOS) avertizează la prima lansare.
> Actualizările automate sunt verificate după semnătura proprie a proiectului înainte de rulare.

Manifeste gata făcute pentru winget și Homebrew (plus un schelet pentru Flatpak, blocat în prezent) live în
[`packaging/`](packaging/README.md) — pregătit și verificat la nivel local, dar încă nepublicat acestora
depozite: publicarea este o decizie și o acțiune manuală a întreținătorului.

## 🔒 Securitate dintr-o privire

| Strat | Protecție |
|---|---|
| Seif | Argon2id (19 MiB, t=2) → AES-256-GCM, un nonce proaspăt la fiecare scriere, scriere atomică cu `fsync` |
| Cheie | Numai RAM, zero la blocare; blocare automată configurabilă (5 până la 60 de minute inactiv, 15 minute în mod implicit) |
| Rețea | numai procesul Rust vorbește cu rețeaua; vizualizarea web nu are origine la distanță (CSP) și nu vede niciodată simboluri |
| Google | opțional, numai `calendar.events.readonly`, `directory.readonly` (fotografiile colegilor din spațiul de lucru în lista de invitați) plus profil, OAuth cu PKCE și loopback |
| GitHub | jeton opțional, criptat; articolele se deschid numai dacă linkul este `https://github.com/` |
| GitLab | adresa opțională și token criptată; Numai `https://`, fără redirecționări, linkuri numai din instanța configurată |
| Actualizări | instalează doar un pachet semnat de cheia proiectului; o descărcare manipulată este eliminată înainte de a rula |

Model complet, backup, îmbinare între mașini și unde se află fiecare fișier: [docs/seguranca.md](../seguranca.md).
Ați găsit un defect? [SECURITY.md](../../SECURITY.md).

## 📚 Documentație

| Document | Ce este în el |
|---|---|
| 📖 [User guide](../uso.md) | file, sarcini recurente, comenzi rapide, skinuri, accesibilitate, fereastră, actualizări și începe cu sistemul |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google agenda și GitHub (jeton personal sau flux de dispozitiv) |
| 🛡️ [Security and data](../seguranca.md) | model de amenințare, `.canto` backup, îmbinare, schimbarea parolei, fișiere de pe disc |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify și teste de volum |
| 📝 [CHANGELOG](../../CHANGELOG.md) | ce s-a schimbat în fiecare versiune |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | mediu, teste, PRs și cum se publică o versiune |
| 🤖 [Agent guide](../../AGENTS.md) | contracte și capcane pentru oricine editează codul cu AI |
| ⬇️ [Installation](../instalacao.md) | Instalează |
| 🗂️ [Tabs](../abas.md) | File vizibile |
| ⚙️ [Settings](../ajustes.md) | Setări |
| ⌨️ [Shortcuts](../atalhos.md) | Comenzi rapide de la tastatură |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Limbi |

## 🛠️ Dezvoltare

Cerințe preliminare: [Bun](https://bun.sh) ≥ 1,2, stabil Rust ≥ 1,85 și
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) pentru sistemul dvs.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Vizualizările web sunt create după starea Rust și tava sunt inițializate, astfel încât apelurile IPC de pornire nu pot fi configurate curse.

Fiecare PR rulează CI pe Windows, macOS și Linux. Comiterile convenționale `fix`, `feat` și breaking commit au fuzionat în `main`
obțineți o etichetă SemVer, note de lansare generate și programe de instalare semnate construite în paralel; ediția este publicată după verificare (detalii în
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Licență

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Făcut cu 🦀 Rust, ⚛️ React și ☕ pentru cei care locuiesc între întâlniri.</sub></div>
