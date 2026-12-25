<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · **Català**</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Tasques amb recordatoris, notes, historial del porta-retalls, una agenda amb alertes de reunions, transcripcions i el teu GitHub PRs
> en una petita finestra fixada a la cantonada de la pantalla.** Apareix amb `Ctrl+Alt+C`, s'amaga quan no ho necessites
> i ho manté tot xifrat a la vostra màquina, sense compte ni servidor.

## 🌐 Idiomes

Canto ofereix **42 idiomes d'interfície**, cadascun amb el seu propi README. Trieu el vostre a **Configuració → Idioma**;
el selector de cerca utilitza noms d'idiomes natius i el mode automàtic segueix l'idioma principal del sistema.
L'àrab, l'hebreu i el persa fan servir text de dreta a esquerra. Els catàlegs d'idiomes addicionals es carreguen sota demanda.

Els 40 nous catàlegs d'interfícies i 31 noves traduccions README són traduccions automàtices i no ho han estat
revisat per parlants nadius. El portuguès i l'anglès segueixen sent els catàlegs d'interfície originals. Etiquetes de safata i
els encapçalaments de notificació segueixen l'idioma seleccionat; alguns detalls d'alerta d'integració tornen a l'anglès,
i els errors de fons romanen en portuguès. La sintaxi del títol de la tasca manté les paraules clau existents en portuguès i anglès.


## ✨ Per què Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Si vius entre reunions, PRs i petits elements pendents, acabaràs amb cinc aplicacions obertes. Canto ho posa tot
un lloc.

🔒 **Encriptat per defecte.** Argon2id + AES-256-GCM amb una contrasenya mestra; la clau només existeix a la memòria RAM.
Windows Hello opcional.

🏠 **Les teves dades es mantenen amb tu.** Telemetria zero, servidor zero, no cal cap compte. La còpia de seguretat és una única xifrada
`.canto` fitxer.

⏰ **No t'ho perdràs.** 1 minut abans d'una reunió i a l'hora del recordatori, el giny apareix, reprodueix un so i
envia una notificació amb **posposa 10 min**.

🪶 **Llum.** Tauri v2 (Rust + la vista web del sistema) en lloc de Electron: un instal·lador de 9,7 MB.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Sempre actualitzat.** Actualitzacions des de l'aplicació i només instal·la el que està signat amb la clau del projecte.

</td>
</tr>
</table>

## 🧰 Característiques

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Tasques que et recordin

Una llista de verificació diària amb temps i recurrència (cada dia, entre setmana o setmanal). Escriviu **`Daily at 9:30am`** i el
el recordatori ja està configurat; afegiu **`!high`** (o `!alta`, `!média`, `!baixa`) per a la prioritat o feu clic al punt de la fila per ciclar-lo. Els títols llargs s'emboliquen en lloc de ser tallats. **Centre el temporitzador** en qualsevol tasca: doneu-li una estimació, premeu ▶ i una barra fixada a sota de cada pestanya compta el temps en contra (vermell un cop ho passeu); el temps es guarda a la volta cada minut. **Resum del dia** llest per enganxar (tasques, temps centrat, reunions amb el temps total, PRs/MRs obert, fusionat, revisat i tancat sense fusionar), un **informe setmanal i mensual** en reducció i **extreu d'elements pendents** d'ahir. **Captura ràpida** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` a macOS) anota una tasca o una nota des de qualsevol aplicació, sense obrir el giny.

</td>
</tr>
<tr>
<td>

### 📅 Comença la reunió? T'ho diu.

Uneix-te a la propera reunió amb `Ctrl+Alt+M` (`Ctrl+Cmd+M` a macOS). Si el registre falla, Canto ho prova
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` a macOS); el menú de la safata continua disponible si tots dos no estan disponibles.

Els esdeveniments d'avui provenen del calendari Google (només de lectura). Un minut abans, el giny salta a la pantalla amb
**uneix-te a Meet**, reprodueix un so i envia una notificació del sistema, sigui quina pestanya estiguis o fins i tot si està amagada.
Cada targeta mostra una insígnia amb la teva resposta (acceptat, potser, rebutjat, esperant). Feu clic a l'esdeveniment per veure qui l'ha organitzat
això, l'agenda, cada convidat amb un avatar d'inicials i la seva resposta, i fitxers adjunts, com les notes de Gemini.
La línia superior us indica el **següent espai gratuït** d'almenys 15 minuts (les invitacions rebutjades i els esdeveniments de tot el dia no ho fan
compte), i els esdeveniments que se superposen reben una insígnia de **conflicte** que anomena l'altre esdeveniment. La vista **Avui** mostra la reunió en curs (temps restant, botó d'unió, avís d'enfrontament) o la següent, després **el dia en una línia** (reunions, tasques i temps lliure durant l'horari laboral, amb temps de reunió, temps lliure i conflictes comptats) i una línia de temps on les reunions, les tasques amb un temps i els buits lliures són files pròpies, que s'ofereixen i s'ofereixen una tasca ja desenvolupada: lluny.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Notes com a targetes

Targetes cercables amb `#tags`, fixar a la part superior i filtre d'etiquetes d'un sol clic; cada targeta mostra l'inici de la nota **representada** (títols, llistes de verificació, codi, enllaços), no la reducció en brut. Un **editor WYSIWYG** amb un compacte
barra de format (negreta, cursiva, codi, encapçalament, llistes, llistes de verificació que marqueu directament al text, blocs de codi amb sintaxi
ressaltat, enllaços, imatges) i dreceres de marcatge mentre escriviu (`# `, `- `, `[ ] `, ` ``` `); un **MD** commutador
mostra la reducció en brut, que encara és com s'emmagatzemen, cerquen, sincronitzen i exporten les notes. Els enllaços s'obren amb
`Ctrl`+clic, només http(s). Enganxeu, deixeu anar o adjunteu imatges (PNG, JPEG, GIF, WebP fins a 2 MB), cadascuna segellada pel seu compte
fitxer xifrat, que es mostra dins de la nota i com a miniatures a la targeta; es queden en aquesta màquina, fora de `.canto`
còpies de seguretat. Gestiona milers de notes: la llista està paginada i la cerca cobreix totes elles.

</td>
</tr>
<tr>
<td>

### 📋 Porta-retalls que mai oblida (ni filtra)

Historial xifrat amb cerca i pin; reconeix enllaços, colors i codi. Passeu el cursor per un element per **copiar-lo reescrit**:
Format JSON o compacte, text en una línia, MAJÚSCULA o minúscula (l'entrada de l'historial es manté com estava). Una còpia gegant (un registre de 100 MB) no ho fa
congela qualsevol cosa: manté l'inici i t'avisa. A Windows, omet qualsevol que els gestors de contrasenyes marquen com a
sensible.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 El teu GitHub d'un cop d'ull

**Revisió que m'ha sol·licitat**, assignada a mi, PRs i problemes que he obert, amb una icona PR o problema i qui ha obert
això. Destaquen els esborranys, PRs **esperant la teva revisió** i PRs **estancat** durant una setmana, i cada PR porta un petit
**Insígnia de CI** (aprovada, fallada, en execució o sense CI) de les comprovacions del seu cap commit. Quan algú **demana el teu
revisió**, us indica una notificació del sistema operatiu (activat de manera predeterminada, desactiveu-lo a Configuració). Filtra per text, `repo:` o `label:`, PRs només o només per problemes, ordena per actualització, creació o comentaris i
desplaça't amb **mostra més**. Canvia a la vista **Comentaris** per veure una graella de **Catàleg de comentaris** de tots els que han comentat el teu PRs (avatars, insígnies humanes vs bot, recomptes de comentaris, cerca, filtre de bot, paginació progressiva) i els seus comentaris. També admet **GitLab.com i GitLab** autoallotjat, amb una memòria cau de 5 minuts que
respecta el límit de tarifa. Inicieu la sessió amb un testimoni personal de només lectura o des del navegador (flux del dispositiu).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam sense sortir del giny

Quatre subpestanyes per a Steam: **ofertes de la llista de desitjos** (el descompte més gran primer, cadascuna amb el que estalvia), els **més venuts**
classificat, **juga ara** (cada joc que Steam informa durant les dues últimes setmanes) i el **catàleg ordenat per classificació**, paginat
amb **carregar més** perquè arribi a la resta de la botiga. Cada fila inclou l'**art de la càpsula**, la **puntuació de la revisió**
amb la redacció pròpia de Steam i quantes ressenyes compta, el preu ratllat, el preu en reals i quin és el
estalvis de descompte, i la llista suma l'estalvi total. Les llistes públiques només necessiten el vostre **SteamID64**; una opcional
La clau **Steam Web API** afegeix els jocs recents amb els seus temps de joc. La pestanya comença de manera predeterminada, a una casella de selecció
a Configuració.

</td>
</tr>
<tr>
<td>

### ⚙️ Configuració i actualitzacions automàtiques

Canvi de contrasenya mestra, Windows Hello, `.canto` còpia de seguretat, una carpeta sincronitzada amb fusió automàtica (Dropbox,
OneDrive, Syncthing...), comença amb el sistema i la secció **Actualitzacions**, amb la **versió instal·lada** i
el **últim publicat** un al costat de l'altre i un botó per actualitzar i reiniciar.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

També té 🎙️ **Reunions**, una subpestanya de l'Agenda al costat de Llista i Dia: notes i transcripcions de Gemini de
les dues últimes setmanes, més transcripcions de `.vtt`, `.srt`, `.txt` i `.md` d'una carpeta local, netejades i cercables.

🤖 **Models AI** (a la barra de pestanyes per defecte, **sense clau o compte API**): LLM classificats per
[Artificial Analysis](https://artificialanalysis.ai) **Intelligence Index**, llegit des de la seva pàgina de classificació pública,
amb una barra de puntuació, un creador, un preu per 1M de fitxes i una velocitat, ordenables per intel·ligència, preu o velocitat. Arriba a
la majoria un cop cada 3 hores, i l'opt-in 🔔 t'avisa quan a
el model **entra als 10 primers** o **puja dins d'ell** (comprovat cada 6 hores mentre la volta està desbloquejada), amb
insígnies "nous" i "amunt" durant una setmana.

🌙 **No molestis:** a Configuració o a la safata, silencia les alertes de reunió, recordatoris de tasques, alertes d'estat i cada
notificació del sistema durant 30 min, 1 h, 2 h, fins demà o fins que el desactiveu. Es mostra una lluna a la barra superior
quan s'acaba; un clic el torna a apagar. Sobreviu a un reinici i acaba pel seu compte.

🔔 **Totes les alertes en una pantalla:** la campana de la capçalera (comptar i colorear quan hi ha alguna cosa pendent) obre el
alertes a tota la finestra en qualsevol mode: una targeta per alerta amb les seves accions, **descartar totes** i què va ser
resolt avui sota ells; sense res pendent, és com encara arribeu al registre d'avui. Des del moll, un clic
encara obre aquesta alerta única a la part superior de la finestra normal.

⌨️ **Tot per teclat:** `Alt+1`…`Alt+9` canvi de pestanyes, `N` crea, `/` cerca, `F11` pantalla completa, `Alt+L`
bloqueja i `?` enumera les dreceres. `Ctrl+Shift+P` (`Cmd+Shift+P` a macOS) obre una **paleta d'ordres** amb cada
acció pel nom: vés a una pestanya, una tasca o una nota nova, uneix-te a la propera reunió, copia el resum del dia, canvia de pell, bloqueja.

## 🎨 Sis pells

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Per defecte</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Glass</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Llum</b></td>
</tr>
</table>

I **Seguir el sistema**, que canvia entre clar i fosc juntament amb el sistema operatiu. Tots passen el contrast AA.

## ⬇️ Instal·la

Descarrega l'instal·lador de la teva plataforma des de **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Sistema | Fitxer |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (recomanat) o `.msi` |
| 🍎 macOS | `.dmg` per a Apple Silicon o Intel |
| 🐧 Linux | `.AppImage`, `.deb` o `.rpm` |

1. A la primera execució, creeu la **contrasenya mestra**. No hi ha recuperació: perd la contrasenya, perd les dades.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` a macOS) mostra i amaga el giny.
3. Fet. Quan s'envia una versió nova, Canto t'avisa i **Configuració → Actualitzacions** s'actualitza amb un sol clic.

> [!NOTA]
> Els instal·ladors encara no estan signats amb codi: SmartScreen (Windows) i Gatekeeper (macOS) adverteixen al primer llançament.
> Les actualitzacions automàtiques es verifiquen amb la pròpia signatura del projecte abans d'executar-se.

Els manifestos preparats per a winget i Homebrew (a més d'un esquelet per a Flatpak, actualment bloquejat) viuen a
[`packaging/`](packaging/README.md) — preparat i verificat localment, però encara no publicat a aquests
repositoris: la publicació és una decisió i acció manual del responsable.

## 🔒 Seguretat d'un cop d'ull

| Capa | Protecció |
|---|---|
| Volta | Argon2id (19 MiB, t=2) → AES-256-GCM, un nou noce a cada escriptura, escriptura atòmica amb `fsync` |
| Clau | Només RAM, posat a zero al bloqueig; bloqueig automàtic configurable (de 5 a 60 minuts inactiu, 15 minuts per defecte) |
| Xarxa | només el procés Rust parla amb la xarxa; la vista web no té cap origen remot (CSP) i mai no veu testimonis |
| Google | opcional, només `calendar.events.readonly`, `directory.readonly` (fotos dels companys de l'espai de treball a la llista de convidats) més el perfil, OAuth amb PKCE i loopback |
| GitHub | testimoni xifrat opcional; els elements només s'obren si l'enllaç és `https://github.com/` |
| GitLab | adreça i testimoni opcionals encriptats; Només `https://`, sense redireccions, només enllaços des de la instància configurada |
| Actualitzacions | només instal·la un paquet signat per la clau del projecte; una baixada manipulada es descarta abans d'executar-se |

Model complet, còpia de seguretat, fusió entre màquines i on es troba cada fitxer: [docs/seguranca.md](../seguranca.md).
Trobeu un defecte? [SECURITY.md](../../SECURITY.md).

## 📚 Documentació

| Document | Què hi ha dins |
|---|---|
| 📖 [User guide](../uso.md) | pestanyes, tasques recurrents, dreceres, aspectes, accessibilitat, finestra, actualitzacions i començar amb el sistema |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google agenda i GitHub (token personal o flux de dispositiu) |
| 🛡️ [Security and data](../seguranca.md) | model d'amenaça, `.canto` còpia de seguretat, fusió, canvi de contrasenya, fitxers al disc |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify i proves de volum |
| 📝 [CHANGELOG](../../CHANGELOG.md) | què ha canviat en cada versió |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | entorn, proves, PRs i com publicar una versió |
| 🤖 [Agent guide](../../AGENTS.md) | contractes i trampes per a qualsevol persona que editi el codi amb AI |
| ⬇️ [Installation](../instalacao.md) | Instal·la |
| 🗂️ [Tabs](../abas.md) | Pestanyes visibles |
| ⚙️ [Settings](../ajustes.md) | Configuració |
| ⌨️ [Shortcuts](../atalhos.md) | Dreceres de teclat |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Idiomes |

## 🛠️ Desenvolupament

Prerequisits: [Bun](https://bun.sh) ≥ 1,2, estable Rust ≥ 1,85 i el
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) per al vostre sistema.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Les vistes web es creen després de l'estat Rust i la safata s'inicialitza, de manera que les trucades IPC d'inici no poden configurar-se com a cursa.

Cada PR executa CI a Windows, macOS i Linux. `fix`, `feat` i compromisos de ruptura fusionats a `main` convencionals
obtenir una etiqueta SemVer, notes de llançament generades i instal·ladors signats construïts en paral·lel; el llançament es publica després de la verificació (detalls a
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Llicència

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Elaborat amb 🦀 Rust, ⚛️ React i ☕ per als que viuen entre reunions.</sub></div>
