# AGENTS.md

Guide for coding agents working on **Canto**, a Tauri v2 desktop widget (Windows, macOS, Linux) that keeps tasks,
notes, clipboard history, meeting transcripts, the Google Calendar agenda and GitHub issues/PRs in an encrypted
local vault. The repository is public: treat everything you write, commit or screenshot as public.

## Stack and commands

| Layer | Tech |
|---|---|
| Shell | Tauri 2.12 (`src-tauri/Cargo.lock`), Rust 2021 (MSRV 1.85), `src-tauri/` |
| UI | React 19 + TypeScript 7 + Vite 8 + Tailwind v4, `src/` |
| Package manager | **bun** (`bun.lock`); never npm/yarn/pnpm |
| UI tests | `bun test` (happy-dom, preload `src/test-setup.ts`) |

```bash
bun install --frozen-lockfile
bun run lint                     # tsc --noEmit
bun test                         # UI tests
bun run e2e                      # Playwright smoke tests (e2e/*.e2e.ts): real UI in Chromium, Tauri IPC mocked
bun run build                    # tsc + vite build -> dist/ (needed before cargo: generate_context! embeds it)
cd src-tauri && cargo fmt --check                         # rustfmt.toml: max_width 120
cd src-tauri && cargo clippy --all-targets --locked -- -D warnings
cd src-tauri && cargo test --locked
cd src-tauri && cargo test --release --test scale -- --ignored --nocapture   # load harness, on demand
bun run tauri dev                # app with hot reload
bun run tauri build              # installer for the current OS
```

CI (`.github/workflows/ci.yml`) runs exactly these gates on every PR: lint, UI tests, build and `bun audit` on
Ubuntu; e2e smoke tests, `cargo fmt --check` and `cargo audit` on Ubuntu; clippy and `cargo test` on Ubuntu,
Windows and macOS. Every new first-parent commit on `main` runs `release.yml`, which builds signed installers
and publishes a release after the checks pass.

## Structure

```text
src/                      React UI (one component per file, tests next to it)
  lib/api.ts              composes `api` from lib/ipc/<domain>.ts (the only place that calls invoke(); IPC types live there too)
  lib/, components/       shared only: pure helpers and hooks (theme, time, motion, markdown, toast) and UI primitives
                          (Icons, Skeleton, Spinner, EmptyState, ErrorBanner, SubTabs); they never import a feature
  shell/                  what frames every tab: TabBar (overflow into a "mais" menu via fitTabs), TabRail, MiniRail (dock),
                          ModeSwitcher, AppHeader, Lock, lazyTabs and lazyOverlays (CommandPalette, GlobalSearch, ...)
  features/<name>/        one folder per feature, components + logic + hooks + tests + CSS side by side: tasks, notes,
                          clipboard, agenda, alerts (AlertCard/FocusedAlert/NotificationsPanel), forge (GitHub/GitLab),
                          google, steam, weather, system, activity, settings, models, map, market, status, health, ...
src-tauri/src/            core modules at the root, one folder per feature with three or more modules
  lib.rs                  plugin setup, tray, background watchers, invoke_handler list
  vault.rs, store.rs, crypto.rs   AppState/session, sealed envelopes, Argon2id + AES-256-GCM
  model.rs                synced vault model (Task, Note, merge / tombstones)
  commands.rs, cmd_*.rs   Tauri commands of the root features; a folder keeps its own in `<feature>/cmd.rs`
  focus.rs                per-task estimate and tracked seconds (commands only; the timer itself lives in the UI)
  password.rs             master password change (re-seals every sealed file)
  biometric.rs, hello.rs  Windows Hello unlock
  routine.rs, snooze.rs, notification.rs   reminders, recurring tasks, snoozing, OS notifications
  alert_log.rs            in-memory log of what became of each alert today (never on disk)
  meeting_alert.rs, task_reminder.rs   meeting alerts and task reminders rung from Rust (hidden webviews sleep)
  <feature>/mod.rs        the feature's own API; siblings drop the prefix (`steam/lists.rs` is `crate::steam::lists`)
  activity/               opt-in focused-app log: pure spans (mod), OS probes (os), sampler thread (watch)
  clipboard/              history with size caps and previews (mod), OS change counter and skip list (os), token and
                          private-key filter (secret), transforms, watcher
  github/, gitlab/, forge/        search APIs, PAT / device-flow auth (github/auth), CI checks, shared cache and filters
  google/, gmail/, drive/, contacts/   Google token and API client, then one folder per Google product
  window/                 corner anchoring and fullscreen (mod), saved position (state), mini dock (mode, `window_mini_*`)
  status/, models/, mentions/, own_work/, health/, harness/, market/, traffic/, weather/
                          feeds, sealed state and opt-in alerts of each tab
  steam/                  the four sub-tabs (lists) and their commands (cmd, cmd_more); storefront and url read the
                          store, region picks the storefront, review words the buckets, alert rings on a price drop
  leave/                  "leave at" alert: pure leave_at and prefs (mod), commands (cmd), 60 s watcher over the meeting cache
  sysmon/                 Sistema tab (desktop only): one snapshot of CPU, GPU, memory, disks, network, battery and
                          apps (sysinfo + starship-battery); hints and alert ring opt-in system alerts
src-tauri/tests/          integration tests (backup, envelope, merge, routine, trash)
docs/readmes/             translated READMEs (`README.<lang>.md`); the root `README.md` is the English source
```

## Conventions

- **Code in English** (identifiers, files, comments, test names). **User-facing text in pt-BR** (UI, errors
  returned to the UI, notifications). Tests assert on the pt-BR text the user sees.
- **UI text lives in the catalog**, never inline: `t("area.key", { param })` from `src/i18n`, with the text in
  `src/i18n/pt-BR/<area>.ts` and `src/i18n/en/<area>.ts` (app, tasks, content, integrations). A new key goes in
  **both** languages (the type and a parity test fail otherwise). Dates and numbers use `LOCALE`, not a literal.
  Symbols, key names and brand names stay inline. The language is chosen in Settings (`canto.language`, default
  "auto") and resolved once at startup; Rust gets it via `language_set` for notifications, the tray and the
  errors it returns (`lang::tr`, `AppError::text`), whose English text is the fallback. UI tests run in pt-BR (`src/test-setup.ts`).
- Comments only for *why*, one line. No narrating comments, no section banners.
- Files aim for ~200 lines and are split by responsibility (`*_tests.rs` siblings via `#[path]`). 61 TS/TSX and 67
  Rust files are above that today: split one when you change it, not as a drive-by.
- **UI code lives where it is used.** A module only one feature needs goes in `src/features/<name>/`; it moves to
  `src/lib` or `src/components` when a second feature needs it. Folders stay flat, and two modules in a folder never
  differ only by letter case (`scripts/layout.test.ts` pins the three rules).
- **The first paint loads only what it shows.** Tabs off the default bar (`shell/lazyTabs.ts`), overlays
  (`shell/lazyOverlays.ts`) and the markdown parser (`lib/markdown.tsx`) load on demand and are fetched on idle.
- One feature per module; commands are thin, logic is a pure function with a unit test.
- **Rust modules group by feature.** A third module of one feature turns it into a folder (`<feature>/mod.rs`,
  siblings without the prefix, commands in `cmd.rs`); `x_*.rs` never sits next to a folder `x/`
  (`scripts/layout.test.ts`). Tests that scan the sources walk the folders (`do_not_disturb_tests.rs`, `tests/sealed_files.rs`).
- Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`); body explains why.
- Rust: `Mutex` goes through `resilient::LockExt::lock_safe()` (never `lock().unwrap()`, which poisons after one
  panic) and long-lived background threads through `resilient::supervise`, which restarts them after a panic.
- **Tests and docs ship with behavior.** Every behavior change has a test that fails before and passes after, plus a
  `CHANGELOG.md` entry under **Não publicado** (and README when user-visible).
- **Any new or changed UI adds or updates a screenshot in `docs/prints/` and the README** (features table, tour,
  or the "mais telas" section) in the same PR — fictitious data only, per Security rules. A tab hidden by
  default (`DEFAULT_HIDDEN` in `src/shell/tabs.ts`) still needs one; skipping this is a scope gap, not optional.
- **`README.md` (English) is canonical.** The translations in `docs/readmes/README.<lang>.md` (42 languages) don't
  need to change in the same PR — they drift and get refreshed separately. Never edit only a translation and leave
  `README.md` behind.
- **IPC**: Rust command name == `invoke` name; args are camelCase on the TS side. Change both sides together.
- **Synced vault keys are frozen.** `Task.hora`, `repetir`, `serie`, `Repeat.tipo` (`diaria`/`dias_uteis`/`semanal`,
  `dia`) and `Note.fixada` travel between machines via backup/merge; Rust fields use English names with
  `#[serde(rename = "...")]`. Renaming the wire key silently drops data on older installs.
- **Local files** (`janela.json`, `biometria.json`, `drive.json`, `autostart.json`) read legacy keys through
  `#[serde(alias = "...")]`, each with a legacy-JSON test. Keep the alias when renaming.
- Commands that read or write the vault are `#[tauri::command(async)]`: a sync command runs on the main thread and
  each persist re-seals the whole vault (~120 ms at 22 MB), freezing the window. `with_session` therefore writes
  only when the draft differs from what is in memory. Lists sent to the webview are paged
  or bounded (`notes_search` takes `limit` and returns `{total, items}`).
- **Updater signing**: `plugins.updater.pubkey` in `tauri.conf.json` must match the private key in the
  `TAURI_SIGNING_PRIVATE_KEY` secret. Changing the pubkey without shipping it first under the old key leaves every
  installed app unable to update. Signed bundles only come from `--config src-tauri/tauri.updater.conf.json`
  (release workflow), so local `tauri build` does not need the key. Never commit a private key.
- **New sealed files join `password.rs`.** `atividade.json` (AAD `canto.activity.v1`) is re-sealed on a master password
  change like `clipboard.json`; a sealed file missing from those two lists becomes unreadable after the change.
  Timers and samplers write with `in_background`/`save_sealed` so they never count as use and auto-lock still fires.
- File names on disk, AAD strings (`canto.vault.v1`, ...), the `.canto` extension and the Windows Hello credential
  name `com.junin.canto.cofre` never change.
- **Releases are automated and semantic.** `release.yml` versions each first-parent commit on `main` from its
  Conventional Commit title: `fix` bumps patch, `feat` bumps minor, `!` or `BREAKING CHANGE` bumps major; any other
  type without a break (`docs`, `chore`, `test`, `ci`, `refactor`, `perf`) publishes nothing on its own and is folded
  into the next release that qualifies — a `perf` before a `feat` reaches the notes under "Desempenho". It builds the
  signed installers in parallel, merges and verifies `latest.json`, and publishes with notes generated from the
  commit (`scripts/release-notes.ts`: a summary line, entries grouped by Conventional Commit type from the merged pull request's commits or the squash body, a download table and the compare link; the updater manifest must carry the identical text, so keep it deterministic). A six-hour
  schedule retries failed or missed runs. Never hand-push a version tag or edit release versions manually.
- **Security**: the vault key lives only in RAM (`Zeroizing`); tokens never reach the webview. All network calls go
  through Rust; the CSP allows no remote origin. Validate every value coming from the webview at the command boundary
  (paths, URLs, times, sizes). Links opened from the UI must be `http(s)://`; GitHub items only keep
  `https://github.com/` URLs. Never commit `src-tauri/google-oauth.json`, `client_secret_*.json`, `.env`, tokens or
  vault files. Screenshots in `docs/prints/` use fictitious data only: no real names, e-mails, hosts, IPs, paths with
  a user name, or real clipboard content.
- **Definition of done**: `bun run lint`, `bun test`, `bun run build`, `cargo fmt --check`, `cargo clippy ... -D warnings`
  and `cargo test --locked` are green; changed behavior has a test; docs and CHANGELOG updated; UI changes have a README
  screenshot; no debug output, commented-out code or TODO without an issue.

## Gotchas

- **Windows Hello is shared with the installed app.** `hello::delete()` / `hello::create()` touch
  the real TPM credential regardless of the app identifier. No test may reach them; tests use
  `biometric::disable(dir)` (file only). Deletion lives in the command layer (`cmd_biometric::delete_credential`).
- **Never touch `%APPDATA%\com.junin.canto`** (the real vault). For manual runs use a separate identifier:
  `bun run tauri dev --config '{"identifier":"com.junin.canto.homolog"}'` and delete only that folder afterwards.
- A release build of the real identifier registers autostart on first run; don't launch it for measurements.
- `cargo test` needs `dist/` to exist (`bun run build` first).
- The Rust process timezone is unreliable on multithreaded Linux: "today" is computed in the UI (`todayLocal`)
  and passed to commands.
- GitHub device-flow refresh tokens are single-use: renewals are serialized by a mutex.
- **Never green a red CI by dropping a gate.** `-D warnings` stays on every clippy run (`ci.yml` and
  `release-commit.yml`; `scripts/workflows.test.ts` pins it). Releases are verified oldest first, each at its own
  tree, so a commit that fails `release-commit.yml`'s `verify` blocks every later release and a fix landing after it
  never gets a turn: lint the PR before it merges. No lint is waived anywhere.
- **A commit the release token cannot tag is folded into the next release.** `GITHUB_TOKEN` has no `workflows` scope:
  GitHub answers 403 to the draft and the tag of any commit whose `.github/workflows` differs from the tip of every
  branch (measured: a branch tip counts, a tag does not). `scripts/release.ts plan` therefore only cuts a commit whose
  workflows equal the tip of `main`'s (or that has none); every unreleased commit before a later workflow change is
  folded into the next one that qualifies (the tip always does), with the strongest bump of the range, and the notes
  list the whole range. `prepare` re-targets a resumed draft to that commit. A workflow change merged while a release
  builds makes that run fail at publish; the next run re-plans, folds and retargets. Do not "fix" a 403 with a PAT that
  has `workflows` scope.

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