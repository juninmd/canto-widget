<div align="center">

<img src="docs/prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and a meeting alert in widget windows." width="100%">

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases/latest)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](src-tauri)

**[Install](#%EF%B8%8F-install)** · **[Tabs](#-main-tabs)** · **[Widgets and alerts](#-outside-the-window)** · **[Skins](#-seven-skins)** · **[Security](#-security-at-a-glance)** · **[Documentation](#-documentation)**

<sub>**English** · [Português](docs/readmes/README.pt-BR.md) · [Español](docs/readmes/README.es.md) · [Français](docs/readmes/README.fr.md) · [Italiano](docs/readmes/README.it.md) · [日本語](docs/readmes/README.ja.md) · [中文](docs/readmes/README.zh.md) · [Deutsch](docs/readmes/README.de.md) · [Русский](docs/readmes/README.ru.md) · [Türkçe](docs/readmes/README.tr.md) · [हिन्दी](docs/readmes/README.hi.md) · [العربية](docs/readmes/README.ar.md) · [עברית](docs/readmes/README.he.md) · [فارسی](docs/readmes/README.fa.md) · [한국어](docs/readmes/README.ko.md) · [Nederlands](docs/readmes/README.nl.md) · [Polski](docs/readmes/README.pl.md) · [Українська](docs/readmes/README.uk.md) · [Čeština](docs/readmes/README.cs.md) · [Slovenčina](docs/readmes/README.sk.md) · [Română](docs/readmes/README.ro.md) · [Magyar](docs/readmes/README.hu.md) · [Svenska](docs/readmes/README.sv.md) · [Dansk](docs/readmes/README.da.md) · [Norsk bokmål](docs/readmes/README.nb.md) · [Suomi](docs/readmes/README.fi.md) · [Ελληνικά](docs/readmes/README.el.md) · [Български](docs/readmes/README.bg.md) · [Hrvatski](docs/readmes/README.hr.md) · [Српски](docs/readmes/README.sr.md) · [Slovenščina](docs/readmes/README.sl.md) · [Lietuvių](docs/readmes/README.lt.md) · [Latviešu](docs/readmes/README.lv.md) · [Eesti](docs/readmes/README.et.md) · [Bahasa Indonesia](docs/readmes/README.id.md) · [Bahasa Melayu](docs/readmes/README.ms.md) · [Tiếng Việt](docs/readmes/README.vi.md) · [ไทย](docs/readmes/README.th.md) · [বাংলা](docs/readmes/README.bn.md) · [தமிழ்](docs/readmes/README.ta.md) · [Kiswahili](docs/readmes/README.sw.md) · [Català](docs/readmes/README.ca.md)</sub>

<img src="docs/prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>

> **Your day in one small window, pinned to the corner of the screen:** tasks, agenda, notes, clipboard and pull requests.
> `Ctrl+Alt+C` shows and hides it. Everything is encrypted on your machine, with no account, server or telemetry.

## ⬇️ Install

Download the **[latest release](https://github.com/juninmd/canto-widget/releases/latest)**:

| System | File |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (recommended) or `.msi` |
| 🍎 macOS | `.dmg` for Apple Silicon (`aarch64`) or Intel (`x64`) |
| 🐧 Linux | `.AppImage`, `.deb` or `.rpm` |

On macOS, one line installs it without the quarantine warning:

```bash
curl -fsSL https://raw.githubusercontent.com/juninmd/canto-widget/main/scripts/install-macos.sh | bash
```

> [!NOTE]
> The installers aren't code-signed yet, so the system warns on first launch. Windows: **More info → Run anyway**. macOS,
> if it says Canto "is damaged": run `xattr -cr /Applications/Canto.app` once. More in [the install guide](docs/instalacao.md).

Create the **master password** on first launch. There is no recovery: lose the password, lose the data.
Or choose **Use without a password** (see [And also](#and-also)). Google, GitHub and
GitLab are optional and connect in **Settings**.

Changing the master password keeps working when a file is briefly held by antivirus or a synced folder: the correct new password still opens the vault, and the leftover swap finishes on the next unlock.

<img src="docs/prints/app/229-senha-arquivo-pendente.png" alt="Tasks visible again after unlocking with the new master password while a staged file is still pending" width="240">

## 🧰 Main tabs

<table>
<tr>
<td align="center" width="25%"><img src="docs/prints/readme/home-today.webp" alt="Home tab: the numbers of the day, the meeting under way and the next one" width="200"><br><b>Home</b></td>
<td align="center" width="25%"><img src="docs/prints/readme/tasks.webp" alt="Tasks tab: the next task with its focus timer and the day's pending tasks" width="200"><br><b>Tasks</b></td>
<td align="center" width="25%"><img src="docs/prints/readme/agenda-today.webp" alt="Agenda tab: the current meeting, a conflict and the day in one line" width="200"><br><b>Agenda</b></td>
<td align="center" width="25%"><img src="docs/prints/readme/github.webp" alt="GitHub tab: the PR to start with, counters and review requests with their CI state" width="200"><br><b>GitHub</b></td>
</tr>
<tr>
<td align="center"><img src="docs/prints/readme/notes.webp" alt="Notes tab: tags, a pinned note with a checklist and recent notes" width="200"><br><b>Notes</b></td>
<td align="center"><img src="docs/prints/readme/clipboard.webp" alt="Clipboard tab: filters by type, a pinned link, a color and a JSON snippet" width="200"><br><b>Clipboard</b></td>
<td align="center"><img src="docs/prints/readme/routines.webp" alt="Routines tab: a routine as a track of steps, with a webhook that answered HTTP 503" width="200"><br><b>Routines</b></td>
<td align="center"><img src="docs/prints/readme/models.webp" alt="AI models tab: models ranked by intelligence, with price and speed" width="200"><br><b>AI models</b></td>
</tr>
</table>

- **Home**: meetings, tasks, reviews and mail of the day on one screen, plus week and month reports to copy.
- **Tasks**: type `Daily at 9:30am !high` and the reminder and priority are set, with a preview before you press Enter.
  Repetition, subtasks, defer, focus timer, and reminders that wait for an app or a Wi-Fi network.
- **Agenda**: Google Calendar and any `.ics` calendar, with an alert one minute before and **Join Meet** in one click.
  Shows free slots and conflicts, fits tasks into them, answers invites and searches transcripts. The **Semana** view puts
  the seven days side by side, with all-day chips, times, locations and Meet marks; click a day to open it in **Hoje** or
  an event to open its details.
- **GitHub**: reviews you owe, your PRs and issues, each with its CI state. Read the conversation, diff and pipeline, then
  approve, comment or merge without leaving the window.
- **Notes**: a WYSIWYG editor over markdown, with `#tags`, checklists and images. Imports Google Keep.
- **Clipboard**: encrypted history of text, links, colors, code and images. Copies an item back as formatted JSON, one line,
  upper or lower case. On Windows it skips what password managers mark as sensitive.
- **Routines**: steps that open a page, open a program or call a webhook, with one click or on schedule. A missed time never
  runs late.
- **AI models**: LLMs ranked by the Artificial Analysis Intelligence Index, compared side by side.

Tab bars count what is waiting on each tab (overdue reviews and failing CI, unread mail, pending invites, waiting agents), and hide the counts when the vault is locked or privacy mode is on.

Privacy mode (`Alt+P`) blurs private titles across Home, Agenda, Notes and the mini-dashboard — meetings, places, invites, tasks, PRs, mail, tags and event cards — while times, counts, weather and actions stay readable.

<img src="docs/prints/app/227-abas-pendencias.png" alt="Tab bar with pending counters on Agenda, Gmail, GitHub and GitLab and a dot on the more menu" width="420">

<img src="docs/prints/app/235-privacidade-todo-app.png" alt="Home with privacy mode on: meeting titles and places blurred, times and counters sharp" width="420">

When Google revokes the refresh token or a grant expires, Gmail, Agenda, Drive, Contacts and Google Tasks offer **Reconnect Google** instead of a raw `invalid_grant` error, with the recovery login in one click.

<img src="docs/prints/app/237-google-reconectar.png" alt="Gmail showing the Reconnect Google card after the Google refresh token was revoked" width="420">

The Agenda **Semana** view shows the seven days from Monday to Sunday with each meeting's time, title, place and Meet mark, the now line on today, and a click that opens the day or the event.

<img src="docs/prints/app/238-agenda-semana.png" alt="Agenda Semana view: seven day columns from 5 to 11 October with meetings, all-day chips, the now line on Friday and Meet marks" width="420">

Press `Ctrl+K` to jump anywhere: `Enter` opens the first result's exact item, and every row opens the right task details, note editor, transcript with the match highlighted, clipboard card, agenda event (and its Meet link), routine, alert, reading, e-mail, Drive file or contact. The contact expands, the e-mail is selected, the routine opens, the reading and Drive file are highlighted and the alert card is focused. Tasks from any day, including ones deferred months ahead, show up in the Planner group. Local sources are capped at five and a failing one stays quiet.

<img src="docs/prints/app/228-busca-global-fontes.png" alt="Global search with results from tasks, agenda, notes, routines, alerts and Gmail, each row opening its exact item" width="420">

<img src="docs/prints/app/234-busca-item-exato.png" alt="Contact card expanded after opening the exact contact from Ctrl+K" width="420">

Each note card's task or agenda link chip opens that exact item: task details (including completed tasks and tasks deferred to any day, which open in the Planner on their day with details expanded) or the agenda event card, instead of just switching tabs.

<img src="docs/prints/app/230-notas-vinculo-exato.png" alt="Task details opened from a note's link chip, with the linked task's schedule, repeat, priority and estimate visible" width="420">

A task deferred to another month opens on its Planner day from both the note link chip and `Ctrl+K`.

<img src="docs/prints/app/233-tarefa-qualquer-dia.png" alt="Task deferred to December 18 opened in the Planner from a note link, with its schedule, priority, estimate and subtasks expanded" width="420">

Stopping a repeat turns the task back into a plain one: it can be deferred to tomorrow, moved in the Planner and carried over with the rest of the day's pending tasks instead of failing as a recurring series.

<img src="docs/prints/app/231-series-adiar.png" alt="Task deferred to tomorrow after its repeat was stopped, with the undo toast" width="420">

Saving on one computer never erases what another computer wrote to the synced folder: the folder's vault is merged before the export, and a folder file that cannot be opened makes the save refuse instead of overwriting it, showing the reason in Settings → Synced folder.

<img src="docs/prints/app/236-sync-mesclar.png" alt="Tasks tab after saving on machine A: both Revisar contrato, saved by machine B in the synced folder, and Enviar relatório are listed" width="420">

## 🧩 16 more tabs, off until you want them

Turn each one on in **Settings → Tabs**. What each one needs and does is in [the tab guide](docs/abas.md).

<table>
<tr>
<td align="center" valign="top" width="25%"><img src="docs/prints/readme/planner.webp" alt="Planner tab: the week with tasks and events per day" width="200"><br><b>Planner</b><br><sub>the week, day by day</sub></td>
<td align="center" valign="top" width="25%"><img src="docs/prints/readme/gitlab.webp" alt="GitLab tab: the MR to start with, counters and requested reviews" width="200"><br><b>GitLab</b><br><sub>GitLab.com and self-hosted</sub></td>
<td align="center" valign="top" width="25%"><img src="docs/prints/app/102-gmail.png" alt="Gmail tab: unread count and messages with quick actions" width="200"><br><b>Gmail</b><br><sub>important mail, bulk actions</sub></td>
<td align="center" valign="top" width="25%"><img src="docs/prints/app/103-drive.png" alt="Drive tab: storage used, filters and recent files" width="200"><br><b>Drive</b><br><sub>finds files, never reads them</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="docs/prints/app/186-aba-google-tarefas.png" alt="Google Tasks tab: a list with due dates and notes" width="200"><br><b>Google Tasks</b><br><sub>your Google list on its own tab</sub></td>
<td align="center" valign="top"><img src="docs/prints/app/115-contatos.png" alt="Contacts tab: today's birthday, the next ones and the contact search" width="200"><br><b>Contacts</b><br><sub>search and birthdays</sub></td>
<td align="center" valign="top"><img src="docs/prints/app/190-agentes-contas.png" alt="Agents tab: agents at work and how much of each account's limit is used" width="200"><br><b>Agents</b><br><sub>usage limits and who waits for you</sub></td>
<td align="center" valign="top"><img src="docs/prints/app/132-dev-portas.png" alt="Dev tab: the processes holding each port, two of them exposed to the network" width="200"><br><b>Dev</b><br><sub>ports, Docker, Git, crontab, JSON, JWT</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="docs/prints/app/123-sistema-geral.png" alt="System tab: CPU, memory, disk and GPU gauges with memory at 90% flagged" width="200"><br><b>System</b><br><sub>CPU, GPU, memory, disk, battery</sub></td>
<td align="center" valign="top"><img src="docs/prints/readme/endpoints.webp" alt="Status API tab: your own endpoints with latency and uptime" width="200"><br><b>Status API</b><br><sub>public services and your endpoints</sub></td>
<td align="center" valign="top"><img src="docs/prints/readme/activity.webp" alt="Activity tab: time per category today and the coding goal" width="200"><br><b>Activity</b><br><sub>time per app, kept on this machine</sub></td>
<td align="center" valign="top"><img src="docs/prints/app/92-clima.png" alt="Weather tab: a rainy sky at 20 °C and the rain expected in the next two hours" width="200"><br><b>Weather</b><br><sub>rain in the next 2 hours, 7 days</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="docs/prints/readme/map.webp" alt="Map tab: live traffic around you, how slow it is and your trips" width="200"><br><b>Map</b><br><sub>live traffic and when to leave</sub></td>
<td align="center" valign="top"><img src="docs/prints/app/94-mercado.png" alt="Market tab: the dollar quote with its chart of the day" width="200"><br><b>Market</b><br><sub>currencies, indexes, crypto, wallet</sub></td>
<td align="center" valign="top"><img src="docs/prints/app/119-steam-jogue-agora.png" alt="Steam tab: the last game played with a Play button and the library below" width="200"><br><b>Steam</b><br><sub>library, patches, wishlist sales</sub></td>
<td align="center" valign="top"><img src="docs/prints/app/96-leituras.png" alt="Reads tab: feeds, filters and unread articles" width="200"><br><b>Reads</b><br><sub>RSS and Atom</sub></td>
</tr>
</table>

## 🪟 Outside the window

### Widgets by context

Loose windows, one per subject: your day, code, agents, computer, messages, weather, music, quick notes. Put each one
anywhere, on any monitor, above or behind the other windows, as a card or a pill. Named arrangements swap the whole set.

<img src="docs/prints/app/202-widgets-area-de-trabalho.png" alt="Seven Canto widgets spread over a desktop: day, code, computer, agents, quick notes, music and weather" width="720">

### Mini dashboard

A pill that shows what matters now and grows into the summary of the day. It steps through what is waiting: the next
meeting, the task in focus, a sign-in code from Gmail, an image you just copied, the music playing or an agent asking for
approval. Tori, the canary that lives in it, says what to do
now, turns a dropped text or link into a task or a note, reminds you to take a break, warns of rain over an appointment, and
faints when a main branch breaks. Each job has its own switch.

<table>
<tr>
<td align="center"><img src="docs/prints/app/176-pilula-reuniao.png" alt="Pill with the meeting about to start" width="230"><br><sub>next meeting</sub></td>
<td align="center"><img src="docs/prints/app/176-pilula-codigo.png" alt="Pill with a sign-in code, who sent it and a copy button" width="230"><br><sub>sign-in code</sub></td>
<td align="center"><img src="docs/prints/app/176-pilula-agente-espera.png" alt="Pill saying that an agent is waiting for an approval in a project" width="230"><br><sub>agent waiting</sub></td>
</tr>
<tr>
<td align="center"><img src="docs/prints/app/176-pilula-captura.png" alt="Pill with the thumbnail of a copied screenshot and an open button" width="230"><br><sub>copied image, ready to drag</sub></td>
<td align="center"><img src="docs/prints/app/176-pilula-musica.png" alt="Pill with the track playing and the pause and next buttons" width="230"><br><sub>music (Windows and Linux)</sub></td>
<td align="center"><img src="docs/prints/app/176-canario-humores.gif" alt="The twelve moods of the canary, animated: what to do now, something kept, a break, rain, a birthday, the end of the day, CI, services, PRs and focus time" width="230"><br><sub>the canary</sub></td>
</tr>
<tr>
<td align="center"><img src="docs/prints/app/214-tori-proxima-cartao.png" alt="Open pill where Tori suggests a task that fits before the next event, with buttons to focus, suggest another or complete" width="230"><br><sub>what to do now</sub></td>
<td align="center"><img src="docs/prints/app/214-tori-guardou.png" alt="Pill saying that a dropped text became a task, with its day and time and an undo button" width="230"><br><sub>dropped text becomes a task</sub></td>
<td align="center"><img src="docs/prints/app/214-tori-chuva-cartao.png" alt="Open pill where Tori warns that rain will catch an appointment with an address" width="230"><br><sub>rain over an appointment</sub></td>
</tr>
</table>

### Alerts that don't get in the way

Meetings, reminders, CI, reviews, mentions, services and birthdays share one queue. Each alert is a line in the corner;
hover it for the details and buttons. It can also be an icon on the screen edge, stay in the pill or open as a full card.
Pick a sound for each kind, or silence everything with **do not disturb**.

<img src="docs/prints/app/203-avisos-linha-detalhes.png" alt="Three alerts as lines in the corner, with the details of the one under the mouse open beside them" width="720">

A pull request opens with its description as GitHub shows it, tables, folds and diffs included, and its checks as chips
that open each job. One button enlarges it to almost the whole screen, with the conversation, commits, file diffs,
reviewers and labels too. The photo of whoever opened it goes on the left or right of the alert, or nowhere.

<img src="docs/prints/app/218-aviso-pr-ampliado.png" alt="Enlarged pull request alert: author, branches, tabs for the description, conversation, commits and files, and a side column with reviewers, labels and every check" width="720">

A meeting opens with who called it on top, photo included, then the agenda as written in Google, how the last one went
and everyone invited, one or hundreds, narrowed by answer. An invite says what already takes that time.

<img src="docs/prints/app/220-aviso-reuniao.png" alt="Meeting alert: countdown, title, organizer with photo and place on top, then the agenda, attachments, notes of the last meeting and the guests as chips with their answers" width="720">

Locking the vault takes every alert off the screen, empties the pending queue and today's history, clears the auto-close cards and removes the meeting title from the tray at once. A meeting that starts while locked still rings with just time, title, place and **Join Meet**, never its description, guests or attachments; other private alerts wait for the unlock, while public sources keep their full cards.

<img src="docs/prints/app/232-aviso-trancado.png" alt="Slim meeting alert while the vault is locked: countdown, time, title and the Join Meet button, with no description, organizer or guests" width="420">

<table>
<tr>
<td align="center"><img src="docs/prints/readme/alert-meeting.webp" alt="Meeting alert: organizer on top, agenda, guests with their answers, and the join Meet, snooze and note buttons" width="240"><br><sub>meeting, as a full card</sub></td>
<td align="center"><img src="docs/prints/app/192-aviso-aniversario.png" alt="Birthday alert with a button that opens WhatsApp with the greeting" width="240"><br><sub>birthday, with the greeting ready</sub></td>
<td align="center"><img src="docs/prints/app/205-avisos-borda.png" alt="Alerts as icons on the screen edge, one of them with its details open" width="240"><br><sub>icons on the edge</sub></td>
</tr>
</table>

### Quick windows

`Ctrl+Alt+H` picks something you copied, with a preview, from any app. `Ctrl+Alt+N` captures a task or a note.

<img src="docs/prints/app/177-copiados.png" alt="Quick clips window: copied items on the left and the chosen JSON indented on the right" width="560">

### And also

- **Coding agents**: connect several Claude Code, Codex, OpenCode, LiteLLM and Antigravity accounts and see limits and notices.
- **MCP server**: agents can read your tasks, agenda and PRs. Off by default, local only and behind a token; notes and
  every write have their own switches.
- **Profiles**: tabs, skin and do not disturb saved as *Work* or *Home*, switched by Wi-Fi network.
- **No password, if you prefer**: Canto opens right away and never locks. Anyone who uses the computer or copies its folder
  can read everything, and exporting a backup or syncing a folder needs a password first. Create one at any time.
- **Synced folder**: merges the encrypted vault between machines through Dropbox, OneDrive or Syncthing.
- **Any monitor**: from 800x600 to ultrawide, windows follow a change of resolution or an unplugged screen.
- **Updates itself**, only with packages signed by the project's key. The Windows installer is about 10 MB (Tauri, not
  Electron). [Measured numbers](docs/benchmark.md#footprint-medido).

<img src="docs/prints/211-criar-sem-senha.png" alt="First run, with the master password fields and the button to use Canto without a password" width="240"> <img src="docs/prints/212-remover-senha.png" alt="Security settings explaining what is given up before the password is removed" width="240"> <img src="docs/prints/213-cofre-sem-senha.png" alt="Security settings of a vault without a password, with the button to create one" width="240">

## 🎨 Seven skins

<table>
<tr>
<td align="center"><img src="docs/prints/readme/tasks.webp" alt="Default skin" width="116"><br><b>Default</b></td>
<td align="center"><img src="docs/prints/readme/skin-hueco-mundo.webp" alt="Hueco Mundo skin" width="116"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="docs/prints/readme/skin-dracula.webp" alt="Dracula skin" width="116"><br><b>Dracula</b></td>
<td align="center"><img src="docs/prints/readme/skin-glass.webp" alt="Glass skin" width="116"><br><b>Glass</b></td>
<td align="center"><img src="docs/prints/readme/skin-aurora.webp" alt="Aurora skin" width="116"><br><b>Aurora</b></td>
<td align="center"><img src="docs/prints/readme/skin-claro.webp" alt="Light skin" width="116"><br><b>Light</b></td>
<td align="center"><img src="docs/prints/readme/skin-grafite.webp" alt="Graphite skin" width="116"><br><b>Graphite</b></td>
</tr>
</table>

**Follow system** switches between light and dark. Tabs go on top, on the side or in a floating dock, in three densities.
Animations are short and stop when the system asks for less motion. Everything lives in **Settings**: six tabs, one search.

<img src="docs/prints/app/209-microanimacoes.gif" alt="Icons reacting to the pointer, a menu opening and fading, tabs entering from their side, the underline sliding and a task being checked" width="320"> <img src="docs/prints/app/195-ajustes-abas.png" alt="Settings on the first of its six tabs, with the skins and the interface size" width="280">

<sub>Screenshots come from the real interface, in Portuguese, with fictitious data.</sub>

## ⌨️ Shortcuts

| Keys | Action |
|---|---|
| `Ctrl+Alt+C` | show or hide the widget, from any app |
| `Ctrl+Alt+N` | quick capture of a task or a note |
| `Ctrl+Alt+H` | pick something you copied, with a preview beside it |
| `Ctrl+Alt+M` | join the next meeting |
| `Ctrl+K` | global search across tasks, agenda, notes, transcripts, clipboard, routines, reads, Gmail, Drive and contacts |
| `Ctrl+Shift+P` | command palette: every action by name |
| `Alt+1` to `Alt+9` | switch tabs |
| `Alt+L` / `Alt+P` | lock the vault / blur notes and clipboard |

On macOS the global ones use `Ctrl+Cmd`. Press `?` in the app for the rest, or see [all shortcuts](docs/atalhos.md).

## 🏗️ How it works

```mermaid
flowchart LR
  UI["React UI<br/>src/"] -->|"src/lib/ipc"| CMD["Tauri commands<br/>src-tauri/src"]
  CMD --> VAULT[("vault.json<br/>AES-256-GCM")]
  CMD -->|HTTPS| NET["Google, GitHub, GitLab<br/>and public feeds"]
  BG["background.rs<br/>reminders, meetings, CI"] --> VAULT
  BG --> NET
  BG -.->|"canto:// events"| UI
```

Rust owns what must survive a closed window: the vault, tokens, network, timers and alerts. React only draws and asks.

## 🔒 Security at a glance

| Layer | Protection |
|---|---|
| Vault | Argon2id (19 MiB, t=2) → AES-256-GCM, a fresh nonce on every write, atomic write with `fsync` |
| Key | RAM only, zeroed on lock; auto-lock after 15 idle minutes by default. Without a password, a random one stays in a plain file next to the vault |
| Network | only the Rust process uses it; the webview has no remote origin (CSP) and never sees tokens |
| Accounts | optional; tokens are encrypted with the vault key, and Google sign-in uses OAuth with PKCE |
| Updates | a package not signed by the project's key is discarded before it runs |

Threat model, Google scopes and files on disk: [Security and data](docs/seguranca.md). Found a flaw? [SECURITY.md](SECURITY.md).

## ⚠️ Known limitations

- **Installers are not code-signed or notarized**, and the winget and Homebrew manifests in
  [`packaging/`](docs/readmes/packaging/README.md) are not published yet.
- **Backups leave out** the clipboard history, note images and GitHub/GitLab tokens. They stay on the machine.
- **Phones:** the code also builds for Android and iOS, but no mobile installer is published. See [Mobile](docs/mobile.md).
- **Platform gaps:** no Activity tab data on Wayland, and biometric unlock only on Windows in the published builds.
- **Google** needs an OAuth client: builds without one embedded ask for your own. See [Integrations](docs/integracoes.md).

## 📚 Documentation

| Document (in Portuguese) | What's in it |
|---|---|
| ⬇️ [Installation](docs/instalacao.md) | each system, first run, updates and uninstalling |
| 🗂️ [Tabs](docs/abas.md) | what each of the 25 tabs does and needs |
| 📖 [User guide](docs/uso.md) | tasks, alerts, reports, window, accessibility and start with the system |
| ⚙️ [Settings](docs/ajustes.md) | every section of the Settings tab |
| ⌨️ [Shortcuts](docs/atalhos.md) | global, in-app and per tab |
| 🔌 [Integrations](docs/integracoes.md) | Google, GitHub, GitLab and the MCP server |
| 🛡️ [Security and data](docs/seguranca.md) | threat model, `.canto` backup, merge, files on disk |
| 📱 [Mobile](docs/mobile.md) | the Android and iOS builds and what they leave out |
| 💬 [FAQ](docs/faq.md) | common questions and fixes |
| 📊 [Benchmark](docs/benchmark.md) | measured footprint, volume tests and a survey of similar tools |
| 📝 [CHANGELOG](CHANGELOG.md) | what changed in each version |

## 🛠️ Development

Needs [Bun](https://bun.sh) 1.2+, Rust 1.85+ and the [Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/).

```bash
bun install --frozen-lockfile    # dependencies
bun run tauri dev                # app with hot reload
bun run lint && bun test         # types and UI tests
bun run e2e                      # real UI in Chromium over a mocked backend
bun run build                    # frontend bundle, needed before cargo commands
bun run tauri build              # installer for the current platform
```

Pull requests are welcome: read [how to contribute](CONTRIBUTING.md), [how a merge becomes a
release](CONTRIBUTING.md#publicar-uma-versão) and the [agent guide](AGENTS.md), which maps the code.

## 🌐 Languages

Canto has **42 interface languages**, each with its own README, and right-to-left text for Arabic, Hebrew and Persian. It
follows the system language until you pick one in **Settings → Language**. Portuguese and English are the original texts;
the other 40 are machine translations without native review. Details in [Language catalogs](docs/languages.md).

## 📄 License

[MIT](LICENSE) © Antonio Carlos

<div align="center"><sub>Made with 🦀 Rust, ⚛️ React and ☕ for those who live between meetings.</sub></div>
