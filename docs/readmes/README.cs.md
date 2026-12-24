<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · **Čeština** · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Úkoly s připomenutími, poznámkami, historií schránky, agendou s upozorněními na schůzky, přepisy a vašimi GitHub PRs
> v malém okně připnutém k rohu obrazovky.** Zobrazí se s `Ctrl+Alt+C`, skryje se, když nepotřebujete
> to a uchovává vše zašifrované na vašem počítači, bez účtu a serveru.

## 🌐 Jazyky

Canto nabízí **42 jazyků rozhraní**, každý s vlastním README. Vyberte si svůj v **Nastavení → Jazyk**;
prohledávatelný výběr používá názvy v rodném jazyce a automatický režim se řídí vaším primárním jazykem systému.
Arabština, hebrejština a perština používají text zprava doleva. Další jazykové katalogy se načítají na vyžádání.

40 nových katalogů rozhraní a 31 nových překladů README jsou strojové překlady a dosud nebyly
recenzované rodilými mluvčími. Portugalština a angličtina zůstávají původní katalogy rozhraní. Zásobníkové štítky a
nadpisy oznámení se řídí zvoleným jazykem; některé podrobnosti upozornění na integraci se vrátí do angličtiny,
a backend chyby zůstávají v portugalštině. Syntaxe názvu úlohy zachovává stávající portugalská a anglická klíčová slova.


## ✨ Proč Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Pokud žijete mezi schůzkami, PRs a malými nevyřízenými položkami, skončíte s pěti otevřenými aplikacemi. Canto dává všechno
jedno místo.

🔒 **Ve výchozím nastavení šifrováno.** Argon2id + AES-256-GCM s hlavním heslem; klíč existuje vždy pouze v paměti RAM.
Windows Hello volitelné.

🏠 **Vaše data zůstanou s vámi.** Nulová telemetrie, nulový server, není potřeba žádný účet. Záloha je jednorázově zašifrovaná
`.canto` soubor.

⏰ **Už to nezmeškáte.** 1 minutu před schůzkou a v době připomenutí se widget objeví, přehraje zvuk a
odešle upozornění s **odložením o 10 minut**.

🪶 **Světlo.** Tauri v2 (Rust + webové zobrazení systému) namísto Electron: 9,7 MB instalační program.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Vždy aktuální.** Aktualizuje se z aplikace a instaluje pouze to, co je podepsáno vlastním klíčem projektu.

</td>
</tr>
</table>

## 🧰 Funkce

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Úkoly, které vám připomínají

Denní kontrolní seznam s časem a opakováním (každý den, ve všední dny nebo týdně). Zadejte **`Daily at 9:30am`** a
připomínka je již nastavena; přidejte **`!high`** (nebo `!alta`, `!média`, `!baixa`) pro prioritu, nebo kliknutím na tečku na řádku jej cyklujte. Dlouhé nadpisy se zabalí místo toho, aby byly odříznuty. **Časovač zaostření** na jakýkoli úkol: zadejte odhad, stiskněte ▶ a pruh připnutý pod každou záložkou odpočítává čas (červený, jakmile přejdete); čas se ukládá do trezoru každou minutu. **Shrnutí dne** připraveno k vložení (úkoly, soustředěný čas, schůzky s celkovým časem, PRs/MRs otevřeno, sloučeno, zkontrolováno a uzavřeno bez sloučení), **týdenní a měsíční zpráva** ve snížení a **přetažení nevyřízených položek** ze včerejška. **Rychlé snímání** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` na macOS) zaznamenává úkol nebo poznámku z libovolné aplikace, aniž by bylo nutné otevřít widget.

</td>
</tr>
<tr>
<td>

### 📅 Začíná schůzka? Říká vám to.

Připojte se k další schůzce s `Ctrl+Alt+M` (`Ctrl+Cmd+M` na macOS). Pokud se registrace nezdaří, pokusí se Canto
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` v systému macOS); nabídka zásobníku zůstane dostupná, pokud nejsou obě dostupné.

Dnešní události pocházejí z kalendáře Google (pouze pro čtení). Před minutou widget skočí na obrazovku s
**připojte se k Meet**, přehraje zvuk a odešle systémové upozornění, bez ohledu na to, na které kartě se nacházíte, nebo i když je skrytá.
Každá karta zobrazuje odznak s vaší odpovědí (přijato, možná, odmítnuto, čeká). Kliknutím na událost zjistíte, kdo ji zorganizoval
to, program, každý host s iniciálami avataru a jeho odpovědí a přílohami, jako jsou Blížence poznámky.
V horním řádku je uveden **další volný slot** v délce alespoň 15 minut (odmítnuté pozvánky a celodenní akce ne
počet) a události, které se překrývají, získají odznak **konflikt** s názvem druhé události. Zobrazení **Dnes** vede probíhající schůzkou (zbývající čas, tlačítko připojit se, varování před střetem) nebo další, poté **den v jednom řádku** (schůzky, úkoly a volný čas v rámci pracovní doby, se započítáním času na schůzky, volný čas a konflikty) a jedna časová osa, kde jsou schůzky, úkoly s časem a volné mezery samy o sobě řadami: mezera nabízí, aby se vešla nečasovaná úloha.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Poznámky jako karty

Prohledávatelné karty s `#tags`, připnutím nahoru a filtrem značek na jedno kliknutí; každá karta zobrazuje začátek poznámky **vykreslený** (názvy, kontrolní seznamy, kód, odkazy), nikoli hrubé označení. **WYSIWYG editor** s kompaktem
formátovací řádek (tučné, kurzíva, kód, nadpis, seznamy, kontrolní seznamy, které zaškrtnete přímo v textu, bloky kódu se syntaxí
zvýrazňování, odkazy, obrázky) a označovací zkratky při psaní (`# `, `- `, `[ ] `, ` ``` `); přepínač **MD**
ukazuje hrubé markdown, což je stále způsob, jakým se poznámky ukládají, prohledávají, synchronizují a exportují. Odkazy se otevírají pomocí
`Ctrl`+kliknutí, pouze http(s). Vložte, vložte nebo připojte obrázky (PNG, JPEG, GIF, WebP až do velikosti 2 MB), každý uzavřený ve svém
zašifrovaný soubor, zobrazený uvnitř poznámky a jako miniatury na kartě; zůstávají na tomto stroji mimo `.canto`
zálohy. Zvládá tisíce poznámek: seznam je stránkovaný a vyhledávání pokrývá všechny.

</td>
</tr>
<tr>
<td>

### 📋 Schránka, která se nikdy nezapomene (nebo nevyteče)

Šifrovaná historie s vyhledáváním a pinem; rozpoznává odkazy, barvy a kód. Umístěním kurzoru na položku ji **zkopírujte přepsanou**:
JSON formátovaný nebo kompaktní, text na jednom řádku, VELKÁ nebo malá písmena (položka historie zůstane tak, jak byla). Obrovská kopie (100 MB log) ne
zmrazit cokoliv: zachová start a upozorní vás. V systému Windows přeskočí všechna hesla, která správci označí jako
citlivý.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 Vaše GitHub na první pohled

**Vyžádaná kontrola ode mě**, přidělená mně, PRs a problémy, které jsem otevřel, s PR nebo ikonou problému a kdo otevřel
to. Koncepty, PRs **čekající na vaši recenzi** a PRs **zastavení** na týden vynikají a každý PR nese malý
**Odznak CI** (úspěšný, neúspěšný, běžící nebo žádný CI) z kontrol hlavního odevzdání. Když někdo **požaduje vaše
review**, upozorní vás na to upozornění OS (ve výchozím nastavení zapnuto, v Nastavení vypněte). Filtrujte podle textu, `repo:` nebo `label:`, pouze PRs nebo pouze problémů, seřaďte podle aktualizace, vytvoření nebo komentářů a
rolujte pomocí **zobrazit více**. Přepněte do zobrazení **Komentáře** a zobrazte tabulku **Katalog komentátorů** všech, kteří okomentovali vaše PRs (avataři, odznaky mezi lidmi vs roboty, počty komentářů, vyhledávání, filtr botů, progresivní stránkování) a jejich komentáře. Podporuje také **GitLab.com a samostatně hostovaný GitLab** s 5minutovou mezipamětí, která
respektuje limit sazby. Přihlaste se pomocí osobního tokenu pouze pro čtení nebo z prohlížeče (tok zařízení).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam aniž byste opustili widget

Čtyři podkarty pro Steam: **nabídky na přání** (největší sleva jako první, každá s tím, co ušetří), **nejprodávanější**
hodnoceno, **hrát hned** (každá hra Steam hlásí za poslední dva týdny) a **katalog seřazený podle hodnocení**, stránkovaný
s **načíst více**, aby se dostal do zbytku obchodu. Každý řádek nese **obrázek kapsle**, **skóre recenze**
s vlastním zněním Steam a kolik recenzí se počítá, přeškrtnutá cena, cena v reálu a co
sleva ušetří — a seznam sečte celkovou úsporu. Veřejné seznamy potřebují pouze vaše **SteamID64**; volitelný
**Steam Web API klíč** přidává nejnovější hry s jejich hracími časy. Karta se ve výchozím nastavení spustí, o jedno zaškrtávací políčko
v Nastavení.

</td>
</tr>
<tr>
<td>

### ⚙️ Nastavení a automatické aktualizace

Změna hlavního hesla, Windows Hello, záloha `.canto`, synchronizovaná složka s automatickým sloučením (Dropbox,
OneDrive, Syncthing...), začněte systémem a sekcí **Aktualizace**, **nainstalovanou verzí** a
**nejnovější zveřejněné** vedle sebe a tlačítko pro aktualizaci a restart.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Má také 🎙️ **Schůzky**, podzáložku Agenda vedle Seznam a Den: Blíženci poznámky a přepisy z
poslední dva týdny plus `.vtt`, `.srt`, `.txt` a `.md` přepisy z místní složky, vyčištěné a prohledávatelné.

🤖 **Modely AI** (ve výchozím nastavení na liště karet, **žádný klíč nebo účet API**): LLM seřazené podle
[Artificial Analysis](https://artificialanalysis.ai) **Intelligence Index**, přečteno z jeho veřejné stránky žebříčku,
s ukazatelem skóre, tvůrcem, cenou za 1 milion tokenů a rychlostí, seřazenými podle inteligence, ceny nebo rychlosti. Vyzvedává se v
většinou jednou za 3 hodiny a přihlášení 🔔 vás upozorní, když a
model **vstoupí do top 10** nebo **vstoupí do ní** (kontrolováno každých 6 hodin, když je trezor odemčen),
"nové" a "nahoru" odznaky na týden.

🌙 **Nerušit:** v Nastavení nebo na panelu můžete ztišit upozornění na schůzky, připomenutí úkolů, upozornění na stav a další
systémové upozornění po dobu 30 min, 1 h, 2 h, do zítřka nebo dokud jej nevypnete. Zobrazí se měsíc v horní liště
když skončí; jedním kliknutím jej opět vypnete. Přežije restart a skončí sám.

🔔 **Každé upozornění na jedné obrazovce:** zvonek v záhlaví (počet a barva, když něco čeká) otevře
výstrahy přes celé okno v libovolném režimu: jedna karta na výstrahu s jejími akcemi, **zavřít vše** a co bylo
vyřešeno dnes pod nimi — bez čekání, takto se stále dostanete k dnešnímu protokolu. Z doku, kliknutí
stále otevře toto jediné upozornění v horní části normálního okna.

⌨️ **Vše pomocí klávesnice:** `Alt+1`…`Alt+9` přepínání karet, `N` vytváření, `/` vyhledávání, `F11` celá obrazovka, `Alt+L`
zámky a `?` uvádí seznam zkratek. `Ctrl+Shift+P` (`Cmd+Shift+P` na macOS) otevře **paletu příkazů** s každým
akce podle názvu: přejděte na kartu, nový úkol nebo poznámku, připojte se k další schůzce, zkopírujte shrnutí dne, přepněte vzhled, uzamkněte.

## 🎨 Šest skinů

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Výchozí</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Sklo</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Světlo</b></td>
</tr>
</table>

A **Follow system**, který spolu s OS přepíná mezi světlem a tmou. Všechny projdou AA kontrastem.

## ⬇️ Nainstalujte

Stáhněte si instalační program pro vaši platformu z **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Systém | Soubor |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (doporučeno) nebo `.msi` |
| 🍎 macOS | `.dmg` pro Apple Silicon nebo Intel |
| 🐧 Linux | `.AppImage`, `.deb` nebo `.rpm` |

1. Při prvním spuštění vytvoříte **hlavní heslo**. Neexistuje žádná obnova: ztratit heslo, ztratit data.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` v systému macOS) zobrazí a skryje widget.
3. Hotovo. Když se dodává nová verze, Canto vás upozorní a **Nastavení → Aktualizace** se aktualizuje jedním kliknutím.

> [!POZNÁMKA]
> Instalační programy ještě nejsou podepsané kódem: SmartScreen (Windows) a Gatekeeper (macOS) varují při prvním spuštění.
> Automatické aktualizace jsou před spuštěním ověřeny podle vlastního podpisu projektu.

Hotové manifesty pro winget a Homebrew (plus kostra pro Flatpak, aktuálně blokovaná) žijí v
[`packaging/`](packaging/README.md) – připraveno a ověřeno lokálně, ale dosud nebylo zveřejněno
repozitáře: publikování je ruční rozhodnutí a akce správce.

## 🔒 Bezpečnost na první pohled

| Vrstva | Ochrana |
|---|---|
| Trezor | Argon2id (19 MiB, t=2) → AES-256-GCM, nový zápis při každém zápisu, atomový zápis s `fsync` |
| Klíč | Pouze RAM, vynulováno na zámku; konfigurovatelný automatický zámek (5 až 60 minut nečinnosti, 15 minut ve výchozím nastavení) |
| Síť | pouze proces Rust mluví se sítí; webview nemá vzdálený původ (CSP) a nikdy nevidí tokeny |
| Google | volitelné, pouze `calendar.events.readonly`, `directory.readonly` (fotografie kolegů z Workspace v seznamu hostů) plus profil, OAuth s PKCE a zpětnou smyčkou |
| GitHub | volitelný, šifrovaný token; položky se otevírají, pouze pokud je odkaz `https://github.com/` |
| GitLab | volitelná, šifrovaná adresa a token; Pouze `https://`, žádná přesměrování, odkazy pouze z nakonfigurované instance |
| Aktualizace | nainstaluje pouze balíček podepsaný klíčem projektu; manipulované stahování je před spuštěním zahozeno |

Úplný model, zálohování, sloučení mezi počítači a umístění každého souboru: [docs/seguranca.md](../seguranca.md).
Našli jste chybu? [SECURITY.md](../../SECURITY.md).

## 📚 Dokumentace

| Dokument | Co je v něm |
|---|---|
| 📖 [User guide](../uso.md) | karty, opakující se úlohy, zástupce, vzhledy, usnadnění, okna, aktualizace a start se systémem |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google agenda a GitHub (osobní token nebo tok zařízení) |
| 🛡️ [Security and data](../seguranca.md) | model ohrožení, `.canto` zálohování, sloučení, změna hesla, soubory na disku |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify a objemové testy |
| 📝 [CHANGELOG](../../CHANGELOG.md) | co se změnilo v každé verzi |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | prostředí, testy, PRs a jak publikovat vydání |
| 🤖 [Agent guide](../../AGENTS.md) | smlouvy a pasti pro každého, kdo upravuje kód pomocí AI |
| ⬇️ [Installation](../instalacao.md) | Nainstalujte |
| 🗂️ [Tabs](../abas.md) | Viditelné karty |
| ⚙️ [Settings](../ajustes.md) | Nastavení |
| ⌨️ [Shortcuts](../atalhos.md) | Klávesové zkratky |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Jazyky |

## 🛠️ Vývoj

Předpoklady: [Bun](https://bun.sh) ≥ 1,2, stabilní Rust ≥ 1,85 a
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) pro váš systém.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Webviews se vytvářejí po stavu Rust a zásobník je inicializován, takže spouštěcí IPC volání nemohou závodit s nastavením.

Každý PR provozuje CI na Windows, macOS a Linux. Konvenční `fix`, `feat` a porušující commity sloučeny do `main`
získat značku SemVer, vygenerované poznámky k verzi a podepsané instalační programy vytvořené paralelně; vydání je zveřejněno po ověření (podrobnosti v
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Licence

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Vyrobeno s 🦀 Rust, ⚛️ React a ☕ pro ty, kteří žijí mezi setkáními.</sub></div>
