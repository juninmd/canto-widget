<div align="center">

<img src="docs/prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](src-tauri)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=white&labelColor=0f172a)](src)

**[Features](#-features)** · **[Skins](#-seven-skins)** · **[Install](#%EF%B8%8F-install)** · **[Security](#-security-at-a-glance)** · **[Documentation](#-documentation)**

<sub>**English** · [Português](docs/readmes/README.pt-BR.md) · [Español](docs/readmes/README.es.md) · [Français](docs/readmes/README.fr.md) · [Italiano](docs/readmes/README.it.md) · [日本語](docs/readmes/README.ja.md) · [中文](docs/readmes/README.zh.md) · [Deutsch](docs/readmes/README.de.md) · [Русский](docs/readmes/README.ru.md) · [Türkçe](docs/readmes/README.tr.md) · [हिन्दी](docs/readmes/README.hi.md) · [العربية](docs/readmes/README.ar.md) · [עברית](docs/readmes/README.he.md) · [فارسی](docs/readmes/README.fa.md) · [한국어](docs/readmes/README.ko.md) · [Nederlands](docs/readmes/README.nl.md) · [Polski](docs/readmes/README.pl.md) · [Українська](docs/readmes/README.uk.md) · [Čeština](docs/readmes/README.cs.md) · [Slovenčina](docs/readmes/README.sk.md) · [Română](docs/readmes/README.ro.md) · [Magyar](docs/readmes/README.hu.md) · [Svenska](docs/readmes/README.sv.md) · [Dansk](docs/readmes/README.da.md) · [Norsk bokmål](docs/readmes/README.nb.md) · [Suomi](docs/readmes/README.fi.md) · [Ελληνικά](docs/readmes/README.el.md) · [Български](docs/readmes/README.bg.md) · [Hrvatski](docs/readmes/README.hr.md) · [Српски](docs/readmes/README.sr.md) · [Slovenščina](docs/readmes/README.sl.md) · [Lietuvių](docs/readmes/README.lt.md) · [Latviešu](docs/readmes/README.lv.md) · [Eesti](docs/readmes/README.et.md) · [Bahasa Indonesia](docs/readmes/README.id.md) · [Bahasa Melayu](docs/readmes/README.ms.md) · [Tiếng Việt](docs/readmes/README.vi.md) · [ไทย](docs/readmes/README.th.md) · [বাংলা](docs/readmes/README.bn.md) · [தமிழ்](docs/readmes/README.ta.md) · [Kiswahili](docs/readmes/README.sw.md) · [Català](docs/readmes/README.ca.md)</sub>

</div>

<div align="center">

<img src="docs/prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Tasks with reminders, notes, clipboard history, an agenda with meeting alerts, transcripts and your GitHub PRs
> in a small window pinned to the corner of the screen.** Pops up with `Ctrl+Alt+C`, hides when you don't need
> it and keeps everything encrypted on your machine, with no account and no server.

## 🌐 Languages

Canto offers **42 interface languages**, each with its own README. Choose yours in **Settings → Language**;
the searchable picker uses native language names, and automatic mode follows your primary system language.
Arabic, Hebrew and Persian use right-to-left text. Additional language catalogs load on demand.

The 40 new interface catalogs and 31 new README translations are machine translations and have not been
reviewed by native speakers. Portuguese and English remain the original interface catalogs. Tray labels and
notification headings follow the selected language; some integration alert details fall back to English,
as do the errors the backend returns, in any of the 42 languages. Task title syntax keeps the existing Portuguese and English keywords.

![Searchable language picker](docs/prints/languages-picker.png)
![Arabic interface with right-to-left text](docs/prints/languages-ar.png)

## ✨ Why Canto

<table>
<tr>
<td width="44%" align="center"><img src="docs/prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

If you live between meetings, PRs and small pending items, you end up with five apps open. Canto puts it all in
one place.

🔒 **Encrypted by default.** Argon2id + AES-256-GCM with a master password; the key only ever exists in RAM.
Windows Hello optional.

🏠 **Your data stays with you.** Zero telemetry, zero server, no account required. Backup is a single encrypted
`.canto` file.

⏰ **You won't miss it.** 1 minute before a meeting and at reminder time, the widget pops up, plays a sound and
sends a notification, with **snooze 10 min**.

🪶 **Light.** Tauri v2 (Rust + the system webview) instead of Electron: a 3.5 MB installer.
[Measured numbers](docs/benchmark.md#footprint-medido).

🔄 **Always up to date.** Updates from within the app and only installs what's signed by the project's own key.

</td>
</tr>
</table>

## 🧰 Features

<table>
<tr>
<td width="36%"><img src="docs/prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Tasks that remind you

A daily checklist with time and recurrence (every day, weekdays or weekly). Type **`Daily at 9:30am`** and the
reminder is already set; add **`!high`** (or `!alta`, `!média`, `!baixa`) for the priority, or click the dot on the row to cycle it. **Paste a list** (one item per line, with or without `-`, `[ ]` or `1.`) into the empty field and each line becomes its own task. Long titles wrap instead of being cut off. **Focus timer** on any task: give it an estimate, press ▶ and a bar pinned under every tab counts the time against it (red once you go over); the time is saved to the vault every minute. **Defer** a task to tomorrow, in a week or any date right from its details, or move the whole day's open tasks to tomorrow from the list menu, with undo. **Day summary** ready to paste (tasks, focused time, meetings with total time, PRs/MRs opened, merged, reviewed and closed without merging), a **weekly and monthly report** in markdown, and **pull over pending items** from yesterday. **Context reminders**: instead of a time, a task can wait for an app to come to the front or for a Wi-Fi network to be joined ("when I open Slack", "when I get to the office"); it rings once a day and nothing is checked while no open task has one. **Quick capture** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` on macOS) jots a task or a note from any app, without opening the widget.

</td>
</tr>
<tr>
<td><img src="docs/prints/readme/routines.webp" alt="Routines tab: a routine as a track of steps, two done, a webhook that answered HTTP 503 and one step by hand, with four weeks of history"></td>
<td>

### 🔁 Routines that do things

Group the steps you repeat and run them with one click, or let them run at their time. A step can **open a page**,
**open a program**, **call a webhook** (method, body and a secret header) or just be ticked by hand. Each one shows how it
went; what failed stays open and can run again alone. Routines are regular recurring tasks underneath, so they show up in
Tasks, ring the usual reminder and keep a four-week history with streaks. Running alone needs Canto open and unlocked, and
a missed time **never runs late**: the tab tells you instead. What a step opens is sealed on this computer only (not
synced, not in backups), programs only come from the system's file dialog, Canto never uses a shell to open them, and a webhook's
address and secret are write-only.

</td>
</tr>
<tr>
<td><img src="docs/prints/app/planner.png" alt="Planner tab: seven-day strip with task counts and pending badges, agenda-event markers, quick capture and the selected day's events and task list"></td>
<td>

### 🗓️ Plan the week, not just today

**Planner** (hidden by default) lays out seven days with each day's task count, pending badges and a marker for days
with calendar events. Move between weeks or jump back to today, pick a day and see its agenda events and reorderable
task list with the same row actions as Tasks. **Quick capture** adds straight to the selected day (no date token
needed), each task can be **moved to another day** (recurring series stay put with a clear message), and **copy
summary** puts the day's tasks and meetings on the clipboard. One IPC call loads the week (up to 31 days).

</td>
</tr>
<tr>
<td>

### 📅 Meeting starting? It tells you.

Join the next meeting with `Ctrl+Alt+M` (`Ctrl+Cmd+M` on macOS). If registration fails, Canto tries
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` on macOS); the tray menu remains available if both are unavailable.

Right-click the tray icon and today's remaining events sit at the top of the menu (time, title, "Meet" when there is a
link); click one to join its Meet, or to open it in Google Calendar when it has none.

<img src="docs/prints/app/menu-tray-agenda-hoje.png" alt="Tray menu: today's events on top, then show/hide, mini mode and quit (illustration, fictitious data)" width="300">

Today's events come from Google Calendar (read-only). One minute before, the widget jumps onto the screen with
**join Meet**, plays a sound and sends a system notification, whichever tab you're on or even if it's hidden.
Each card shows a badge with your answer (accepted, maybe, declined, awaiting). Click the event to see who organized
it, the agenda, every guest with an initials avatar and their answer, and attachments, like Gemini's notes.
The top line tells you the **next free slot** of at least 15 minutes (declined invites and all-day events don't
count), and events that overlap get a **conflict** badge naming the other event. The **Today** view leads with the meeting in progress (time left, join button, clash warning) or the next one, then **the day in one line** (meetings, tasks and free time across the working hours, with meeting time, free time and conflicts counted) and one timeline where meetings, tasks with a time and the free gaps are rows of their own: a gap offers to fit an untimed task, and what is already over folds away.

</td>
<td width="36%"><img src="docs/prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="docs/prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Notes as cards

Searchable cards with `#tags`, pin to top, one-click tag filter and **duplicate** (a copy with the same body, tags and link, titled "… (copy)"); each card shows the start of the note **rendered** (titles, checklists, code, links), not raw markdown. A **WYSIWYG editor** with a compact
formatting bar (bold, italic, code, heading, lists, checklists you tick right in the text, code blocks with syntax
highlighting, links, images) and markdown shortcuts as you type (`# `, `- `, `[ ] `, ` ``` `); an **MD** toggle
shows the raw markdown, which is still how notes are stored, searched, synced and exported. Links open with
`Ctrl`+click, http(s) only. Paste, drop or attach images (PNG, JPEG, GIF, WebP up to 2 MB), each sealed in its own
encrypted file, shown inside the note and as thumbnails on the card; they stay on this machine, outside `.canto`
backups. Handles thousands of notes: the list is paged and search covers all of them.

</td>
</tr>
<tr>
<td>

### 📋 Clipboard that never forgets (or leaks)

Encrypted history with search and pin; recognizes links, colors and code. Hover an item to **copy it rewritten**:
JSON formatted or compact, text on one line, UPPERCASE or lowercase (the history entry stays as it was). A giant copy (a 100 MB log) doesn't
freeze anything: it keeps the start and warns you. On Windows, it skips whatever password managers mark as
sensitive.

</td>
<td><img src="docs/prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="docs/prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 Your GitHub at a glance

**Review requested from me**, assigned to me, PRs and issues I opened, with a PR or issue icon and who opened
it. A **start here** card points at your own PR that cannot move on or the oldest review you owe, and a **List / Grid** switch turns the rows into cards with the start of the description and the labels. Drafts, PRs **waiting for your review** and PRs **stalled** for a week stand out (a red edge, and a ring on the icon that follows CI and conflicts), and each PR carries a small
**CI badge** (passed, failed, running or no CI) from its head commit's checks. A **PRs from other people** section
lists the PRs someone else opened in your repositories — even the ones nobody asked you to review — and a new one
rings a pop-up and an OS notification (on by default, with its switch in Settings). When someone **requests your
review**, an OS notification tells you too. Filter by text, `repo:` or `label:`, PRs only or issues only, sort by update, creation or comments, and
scroll with **show more**. Switch to the **Comments** view to see a **Commenters catalog** grid of everyone who commented on your PRs (avatars, human vs bot badges, comment counts, search, bot filter, progressive pagination) and their comments. **Quick actions**: hover a PR or MR row and the **⋯** button opens it in the browser, merges it (asks first, follows the merge queue when the repository uses one), turns it into a draft or ready, or closes it (asks first), without opening the PR. Also supports **GitLab.com and self-hosted GitLab**, with a 5-minute cache that
respects the rate limit. Sign in with a read-only personal token or from the browser (device flow).

</td>
</tr>
<tr>
<td><img src="docs/prints/app/119-steam-jogue-agora.png" alt="Steam tab, play now sub-tab: a hero banner for the last game played with its playtimes and a Play button, filters for all, recent and installed games with counts, the list, cards and grid view switch, a search box and a pager"></td>
<td>

### 🎮 Steam without leaving the widget

Seven sub-tabs for Steam, animated (and still when the system asks for reduced motion). **Play now** pages through
**every game you own**, last played first, with a hero banner and a **Play** button that launches the game, filters
for **recent** and **installed** games (read from the local Steam libraries) and three views: **list**, **cards** and
**grid** with the game's art. **Updates** shows the **changelog** of each patch your recent or installed games post,
expandable, with an unread badge. **Wishlist** pages through the whole list with its prices, sorted by discount,
price or list order, and highlights sales of **75% or more**. **Most played** ranks the games with the most players
right now, with today's peak, how each moved and which ones you own. **Deals**, **trending** and the **catalog**
complete the tab. The **region picker**, with flags and search, chooses among 12 stores and currencies (BRL, USD,
EUR, GBP, JPY, CNY, AUD, CAD, CHF, KRW, INR and MXN). With the **bell** on, a wishlist sale of 75% or more and a new
update of your games ring an OS notification once each. The public lists only need your **SteamID64**; an optional
**Steam Web API key** adds your library and playtimes. The tab starts off by default, one checkbox away in Settings.

</td>
</tr>
<tr>
<td><img src="docs/prints/app/92-clima.png" alt="Weather tab: a rainy sky card with slanted drops and splashes at 20 °C, the next 2 hours as rain bars and tiles for feels like, humidity, wind with gusts and pressure"><img src="docs/prints/app/93-clima-previsao.png" alt="Weather tab scrolled: the hourly chart with the rainy hours shaded and each hour's rain chance, seven day cards with today picked, the sun's arc and the moon phase"><img src="docs/prints/app/97-clima-busca.png" alt="Picking a city: results listed while typing, each with its state and country, the first one highlighted"><img src="docs/prints/app/99-clima-cidades.png" alt="Picking a city before typing: popular cities as one-click chips"></td></td>
<td>

### 🌤️ The weather without leaving the widget

**A sky that matches the weather**: the card behind the temperature turns into clear blue, a starry night, rain,
snow, fog or a storm, painted on a canvas: rain that slants with the wind and splashes, branching lightning with
a flash, turning sun rays, layered clouds, stars and shooting stars at night (all of it still when your system
asks for less motion). Under it: the **next 2 hours** in 15-minute steps ("rain starts in ~30 min"), **eight
readings** (feels like, humidity, wind with gusts, pressure, visibility, dew point, UV, air quality), the **hourly
chart** with the rainy hours shaded and raining, each hour's rain chance, a feels-like line and rain and wind
modes, **seven days you can tap** to see that day's hours, a warning pill for storms, strong gusts or harsh sun,
and the **sun's arc with the moon phase** drawn as it looks from the city's hemisphere.

**Choosing the city takes seconds**: results appear **while you type** (arrows and Enter work), the cities you
picked before and a row of **popular ones are one click away**, and "Londres" still lists England, Argentina and
Mexico with their **state and country**. Canto keeps only the coordinates of the one you chose; "change city"
keeps the current one until you pick another. Open-Meteo, which is open and **keyless** — no account, no address
of yours leaving the machine — and a 30-minute cache. The tab starts off by default, one checkbox away in Settings.

</td>
</tr>
<tr>
<td><img src="docs/prints/app/100-mapa.png" alt="Map tab: a dark street map with roads colored green to red by traffic, a trip line to work, incident pins, a gauge saying the area is 34% slower than free flow and three saved trips with their minutes and delay"><img src="docs/prints/app/101-mapa-ocorrencias.png" alt="Map tab scrolled: bars for the travel time leaving now and every 15 minutes with the best time pointed out, and the accidents, slow traffic, road works and closures within 5 km"></td>
<td>

### 🗺️ Local traffic at a glance

A **map of the streets around you colored by live speed**, from free flow to standstill, with the trip you picked
drawn on top and pins for **accidents, jams, works and closures**; drag it, zoom it and switch the traffic,
incidents and route layers. Under it, a **gauge** of how much slower the area is than in free flow, with today's
readings as a line; **your trips** (work, gym...) with the time they take now, the **extra minutes** and the
distance; the **best time to leave** in the next two hours, in 15-minute steps; and the **incidents within 5 km**,
nearest first, filterable by kind.

The data comes from **TomTom with your own free key** (2,500 requests a day, no card), sealed in the vault with
the starting point and the trips; without a key the tab still shows the OpenStreetMap streets. Every call goes
through Rust and the map tiles reach the window as embedded images, so the CSP still allows no remote origin.
Readings refresh every 5 minutes while the window is visible. The tab starts off by default, one checkbox away in
Settings.

</td>
</tr>
<tr>
<td>

### 📰 An RSS/Atom reader with thumbnails

Paste the feed addresses and read them in one place: **unread count**, newest first, each card with the **source
favicon**, the age, a summary and, when the entry has one, a **thumbnail** — all of it downloaded by Rust and
handed over as `data:` URLs, so the window never talks to a remote origin. Cards open in the browser and can be
marked **read/unread**, or **mark all as read** in one click; a feed that breaks stays visible in red. Keyless,
15-minute cache, the list saved next to the vault (it is only public addresses). The tab starts off by default.

</td>
<td><img src="docs/prints/app/96-leituras.png" alt="Reads tab: unread count, mark-all-as-read and refresh controls, feed chips with one broken in red, and reading cards with source, age, summary and the open/mark-as-read actions"></td>
</tr>
<tr>
<td>

### 📬 Gmail without opening the inbox

The **Gmail** tab shows the inbox's **unread count** and one of four views, **Important**, **Unread**, **Starred** or
the whole **Inbox**, searchable with Gmail's own search. Each mail can be **starred**, **archived**, sent to the
**trash**, marked **read or unread**, opened in Gmail or turned into a task (it lands in Google Tasks); tap the
avatars to select several and a bar rises with the same actions **in bulk**. **Compose** opens Gmail's new-mail
window. Turn on **alert only important mail** and a system notification rings for each new important message.
It uses the same Google sign-in as the Agenda, and the token stays in the vault.

</td>
<td><img src="docs/prints/app/102-gmail.png" alt="Gmail tab: 27 unread with compose and open buttons, Important/Unread/Starred/Inbox views, a search box and important mail with star, open, mark-as-read, archive, trash and make-it-a-task actions"></td>
</tr>
<tr>
<td>

### 📂 Drive files one click away

The **Drive** tab shows the **storage in use** as a bar, one-click blank **Doc, Sheet or Slides**, and **all** of
My Drive with its **folders**, which open in place with a path back, or your **recent**, **starred**, **shared with
me** or **own** files grouped by **today, yesterday, this week and earlier**, narrowed by **kind** and searchable by
name. Every list loads **page by page** as you scroll, and folders already seen come back instantly from a short
cache. Each file shows its kind, who edited it last and its size, with
**open**, **copy link** and **open folder**. Canto only reads file
**metadata** (`drive.metadata.readonly`): contents never reach it. Google Keep has no API for personal accounts,
so the quick capture goes to **Google Tasks** instead, and **Notes** imports Keep from a
[Google Takeout](https://takeout.google.com) export: pick the `.json` files of its Keep folder and each note
arrives with its checklist, labels (as tags), pin and dates, tagged `#keep`; importing again skips what is
already there and the trash is left out.

</td>
<td><img src="docs/prints/app/103-drive.png" alt="Drive tab: 4.2 GB of 15 GB storage bar, new Doc/Sheet/Slides buttons, search, recent/starred/shared/mine filters, kind chips and files grouped under Today and Yesterday with folder, copy-link and open buttons"></td>
</tr>
<tr>
<td>

### 👥 Your Google contacts, searchable

The **Contacts** tab shows your Google address book (read-only, `contacts.readonly`): the total, a search that
ignores accents and matches name, company, e-mail or phone, filters with counts (all, starred, with e-mail, with
phone, with birthday), an A to Z index and A to Z sections. **Today's birthdays** sit on top, with the age and a
one-click WhatsApp greeting, followed by the **next birthdays** of the month. Open a contact to see everything Google
keeps (nickname, department, birthday, addresses, websites, relations, notes), **copy** an e-mail, a number or the
whole card, **write** to an e-mail in Gmail, open a phone straight in **WhatsApp** (`wa.me`) or jump to Google
Contacts, where **new contact** also leads.
It starts hidden, one checkbox away in Settings, and needs the People API on your Google Cloud project.

</td>
<td><img src="docs/prints/app/115-contatos.png" alt="Contacts tab: total with new-contact button, today's birthday with a WhatsApp greeting, the next birthdays with days left, search, filter chips with counts and an A to Z index"></td>
</tr>
<tr>
<td>

### ☑️ Google Tasks under your day

Signed in to Google, the **Tasks** tab gains a **Google Tasks** section under the day's tasks: the open tasks of
your default list with their due day (late ones in red), a field that **adds straight to Google Tasks** and a
box to check one off. It folds to its header, and without a Google login it does not show at all. The Gmail,
Drive and Contacts tabs start hidden, one checkbox away in Settings.

</td>
<td><img src="docs/prints/app/104-google-tarefas.png" alt="Tasks tab with the Google Tasks section below the day's tasks: a capture field and three open tasks, one of them late"></td>
</tr>
<tr>
<td><img src="docs/prints/app/agents.png" alt="Agents tab: MCP server status card, filter tiles with counts, search and agent cards with installed badge, binary path, release version, install command and expanded release notes"></td>
<td>

### 🧩 Agents without hunting the terminal

**Agents** is an opt-in tab (hidden by default, desktop only) listing the coding-agent CLIs Canto knows — Claude
Code, Codex, Gemini CLI, OpenCode, Copilot, Aider, Antigravity CLI, VS Code and Grok Build — with what is installed
on this machine, the binary path, the latest GitHub release and an expandable, sanitized changelog, plus a copyable
install command. Filter tiles (all, installed, not installed, with a release) and search narrow the list. A compact
card shows whether the local **MCP server** is active, its masked endpoint and the latest agent calls, with a
shortcut to Settings → MCP.

</td>
</tr>
<tr>
<td>

### ⚙️ Settings and automatic updates

Master password change, Windows Hello, `.canto` backup, a synced folder with automatic merge (Dropbox,
OneDrive, Syncthing...), start with the system and the **Updates** section, with the **installed version** and
the **latest published** one side by side and a button to update and restart.
The notice for a new version is opt-out: choose to be told every 1, 6 (default), 12 or 24 hours, or turn it off.

**Backup reminder:** the daily copy sits in the app folder, so Settings → Data and accounts shows how long ago you
last exported a `.canto` file and warns (never exported, or 30+ days) to save one outside that folder.

<img src="docs/prints/app/130-backup-lembrete.png" alt="Backup section in Settings warning that the last exported backup is 45 days old, between the export and import buttons and the automatic daily copy note" width="420">

**MCP server for your coding agents:** Settings → MCP server (off by default) opens a loopback-only endpoint protected by a
generated token, so Claude Code, Codex, OpenCode, Gemini CLI, Cursor, VS Code/Copilot or Windsurf can read today's
notifications, tasks, agenda, PRs, system status and weather (notes and creating tasks/notes are opt-in). Each agent gets
a ready-to-copy command or config snippet.

<img src="docs/prints/mcp/mcp-ligado.png" alt="MCP server section in Settings: switch on, endpoint, token with show and copy buttons and one permission switch per resource" width="320">

</td>
<td><img src="docs/prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Also has 🎙️ **Meetings**, a sub-tab of the Agenda next to List and Day: Gemini's notes and transcripts from
the last two weeks, plus `.vtt`, `.srt`, `.txt` and `.md` transcripts from a local folder, cleaned up and searchable.

🤖 **AI models** (on the tab bar by default, **no API key or account**): LLMs ranked by the
[Artificial Analysis](https://artificialanalysis.ai) **Intelligence Index** (version read from the page, v5.0 today), read from its public leaderboard page,
with a score bar, creator, price per 1M tokens, speed and context window, sortable by intelligence, price, speed,
context or release date and filterable by open weights or reasoning. Tap a model for its **full sheet** (release
date, context, open or closed weights, reasoning, input/output/blended price, speed, time to first token,
intelligence, coding and math indexes with their place, input modalities); mark up to four with ⊕ and the
**Compare** sub-tab puts them side by side: a one-line verdict ("3.8× cheaper"), a radar, one bar per metric with
the best starred, and the full table with an "only differences" switch. It fetches at
most once every 3 hours, and the opt-in 🔔 notifies you when a
model **enters the top 10** or **climbs within it** (checked every 6 hours while the vault is unlocked), with
"new" and "up" badges for a week.

🌙 **Do not disturb:** in Settings or the tray, silence meeting alerts, task reminders, status alerts and every
system notification for 30 min, 1 h, 2 h, until tomorrow or until you turn it off. A moon in the top bar shows
when it ends; one click turns it back off. It survives a restart and ends on its own.

🔔 **Every alert in one screen:** the bell in the header (count and colour when anything is pending) opens the
alerts over the whole window in any mode: one card per alert with its actions, **dismiss all**, and what was
resolved today under them — with nothing pending, it is how you still reach today's log. From the dock, a click
still opens that single alert on top of the normal window. The pop-up that rings for one alert shows the whole queue
as mini cards, and with more than one waiting its **close** button grows a chevron that closes the whole queue at
once — the same split the snooze button uses. In that pop-up, what the alert says renders **markdown** (a mention or a
service writes markdown), with its links opening in the browser.

🧩 **One card per PR:** events of the same PR (CI failed, changes requested, CI passed, review requested) share
one card with a timeline, and what a newer event settles is struck out. Tabs are grouped by origin like Chrome and
Firefox tab groups (a colored chip with the logo, name and count that folds the group), so GitHub, GitLab and the
calendar never mix. The card shows who opened or mentioned the PR, its description as markdown (images, scrolling),
its checks and the origin's logo behind it, with floating **quick actions**: accept, maybe or decline an invite;
approve, request changes, merge, convert to draft, close, comment or react. In Settings > Notifications, **Alert
appearance** switches to a capped **stack** (3 cards, a tray for plain news, settled alerts leave on their own),
picks horizontal or vertical tabs and turns on **auto close** (5 s to 5 min, paused while the pointer is on the card).

<p align="center">
  <img src="docs/prints/app/170-alerta-cartao-por-pr.png" alt="Alert pop-up with one card per PR: GitHub tab group, timeline, description and checks" width="320">
  <img src="docs/prints/app/172-alerta-pilha-com-limite.png" alt="Capped stack of alert cards with quick actions" width="320">
</p>
<p align="center">
  <img src="docs/prints/app/171-alerta-acoes-rapidas.png" alt="Floating quick actions asking to confirm a merge" width="320">
  <img src="docs/prints/app/173-alerta-disposicao-vertical.png" alt="Vertical tab layout of the alert pop-up" width="320">
  <img src="docs/prints/app/174-ajustes-aparencia-avisos.png" alt="Settings: alert appearance, layout and auto close" width="320">
</p>

⌨️ **Everything by keyboard:** `1`…`9` (or `Alt+1`…`Alt+9`, even while typing) switch tabs, `N` creates, `/` searches, `F11` fullscreen, `Alt+L`
locks and `?` lists the shortcuts. `Ctrl+Shift+P` (`Cmd+Shift+P` on macOS) opens a **command palette** with every
action by name: go to a tab, new task or note, join the next meeting, copy the day's summary, switch skin, lock.
The last five actions you ran come back under **Recent** on the next open and break close matches while you type.

## 🧭 Smaller helpers that add up

Five opt-in additions, each one small and sealed or kept on this computer:

- **Leave-by alert.** With an address on the meeting and your TomTom key, the Agenda says *"leave at 12:00 · 28 min by car"* and rings when it is time (Map → leave alert, off by default, 5 to 30 min of margin). The address goes to TomTom only while the alert is on.
- **Focus cycles.** Settings → Focus: a 25, 45 or 50 minute block, then a 5 or 10 minute break (15 after every fourth block of the day). The timer pauses by itself, saves the time and opens a break bar.
- **Profiles.** Settings → Appearance saves the visible tabs, the skin and do-not-disturb as *Work*, *Home* or *Focus*; bind one to a Wi-Fi network and Canto switches when you join it, with an undo.
- **Wallet.** In Market, positions (asset, quantity, average price) in a sealed file give the day's result and the total per currency, with no conversion between currencies. Not investment advice.
- **Target price.** In the Steam wishlist, set a price per game; with the bell on you get one notification when it reaches it, even below a 75% discount.

| Leave-by alert | Focus cycles | Profiles |
|---|---|---|
| <img src="docs/prints/novidades/agenda-saia-as.png" alt="Agenda hero card with the chip: leave at 12:00, 28 minutes by car" width="260"> | <img src="docs/prints/novidades/foco-ciclos.png" alt="Settings focus section with cycles on, a 25 minute block and a 5 minute break" width="260"> | <img src="docs/prints/novidades/ajustes-perfis.png" alt="Settings appearance section listing the Work profile as active and bound to a Wi-Fi network, and a Focus profile" width="260"> |

| Map setting | Wallet | Target price |
|---|---|---|
| <img src="docs/prints/novidades/mapa-aviso-de-saida.png" alt="Map tab with the leave alert switched on and a 10 minute margin" width="260"> | <img src="docs/prints/novidades/mercado-carteira.png" alt="Market wallet with the total and the day's result in dollars and reais" width="260"> | <img src="docs/prints/novidades/steam-preco-alvo.png" alt="Steam wishlist with a target price of R$ 20,00 on one game" width="260"> |

<sub>All screenshots use fictitious data.</sub>

## 🎨 Seven skins

<table>
<tr>
<td align="center"><img src="docs/prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Default</b></td>
<td align="center"><img src="docs/prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="docs/prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="docs/prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Glass</b></td>
<td align="center"><img src="docs/prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="docs/prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Light</b></td>
</tr>
</table>

**Aurora** is the newest (violet and pink, built for the dock layout). And **Follow system**, which switches between light and dark along with the OS. All pass AA contrast.

<details>
<summary>🖥️ More screens: onboarding, global search, command palette, GitLab, subtasks, note editor, security, sync, density and more</summary>

<br>

![GitHub tab in fullscreen](docs/prints/app/12-tela-cheia.png)

![Quick capture window: a text field with the hint and the task and note buttons](docs/prints/app/85-captura-rapida.png)

| First-run welcome | Global search (`Ctrl+K`) | Self-hosted GitLab tab | Meeting alert |
|---|---|---|---|
| ![Onboarding with the essential shortcuts](docs/prints/app/19-onboarding.png) | ![Search across today's tasks, agenda, notes, transcripts and clipboard at once](docs/prints/melhorias/busca-global-fontes.png) | ![Review requested, assigned and issues on self-hosted GitLab](docs/prints/app/21-gitlab.png) | ![Meeting alert with join Meet and snooze](docs/prints/app/07-aviso-reuniao.png) |

| Context reminder on a task | Search result jumping to a transcript |
|---|---|
| ![Tasks waiting for an app or a Wi-Fi, with the app picker open on a task](docs/prints/melhorias/lembrete-por-contexto.png) | ![A transcript picked in the global search opens the Meetings view with the query filled in](docs/prints/melhorias/busca-global-transcricao.png) |

| Task with subtasks, priority and PR | Note editor | More clipboard types | Security: auto-lock and unlocks |
|---|---|---|---|
| ![Checklist, priority and PR link on a task](docs/prints/app/23-tarefas-detalhes.png) | ![Note editor with a checklist and a highlighted SQL block](docs/prints/app/24-notas-markdown.png) | ![Clipboard recognizing link, color, json, e-mail and phone](docs/prints/app/25-clipboard-tipos.png) | ![Configurable auto-lock and a log of the latest unlocks](docs/prints/app/26-ajustes-seguranca.png) |

| Synced folder | Compact density | Locked vault | Connect GitHub |
|---|---|---|---|
| ![Settings pointing at a Dropbox folder](docs/prints/app/27-ajustes-sync.png) | ![Compact interface on the Tasks tab](docs/prints/app/28-densidade-compacta.png) | ![Password screen with Windows Hello](docs/prints/app/09-cofre-trancado.png) | ![Connect with a token or from the browser](docs/prints/app/10-github-conectar.png) |

| Settings in groups, with search | Search filters the groups | Offline chip in the header | Confirm before clearing the clipboard |
|---|---|---|---|
| ![Settings grouped into Appearance, Notifications, Privacy and security, Data and accounts, and App](docs/prints/ux-melhorias/ajustes-grupos.png) | ![The "buscar ajuste" field opening only the Notifications group](docs/prints/ux-melhorias/ajustes-busca.png) | ![A "sem conexão" chip beside the title when the network drops](docs/prints/ux-melhorias/sem-conexao.png) | ![An inline bar asks to clear 2 items and keeps the pinned one](docs/prints/ux-melhorias/clipboard-limpar.png) |

| Discard an unsaved note draft |
|---|
| ![Esc on a changed note asks to discard or keep editing](docs/prints/ux-melhorias/notas-descartar.png) |

| Modes: Mini, Hidden, Normal, Maximized | Mini mode: alerts on the screen edge |
|---|---|
| ![The mode icon in the header opens a menu with Mini, Hidden, Normal and Maximized](docs/prints/app/62-modos-menu.png) | ![The edge dock: one colored bar per pending alert, with icons on hover and the text of the one under the pointer](docs/prints/app/63-modo-mini.png) |

| Click an alert in the dock | Maximized: the whole window for the open tab |
|---|---|
| ![The normal window opens with the meeting alert on top: join Meet, snooze and close](docs/prints/app/64-aviso-em-foco.png) | ![Fullscreen with the task list across the whole window and a bell in the header counting the pending alerts](docs/prints/app/65-modo-maximizado.png) |

| The bell opens the alerts over the whole window |
|---|
| ![Pending alerts as cards with their actions over the whole window, "dismiss all" and, below, what was resolved today](docs/prints/app/86-avisos.png) |

| Mini: the mode menu opens inside the dock window |
|---|
| ![The mode menu in the dock window: Mini, Hidden, Normal and Maximized, fully visible beside the alert icons](docs/prints/app/67-modo-mini-menu.png) |

| Tabs that don't fit wait in a "more" menu |
|---|
| ![On a narrow window the last tabs go to a more menu instead of being cut; the open tab always stays on the bar](docs/prints/app/66-abas-mais.png) |

| Vertical tabs: every tab in reach, in groups | Settings > Appearance: pick the tab layout |
|---|---|
| ![The vertical tab bar opened over the window: My day, Code and Explore groups, Settings at the bottom](docs/prints/app/102-abas-verticais.png) | ![Tab layout in Settings: two previews, Horizontal and Vertical, and a checkbox to keep the side bar open](docs/prints/app/103-abas-layout-ajustes.png) |

| Settings > Tabs: drag a tab by its handle or use the arrows to reorder | The bar follows the new order, and so do Alt+1, Alt+2… |
|---|---|
| ![Tab order in Settings: each visible tab with a drag handle, its icon, its Alt shortcut and up and down arrows, Agenda moved to the top](docs/prints/readme/settings-tab-order.webp) | ![The tab bar with Agenda first, then Tasks, Notes, Clipboard and Home](docs/prints/readme/tabs-reordered.webp) |

| Home: the day's brief, with the meeting under way and the next one; the hour-by-hour day stays in Agenda |
|---|
| ![Home tab: greeting, the four numbers and the Agenda block with the meeting under way, a join button and the next meeting in 24 minutes](docs/prints/readme/home-today.webp) |

| Dock layout: a floating bar with the main tabs and a grid with every tab, shown in the new Aurora skin |
|---|
| ![The dock layout with the grid of all tabs open over the Tasks tab, in the Aurora skin](docs/prints/app/106-dock-aurora.png) |

| Tasks: progress ring, priority chips, a menu for the rest | Notes: tag chips with counts, list or grid |
|---|---|
| ![Task details with defer buttons for 1 day, 7 days and a date picker, plus a progress ring, priority chips and a more-actions menu](docs/prints/app/104-tarefas-refresh.png) | ![Notes with a tag chip row, Pinned and Recent sections and a list/grid toggle](docs/prints/app/105-notas-tags.png) |

| Notes: duplicate a card with one click |
|---|
| ![Notes list after duplicating a card: the copy keeps the body and tags, appears under Recentes and a status confirms the duplicate](docs/prints/app/185-notas-duplicar.png) |

| Clipboard: type chips and cards by kind | Agenda: one control row and a countdown ring |
|---|---|
| ![Clipboard with a lock badge, chips by type with counts and cards with a colored type tile](docs/prints/app/113-clipboard-chips.png) | ![Agenda with a single control row and a countdown ring on the meeting in progress](docs/prints/app/114-agenda-anel.png) |

| GitHub: the numbers are filters | Status API: services by severity |
|---|---|
| ![GitHub with five toggle tiles, a compact sort button and CI and waiting-time pills](docs/prints/app/110-github-tiles.png) | ![Status API services sorted by severity, with a summary bar, filter chips and a state pill](docs/prints/app/111-status-servicos.png) |

| GitHub: PRs opened by other people | A third-party PR arrives as an alert |
|---|---|
| ![GitHub with the "de terceiros" tile selected and a PR opened by another person, showing its CI pill, reference and author](docs/prints/app/164-github-terceiros.png) | ![Pop-up for a pull request opened by someone else, naming the author and offering to open the PR](docs/prints/app/165-aviso-pr-terceiro.png) |

| Status API: my endpoints | AI models: sort chips | Activity: the focus goal |
|---|---|---|
| ![My endpoints worst first, with state pills, a plus-address button](docs/prints/app/112-status-endpoints.png) | ![AI models with Intelligence, Price and Speed chips and a rank block](docs/prints/app/106-modelos-chips.png) | ![Activity with the focus goal card and a pill with the minutes left](docs/prints/app/107-atividade-meta.png) |

| AI models: the full sheet | AI models: Compare | AI models: metric by metric |
|---|---|---|
| ![AI models with one model opened: release, context, weights, input, output and blended price, speed, first token, reasoning, the three indexes with their place and the modalities](docs/prints/app/116-modelos-ficha.png) | ![The Compare sub-tab with three picked models, presets, a summary in sentences and a radar](docs/prints/app/117-modelos-comparar.png) | ![Compare: one bar per metric with the best starred and the full side-by-side table](docs/prints/app/118-modelos-comparar-metricas.png) |

| Games and full screen: alerts wait until you leave |
|---|
| ![Settings with the Games and full screen option: wait for full screen to end before alerting, so a pop-up or toast never minimizes a game](docs/prints/app/68-ajustes-tela-cheia.png) |

| Snooze: 1, 5 or 10 min |
|---|
| ![Task reminder with a snooze button split in two: the main value and a dropdown with 1, 5 and 10 minutes](docs/prints/app/58-adiar-opcoes.png) |

| A window that fails shows itself instead of blocking clicks invisibly |
|---|
| ![The alert window after a rendering error: a solid panel with a short message, "try again" and "close"](docs/prints/app/100-janela-com-erro.png) |

| Task reminder | Change master password | Status API (opt-in tab) | Language: English, Portuguese or Spanish |
|---|---|---|---|
| ![Reminder with complete and snooze](docs/prints/app/08-lembrete-tarefa.png) | ![Password change form](docs/prints/app/13-trocar-senha.png) | ![Status API as a grid of mini cards: down, degraded, maintenance and operational services, with a bell to get notified, Magalu Cloud included](docs/prints/app/29-status-api.png) | ![Settings in English with the language picker: automatic, Português (Brasil), English](docs/prints/app/30-idioma-ingles.png) |

| Copy a clip rewritten | Meeting alert with prep |
|---|---|
| ![Hovering a text clip offers one line, UPPERCASE and lowercase](docs/prints/app/29-clipboard-transformar.png) | ![The meeting alert lists earlier notes with the same title and offers to create today's note](docs/prints/app/07-aviso-reuniao.png) |

| Redesign: the Tasks tab, before and after |
|---|
| ![Before and after of the Tasks tab: header with icons, tabs with an underline, progress bar, round checkbox, priority rail and metadata pills](docs/prints/app/59-antes-depois-tarefas.png) |

| Redesign: every tab, before (top) and after (bottom) |
|---|
| ![Tasks, Notes, Clipboard, Agenda, GitHub, Status, Models and Settings before and after the redesign](docs/prints/app/60-antes-depois-todas-as-abas.png) |

| CI failed, with the broken jobs | Someone mentioned me | Their switches in Settings |
|---|---|---|
| ![Pop-up with a pull request whose CI failed, listing the failed jobs and their steps](docs/prints/app/55-aviso-meus-prs.png) | ![Pop-up when someone mentions me on GitLab, with the text and the link](docs/prints/app/57-aviso-mencao.png) | ![Settings: one switch per alert about my own work (CI, review, approval, merge state, comments, assignments, replies), plus mentions and team mentions](docs/prints/app/56-ajustes-meus-prs.png) |

| Mention alert with who wrote it |
|---|
| ![Mention pop-up showing the author's photo, name and @login; the strip shows each author's name, with initials when there is no photo](docs/prints/app/79-aviso-mencao-com-autor.png) |

| Mention alert with a preview of the text |
|---|
| ![GitHub mention pop-up with the author and a preview of the comment that mentions me, cut around the @login](docs/prints/app/80-aviso-mencao-previa.png) |

| More alerts about my own work |
|---|
| ![Pop-up for an approved pull request: kind, repository and number in one line, the reviewer's name and what they wrote, and an "aprovado" pill; the strip also lists a conflict, which ranks first](docs/prints/app/82-aviso-pr-aprovado.png) |

| PR assigned to me |
|---|
| ![Pop-up for a PR assigned to me: kind, repository, number and "há 3 min" in one line, who opened it with initials, an "atribuído a você" pill and no empty details box](docs/prints/app/95-aviso-pr-atribuido.png) |

| Day summary alert | Day summary setting |
|---|---|
| ![Day summary pop-up listing the meetings, open tasks, review requests and unread mentions waiting](docs/prints/app/83-aviso-resumo-do-dia.png) | ![Settings: day summary switch, the hour it starts at and a working-days switch](docs/prints/app/84-ajustes-resumo-do-dia.png) |

| Mentions subtab (GitHub and GitLab) |
|---|
| ![GitHub tab, mentions subtab: unread dot, author's photo, name and @login, a preview of the text that mentions me, the thread's link, and actions to mark read or mute the thread or the person; the subtab shows the unread count](docs/prints/app/81-aba-mencoes.png) |

| Repositories subtab (GitHub and GitLab) |
|---|
| ![GitHub tab, repositories subtab: a tree of "pessoais" and each organization, a repository selected with its about, topics and README below, and a local search above](docs/prints/app/148-aba-repositorios.png) |
| ![Repositories subtab as a flat list, searched locally by name, about or topic](docs/prints/app/149-repositorios-grade.png) |
| ![Repositories subtab with one repository pinned (star in its details) and the "pinned" filter on, showing only the pins](docs/prints/app/154-repositorios-fixados.png) |

| PRs and issues (GitHub and GitLab): news and drafts |
|---|
| ![GitHub tab: a "+3 comments" badge on a PR that got comments since it was last opened, and the "ocultar rascunhos" toggle hiding draft PRs](docs/prints/app/153-forge-novidades-rascunhos.png) |
| ![GitHub tab: each PR shows its approvals, "mudanças pedidas" and the size of its diff next to the CI badge, and the "precisa de mim" button keeps only overdue reviews and my stalled PRs](docs/prints/app/155-forge-aprovacoes-precisa-de-mim.png) |
| ![GitHub tab: clicking a PR opens it over the whole Canto window, with tabs Geral, Conversa, Pipeline, Arquivos, Diff, Revisores and Comentar; here the Conversa tab groups each thread with its diff excerpt and replies, with filters and a switch to hide bots](docs/prints/app/169-forge-pr-conversa.png) |
| ![GitHub tab: the Diff tab shows every changed file with line numbers and the review threads left on their lines](docs/prints/app/170-forge-pr-diff.png) |
| ![GitLab tab: a merge request opens the same view; the Pipeline tab lists the jobs of each stage with their time and a link to the log](docs/prints/app/171-forge-mr-pipeline.png) |
| ![GitHub tab: the Revisores tab shows who answered and the two verdicts, "aprovar" and "pedir mudanças", each asking for confirmation before writing](docs/prints/app/172-forge-pr-revisores.png) |
| ![GitHub tab: a PR with a running CI gets "avisar CI" (a toast when it ends), and review requests can be snoozed for 1 h, 4 h, until tomorrow or a week](docs/prints/app/157-forge-avisar-ci-adiar.png) |
| ![GitHub tab: picking a commenter shows their public profile (name, company, location, bio, repositories and followers)](docs/prints/app/158-forge-perfil-pessoa.png) |

| Password changed, one file pending | Day summary |
|---|---|
| ![Toast asking to lock and unlock to finish updating one file](docs/prints/app/31-senha-pendente.png) | ![Day summary with tasks, meetings and their total time, opened, merged and reviewed PRs/MRs](docs/prints/app/32-resumo-do-dia.png) |

| Weekly report | Agenda: next free time and conflicts |
|---|---|
| ![Weekly report in markdown: totals, one line per workday, tasks done, notes, meetings grouped by title and PRs/MRs](docs/prints/app/40-relatorio-semanal.png) | ![Agenda with "next free time: 09:45–10:00 (15 min)" on top and two overlapping events marked as conflict](docs/prints/app/33-agenda-tempo-livre.png) |

| Agenda: free right now | Command palette (`Ctrl+Shift+P`) |
|---|---|
| ![Agenda saying "free now until 13:00" because the lunch invite was declined](docs/prints/app/34-agenda-livre-agora.png) | ![Command palette with recent actions at the top, then tabs, new task, global search, join the next meeting and skins, with their shortcuts](docs/prints/app/38-paleta-comandos.png) |

| Do not disturb | Image in a note |
|---|---|
| ![Top-bar moon showing the end time and the Do not disturb section in Settings, on until 15:30](docs/prints/app/39-nao-perturbe.png) | ![Note editor with an attached whiteboard sketch between the text and a checklist](docs/prints/app/37-notas-imagem.png) |

| CI badge on every PR | Review request notifications |
|---|---|
| ![GitHub tab where each PR shows a CI badge: passed, running and failed](docs/prints/app/35-ci-no-card.png) | ![Settings with the switch to be notified when someone requests your review on GitHub](docs/prints/app/36-ajustes-revisao.png) |

<table>
<tr><th>Merge conflict on GitHub</th><th>Merge conflict on GitLab</th></tr>
<tr>
<td><img src="docs/prints/app/100-github-conflito.png" alt="GitHub tab where the PR with a merge conflict gets a red border and a conflict badge next to its CI"></td>
<td><img src="docs/prints/app/101-gitlab-conflito.png" alt="GitLab tab where the MR with a merge conflict gets the same red border and conflict badge"></td>
</tr>
<tr><th colspan="2">GitHub grid view, with the start of each description and its labels</th></tr>
<tr>
<td colspan="2"><img src="docs/prints/app/166-github-grade.png" alt="GitHub tab: start-here card, radar ring with the summary filters, search and a List, Grid or Queue switch, and two columns of PR cards with a state band, description excerpt, labels and size"></td>
</tr>
</table>

| Note images as thumbnails | WYSIWYG note editor |
|---|---|
| ![Notes list where cards show their attached images as thumbnails under the text](docs/prints/app/41-notas-miniaturas.png) | ![Note editor with the formatting bar, a heading, a checklist, a SQL block and an attached sketch](docs/prints/app/42-notas-editor.png) |

| Note editor: raw markdown (MD) | Note editor on the light skin |
|---|---|
| ![The same note in the raw markdown mode, with the image reference and its thumbnail](docs/prints/app/43-notas-editor-markdown.png) | ![The WYSIWYG note editor on the light skin](docs/prints/app/44-notas-editor-claro.png) |

| Tasks: priority on the row, long titles wrap | Notes list with rendered markdown |
|---|---|
| ![Task list where each row shows its priority dot, a long title wraps over several lines and the time sits under the title](docs/prints/app/45-tarefas-prioridade.png) | ![Note cards showing a heading, a checklist, a code block and a numbered list rendered instead of raw markdown](docs/prints/app/46-notas-card-markdown.png) |

| AI models ranked by the Intelligence Index |
|---|
| ![AI models tab with fictitious models ranked by Intelligence Index: rank, creator, "new" and "up" badges, score bar, price per 1M tokens and tokens per second, sort toggle and alert bell](docs/prints/app/47-modelos-ia.png) |

| Steam: the changelog of your games' updates | Steam: the wishlist with sales of 75% or more highlighted |
|---|---|
| ![Steam tab, updates sub-tab: fictitious patch notes with game art, unread dots, how long ago, one expanded with its list of changes and a link to the full notes](docs/prints/app/120-steam-atualizacoes.png) | ![Steam tab, wishlist sub-tab: counters for games on the list, on sale and at 75% or more, sort chips and fictitious games with discount badges, old and new prices and what each saves](docs/prints/app/121-steam-desejos.png) |

| Steam: the most played games right now | Steam: play now as a list and as a grid |
|---|---|
| ![Steam tab, most played sub-tab: total players in the top 100, an only mine toggle and fictitious games ranked with player counts, today's peak, rank movement and a badge on the ones you own](docs/prints/app/122-steam-mais-jogados.png) | ![Steam tab, play now sub-tab in the grid view: fictitious game covers in columns with recent and installed badges](docs/prints/app/98-steam-biblioteca.png) |

| Steam: wishlist deals | Steam: the top sellers, numbered |
|---|---|
| ![Steam tab, deals sub-tab: fictitious games with capsule art, review score, discount badges, crossed-out prices and the new price in the chosen currency](docs/prints/app/87-steam.png) | ![Steam tab, trending sub-tab: fictitious games ranked with capsule art, review score, review count and price](docs/prints/app/88-steam-em-alta.png) |

| One alert overlay for everything pending: outages, meetings, tasks and new AI models |
|---|
| ![Alert overlay with mini cards for a service outage, a meeting and a task reminder; the outage is detailed with its state, since when and the status page button, and the close button carries a chevron that closes the whole queue](docs/prints/app/51-avisos-pendentes.png) |

</details>

| My endpoints: tiles with the latest latency | An open endpoint: latency chart, limit and alert settings | Adding a DNS + certificate check |
|---|---|---|
| ![Status API, My endpoints sub-tab: a grid of tiles with latency, recent readings and certificate days](docs/prints/app/76-endpoints-grade.png) | ![An endpoint open over the whole row with the latency chart, the limit line and the stats](docs/prints/app/77-endpoints-aberto.png) | ![The new endpoint form with the DNS + certificate kind selected](docs/prints/app/78-endpoints-novo.png) |

| Agenda of any day: previous and next arrows, a date picker and a back-to-today button |
|---|
| ![Agenda tab on tomorrow with the day stepper, the first meeting and the day in one line](docs/prints/app/75-agenda-dia.png) |

| Tasks: a task typed for another day says where it went | Agenda without a Google account: the day's tasks and an offer to connect |
|---|---|
| ![Tasks tab with a toast saying the task was created for another day](docs/prints/app/168-tarefa-outro-dia.png) | ![Agenda tab with a timed task on the day line and a link to Settings to connect Google](docs/prints/app/169-agenda-sem-google.png) |

| Tasks: the current task with timer and grouped list | GitHub: summary strip above the lists | GitLab: same strip, without the CI tile |
|---|---|---|
| ![Tasks tab with a card for the next task, its timer and estimate, and the list split into pending and done](docs/prints/app/72-tarefas-agora.png) | ![GitHub tab with reviews, my PRs, failed CI and my issues counted above the lists](docs/prints/app/73-github-resumo.png) | ![GitLab tab with the same summary strip, without CI](docs/prints/app/74-gitlab-resumo.png) |

| Focus timer pinned under every tab | Agenda as a day, tasks beside meetings |
|---|---|
| ![Task list with estimates, the time spent on each and a bar pinned at the bottom counting the task in focus](docs/prints/app/47-tarefas-foco.png) | ![Agenda Today view: the meeting in progress with time left and a conflict warning, then the day in one line with meeting time, free time and conflicts](docs/prints/app/54-agenda-hoje.png) |

| Day view: overlapping events share the width side by side |
|---|
| ![Agenda timeline: meetings, a task with a time and the free gaps as rows, each gap offering to fit an untimed task](docs/prints/app/55-agenda-linha.png) |

| Review radar: oldest request first, overdue in red, snooze |
|---|
| ![GitHub tab where review requests are listed oldest first, the one past 48 hours in red, each with a snooze 4 h link](docs/prints/app/54-radar-de-revisao.png) |

| Meetings as a sub-tab of the Agenda, next to List and Day |
|---|
| ![Agenda tab with the Today and Meetings sub-tabs, the Meetings one selected: folder, search box and three fictitious transcripts](docs/prints/app/52-agenda-reunioes.png) |

| Activity tab (off by default) | Summary with focused time and closed PRs/MRs |
|---|---|
| ![Activity tab redesigned: a donut by category with the total inside and a legend that filters, the daily code-focus goal with its streak dots, three highlights, a timeline on one time axis and the lists of applications and tasks, marked as local-only](docs/prints/app/49-atividade.png) | ![Day summary listing focused time per task and the PRs/MRs opened, merged, reviewed and closed without merging](docs/prints/app/50-resumo-encerrados.png) |

| Activity tab, last 7 days | Activity tab, turned off | Activity tab on a wide window |
|---|---|---|
| ![Activity tab on the week view: stacked columns per day with the average line and a dot under each day that met the goal, then the hour heat map](docs/prints/app/69-atividade-semana.png) | ![Activity tab turned off: what is kept and what never is, then the button to turn tracking on](docs/prints/app/70-atividade-desligada.png) | ![Activity tab on a wide window: summary and goal on the left, timeline and lists on the right](docs/prints/app/71-atividade-janela-larga.png) |

The **Activity** tab starts hidden (turn it on under Settings → visible tabs). It records only the name of the
focused application while you use the computer, in a sealed local file that never reaches backups or sync (Wayland
can't report the focused window, so it stays unavailable there). Off until you opt in, and the first screen says what
is kept and what never is.

- **Day**: a donut by category with the total inside, whose legend hides a category, the change against the day
  before and the idle time (no keyboard or mouse for 2 minutes). Below it, a daily code-focus goal with its streak and
  one dot per day, three highlights (longest stretch in one app, app switches, peak hour), a timeline where the whole
  day, the idle stretches and the busiest apps share one time axis with a "now" marker, and a list of applications
  (tap one to change its category) or of the tasks the focus timer ran on.
- **Week**: stacked columns per day with the average line and a dot under each day that met the goal, an hour heat map
  with your peak, and the same lists for the whole week.
- **Layout and skins**: one column in the default window, two once it is wide (maximized); every skin has its own
  category colors, checked for contrast. The menu next to the day copies it as text.

<sub>All screenshots use fictitious data.</sub>

## 📈 Market

**Mercado** follows **24 live quotes**: ten currencies (dollar, euro, pound, yen, Swiss franc, Canadian and Australian dollar, yuan and Argentine peso
against the real, plus euro/dollar), seven indexes (Ibovespa, S&P 500, Nasdaq, Dow Jones, DAX, FTSE 100, Nikkei
225) and seven coins (Bitcoin, Ethereum, Solana, XRP, BNB, Dogecoin, Cardano). The top line tells whether the
spotlighted market is open and when it closes, and how many assets are up or down today. The spotlight shows the
price with its unit, the move in value and percent, a curve with the previous close as a dashed line and a
crosshair that tells the price and time under the pointer, periods **1D / 5D / 1M / 6M / 1Y**, the open, the
previous close and rulers for the day's and the 52-week range. Below it a watchlist, filterable by **Currencies /
Indexes / Crypto** and sortable by top gainers or losers. The data comes from Yahoo Finance's public chart
endpoint, keyless and fetched by Rust, kept in memory for 15 min (↻ forces a new reading); nothing is stored. It starts hidden, one checkbox away in Settings.

| Market |
|---|
| <img src="docs/prints/app/94-mercado.png" alt="Market tab: the dollar in the spotlight with a smooth area chart, and dollar, euro, bitcoin, Ibovespa, S&P 500 and Nasdaq as cards with the day's variation and a mini chart"> |

<sub>All screenshots use fictitious data.</sub>

## 📌 Mini dashboard

An optional **pill on the top or bottom edge of the screen**, always visible, in a window of its own (no focus, no
taskbar entry). Pick from fifteen items (clock, CPU, memory, GPU, CPU temperature, system disk, network, battery, open tasks, the weather, the next event and its countdown, review requests, pending notices, endpoints and the market spotlight), switch each on and put them in any order in Settings → Mini dashboard, with a live preview; choose compact or comfortable size, icons and names on the pill, last-minute charts on the cards and a resting opacity. The tray menu switches it on and off. Colour only appears when something is wrong (CPU over 65%, a meeting in under
15 minutes, a review waiting). Hover for the details and click to pin them; a card opens its tab in the widget, and
**Join** does what the tray's "entrar" does, and an **Open tab** row puts every tab you keep on your bar one click away. Pinned, it takes the keyboard (arrows, Enter, Esc). With several monitors, pick the one it sits on. It reads RAM caches the app already keeps (the CPU probe is the only live
read, every 2 s, only while the pill is on screen), never touches the network, and hides while a full-screen app is in
front. Off by default, desktop-only.

<img src="docs/prints/app/151-mini-ajustes-position.png" alt="Mini dashboard settings, Position page: screen edge, side, distance from the edge and monitor, with a preview of the pill" width="300">
<img src="docs/prints/app/151-mini-ajustes-look.png" alt="Mini dashboard settings, Look page: size, background (solid, glass, outline), zoom, opacity, icons, names and dividers" width="300">
<img src="docs/prints/app/151-mini-dashboard-ajustes.png" alt="Mini dashboard settings: each item with a switch and up/down arrows, a live preview of the pill, size, icons, names, charts and resting opacity" width="300">
<img src="docs/prints/app/150-mini-dashboard.png" alt="Mini dashboard: a pill with CPU, battery, open tasks, weather, the next meeting, review requests and notices, and its details open with a Join button" width="340">

**Auto-hiding sidebar** (Settings > App > Sidebar, off by default): docks the window at full height to the left or right edge of the monitor you choose, tucks away leaving a thin strip when the mouse leaves it, and slides back when you touch that edge.

<img src="docs/prints/app/167-barra-lateral-lado-monitor.png" alt="Settings: sidebar switch, screen side (left or right) and monitor" width="300">

**Next event in the system bar** (Settings > App, off by default): shows `Daily 10:30 · in 12 min (+1)` where each OS can hold it. macOS puts it in the menu bar and Linux beside the tray icon (GNOME and KDE through AppIndicator). Windows has no tray text, so Canto adds a small child window to the taskbar itself, left of the notification area; with no horizontal taskbar the tray icon counts the minutes instead. Hovering the tray icon lists the next 1 to 3 events everywhere. It reuses the agenda the meeting watcher already fetched, skips all-day, declined and finished events, and clears while the vault is locked.

<img src="docs/prints/app/atalho-capturando.png" alt="Settings: changing the show/hide shortcut by pressing the new combination" width="300">
<img src="docs/prints/app/atalho-aviso-reservado.png" alt="Settings: note that Win+F, Cmd+F and Super+F are reserved by the system" width="300">
<img src="docs/prints/app/159-agenda-na-barra.png" alt="Settings: switch to show the next event in the system bar, and how many events the tray tooltip lists" width="300">
<img src="docs/prints/app/160-agenda-icone-contagem.png" alt="The tray icon counting down: 0, 5, 12 and 45 minutes, then 2h" width="340">

## 🖥️ System

**Sistema** watches the machine itself, in one tab split into sub-tabs instead of six new tabs on the bar:
**Overview** (a card each for CPU, GPU, memory, system disk and network; each card opens its sub-tab), **CPU** (usage
and temperature over the last minute, clock, 1-minute average and peak, and the apps using it most), **GPU** (usage
and video memory per card), **Memory** (how full it is, the pressure in words, swap, and the apps holding it, their
processes added up as "Browser (61)"), **Disk** (the system volume, read and write speed with totals since boot, and
every other volume with its free space), **Network** (download and upload now and over the last minute) and
**Power** (battery charge and state, time left, power draw, temperature, cycles, voltage and how much of its design
capacity is left). It reads every 2 s only while the tab is on screen; nothing leaves the machine or is written to
disk. **System alerts** (off by default, one switch per kind) ring through the same pop-up as the weather: memory
above 90%, system disk almost full, CPU maxed for 5 minutes, CPU above 85 °C, battery below 20% off the charger and a
worn battery (under 80% of its design capacity). Each kind waits its own cooldown before repeating, sooner only if it
gets worse. The tab starts hidden, one checkbox away in Settings, and is desktop-only.

| Overview | CPU | Memory |
|---|---|---|
| <img src="docs/prints/app/123-sistema-geral.png" alt="System tab overview: CPU 54% with a curve, GPU 34%, memory 90% with elevated pressure, system disk 87% used and network download and upload curves"> | <img src="docs/prints/app/124-sistema-cpu.png" alt="CPU sub-tab: usage and temperature curves, frequency, 1-minute average and peak tiles and the apps sorted by CPU"> | <img src="docs/prints/app/125-sistema-memoria.png" alt="Memory sub-tab: 57.7 GB of 64 GB in use with elevated pressure and swap, and the apps sorted by memory with their process counts"> |

| Disk | Power | Alerts |
|---|---|---|
| <img src="docs/prints/app/126-sistema-disco.png" alt="Disk sub-tab: the system disk 87% used, read and write speeds with totals since boot and curves, and two more volumes with free space"> | <img src="docs/prints/app/127-sistema-energia.png" alt="Power sub-tab: battery at 90% plugged in and not charging, details with power draw, temperature, capacity health 84.1%, cycles and voltage, and full-charge against design capacity"> | <img src="docs/prints/app/128-sistema-avisos.png" alt="System alerts card open with six switches, three of them on"><img src="docs/prints/app/129-aviso-sistema.png" alt="Alert pop-up: system disk almost full, severe, 96%, with open System and mute buttons"> |

<sub>All screenshots use fictitious data.</sub>

## 🧑‍💻 Dev

**Dev** answers what a developer asks of the machine, in one desktop-only tab on Windows, macOS and Linux. **Ports**
lists every process holding a port (`netstat` on Windows, `ss`/`lsof` on Linux, `lsof` on macOS), with the command, the
folder it runs from, its memory and a warning when it listens on the network; search by number, filter TCP/UDP or "dev
only", copy `localhost:port` and stop the process or its whole tree (only ever a process that holds a port, never the
system or Canto itself). **Docker** appears only while the engine is running: containers grouped by Compose project
with CPU, memory, health, logs and start/stop/restart/remove, plus images, volumes and networks with a one-click
cleanup of the unused. **Git** reads only the folders you add: branch, changes and ahead/behind per repository, and a
review list of worktrees whose work already reached the remote (branch merged or deleted upstream, nothing uncommitted)
that you can remove in one go; the safety check runs again in Rust before anything is removed. **Tools** runs in the
window, sending nothing out: JSON, JWT (decode, encode and verify HMAC), Base64, URL, UUID and secrets, hashes with
HMAC, timestamps, regex and diff. **Schedule** lists, creates, disables, runs and removes crontab tasks on Linux and
macOS (a backup is kept before each rewrite) and lists the Task Scheduler tasks on Windows. The tab starts hidden, one
checkbox away in Settings.

| Ports | Docker | Git |
|---|---|---|
| <img src="docs/prints/app/132-dev-portas.png" alt="Ports: processes holding each port, with the command, memory and a network exposure warning"> | <img src="docs/prints/app/133-dev-docker.png" alt="Docker: containers grouped by Compose project with health, CPU and memory"> | <img src="docs/prints/app/134-dev-git.png" alt="Git: repositories with branch, changes and ahead/behind"> |

| Worktrees | Schedule | Docker images |
|---|---|---|
| <img src="docs/prints/app/147-dev-git-worktrees.png" alt="Worktrees already synced to the remote, ready to remove"> | <img src="docs/prints/app/135-dev-agenda.png" alt="Schedule: crontab tasks with the next run and on/off switches"> | <img src="docs/prints/app/145-dev-docker-imagens.png" alt="Docker images with the unused ones marked for cleanup"> |

| JSON | JWT | Base64 |
|---|---|---|
| <img src="docs/prints/app/136-dev-util-json.png" alt="JSON tool"> | <img src="docs/prints/app/137-dev-util-jwt.png" alt="JWT decoded with claims, expiry and signature check"> | <img src="docs/prints/app/138-dev-util-base64.png" alt="Base64 tool"> |

| URL | UUID and secrets | Hash |
|---|---|---|
| <img src="docs/prints/app/139-dev-util-url.png" alt="URL parts and query"> | <img src="docs/prints/app/140-dev-util-uuid.png" alt="UUIDs and random secrets"> | <img src="docs/prints/app/141-dev-util-hash.png" alt="SHA digests and HMAC"> |

| Time | Regex | Diff |
|---|---|---|
| <img src="docs/prints/app/142-dev-util-tempo.png" alt="Timestamp converter"> | <img src="docs/prints/app/143-dev-util-regex.png" alt="Regex tester with highlighted matches"> | <img src="docs/prints/app/144-dev-util-diff.png" alt="Line diff"> |

<sub>All screenshots use fictitious data.</sub>

## ⚖️ Compared to what's out there

None of the tools researched cover more than two of these fronts at once. Sources and details in
[docs/benchmark.md](docs/benchmark.md).

| | Tasks + reminder | Notes | Clipboard | Meetings | GitHub | Local encryption by default |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| **Canto** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Todoist / TickTick | ✅ | ➖ | — | — | — | — |
| Obsidian / Joplin | ➖ | ✅ | — | — | — | ➖ sync only |
| Raycast | ➖ | ✅ | ✅ | ➖ | ➖ | ? |
| CopyQ / Ditto | — | — | ✅ | — | — | ➖ optional |
| MeetingBar | — | — | — | ✅ | — | n/a |
| Gitify | — | — | — | — | ✅ | n/a |

<sub>✅ native · ➖ partial, via extension or optional · — none · ? unpublished · n/a doesn't store user data</sub>

What the benchmark brought here: **time right in the task title** (Todoist/TickTick), **snooze the alert**
(TickTick) and **clipboard that respects password managers** (CopyQ/Ditto).

## ⬇️ Install

Download the installer for your platform from **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| System | File |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (recommended) or `.msi` |
| 🍎 macOS | `.dmg` for Apple Silicon or Intel |
| 🐧 Linux | `.AppImage`, `.deb` or `.rpm` |

1. On first run you create the **master password**. There's no recovery: lose the password, lose the data.
2. `Ctrl+Alt+C` (`Ctrl+Cmd+C` on macOS) shows and hides the widget; **Settings → Shortcuts** lets you pick another combination.
3. Done. When a new version ships, Canto notifies you, and **Settings → Updates** updates with one click.

> [!NOTE]
> The installers aren't code-signed yet: SmartScreen (Windows) and Gatekeeper (macOS) warn on first launch.
> On macOS the app carries an ad-hoc signature (no Apple Developer ID, not notarized). If macOS says Canto
> "is damaged and can't be opened", it is the download quarantine flag, not a corrupt file. Drag Canto to
> Applications and run `xattr -cr /Applications/Canto.app` once (or right-click → Open, or
> **System Settings → Privacy & Security → Open Anyway**).
> Automatic updates are verified against the project's own signature before running.

**macOS, one line, no quarantine** (downloads with `curl` don't get the quarantine flag; the script also runs
`xattr -cr` as a safety net):

```bash
curl -fsSL https://raw.githubusercontent.com/juninmd/canto-widget/main/scripts/install-macos.sh | bash
```

Ready-made manifests for winget and Homebrew (plus a skeleton for Flatpak, currently blocked) live in
[`packaging/`](docs/readmes/packaging/README.md) — prepared and verified locally, but not yet published to those
repositories: publishing is a manual decision and action by the maintainer.

## 📱 On your phone

The same code also builds for **Android and iOS** (Tauri v2 Mobile): same encrypted vault, same tabs and alerts,
in a full-screen layout with the tabs in a bottom bar. Desktop-only pieces (floating window, tray, global
shortcuts, Activity, synced folder, in-app updates) are left out, and there is no biometric unlock yet. Build
steps, differences and limits: [docs/mobile.md](docs/mobile.md).

<img src="docs/prints/mobile/01-tarefas.png" alt="Tasks on a phone: capture field, next task with a timer, the day's tasks and the bottom tab bar" width="200"> <img src="docs/prints/mobile/02-abas.png" alt="The tab sheet opened from the bottom bar" width="200"> <img src="docs/prints/mobile/03-ajustes.png" alt="Settings on a phone, without the desktop-only sections" width="200">

## 🔒 Security at a glance

| Layer | Protection |
|---|---|
| Vault | Argon2id (19 MiB, t=2) → AES-256-GCM, a fresh nonce on every write, atomic write with `fsync` |
| Key | RAM only, zeroed on lock; configurable auto-lock (5 to 60 min idle, 15 min by default) |
| Network | only the Rust process talks to the network; the webview has no remote origin (CSP) and never sees tokens |
| Google | optional: `calendar.events.readonly`, `directory.readonly` (Workspace colleagues' photos in the guest list), `gmail.modify` (unread count, mail views, read/unread, star, archive, trash), `tasks`, `drive.metadata.readonly` (file names and storage quota, never contents) and `contacts.readonly` (read-only address book) plus profile, OAuth with PKCE and loopback |
| GitHub | optional, encrypted token; items only open if the link is `https://github.com/` |
| GitLab | optional, encrypted address and token; `https://` only, no redirects, links only from the configured instance |
| Updates | only installs a package signed by the project's key; a tampered download is discarded before running |

Full model, backup, merge across machines and where each file lives: [docs/seguranca.md](docs/seguranca.md).
Found a flaw? [SECURITY.md](SECURITY.md).

## 📚 Documentation

| Document | What's in it |
|---|---|
| 📖 [User guide](docs/uso.md) | tabs, recurring tasks, shortcuts, skins, accessibility, window, updates and start with the system |
| 📱 [Mobile](docs/mobile.md) | the Android and iOS apps: what is the same, what is left out, how to build |
| 🔌 [Integrations](docs/integracoes.md) | Google agenda and GitHub (personal token or device flow) |
| 🛡️ [Security and data](docs/seguranca.md) | threat model, `.canto` backup, merge, password change, files on disk |
| 📊 [Benchmark](docs/benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify and volume tests |
| 📝 [CHANGELOG](CHANGELOG.md) | what changed in each version |
| 🤝 [How to contribute](CONTRIBUTING.md) | environment, tests, PRs and how to publish a release |
| 🤖 [Agent guide](AGENTS.md) | contracts and traps for anyone editing the code with AI |

## 🛠️ Development

Prerequisites: [Bun](https://bun.sh) ≥ 1.2, stable Rust ≥ 1.85 and the
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) for your system.

```bash
bun install --frozen-lockfile
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets --locked -- -D warnings && cargo test --locked
bun run tauri build                                      # installer for the current platform
```

Webviews are created after Rust state and the tray are initialized, so startup IPC calls cannot race setup.

Every PR runs CI on Windows, macOS and Linux. Conventional `fix`, `feat` and breaking commits merged into `main`
get a SemVer tag, generated release notes and signed installers built in parallel; the release is published after verification (details in
[CONTRIBUTING.md](CONTRIBUTING.md#publicar-uma-versão)).

## 📄 License

[MIT](LICENSE) © Antonio Carlos

<div align="center"><sub>Made with 🦀 Rust, ⚛️ React and ☕ for those who live between meetings.</sub></div>
