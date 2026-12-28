# AGENTS.md

Guide for coding agents working on **Canto**, a Tauri v2 desktop widget (Windows, macOS, Linux; Android build) that
keeps tasks, notes, clipboard history, meeting transcripts, the Google Calendar agenda and GitHub/GitLab issues and
PRs in an encrypted local vault. The repository is public: treat everything you write, commit or screenshot as public.

Read in this order: **Mental model**, then the row of **Where to change things** that matches your task. The rest is
reference.

## Mental model

```text
React (src/)  ->  src/lib/ipc/<domain>.ts  ->  #[tauri::command] (src-tauri/src/**)  ->  vault, OS, network
     ^                                                                                         |
     '---- events (`canto://...`, `listen`) <---- background threads (background.rs) <---------'
```

- **Rust owns everything that must survive a closed window**: vault, tokens, network, timers, alerts, tray. Hidden
  webviews sleep, so anything that has to ring on time is a Rust thread, never a `setInterval`.
- **React only draws and asks.** No token, vault key or remote request ever reaches the webview.
- **Five webviews, one bundle**: `main`, `alert`, `strip`, `capture` and `clips`, told apart by the query string in
  `shell/windowRoot.ts`, plus one `widget-<id>` for each widget the person put on the screen. They share `localStorage` and hear each other through the `storage` event only
  (`lib/followChoices.ts`).
- **Three places keep state**: the vault (`vault.json`, sealed and synced, through `state.mutate`), other sealed or plain files next
  to it (this machine only) and `localStorage` keys `canto.*`, mirrored to `prefs` on disk by `lib/prefsMirror.ts`.

## Where to change things

| Task | Start here |
|---|---|
| A tab or panel | `src/features/<name>/` (components, logic, hooks, tests and CSS side by side) |
| New tab | `TABS` in `shell/TabBar.tsx`, `shell/lazyTabs.ts`, `shell/TabContent.tsx`, `shell/TabIcon.tsx`; hidden by default: `DEFAULT_HIDDEN` and `ADDED_LATER` in `shell/tabs.ts` |
| Tab bar, rail, dock, lock, palette, global search | `src/shell/` |
| New IPC command | the Rust function, **its line in `generate_handler!` (`src-tauri/src/lib.rs`; pill, widgets and alert sounds in `pill_commands.rs`)**, then `src/lib/ipc/<domain>.ts` (`scripts/ipc.test.ts` pins the pair) |
| UI text | `src/i18n/pt-BR/<area>.ts`, `en`, `es` and `messages9.json` of the other languages |
| Theme, density | `lib/theme.ts`, `lib/density.ts`, `styles.css`, `sonido.css` |
| "⋯" menu, dialog focus, toast, fold, undo | `lib/useMenu.ts`, `components/useModalFocus.ts`, `lib/toast.tsx`, `components/FoldBlock.tsx`, `lib/useUndo.ts` |
| What the quick-add line understands | `features/tasks/quickAdd.ts` (also used by `CaptureWindow.tsx`) |
| Vault format, merge, sync, backup | `vault.rs`, `store.rs`, `crypto.rs`, `model.rs`, `sync.rs`, `backup.rs`, `password.rs` |
| Tasks, notes | `commands.rs`, `cmd_notes.rs`, `task/` (steps, priority, order, reminders) |
| Routines and repeats | `routine/`: `rule.rs` (days), `edit.rs` and `view.rs` (series and history), `actions.rs` (what a step opens, sealed per machine), `launch.rs`, `run.rs`, `watch.rs` (runs at their time); UI `features/routines/` |
| Alerts and the pop-up | Rust `*_alert.rs`, `meeting_alert.rs`, `alert_log.rs`, `alerts/` (window commands, added sounds); UI `features/alerts/` and `AlertWindow.tsx` |
| GitHub / GitLab | `github/`, `gitlab/`, shared `forge/`; UI `features/forge/` for both |
| Google (agenda, Gmail, Drive, contacts, tasks) | `google/token.rs` and `google/api.rs`, then one module per product; the UI reads a missing login with `googleGate` (`features/google/google.ts`) |
| Other feeds (weather, market, steam, status, models, health, traffic, reads) | a folder or file with the feature's name in both trees |
| Accounts of coding agents (usage, "waiting for you") | `agents/`: `connect/` writes in each tool's settings, `note.rs` is what the tool runs (`--agent-note`), `limits/` asks for the usage; UI `features/agents/` |
| CPU, memory, battery / focused app | `sysmon/` / `activity/` (desktop only) |
| Window position, mini modes, tray, shortcuts | `window/`, `tray*.rs`, `global_shortcuts.rs` |
| Mini dashboard / loose widgets | `strip/`, `StripWindow.tsx`, `features/strip/` / `widgets/`, `WidgetWindow.tsx`, `features/widgets/` (a new item needs `config.rs`, `catalog.ts` and `widgetRows.ts`) |
| README prints | `scripts/media/*.media.ts` and `e2e/`, output in `docs/prints/` |

`src/lib` and `src/components` are shared and never import a feature. Rust folders keep their API in `mod.rs` and their
commands in `cmd.rs`; root features use `commands.rs` or `cmd_*.rs`.

## Commands

Stack: Tauri 2.12, Rust 2021 (MSRV 1.85), React 19, TypeScript 7, Vite 8, Tailwind v4. Package manager: **bun** only.

```bash
bun install --frozen-lockfile
bun run lint                     # tsc --noEmit
bun test                         # UI and script tests (happy-dom, pt-BR, preload src/test-setup.ts); pass a path to scope
bun run build                    # dist/, needed before any cargo command (generate_context! embeds it)
bun run e2e                      # Playwright in Chromium, real UI over a mocked IPC (e2e/mock.ts)
cd src-tauri && cargo fmt --check                                  # max_width 120
cd src-tauri && cargo clippy --all-targets --locked -- -D warnings
cd src-tauri && cargo test --locked                                # add `--lib -- <module>` to scope
cd src-tauri && cargo test --release --test scale -- --ignored --nocapture   # load harness, on demand
bun run tauri dev --config '{"identifier":"com.junin.canto.homolog"}'        # never the real identifier
```

Judge the UI tests by the full run or by one file: `mock.module` leaks between the files of a partial run
(`bun test src/shell` fails on a clean `main`). `CANTO_E2E_PORT` and `CANTO_MEDIA_PORT` move the servers when a port is taken.

`ci.yml` runs these gates on every PR, plus `bun audit` and `cargo audit`; clippy and `cargo test` run on Ubuntu,
Windows and macOS.

### Seeing the real app

Unit tests and e2e mock the IPC, so a missing command, a wrong error text or a window that ignores a setting passes both.
When a change crosses the IPC, run the app. Headless on Linux (packages `webkit2gtk-driver xvfb openbox` and the Tauri
build dependencies):

1. `bun run build && bun run tauri build --debug --no-bundle --config '{"identifier":"com.junin.canto.homolog"}'`
2. With a scratch `HOME`, start `Xvfb`, `openbox` and `WebKitWebDriver --port=4455` under `dbus-run-session`.
3. Open a WebDriver session with `webkitgtk:browserOptions.binary` pointing at `src-tauri/target/debug/canto-widget`.
   Each window is a handle, and `window.__TAURI_INTERNALS__.invoke` calls a command directly.

## Conventions

**Code**

- **Code in English** (identifiers, files, comments, test names), **user-facing text in pt-BR**. Tests assert on the pt-BR
  text the user sees. Comments only for *why*, one line; no narration, no section banners.
- Files aim for ~200 lines and split by responsibility (Rust tests in `*_tests.rs` siblings via `#[path]`). Split a longer
  one when you change it, not as a drive-by.
  `scripts/file-size.test.ts` enforces it: a new file over 200 lines fails, and files in `scripts/file-size.allow.json`
  may only shrink (after shortening one, `bun scripts/file-size.ts` lowers its entry; never add or raise one by hand).
- One feature per module; commands are thin, logic is a pure function with a unit test.
- **UI code lives where it is used**: `src/features/<name>/`, moving to `src/lib` or `src/components` when a second
  feature needs it. Look there before writing a hook or a primitive. Folders stay flat and no two modules differ only by
  letter case.
- **Rust modules group by feature**: the third module of one feature turns it into a folder (`mod.rs`, siblings without
  the prefix, `cmd.rs`); `x_*.rs` never sits next to `x/`. `scripts/layout.test.ts` pins both layouts.
- **The first paint loads only what it shows.** Tabs off the default bar (`shell/lazyTabs.ts`), overlays
  (`shell/lazyOverlays.ts`) and the markdown parser (`lib/markdown.tsx`) load on demand.
- Conventional Commits; the body explains why.

**Text (i18n)**

- Never inline: `t("area.key", { param })`. A new key goes in `pt-BR`, `en` and `es`, plus every
  `src/i18n/<lang>/messages9.json` (English text there); types and a parity test fail otherwise.
- Counts use `{n|arquivo|arquivos}` (singular, plural), as in `"{n} {n|arquivo|arquivos}"`; no new `key.one` pairs.
- Dates and numbers use `LOCALE`. Symbols, key names and brands stay inline.
- The language is resolved once at startup. Rust gets it through `language_set` and answers with `lang::tr(pt, en)` or
  `AppError::text`, so UI code that recognizes a Rust error must match **both** wordings.

**Rust**

- `Mutex` goes through `resilient::LockExt::lock_safe()` (never `lock().unwrap()`); long-lived threads through
  `resilient::supervise`, which restarts them after a panic.
- Commands that touch the vault are `#[tauri::command(async)]`: a sync one runs on the main thread and each persist
  re-seals the whole vault (~120 ms at 22 MB). `with_session` writes only when the draft changed.
- Lists sent to the webview are paged or bounded (`notes_search` takes `limit`, returns `{total, items}`).
- **IPC**: command name == `invoke` name; args are camelCase on the TS side. Change both sides together.

**Tests and docs ship with behavior**

- Every behavior change has a test that fails before and passes after, plus a `CHANGELOG.md` entry under
  **Não publicado** (and README when user-visible).
- **Any new or changed UI adds or updates a screenshot in `docs/prints/` and the README** (features table, tour or "mais
  telas") in the same PR, tabs hidden by default included. Fictitious data only.
- **`README.md` (English) is canonical.** `docs/readmes/README.<lang>.md` may drift; never edit only a translation.
- **Definition of done**: every gate above green, no debug output, commented-out code or TODO without an issue.

## Frozen names

Renaming any of these silently loses data or locks people out:

- **Synced vault keys**: `Task.hora`, `repetir`, `serie`, `Repeat.tipo` (`diaria`/`dias_uteis`/`semanal`, `dia`) and
  `Note.fixada`. Rust fields use English names with `#[serde(rename = "...")]`.
- **Local files** (`janela.json`, `biometria.json`, `drive.json`, `autostart.json`) read legacy keys through
  `#[serde(alias = "...")]`, each with a legacy-JSON test. Keep the alias when renaming.
- File names on disk, AAD strings (`canto.vault.v1`, ...), the `.canto` extension and the Windows Hello credential name
  `com.junin.canto.cofre`.
- `plugins.updater.pubkey` must match the `TAURI_SIGNING_PRIVATE_KEY` secret; a new key ships first under the old one, or
  every installed app stops updating. Only the release workflow signs (`src-tauri/tauri.updater.conf.json`).

## Security

- The vault key lives only in RAM (`Zeroizing`); tokens never reach the webview; all network calls go through Rust and
  the CSP allows no remote origin.
- Validate every value coming from the webview at the command boundary (paths, URLs, times, sizes). Links opened from the
  UI must be `http(s)://`; GitHub items only keep `https://github.com/` URLs.
- **A routine only opens what the person registered**: a program path is refused unless it came out of the system's dialog
  (`Runs::picked`), nothing goes through a shell, and a webhook's address and secret never go back to the webview.
- **New sealed files join `password.rs`**, or they become unreadable after a master password change. Timers and samplers
  write with `in_background`/`save_sealed`, so they never count as use and auto-lock still fires.
- Never commit `src-tauri/google-oauth.json`, `client_secret_*.json`, `.env`, private keys, tokens or vault files.
- Screenshots use fictitious data only: no real names, e-mails, hosts, IPs, paths with a user name or clipboard content.

## Gotchas

- **Never touch `%APPDATA%\com.junin.canto`** (the real vault). Manual runs use the `com.junin.canto.homolog` identifier;
  delete only that folder afterwards. A release build of the real identifier registers autostart on first run.
- **Windows Hello is shared with the installed app**: `hello::delete()` / `hello::create()` touch the real TPM credential
  whatever the identifier. No test may reach them; use `biometric::disable(dir)` (file only).
- The `time` crate can't read the local offset on multithreaded Linux: the UI computes "today" (`todayLocal`) and passes
  it to commands; Rust code that needs the local day on its own uses `chrono::Local`, never UTC.
- `listen` from `@tauri-apps/api/event` hears events sent to **every** window, `emit_to` included. An event about one
  window needs `{ target: getCurrentWindow().label }`, as in `lib/windowShown.ts`.
- GitHub device-flow refresh tokens are single-use: renewals are serialized by a mutex.
- `e2e` and media runs rewrite prints your change didn't touch: `git checkout` those before committing.

## Releases

- `release.yml` cuts one version per first-parent commit on `main`, from its title: `feat` minor, `fix`, `perf` and
  `refactor` patch, `!` or `BREAKING CHANGE` major; other types wait for the next one. **The title you give a PR decides
  what installed apps receive.** Never push a version tag or edit release versions.
- **Never green a red CI by dropping a gate** (`scripts/workflows.test.ts` pins `-D warnings`): a commit that fails
  `release-commit.yml` blocks every later release, and a later fix doesn't unblock it. Lint before the merge.
- Touching `release.yml`, `scripts/release*.ts` or the updater? Read "Publicar uma versão" in `CONTRIBUTING.md` first.

<!-- base-actions-main-policy -->
## GitHub Actions — padrão obrigatório (@main)

- Referencie as actions internas sempre pelo branch, nunca por SHA:
  - `uses: juninmd/base-actions/<action>@main`
  - `uses: juninmd/base-actions/.github/workflows/<arquivo>.yml@main`
- Não fixe `@<sha>` em `juninmd/base-actions`: a atualização é centralizada no
  `main` e passa a valer no próximo run.
- PRs cujos checks não iniciam por billing/spending limit são mesclados pelo bot central
  `juninmd/base-actions/.github/workflows/auto-merge-billing-blocked.yml`.
  Para impedir o merge automático de um PR, aplique a label `do-not-merge`.