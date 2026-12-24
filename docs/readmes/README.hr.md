<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · **Hrvatski** · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Zadaci s podsjetnicima, bilješkama, poviješću međuspremnika, dnevnim redom s upozorenjima o sastancima, transkriptima i vašim GitHub PRs
> u malom prozoru pričvršćenom za kut zaslona.** Iskače s `Ctrl+Alt+C`, skriva se kada vam ne treba
> i čuva sve šifrirano na vašem računalu, bez računa i poslužitelja.

## 🌐 jezici

Canto nudi **42 jezika sučelja**, svaki sa svojim README-om. Odaberite svoj u **Postavke → Jezik**;
birač koji se može pretraživati ​​koristi imena na materinjem jeziku, a automatski način rada prati vaš primarni jezik sustava.
Arapski, hebrejski i perzijski koriste tekst zdesna nalijevo. Dodatni jezični katalozi učitavaju se na zahtjev.

40 novih kataloga sučelja i 31 novi prijevod README strojni su prijevodi i nisu bili
recenzirali izvorni govornici. Portugalski i engleski ostaju izvorni katalozi sučelja. Naljepnice za ladice i
naslovi obavijesti slijede odabrani jezik; neki detalji upozorenja o integraciji vraćaju se na engleski,
a pozadinske pogreške ostaju na portugalskom. Sintaksa naslova zadatka zadržava postojeće portugalske i engleske ključne riječi.


## ✨ Zašto Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Ako živite između sastanaka, PRs i malih stavki na čekanju, završit ćete s pet otvorenih aplikacija. Canto stavlja sve
jedno mjesto.

🔒 **Kriptirano prema zadanim postavkama.** Argon2id + AES-256-GCM s glavnom lozinkom; ključ postoji samo u RAM-u.
Windows Hello izborno.

🏠 **Vaši podaci ostaju s vama.** Bez telemetrije, bez poslužitelja, nije potreban račun. Sigurnosna kopija je jednostruko šifrirana
`.canto` datoteka.

⏰ **Nećete ga propustiti.** 1 minutu prije sastanka i u vrijeme podsjetnika, widget se pojavljuje, reproducira zvuk i
šalje obavijest s **odgodi 10 min**.

🪶 **Lagano.** Tauri v2 (Rust + web-prikaz sustava) umjesto Electron: program za instalaciju od 9,7 MB.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Uvijek ažuran.** Ažurira se unutar aplikacije i instalira samo ono što je potpisano vlastitim ključem projekta.

</td>
</tr>
</table>

## 🧰 Značajke

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Zadaci koji vas podsjećaju

Dnevni kontrolni popis s vremenom i ponavljanjem (svaki dan, radnim danima ili tjedno). Upišite **`Daily at 9:30am`** i
podsjetnik je već postavljen; dodajte **`!high`** (ili `!alta`, `!média`, `!baixa`) za prioritet ili kliknite točku na retku da biste ga kružili. Dugi naslovi omotani su umjesto da budu odrezani. **Fokusirajte mjerač vremena** na bilo koji zadatak: dajte mu procjenu, pritisnite ▶ i traka prikvačena ispod svake kartice računa vrijeme u odnosu na njega (crvena kada prijeđete preko); vrijeme se sprema u trezor svake minute. **Dnevni sažetak** spreman za lijepljenje (zadaci, fokusirano vrijeme, sastanci s ukupnim vremenom, PRs/MRs otvorenih, spojenih, pregledanih i zatvorenih bez spajanja), **tjedno i mjesečno izvješće** u markdownu i **povlačenje stavki na čekanju** od jučer. **Brzo snimanje** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` na macOS-u) zapisuje zadatak ili bilješku iz bilo koje aplikacije, bez otvaranja widgeta.

</td>
</tr>
<tr>
<td>

### 📅 Sastanak počinje? To vam govori.

Pridružite se sljedećem sastanku s `Ctrl+Alt+M` (`Ctrl+Cmd+M` na macOS-u). Ako registracija ne uspije, pokušava Canto
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` na macOS-u); izbornik trake ostaje dostupan ako oba nisu dostupna.

Današnji događaji dolaze iz kalendara Google (samo za čitanje). Minutu prije, widget skače na zaslon sa
**pridružite se Meet**, reproducira zvuk i šalje obavijest sustava, bez obzira na kartici na kojoj se nalazite ili čak i ako je skrivena.
Svaka kartica prikazuje značku s vašim odgovorom (prihvaćen, možda, odbijen, na čekanju). Kliknite događaj da biste vidjeli tko ga je organizirao
to, dnevni red, svaki gost s inicijalima avatara i njihovim odgovorom i prilozima, poput Geminijevih bilješki.
Gornji redak govori vam o **sljedećem slobodnom terminu** od najmanje 15 minuta (odbijene pozivnice i cjelodnevni događaji ne
broj), a događaji koji se preklapaju dobivaju značku **sukoba** koja imenuje drugi događaj. Pogled **Danas** vodi sa sastankom koji je u tijeku (preostalo vrijeme, gumb za pridruživanje, upozorenje o sukobu) ili sljedećim, zatim **dan u jednom retku** (sastanci, zadaci i slobodno vrijeme tijekom radnog vremena, s uračunatim vremenom sastanka, slobodnim vremenom i sukobima) i jednom vremenskom trakom gdje su sastanci, zadaci s vremenom i slobodnim prazninama vlastiti redovi: praznina nudi uklapanje neodređenog zadatka, a ono što je već prekomotava.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Bilješke kao kartice

Kartice koje se mogu pretraživati s `#tags`, prikvači na vrh i filtar oznake jednim klikom; svaka kartica prikazuje početak **renderirane** bilješke (naslovi, popisi za provjeru, kod, poveznice), a ne sirovo označavanje. **WYSIWYG uređivač** s kompaktnim
traka za oblikovanje (podebljano, kurziv, kod, naslov, popisi, popisi za provjeru koje označavate u tekstu, blokovi koda sa sintaksom
isticanje, veze, slike) i prečaci za označavanje dok upisujete (`# `, `- `, `[ ] `, ` ``` `); **MD** prekidač
prikazuje neobrađeno označavanje, što je i dalje način na koji se bilješke pohranjuju, pretražuju, sinkroniziraju i izvoze. Linkovi se otvaraju sa
`Ctrl`+klik, samo http(s). Zalijepite, ispustite ili priložite slike (PNG, JPEG, GIF, WebP do 2 MB), svaka zapečaćena u svom
šifrirana datoteka, prikazana unutar bilješke i kao sličice na kartici; ostaju na ovom stroju, izvan `.canto`
sigurnosne kopije. Obrađuje tisuće bilješki: popis je listan i pretraživanje ih pokriva sve.

</td>
</tr>
<tr>
<td>

### 📋 Međuspremnik koji nikad ne zaboravlja (ili ne curi)

Šifrirana povijest s pretraživanjem i pin-om; prepoznaje poveznice, boje i kod. Zadržite pokazivač miša nad stavkom da biste je **prepisali**:
JSON formatiran ili kompaktan, tekst u jednom retku, VELIKA ili mala slova (unos u povijest ostaje kakav je bio). Ogromna kopija (dnevnik od 100 MB) ne
zamrzni bilo što: zadržava početak i upozorava te. U sustavu Windows preskače ono što upravitelji lozinki označe kao
osjetljiva.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 Vaš GitHub na prvi pogled

**Od mene je zatražen pregled**, dodijeljen meni, PRs i problemi koje sam otvorio, s PR ili ikonom problema i tko je otvorio
to. Nacrti, PRs **čekaju vašu recenziju** i PRs **odloženo** tjedan dana ističu se, a svaki PR nosi mali
**CI bedž** (prošao, nije prošao, izvodi se ili nema CI) iz provjera glavnog izvršenja. Kada netko **zahtijeva vaš
pregled**, kaže vam obavijest OS-a (uključeno prema zadanim postavkama, isključite ga u postavkama). Filtrirajte po tekstu, `repo:` ili `label:`, samo PRs ili samo problemima, sortirajte po ažuriranju, izradi ili komentarima i
pomičite se pomoću **prikaži više**. Prebacite se na prikaz **Komentari** da biste vidjeli mrežu **Kataloga komentatora** svih koji su komentirali vaš PRs (avatare, značke ljudi u odnosu na botove, broj komentara, pretraživanje, filtar botova, progresivno označavanje stranica) i njihove komentare. Također podržava **GitLab.com i GitLab** s vlastitim hostom, s 5-minutnom predmemorijom koja
poštuje ograničenje stope. Prijavite se s osobnim tokenom samo za čitanje ili iz preglednika (tijek uređaja).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam bez napuštanja widgeta

Četiri podkartice za Steam: **ponude s popisa želja** (najprije najveći popust, svaki s uštedom), **najprodavaniji**
rangiran, **igraj sada** (svaka igra Steam izvješća za posljednja dva tjedna) i **katalog poredan po ocjeni**, stranicama
s **učitajte više** tako da stigne do ostatka trgovine. Svaki red nosi **capsule art**, **ocjenu recenzije**
s vlastitim tekstom Steam i koliko pregleda broji, prekriženom cijenom, cijenom u realima i što
popust štedi — a popis zbraja ukupnu uštedu. Javni popisi trebaju samo vaše **SteamID64**; izborno
**Steam Tipka Web API** dodaje nedavne igre s njihovim vremenom igranja. Kartica prema zadanim postavkama počinje, jedan potvrdni okvir dalje
u Postavkama.

</td>
</tr>
<tr>
<td>

### ⚙️ Postavke i automatska ažuriranja

Promjena glavne lozinke, sigurnosna kopija Windows Hello, `.canto`, sinkronizirana mapa s automatskim spajanjem (Dropbox,
OneDrive, Syncthing...), počnite sa sustavom i odjeljkom **Ažuriranja**, s **instaliranom verzijom** i
**posljednje objavljeno** jedno uz drugo i gumb za ažuriranje i ponovno pokretanje.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Također ima 🎙️ **Sastanci**, podkarticu dnevnog reda uz popis i dan: Geminijeve bilješke i transkripte s
posljednja dva tjedna, plus prijepisi `.vtt`, `.srt`, `.txt` i `.md` iz lokalne mape, očišćeni i pretraživi.

🤖 **AI modeli** (na traci kartica prema zadanim postavkama, **bez ključa API ili računa**): LLM rangirani prema
[Artificial Analysis](https://artificialanalysis.ai) **Indeks inteligencije**, pročitajte s njegove javne stranice s ljestvicama,
s bodovnom trakom, kreatorom, cijenom za 1M tokena i brzinom, razvrstavanje po inteligenciji, cijeni ili brzini. Dohvaća na
najviše jednom svaka 3 sata, a opcija za uključivanje 🔔 obavještava vas kada a
model **ulazi u prvih 10** ili se **penje unutar njega** (provjerava se svakih 6 sati dok je trezor otključan), s
"novi" i "up" značke za tjedan dana.

🌙 **Ne uznemiravaj:** u Postavkama ili traci, utišajte upozorenja o sastancima, podsjetnike na zadatke, upozorenja o statusu i svaki
obavijest sustava na 30 min, 1 h, 2 h, do sutra ili dok ga ne isključite. Prikazuje se mjesec u gornjoj traci
kada završi; jedan klik ga ponovno isključuje. Preživi ponovno pokretanje i završi sam od sebe.

🔔 **Svako upozorenje na jednom zaslonu:** zvono u zaglavlju (broji i oboji kada je nešto na čekanju) otvara
upozorenja preko cijelog prozora u bilo kojem načinu rada: jedna kartica po upozorenju sa svojim radnjama, **odbaci sve** i što je
riješeno danas pod njima — bez ičega na čekanju, tako još uvijek dolazite do današnjeg dnevnika. S doka, klik
i dalje otvara to jedno upozorenje na vrhu uobičajenog prozora.

⌨️ **Sve pomoću tipkovnice:** `Alt+1`…`Alt+9` mijenjanje kartica, `N` kreira, `/` pretraživanja, `F11` cijeli zaslon, `Alt+L`
zaključava i `?` navodi prečace. `Ctrl+Shift+P` (`Cmd+Shift+P` na macOS-u) otvara **paletu naredbi** sa svakim
akcija prema nazivu: idite na karticu, novi zadatak ili bilješku, pridružite se sljedećem sastanku, kopirajte dnevni sažetak, promijenite masku, zaključajte.

## 🎨 Šest skinova

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Zadano</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Staklo</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Light</b></td>
</tr>
</table>

I **Follow system**, koji se prebacuje između svjetla i tame zajedno s OS-om. Svi prolaze AA kontrast.

## ⬇️ Instaliraj

Preuzmite instalacijski program za svoju platformu s **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Sustav | Datoteka |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (preporučeno) ili `.msi` |
| 🍎 macOS | `.dmg` za Apple Silicon ili Intel |
| 🐧 Linux | `.AppImage`, `.deb` ili `.rpm` |

1. Prilikom prvog pokretanja kreirate **glavnu lozinku**. Nema oporavka: izgubite lozinku, izgubite podatke.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` na macOS-u) prikazuje i skriva widget.
3. Gotovo. Kada se isporuči nova verzija, Canto vas obavještava, a **Postavke → Ažuriranja** ažurira se jednim klikom.

> [!NAPOMENA]
> Programi za instalaciju još nisu potpisani kodom: SmartScreen (Windows) i Gatekeeper (macOS) upozoravaju pri prvom pokretanju.
> Automatska ažuriranja provjeravaju se prema vlastitom potpisu projekta prije pokretanja.

Gotovi manifesti za winget i Homebrew (plus kostur za Flatpak, trenutno blokiran) žive u
[`packaging/`](packaging/README.md) — pripremljeno i verificirano lokalno, ali još nije objavljeno onima
repozitoriji: objavljivanje je ručna odluka i radnja održavatelja.

## 🔒 Sigurnost na prvi pogled

| Sloj | Zaštita |
|---|---|
| Trezor | Argon2id (19 MiB, t=2) → AES-256-GCM, novi nonce pri svakom pisanju, atomsko pisanje s `fsync` |
| Ključ | Samo RAM, postavljen na nulu pri zaključavanju; podesivo automatsko zaključavanje (5 do 60 min mirovanja, 15 min prema zadanim postavkama) |
| Mreža | samo proces Rust razgovara s mrežom; webview nema udaljeno podrijetlo (CSP) i nikada ne vidi tokene |
| Google | izborno, samo `calendar.events.readonly`, `directory.readonly` (fotografije kolega iz Workspacea na popisu gostiju) plus profil, OAuth s PKCE i povratna petlja |
| GitHub | izborni, šifrirani token; stavke se otvaraju samo ako je veza `https://github.com/` |
| GitLab | izborna, šifrirana adresa i token; Samo `https://`, bez preusmjeravanja, veze samo s konfigurirane instance |
| Ažuriranja | instalira samo paket potpisan ključem projekta; neovlašteno preuzimanje odbacuje se prije pokretanja |

Potpuni model, sigurnosna kopija, spajanje između strojeva i gdje svaka datoteka živi: [docs/seguranca.md](../seguranca.md).
Pronašli ste grešku? [SECURITY.md](../../SECURITY.md).

## 📚 Dokumentacija

| Dokument | Što je u njemu |
|---|---|
| 📖 [User guide](../uso.md) | kartice, ponavljajući zadaci, prečaci, maske, pristupačnost, prozor, ažuriranja i početak rada sa sustavom |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google dnevni red i GitHub (osobni token ili tijek uređaja) |
| 🛡️ [Security and data](../seguranca.md) | model prijetnje, `.canto` sigurnosna kopija, spajanje, promjena lozinke, datoteke na disku |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify i testovi volumena |
| 📝 [CHANGELOG](../../CHANGELOG.md) | što se promijenilo u svakoj verziji |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | okruženje, testovi, PRs i kako objaviti izdanje |
| 🤖 [Agent guide](../../AGENTS.md) | ugovori i zamke za svakoga tko uređuje kod pomoću AI |
| ⬇️ [Installation](../instalacao.md) | Instaliraj |
| 🗂️ [Tabs](../abas.md) | Vidljive kartice |
| ⚙️ [Settings](../ajustes.md) | postavke |
| ⌨️ [Shortcuts](../atalhos.md) | Tipkovnički prečaci |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | jezici |

## 🛠️ Razvoj

Preduvjeti: [Bun](https://bun.sh) ≥ 1.2, stabilan Rust ≥ 1.85 i
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) za vaš sustav.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Web-prikazi se stvaraju nakon stanja Rust i tray se inicijaliziraju, tako da se početni IPC pozivi ne mogu utrkivati ​​u postavljanju.

Svaki PR pokreće CI na Windows, macOS i Linux. Konvencionalni `fix`, `feat` i kršenje obaveza spojeni su u `main`
dobiti SemVer oznaku, generirane napomene o izdanju i potpisane instalatere izgrađene paralelno; objava se objavljuje nakon provjere (detalji u
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Licenca

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Made with 🦀 Rust, ⚛️ React i ☕ za one koji žive između sastanaka.</sub></div>
