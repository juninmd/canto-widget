<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · **Slovenščina** · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Opravila z opomniki, opombami, zgodovino odložišča, dnevnim redom z opozorili o sestankih, prepisi in vašimi GitHub PRs
> v majhnem oknu, pripetem v kotu zaslona.** Pojavi se z `Ctrl+Alt+C`, skrije, ko ne potrebujete
> in ohranja vse šifrirano na vašem računalniku, brez računa in strežnika.

## 🌐 Jeziki

Canto ponuja **42 jezikov vmesnika**, od katerih ima vsak svoj README. Izberite svojega v **Nastavitve → Jezik**;
izbirnik, po katerem je mogoče iskati, uporablja imena maternih jezikov, samodejni način pa sledi vašemu primarnemu sistemskemu jeziku.
Arabščina, hebrejščina in perzijščina uporabljajo besedilo od desne proti levi. Dodatni jezikovni katalogi se naložijo na zahtevo.

40 novih katalogov vmesnikov in 31 novih prevodov README so strojni prevodi in niso bili
pregledali naravni govorci. Portugalski in angleški jezik ostajata izvirna kataloga vmesnikov. Etikete na pladnjih in
naslovi obvestil sledijo izbranemu jeziku; nekateri podatki opozorila o integraciji so v angleščini,
in napake v ozadju ostanejo v portugalščini. Sintaksa naslova opravila ohranja obstoječe portugalske in angleške ključne besede.


## ✨ Zakaj Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Če živite med sestanki, PRs in majhnimi čakajočimi elementi, imate na koncu odprtih pet aplikacij. Canto vsebuje vse
eno mesto.

🔒 **Privzeto šifrirano.** Argon2id + AES-256-GCM z glavnim geslom; ključ obstaja le v RAM-u.
Windows Hello neobvezno.

🏠 **Vaši podatki ostanejo pri vas.** Nič telemetrije, nič strežnika, račun ni potreben. Varnostna kopija je enojno šifrirana
`.canto` datoteka.

⏰ **Ne boste ga zamudili.** 1 minuto pred sestankom in ob času opomnika se pripomoček prikaže, predvaja zvok in
pošlje obvestilo z **dremež 10 min**.

🪶 **Light.** Tauri v2 (Rust + spletni pogled sistema) namesto Electron: 9,7 MB namestitveni program.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Vedno posodobljen.** Posodablja znotraj aplikacije in namesti samo tisto, kar je podpisano z lastnim ključem projekta.

</td>
</tr>
</table>

## 🧰 Lastnosti

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Naloge, ki te spominjajo

Dnevni kontrolni seznam s časom in ponavljanjem (vsak dan, med tednom ali tedensko). Vnesite **`Daily at 9:30am`** in
opomnik je že nastavljen; dodajte **`!high`** (ali `!alta`, `!média`, `!baixa`) za prednost ali kliknite piko v vrstici, da jo krožite. Dolgi naslovi se zavijejo, namesto da bi bili odrezani. **Osredotočite časovnik** na katero koli opravilo: ocenite ga, pritisnite ▶ in vrstica, pripeta pod vsakim zavihkom, odšteje čas glede na to (rdeča, ko greste čez); čas se vsako minuto shrani v trezor. **Povzetek dneva**, pripravljen za lepljenje (opravila, osredotočeni čas, sestanki s skupnim časom, PRs/MRs odprtih, združenih, pregledanih in zaprtih brez združevanja), **tedensko in mesečno poročilo** v oznaki in **povlecite čakajoče elemente** od včeraj. **Hitro zajemanje** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` v sistemu macOS) zapiše nalogo ali opombo iz katere koli aplikacije, ne da bi morali odpreti gradnik.

</td>
</tr>
<tr>
<td>

### 📅 Se srečanje začenja? To vam pove.

Pridružite se naslednjemu sestanku z `Ctrl+Alt+M` (`Ctrl+Cmd+M` v macOS). Če registracija ne uspe, poskusi Canto
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` v macOS); meni pladnja ostane na voljo, če oba nista na voljo.

Današnji dogodki prihajajo iz koledarja Google (samo za branje). Minuto prej gradnik skoči na zaslon z
**pridružite se Meet**, predvaja zvok in pošlje sistemsko obvestilo, ne glede na to, na katerem zavihku ste ali četudi je skrit.
Vsaka kartica prikazuje značko z vašim odgovorom (sprejeto, morda, zavrnjeno, čaka). Kliknite dogodek, da vidite, kdo ga je organiziral
to, dnevni red, vsak gost z začetnicami avatarja in njihovim odgovorom ter priponke, kot so Geminijevi zapiski.
Zgornja vrstica vam pove **naslednji prosti termin** za vsaj 15 minut (zavrnjena povabila in celodnevni dogodki ne
štetje), dogodki, ki se prekrivajo, pa dobijo značko **konflikt**, ki poimenuje drugi dogodek. Pogled **Danes** vodi s sestankom v teku (preostali čas, gumb za pridružitev, opozorilo o sporu) ali naslednjim, nato pa **dan v eni vrstici** (sestanki, opravila in prosti čas med delovnimi urami, s preštetimi časi sestankov, prostim časom in konflikti) in eno časovnico, kjer so sestanki, opravila s časom in proste vrzeli vrstice zase: vrzel ponuja, da se prilega neodmerjenemu opravilu, in kar je že čez, se zloži stran.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Beležke kot kartice

Iskalne kartice z `#tags`, pripenjanje na vrh in filter oznak z enim klikom; vsaka kartica prikazuje začetek **upodobljene** opombe (naslovi, kontrolni seznami, koda, povezave), ne neobdelane oznake. **Urejevalnik WYSIWYG** s kompaktnim
vrstica za oblikovanje (krepko, ležeče, koda, naslov, seznami, kontrolni seznami, ki jih označite neposredno v besedilu, bloki kode s sintakso
označevanje, povezave, slike) in bližnjice za označevanje med tipkanjem (`# `, `- `, `[ ] `, ` ``` `); preklop **MD**
prikazuje neobdelano oznako, kar je še vedno način, kako se zapiski shranjujejo, iščejo, sinhronizirajo in izvažajo. Povezave se odprejo z
`Ctrl`+klik, samo http(s). Prilepite, spustite ali priložite slike (PNG, JPEG, GIF, WebP do 2 MB), vsaka zapečatena v svojem
šifrirana datoteka, prikazana znotraj beležke in kot sličice na kartici; ostanejo na tem stroju, zunaj `.canto`
varnostne kopije. Obdeluje na tisoče zapiskov: seznam je listan in iskanje zajema vse.

</td>
</tr>
<tr>
<td>

### 📋 Odložišče, ki nikoli ne pozabi (ali pušča)

Šifrirana zgodovina z iskanjem in pin-om; prepozna povezave, barve in kodo. Premaknite miškin kazalec na element, da ga **prepišete**:
JSON formatiran ali strnjen, besedilo v eni vrstici, VELIKE ali male ČRKE (vnos v zgodovino ostane tak, kot je bil). Ogromna kopija (100 MB dnevnika) ne
zamrzni karkoli: obdrži začetek in te opozori. V sistemu Windows preskoči vse, kar upravitelji gesel označijo kot
občutljiva.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 Vaš GitHub na prvi pogled

**Zahtevan pregled**, dodeljen meni, PRs in težave, ki sem jih odprl, z PR ali ikono težave in kdo je odprl
to. Izstopajo osnutki, PRs **čakajo na vaš pregled** in PRs **zastoj** en teden, vsak PR pa vsebuje majhno
**Značka CI** (opravljeno, neuspešno, v teku ali brez CI) iz preverjanj njegove glavne potrditve. Ko nekdo **zahteva vašo
pregled**, vam sporoči obvestilo OS (privzeto vklopljeno, izklopite v nastavitvah). Filtrirajte po besedilu, `repo:` ali `label:`, samo PRs ali samo težave, razvrstite po posodobitvi, ustvarjanju ali komentarjih in
pomaknite se s **pokaži več**. Preklopite na pogled **Komentarji**, če si želite ogledati mrežo **Kataloga komentatorjev** vseh, ki so komentirali vaš PRs (avatarji, značke med ljudmi in roboti, število komentarjev, iskanje, filter botov, progresivno številčenje strani) in njihove komentarje. Podpira tudi **GitLab.com in GitLab** s 5-minutnim predpomnilnikom, ki
upošteva omejitev stopnje. Prijavite se z osebnim žetonom samo za branje ali iz brskalnika (pretok naprave).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam, ne da bi zapustili pripomoček

Štirje podzavihki za Steam: **ponudbe na seznamu želja** (najprej največji popust, vsak s svojim prihrankom), **najbolje prodajani**
razvrščeno, **igraj zdaj** (vsaka igra Steam poroča za zadnja dva tedna) in **katalog, razvrščen po oceni**, strani
z **naloži več**, da doseže preostalo trgovino. Vsaka vrstica nosi **umetnost kapsule**, **oceno ocene**
z lastnim besedilom Steam in številom ocen šteje, prečrtano ceno, ceno v realih in kaj
popust prihrani — in seznam sešteje skupni prihranek. Javni seznami potrebujejo samo vaš **SteamID64**; neobvezno
**Steam Web API tipka** doda nedavne igre z njihovimi igralnimi časi. Zavihek se privzeto začne, eno potrditveno polje stran
v nastavitvah.

</td>
</tr>
<tr>
<td>

### ⚙️ Nastavitve in samodejne posodobitve

Sprememba glavnega gesla, varnostna kopija Windows Hello, `.canto`, sinhronizirana mapa s samodejnim spajanjem (Dropbox,
OneDrive, Syncthing ...), začnite s sistemom in razdelkom **Posodobitve**, z **nameščeno različico** in
**najnovejše objavljene** enega ob drugem in gumb za posodobitev in ponovni zagon.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Ima tudi 🎙️ **Sestanke**, podzavihek dnevnega reda poleg seznama in dneva: Geminijeve opombe in prepisi iz
zadnja dva tedna ter prepisi `.vtt`, `.srt`, `.txt` in `.md` iz lokalne mape, očiščeni in po njih je mogoče iskati.

🤖 **Modeli AI** (v vrstici z zavihki privzeto, **brez ključa API ali računa**): LLM-ji, razvrščeni po
[Artificial Analysis](https://artificialanalysis.ai) **Inteligenčni indeks**, preberite na njegovi javni strani lestvice najboljših,
z lestvico rezultatov, ustvarjalcem, ceno za 1 milijon žetonov in hitrostjo, razvrstljivo po inteligenci, ceni ali hitrosti. Pridobi pri
večinoma enkrat na 3 ure, privolitev 🔔 pa vas obvesti, ko a
model **vstopi med prvih 10** ali **spleza znotraj nje** (preverjeno vsakih 6 ur, ko je trezor odklenjen), z
značke "novo" in "zgoraj" za en teden.

🌙 **Ne moti:** v nastavitvah ali na pladnju utišajte opozorila o sestankih, opomnike za opravila, opozorila o stanju in vsako
sistemsko obveščanje 30 min, 1 h, 2 h, do jutri ali dokler ga ne izklopite. V zgornji vrstici se prikaže luna
ko se konča; en klik ga ponovno izklopi. Preživi ponovni zagon in se konča sam.

🔔 **Vsako opozorilo na enem zaslonu:** zvonec v glavi (štetje in barva, ko je karkoli na čakanju) odpre
opozorila čez celotno okno v katerem koli načinu: ena kartica na opozorilo z dejanji, **opusti vse** in kaj je bilo
rešeno danes pod njimi — brez ničesar čakajočega, tako še vedno pridete do današnjega dnevnika. Iz doka, klik
še vedno odpre to eno samo opozorilo na vrhu običajnega okna.

⌨️ **Vse s tipkovnico:** `Alt+1`…`Alt+9` preklaplja med zavihki, `N` ustvarja, `/` išče, `F11` celozaslonski način, `Alt+L`
zaklene in `?` navede bližnjice. `Ctrl+Shift+P` (`Cmd+Shift+P` v macOS) odpre **ukazno paleto** z vsakim
dejanje po imenu: pojdi na zavihek, novo opravilo ali beležko, pridruži se naslednjemu sestanku, kopiraj povzetek dneva, zamenjaj preobleko, zakleni.

## 🎨 Šest preoblek

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Privzeto</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Steklo</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Light</b></td>
</tr>
</table>

In **Follow system**, ki preklaplja med svetlobo in temo skupaj z OS. Vsi prestanejo AA kontrast.

## ⬇️ Namestite

Prenesite namestitveni program za svojo platformo iz **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Sistem | Datoteka |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (priporočeno) ali `.msi` |
| 🍎 macOS | `.dmg` za Apple Silicon ali Intel |
| 🐧 Linux | `.AppImage`, `.deb` ali `.rpm` |

1. Ob prvem zagonu ustvarite **glavno geslo**. Ni obnovitve: izgubite geslo, izgubite podatke.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` v macOS) prikaže in skrije gradnik.
3. Končano. Ko je poslana nova različica, vas Canto obvesti in **Nastavitve → Posodobitve** se posodobi z enim klikom.

> [!OPOMBA]
> Namestitveni programi še niso podpisani s kodo: SmartScreen (Windows) in Gatekeeper (macOS) opozorita ob prvem zagonu.
> Samodejne posodobitve se pred zagonom preverijo glede na lastni podpis projekta.

Pripravljeni manifesti za winget in Homebrew (plus okostje za Flatpak, trenutno blokiran) živijo v
[`packaging/`](packaging/README.md) — pripravljeno in preverjeno lokalno, vendar še ni objavljeno
repozitoriji: objava je ročna odločitev in dejanje vzdrževalca.

## 🔒 Varnost na prvi pogled

| Plast | Zaščita |
|---|---|
| Trezor | Argon2id (19 MiB, t=2) → AES-256-GCM, svež nonce ob vsakem pisanju, atomsko pisanje z `fsync` |
| Ključ | Samo RAM, na ničlo ob zaklepanju; nastavljivo samodejno zaklepanje (5 do 60 min mirovanja, 15 min privzeto) |
| Omrežje | samo proces Rust komunicira z omrežjem; spletni pogled nima oddaljenega izvora (CSP) in nikoli ne vidi žetonov |
| Google | neobvezno, samo `calendar.events.readonly`, `directory.readonly` (fotografije sodelavcev iz delovnega prostora na seznamu gostov) plus profil, OAuth z PKCE in povratno zanko |
| GitHub | neobvezen, šifriran žeton; predmeti se odprejo le, če je povezava `https://github.com/` |
| GitLab | neobvezen, šifriran naslov in žeton; Samo `https://`, brez preusmeritev, povezave samo iz konfiguriranega primerka |
| Posodobitve | namesti samo paket, podpisan s ključem projekta; prirejen prenos se pred izvajanjem zavrže |

Celoten model, varnostna kopija, združitev med stroji in kje je posamezna datoteka: [docs/seguranca.md](../seguranca.md).
Ste našli napako? [SECURITY.md](../../SECURITY.md).

## 📚 Dokumentacija

| Dokument | Kaj je notri |
|---|---|
| 📖 [User guide](../uso.md) | zavihki, ponavljajoča se opravila, bližnjice, preobleke, dostopnost, okno, posodobitve in zagon s sistemom |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google dnevni red in GitHub (osebni žeton ali tok naprave) |
| 🛡️ [Security and data](../seguranca.md) | model groženj, varnostno kopiranje `.canto`, spajanje, sprememba gesla, datoteke na disku |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify in testi glasnosti |
| 📝 [CHANGELOG](../../CHANGELOG.md) | kaj se je spremenilo v posamezni različici |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | okolje, testi, PRs in kako objaviti izdajo |
| 🤖 [Agent guide](../../AGENTS.md) | pogodbe in pasti za vse, ki urejajo kodo z AI |
| ⬇️ [Installation](../instalacao.md) | Namestite |
| 🗂️ [Tabs](../abas.md) | Vidni zavihki |
| ⚙️ [Settings](../ajustes.md) | nastavitve |
| ⌨️ [Shortcuts](../atalhos.md) | Bližnjice na tipkovnici |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Jeziki |

## 🛠️ Razvoj

Predpogoji: [Bun](https://bun.sh) ≥ 1.2, stabilen Rust ≥ 1.85 in
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) za vaš sistem.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Spletni pogledi so ustvarjeni po stanju Rust in pladenj se inicializira, zato zagonski klici IPC ne morejo tekmovati pri nastavitvi.

Vsak PR izvaja CI v sistemih Windows, macOS in Linux. Običajni `fix`, `feat` in kršitve zavez združeni v `main`
pridobite oznako SemVer, ustvarjene opombe ob izdaji in podpisane namestitvene programe, zgrajene vzporedno; objava je objavljena po preverjanju (podrobnosti v
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Licenca

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Made with 🦀 Rust, ⚛️ React in ☕ za tiste, ki živijo med sestanki.</sub></div>
