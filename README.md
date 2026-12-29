<div align="center">

<img src="docs/prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and a meeting alert in widget windows." width="100%">

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases/latest)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](src-tauri)

**[Install](#%EF%B8%8F-install)** · **[Features](#-features)** · **[Skins](#-seven-skins)** · **[Security](#-security-at-a-glance)** · **[Documentation](#-documentation)**

<sub>**English** · [Português](docs/readmes/README.pt-BR.md) · [Español](docs/readmes/README.es.md) · [Français](docs/readmes/README.fr.md) · [Italiano](docs/readmes/README.it.md) · [日本語](docs/readmes/README.ja.md) · [中文](docs/readmes/README.zh.md) · [Deutsch](docs/readmes/README.de.md) · [Русский](docs/readmes/README.ru.md) · [Türkçe](docs/readmes/README.tr.md) · [हिन्दी](docs/readmes/README.hi.md) · [العربية](docs/readmes/README.ar.md) · [עברית](docs/readmes/README.he.md) · [فارسی](docs/readmes/README.fa.md) · [한국어](docs/readmes/README.ko.md) · [Nederlands](docs/readmes/README.nl.md) · [Polski](docs/readmes/README.pl.md) · [Українська](docs/readmes/README.uk.md) · [Čeština](docs/readmes/README.cs.md) · [Slovenčina](docs/readmes/README.sk.md) · [Română](docs/readmes/README.ro.md) · [Magyar](docs/readmes/README.hu.md) · [Svenska](docs/readmes/README.sv.md) · [Dansk](docs/readmes/README.da.md) · [Norsk bokmål](docs/readmes/README.nb.md) · [Suomi](docs/readmes/README.fi.md) · [Ελληνικά](docs/readmes/README.el.md) · [Български](docs/readmes/README.bg.md) · [Hrvatski](docs/readmes/README.hr.md) · [Српски](docs/readmes/README.sr.md) · [Slovenščina](docs/readmes/README.sl.md) · [Lietuvių](docs/readmes/README.lt.md) · [Latviešu](docs/readmes/README.lv.md) · [Eesti](docs/readmes/README.et.md) · [Bahasa Indonesia](docs/readmes/README.id.md) · [Bahasa Melayu](docs/readmes/README.ms.md) · [Tiếng Việt](docs/readmes/README.vi.md) · [ไทย](docs/readmes/README.th.md) · [বাংলা](docs/readmes/README.bn.md) · [தமிழ்](docs/readmes/README.ta.md) · [Kiswahili](docs/readmes/README.sw.md) · [Català](docs/readmes/README.ca.md)</sub>

<img src="docs/prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>

> **Tasks with reminders, notes, clipboard history, your agenda with meeting alerts and your GitHub PRs, in one small
> window pinned to the corner of the screen.** `Ctrl+Alt+C` shows it and hides it. Everything stays encrypted on your
> machine, with no account and no server.

## ✨ Why Canto

<table>
<tr>
<td width="44%" align="center"><img src="docs/prints/readme/tour.gif" alt="Tour through the Tasks, Agenda, Notes, Clipboard, GitHub, Status API and AI models tabs, then the skins" width="300"></td>
<td>

If you live between meetings, PRs and small pending items, you end up with five apps open. Canto puts them in one place.

🔒 **Encrypted by default.** Argon2id + AES-256-GCM behind a master password. The key only exists in RAM.

🏠 **Your data stays with you.** No telemetry, no server, no account. A backup is a single encrypted `.canto` file.

⏰ **You don't miss it.** One minute before a meeting, and at reminder time, the widget pops up, plays a sound and sends
a notification you can snooze.

🪶 **Light.** Tauri v2 (Rust and the system webview) instead of Electron: the Windows installer of v0.145.0 is 9.7 MB.
[Measured numbers](docs/benchmark.md#footprint-medido).

🔄 **Updates itself.** From inside the app, and only with packages signed by the project's own key.

</td>
</tr>
</table>

## ⬇️ Install

Download the file for your system from the **[latest release](https://github.com/juninmd/canto-widget/releases/latest)**:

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
> The installers aren't code-signed yet, so the system warns on first launch. On Windows, choose
> **More info → Run anyway**. On macOS, if it says Canto "is damaged", that is the download quarantine flag: drag Canto
> to Applications and run `xattr -cr /Applications/Canto.app` once. More in [the install guide](docs/instalacao.md).

### First five minutes

1. Create the **master password**. There is no recovery: lose the password, lose the data. Or choose **Use without a password**: Canto opens right away and never locks, and anyone who uses the computer sees everything.
2. Type `Daily at 9:30am !high` in **Tasks**. The reminder and the priority are already set; a line right below the field previews the day, time and priority Canto understood before you press Enter.
3. Press `Ctrl+Alt+C` (`Ctrl+Cmd+C` on macOS) to hide the widget, and again to bring it back.
4. Open **Settings** to connect Google, GitHub or GitLab (all optional) and to turn on more tabs.

## 🧰 Features

<table>
<tr>
<td width="36%"><img src="docs/prints/readme/tasks.webp" alt="Tasks tab: the next task with its focus timer, the day's progress and a pending task with priority, time and PR link"><br><img src="docs/prints/app/198-tarefas-busca-global.png" alt="Tasks tab with the query carried from the global search in the search field, filtering the day's tasks"><br><img src="docs/prints/app/200-captura-previa.png" alt="Tasks quick-add showing will create: sáb., 10/10 · 14:30 · alta" width="280"><br><img src="docs/prints/app/203-tarefas-por-que-combinou.png" alt="Tasks search with relat highlighted and subtarefa:/contexto: reason lines explaining which subtask or context matched"></td>
<td>

### ✅ Tasks that remind you

Write the time in the title and the reminder is set. Repeat a task every day, on weekdays, weekly or monthly, split it
into subtasks, or paste a list and get one task per line. A **focus timer** counts against your estimate under every tab.
**Defer** one task, or the whole day, with undo. A task can also wait for an app to open or a Wi-Fi network to be
joined. `Ctrl+Alt+N` captures one from anywhere. Starting from `Ctrl+K` global search, the query carries into the Tasks
search field. Inside `Ctrl+K`, matches are highlighted and `Enter` opens the first result.

<img src="docs/prints/app/201-busca-global-enter.png" alt="Global search with relat highlighted in every result and a keyboard hint at the bottom" width="280">

Tasks with no time wait in the Agenda's **no time** tray showing the exact `HH:MM` one tap will book, and **schedule all**
books every one into the next free slots.

<img src="docs/prints/app/199-agenda-sem-horario.png" alt="Agenda tray with two unscheduled tasks showing 11:15 and 11:45 and a schedule all button" width="280">

</td>
</tr>
<tr>
<td>

### 📅 Meeting starting? It tells you

Google Calendar events with a pop-up one minute before, whatever tab you're on. **Join Meet** from the alert, the tray or
`Ctrl+Alt+M`. The Agenda shows your next free slot, flags conflicts, answers invites and lists guests, attachments and
Gemini notes. The **Meetings** view searches transcripts from a local folder.

</td>
<td width="36%"><img src="docs/prints/readme/alert-meeting.webp" alt="Meeting alert: agenda, organizer, guests with their answers, and the join Meet and snooze buttons"></td>
</tr>
<tr>
<td><img src="docs/prints/readme/github.webp" alt="GitHub tab: the PR to start with, five counters and review requests as cards with their CI state"></td>
<td>

### 🐙 Your PRs, sorted by who is waiting

Reviews requested from you, your own PRs and issues, each with its **CI state**. A *start here* card points at the PR that
is stuck. Open a PR over the whole window to read the conversation, the diff and the pipeline, then approve, comment or
merge. The **GitLab** tab does the same for GitLab.com and self-hosted instances.

</td>
</tr>
<tr>
<td>

### 🗒️ Notes and clipboard, both searchable

Notes are cards with `#tags`, a WYSIWYG editor and markdown underneath, with images and checklists. The **clipboard
history** is encrypted, recognizes links, colors, JSON and code, and copies an item back rewritten (formatted JSON, one
line, upper or lower case). Copied images and screenshots show up with a thumbnail, sealed like the text. On Windows it skips what password managers mark as sensitive.
`Ctrl+Alt+H` opens it from any app in a small window with a preview: arrows choose, `Enter` copies.

</td>
<td width="36%"><img src="docs/prints/readme/clipboard.webp" alt="Clipboard tab: filters by type, a pinned link, a color and a JSON snippet"><br><img src="docs/prints/app/177-copiados.png" alt="Quick clips window: copied items on the left and the chosen JSON indented on the right"><br><img src="docs/prints/app/180-copiados-imagem-janela.png" alt="Quick clips window with a copied screenshot chosen: its thumbnail in the list and larger in the preview"></td>
</tr>
<tr>
<td><img src="docs/prints/readme/routines.webp" alt="Routines tab: a routine as a track of steps, two done, a webhook that answered HTTP 503 and one step by hand, with four weeks of history"></td>
<td>

### 🔁 Routines that open what you need

Group the steps you repeat and run them with one click, or alone at their time. A step can **open a page**, **open a
program**, **call a webhook** or just be ticked by hand, and each one shows how it went. Running alone needs Canto open
and unlocked; a missed time **never runs late**, the tab tells you instead. What a step opens is sealed on this computer.

</td>
</tr>
</table>

### And 16 more tabs, off until you want them

Turn each one on in **Settings → Visible tabs**.

| | Tab | What you get |
|---|---|---|
| 🗓️ | **Planner** | the week ahead with tasks and events per day; move a task to another day |
| ☑️ | **Google Tasks** | your Google list on its own tab; while the tab is off, it sits inside Tasks |
| 📬 | **Gmail**, **Drive**, **Contacts** | important mail with bulk actions, files by name, birthdays; Drive contents are never read |
| 🌤️ | **Weather** | an animated sky, rain in the next 2 hours and seven days, with no key |
| 🗺️ | **Map** | live traffic, your trips and the best time to leave, with your own free TomTom key |
| 📈 | **Market** | 24 quotes of currencies, indexes and crypto, plus a private wallet |
| 🖥️ | **System** | CPU, GPU, memory, disk, network and battery, with optional alerts |
| 🧑‍💻 | **Dev** | who holds each port, Docker containers, Git worktrees, crontab, and JSON, JWT and regex tools |
| 🧩 | **Agents** | which coding-agent CLIs are installed, with their latest releases, plus the usage and notices of your accounts |
| 📡 | **Status API** | public services by severity, and your own endpoints with latency and certificate days |
| 🎮 | **Steam** | your library with a Play button, patch notes, and wishlist sales and target prices |
| 📰 | **Reads**, **GitLab**, **Activity** | an RSS/Atom reader, merge requests, and time per app (kept on this machine) |

**AI models** is on from the start: LLMs ranked by the Artificial Analysis Intelligence Index, compared side by side.
What each tab needs and does is in [the tab guide](docs/abas.md).

<table>
<tr>
<td align="center"><img src="docs/prints/app/92-clima.png" alt="Weather tab: a rainy sky at 20 °C and the rain expected in the next two hours" width="200"><br><b>Weather</b></td>
<td align="center"><img src="docs/prints/app/123-sistema-geral.png" alt="System tab: CPU, memory, disk and GPU gauges with memory at 90% flagged" width="200"><br><b>System</b></td>
<td align="center"><img src="docs/prints/app/132-dev-portas.png" alt="Dev tab: the processes holding each port, two of them exposed to the network" width="200"><br><b>Dev</b></td>
<td align="center"><img src="docs/prints/app/119-steam-jogue-agora.png" alt="Steam tab: the last game played with a Play button and the library below" width="200"><br><b>Steam</b></td>
</tr>
</table>

### Around the tabs

- **Home summary.** The numbers at the top of the day's summary jump to their block and open it first if it was folded;
  meetings count unanswered invites and code counts failing CI too. Clicking a number never lands on an empty header,
  and folded blocks keep their remembered state between sessions.

  <img src="docs/prints/app/202-resumo-atalhos-blocos.png" alt="Home summary with the tasks stat opened, revealing the task list, and the agenda and code counts including the invite and failing CI" width="280">

- **One queue for alerts.** Meetings, reminders, CI, reviews and mentions share one pop-up, with one card per PR. **Do not
  disturb** silences everything for a while.
- **Quiet by default.** An alert is one small line in the corner; hover it and the details open beside it, with every
  button. In Settings it can also shrink to an icon on the screen edge, live in the mini dashboard or stay the full card,
  and you choose what arrives already open: nothing, meetings only (the default) or meetings and severe failures.

  <img src="docs/prints/app/203-avisos-linha-detalhes.png" alt="Three alerts as lines in the corner, with the details of the one under the mouse open beside them" width="560">

  <img src="docs/prints/app/205-avisos-borda.png" alt="Alerts as icons on the screen edge, one of them with its details open" width="330"> <img src="docs/prints/app/206-avisos-pilula.png" alt="Mini dashboard open on the list of alerts, with the details of one of them" width="500">

- **A sound for each kind.** Keep the beep, pick one of six soft sounds, use an audio file of your own or none at all.
  Meetings, task reminders and severe failures can each ring differently, and the volume is yours to set.

  <img src="docs/prints/app/208-ajustes-som-avisos.png" alt="Alert sound settings: a sound for all alerts, meetings, task reminders and severe failures, the volume and an added sound file" width="280">

- **Birthdays.** Whoever in your Google Contacts has a birthday today rings in the morning, with a WhatsApp greeting ready
  to send, and tomorrow's ring at the end of the day.

  <img src="docs/prints/app/192-aviso-aniversario.png" alt="Birthday alert: two people with a birthday today, one of them with a button that opens WhatsApp with the greeting" width="280">

- **Mini dashboard.** An optional pill, on a screen edge or wherever you drop it, that shows one thing at a time (the meeting about to start, the task in focus, or the clock) and grows into a summary of the day. Or keep up to 15 items in a row. When more than one thing is waiting, a `1/3 ›` chip steps through them (code, image, meeting, agent, focus, music) with each one's action, without opening the summary.
  Optionally, a sign-in code that just arrived in Gmail shows there, ready to copy.

  <img src="docs/prints/app/176-pilula-codigo.png" alt="Mini dashboard pill with a sign-in code, who sent it and a copy button" width="237">
  <img src="docs/prints/app/197-pilula-fila.png" alt="Mini dashboard pill with a sign-in code, a copy button and a 1/3 queue chip" width="280">

  An image you just copied shows there too: drag the thumbnail into a chat or an e-mail.

  <img src="docs/prints/app/176-pilula-captura.png" alt="Mini dashboard pill with the thumbnail of a copied screenshot and an open button" width="237">

  And with nothing more urgent, the track playing in another program (Windows and Linux), to pause or skip from there.

  <img src="docs/prints/app/176-pilula-musica.png" alt="Mini dashboard pill with the track playing and the pause and next buttons" width="280">

  And a canary lives on it: it sings when the CI passes, faints when a main branch breaks, puts a helmet on when a service is down, pecks at your PRs nobody reviews and sleeps while you focus.

  <img src="docs/prints/app/176-pilula-canario-main.png" alt="Mini dashboard pill with a pixel art canary fainted because a main branch broke" width="237">

  <img src="docs/prints/app/176-canario-humores.gif" alt="The six moods of the canary, animated: all calm, CI passed, main broke, service down, PR unreviewed and focus time" width="382">

- **Widgets by context.** Loose windows, one per subject (your day, code, agents, computer, local dev, messages, weather and
  market, music, quick notes, or a blank one), as many as you like. Put each one anywhere on any monitor, above the other
  windows or behind them, as a card or as a pill that opens on hover. Named arrangements swap the whole set at once.

  <img src="docs/prints/app/202-widgets-area-de-trabalho.png" alt="Seven Canto widgets spread over a desktop: day, code, computer, agents, quick notes, music and weather" width="640">

- **At home on any monitor.** From an old 800x600 screen to an ultrawide, windows shrink to fit, follow a change of
  resolution or an unplugged monitor, and take your own size and place back when the screen returns.

  <img src="docs/prints/app/210-troca-de-resolucao.gif" alt="The same change of monitor resolution before and after: the window used to stay off screen, now it follows the screen" width="640">

- **Coding agents on the pill.** Add your Claude Code, Codex, OpenCode, LiteLLM and Antigravity accounts, as many of each
  as you have. The pill says when one is waiting for you or has finished, and shows how much of the limit is gone.

  <img src="docs/prints/app/176-pilula-agente-espera.png" alt="Mini dashboard pill saying that an agent is waiting for an approval in a project" width="280">

  <img src="docs/prints/app/190-agentes-contas.png" alt="Agents tab with five accounts, the usage of each and the agents at work" width="280">

- **Other calendars.** Paste an `.ics` address (a shift roster, holidays, Outlook, iCloud) and its events join the Agenda
  and its alerts, read only, with or without a Google account.

  <img src="docs/prints/app/188-ajustes-outros-calendarios.png" alt="Settings with two other calendars, a switch for each and the field for a new address" width="280">

- **Settings in six tabs.** Look, tabs, alerts, app, accounts and vault, with one search across all of them.

  <img src="docs/prints/app/195-ajustes-abas.png" alt="Settings on the first of its six tabs, with the skins and the interface size" width="280"> <img src="docs/prints/app/196-ajustes-avisos-foco.png" alt="Alerts tab of the Settings, on the Focus page, with do not disturb and focus mode" width="280">

- **No password, if you prefer.** Canto opens right away and never locks. Anyone who uses the computer or copies Canto's
  folder can then read everything, and exporting a backup or syncing a folder asks for a password first. You can create
  one at any time.

  <img src="docs/prints/211-criar-sem-senha.png" alt="First run, with the master password fields and the button to use Canto without a password" width="280"> <img src="docs/prints/212-remover-senha.png" alt="Security settings explaining what is given up before the password is removed" width="280"> <img src="docs/prints/213-cofre-sem-senha.png" alt="Security settings of a vault without a password, with the button to create one" width="280">

- **MCP server for coding agents.** Off by default, on `127.0.0.1` only and behind a token. Claude Code, Codex, Cursor and
  others can read your tasks, agenda and PRs. Notes, running your routines and every write have their own switches.
- **Profiles.** Save tabs, skin and do-not-disturb as *Work* or *Home* and switch when you join a Wi-Fi network.
- **Synced folder.** Point Canto at Dropbox, OneDrive or Syncthing and it merges the encrypted vault between machines.

## 🎨 Seven skins

<table>
<tr>
<td align="center"><img src="docs/prints/readme/tasks.webp" alt="Default skin" width="116"><br><b>Default</b></td>
<td align="center"><img src="docs/prints/readme/skin-hueco-mundo.webp" alt="Hueco Mundo skin" width="116"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="docs/prints/readme/skin-dracula.webp" alt="Dracula skin" width="116"><br><b>Dracula</b></td>
<td align="center"><img src="docs/prints/readme/skin-glass.webp" alt="Glass skin" width="116"><br><b>Glass</b></td>
<td align="center"><img src="docs/prints/readme/skin-glass-light.webp" alt="Glass skin on a light system, over a blue wallpaper" width="116"><br><b>Glass, light</b></td>
<td align="center"><img src="docs/prints/readme/skin-aurora.webp" alt="Aurora skin" width="116"><br><b>Aurora</b></td>
<td align="center"><img src="docs/prints/readme/skin-claro.webp" alt="Light skin" width="116"><br><b>Light</b></td>
<td align="center"><img src="docs/prints/readme/skin-grafite.webp" alt="Graphite skin" width="116"><br><b>Graphite</b></td>
</tr>
</table>

**Follow system** switches between light and dark with the OS. The tab bar can sit on top, on the side or in a floating
dock, and the interface has three densities.

Small movements answer what you do: icons react to the pointer, a tab enters from its side with its rows behind it, the
underline slides to the new choice, counts roll, check marks draw themselves, and menus open with a light spring and
fade when closed. All of them end within about half a second, and they are off when the system asks for less motion.

<img src="docs/prints/app/209-microanimacoes.gif" alt="Icons reacting to the pointer, a menu opening and fading, tabs entering from their side, the underline sliding and a task being checked" width="382">
<img src="docs/prints/app/178-menu-mola.png" alt="Four instants of a menu opening: it grows from its button, goes a little past its size and settles" width="640">

<sub>Screenshots come from the real interface, in Portuguese, with fictitious data.</sub>

## ⌨️ Shortcuts

| Keys | Action |
|---|---|
| `Ctrl+Alt+C` | show or hide the widget, from any app |
| `Ctrl+Alt+N` | quick capture of a task or a note |
| `Ctrl+Alt+H` | pick something you copied, with a preview beside it |
| `Ctrl+Alt+M` | join the next meeting |
| `Ctrl+K` | search tasks, notes, agenda, transcripts and clipboard |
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
| 🗂️ [Tabs](docs/abas.md) | what each of the 23 tabs does and needs |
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
