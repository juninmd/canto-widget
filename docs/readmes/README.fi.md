<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · **Suomi** · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Tehtävät, joissa on muistutuksia, muistiinpanoja, leikepöydän historiaa, esityslista kokoushälytyksillä, transkriptioilla ja GitHub PRs
> pienessä ikkunassa, joka on kiinnitetty näytön kulmaan.** Ponnahtaa esiin `Ctrl+Alt+C`:lla, piiloutuu, kun et tarvitse
> se ja pitää kaiken salattuna koneellasi ilman tiliä tai palvelinta.

## 🌐 Kielet

Canto tarjoaa **42 käyttöliittymäkieltä**, joista jokaisella on oma README. Valitse omasi kohdasta **Asetukset → Kieli**;
haettava valitsin käyttää äidinkielten nimiä ja automaattinen tila noudattaa ensisijaista järjestelmäkieltäsi.
Arabia, heprea ja persia käyttävät tekstiä oikealta vasemmalle. Lisää kieliluetteloita ladataan pyynnöstä.

40 uutta käyttöliittymäluetteloa ja 31 uutta README-käännöstä ovat konekäännöksiä, eivätkä ole olleet niitä
äidinkielenään puhuvien arvioima. Portugali ja englanti pysyvät alkuperäisinä käyttöliittymäluetteloina. Lokeron etiketit ja
ilmoitusotsikot seuraavat valittua kieltä; jotkin integraatiovaroitustiedot ovat englanninkielisiä,
ja taustavirheet pysyvät portugaliksi. Tehtävän otsikon syntaksi säilyttää olemassa olevat portugali- ja englanninkieliset avainsanat.


## ✨ Miksi Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Jos asut kokousten, PRs ja pienten odottavien kohteiden välillä, sinulla on lopulta viisi sovellusta auki. Canto laittaa kaiken sisään
yksi paikka.

🔒 **Oletusarvoisesti salattu.** Argon2id + AES-256-GCM pääsalasanalla; avain on aina olemassa vain RAM-muistissa.
Windows Hello valinnainen.

🏠 **Tietosi pysyvät mukanasi.** Nolla telemetriaa, nolla palvelinta, tiliä ei vaadita. Varmuuskopio on yksi salattu
`.canto` tiedosto.

⏰ **Et jää paitsi.** 1 minuutti ennen kokousta ja muistutuksen aikaan widget ponnahtaa esiin, toistaa äänen ja
lähettää ilmoituksen, jossa on **torkku 10 min**.

🪶 **Kevyt.** Tauri v2 (Rust + järjestelmän verkkonäkymä) Electron:n sijaan: 9,7 Mt:n asennusohjelma.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Aina ajan tasalla.** Päivittyy sovelluksesta ja asentaa vain sen, mikä on allekirjoitettu projektin omalla avaimella.

</td>
</tr>
</table>

## 🧰 Ominaisuudet

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Tehtävät, jotka muistuttavat sinua

Päivittäinen tarkistuslista ajan ja toistumisen kanssa (joka päivä, arkisin tai viikoittain). Kirjoita **`Daily at 9:30am`** ja
muistutus on jo asetettu; lisää **`!high`** (tai `!alta`, `!média`, `!baixa`) tärkeysjärjestykseen tai napsauta rivin pistettä vaihtaaksesi sitä. Pitkät otsikot kietoutuvat sen sijaan, että niitä leikattaisiin pois. **Keskity ajastin** mihin tahansa tehtävään: anna sille arvio, paina ▶ ja jokaisen välilehden alle kiinnitetty palkki laskee ajan siihen nähden (punainen, kun ylität); aika tallennetaan holviin minuutin välein. **Päivän yhteenveto** valmiina liitettäväksi (tehtävät, keskittynyt aika, kokoukset kokonaisajalla, PRs/MRs avattu, yhdistetty, tarkistettu ja suljettu yhdistämättä), **viikko- ja kuukausiraportti** alennettuna ja **poistaa odottavat kohteet** eiliseltä. **Pikakaappaus** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` macOS:ssä) tallentaa tehtävän tai muistiinpanon mistä tahansa sovelluksesta avaamatta widgetiä.

</td>
</tr>
<tr>
<td>

### 📅 Kokous alkaa? Se kertoo sinulle.

Liity seuraavaan kokoukseen sovelluksella `Ctrl+Alt+M` (`Ctrl+Cmd+M` macOS:ssä). Jos rekisteröinti epäonnistuu, Canto yrittää
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` macOS:ssä); lokerovalikko pysyy käytettävissä, jos molemmat eivät ole käytettävissä.

Tämän päivän tapahtumat tulevat Google Kalenterista (vain luku). Minuuttia ennen widget hyppää näytölle
**liity Meet**, toistaa äänen ja lähettää järjestelmäilmoituksen riippumatta siitä, millä välilehdellä olet tai vaikka se olisi piilotettu.
Jokaisessa kortissa on merkki, jossa on vastauksesi (hyväksytty, ehkä, hylätty, odottaa). Klikkaa tapahtumaa nähdäksesi kuka sen järjesti
se, esityslista, jokainen vieras, jolla on nimikirjaimet avatar ja heidän vastauksensa, ja liitteet, kuten Kaksosten muistiinpanot.
Ylärivi kertoo vähintään 15 minuutin **seuraavan ilmaisen ajan** (hylätyt kutsut ja koko päivän kestävät tapahtumat eivät
count), ja päällekkäiset tapahtumat saavat **konfliktin**-merkin, joka nimeää toisen tapahtuman. **Tänään**-näkymä johtaa kokoukseen meneillään olevaan kokoukseen (aikaa jäljellä, liittymispainike, yhteentörmäysvaroitus) tai seuraavaan, sitten **päivä yhdellä rivillä** (kokoukset, tehtävät ja vapaa-aika eri työaikojen välillä, jolloin kokousaika, vapaa-aika ja konfliktit on laskettu) ja yksi aikajana, jossa kokoukset, tehtävät ajan kanssa ja vapaat aukot ovat jo omia rivejä, jotka sopivat yhteen.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Muistiinpanot korteiksi

Haettavat kortit, joissa on `#tags`, kiinnitys ylös ja yhden napsautuksen tunnistesuodatin; jokainen kortti näyttää huomautuksen alun **renderöitynä** (otsikot, tarkistuslistat, koodi, linkit), ei raaka-arvoa. **WYSIWYG-editori**, jossa on kompakti
muotoilupalkki (lihavoitu, kursivoitu, koodi, otsikko, luettelot, tarkistuslistat, jotka valitset suoraan tekstissä, koodilohkot syntaksilla
korostus, linkit, kuvat) ja merkintöjen pikakuvakkeet kirjoittaessasi (`# `, `- `, `[ ] `, ` ``` `); **MD**-kytkin
näyttää raaka-arvon, joka on edelleen tapa, jolla muistiinpanot tallennetaan, haetaan, synkronoidaan ja viedään. Linkit avautuvat
`Ctrl`+napsautus, vain http(t). Liitä, pudota tai liitä kuvia (PNG, JPEG, GIF, WebP enintään 2 Mt), kukin sinetöitynä
salattu tiedosto, joka näkyy muistiinpanon sisällä ja pikkukuvina kortilla; he pysyvät tällä koneella kohteen `.canto` ulkopuolella
varmuuskopiot. Käsittelee tuhansia muistiinpanoja: luettelo on sivuttu ja haku kattaa ne kaikki.

</td>
</tr>
<tr>
<td>

### 📋 Leikepöytä, joka ei koskaan unohda (tai vuotaa)

Salattu historia haulla ja PIN-koodilla; tunnistaa linkit, värit ja koodin. Vie hiiri kohteen päälle **kopioiksesi sen uudelleenkirjoitettuna**:
JSON-muotoiltu tai kompakti, teksti yhdellä rivillä, isoilla kirjaimilla tai pienillä kirjaimilla (historiamerkintä pysyy ennallaan). Jättimäinen kopio (100 Mt:n loki) ei
jäädyttää mitä tahansa: se pitää käynnistyksen ja varoittaa. Windowsissa se ohittaa sen, mitä salasananhallintaohjelmat merkitsevät
herkkä.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 GitHub yhdellä silmäyksellä

**Minulta pyydettiin tarkistusta**, määrätty minulle, PRs ja avaamani ongelmat, PR tai ongelmakuvake ja kuka avasi
se. Luonnokset, PRs **odottavat arvosteluasi** ja PRs **pysähdyksissä** viikon ajan erottuvat joukosta, ja jokaisessa PR on pieni
**CI-merkki** (hyväksytty, epäonnistunut, käynnissä tai ei CI:tä) sen pääsitoumustarkistuksista. Kun joku ** pyytää sinua
tarkistaa**, käyttöjärjestelmän ilmoitus kertoo (oletusarvoisesti käytössä, poista se käytöstä asetuksista). Suodata tekstin mukaan, `repo:` tai `label:`, PRs tai vain ongelmat, lajittele päivityksen, luomisen tai kommenttien mukaan ja
vieritä **näytä lisää**. Siirry **Kommentit**-näkymään nähdäksesi **Kommentoijaluettelo**-ruudukon kaikista PRs-kuvaasi kommentoineista (avatarit, ihminen vs. botti -merkit, kommenttien määrä, haku, bottisuodatin, progressiivinen sivutus) ja heidän kommenttejaan. Tukee myös **GitLab.comia ja itseisännöityä GitLab**, 5 minuutin välimuistilla
noudattaa hintarajaa. Kirjaudu sisään vain luku -tilassa olevalla henkilökohtaisella tunnuksella tai selaimesta (laitevirta).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam poistumatta widgetistä

Neljä alavälilehteä kohteelle Steam: **toivelistatarjoukset** (suurin alennus ensin, jokainen säästöineen), **myydyimmät**
paremmuusjärjestykseen, **pelaa nyt** (jokainen peli Steam raportoi viimeisen kahden viikon ajalta) ja **katalogi luokituksen mukaan**, sivuttu
**lataa lisää**, jotta se saavuttaa muun myymälän. Jokaisella rivillä on **kapselitaide**, **arvostelupiste**
Steam:n omalla sanamuodolla ja kuinka monta arvostelua se laskee, yliviivattu hinta, hinta realeina ja mitä
alennussäästöt — ja luettelo laskee yhteen kokonaissäästön. Julkiset luettelot tarvitsevat vain **SteamID64**; valinnainen
**Steam Web API -näppäin** lisää viimeisimmät pelit niiden peliajoineen. Välilehti alkaa oletusarvoisesti yhden valintaruudun päässä
Asetuksissa.

</td>
</tr>
<tr>
<td>

### ⚙️ Asetukset ja automaattiset päivitykset

Pääsalasanan vaihto, Windows Hello, `.canto` varmuuskopio, synkronoitu kansio automaattisella yhdistämisellä (Dropbox,
OneDrive, synkronointi...), aloita järjestelmästä ja **Päivitykset**-osiosta, **asennetulla versiolla** ja
**viimeisin julkaistu** vierekkäin ja painike päivittämistä ja uudelleenkäynnistystä varten.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Siinä on myös 🎙️ **Kokoukset**, Agendan alavälilehti List and Day:n vieressä: Kaksosten muistiinpanot ja transkriptit kohteesta
viimeiset kaksi viikkoa sekä `.vtt`, `.srt`, `.txt` ja `.md` transkriptioita paikallisesta kansiosta, siivottu ja haettavissa.

🤖 **AI-mallit** (oletusarvoisesti välilehtipalkissa, **ei API-avainta tai tiliä**): LLM:t, jotka on luokiteltu
[Artificial Analysis](https://artificialanalysis.ai) **Tietoindeksi**, luettavissa sen julkiselta tulostaulukkosivulta,
pistepalkin, luojan, 1 miljoonan tokenin hinta ja nopeus, lajiteltavissa älykkyyden, hinnan tai nopeuden mukaan. Se hakee klo
useimmiten 3 tunnin välein, ja opt-in 🔔 ilmoittaa sinulle, kun a
malli **pääsee 10 parhaan joukkoon** tai **kiipeää sen sisällä** (tarkistetaan 6 tunnin välein, kun holvi on auki), ja
"uusi" ja "ylös" -merkit viikon ajan.

🌙 **Älä häiritse:** Asetuksissa tai lokerossa, hiljennä kokoushälytykset, tehtävämuistutukset, tilahälytykset ja kaikki
järjestelmäilmoitus 30 min, 1 h, 2 h, huomiseen asti tai kunnes sammutat sen. Kuu yläpalkissa näyttää
kun se loppuu; yksi klikkaus sammuttaa sen takaisin. Se selviää uudelleenkäynnistyksestä ja päättyy itsestään.

🔔 **Jokainen hälytys yhdellä näytöllä:** otsikossa oleva kello (laske ja väri, kun jotain odottaa) avaa
hälytykset koko ikkunassa missä tahansa tilassa: yksi kortti per hälytys toimintoineen, **hylkää kaikki** ja mikä oli
ratkaistu tänään heidän alaisuudessaan – ilman mitään vireillä, näin pääset edelleen tämän päivän lokiin. Telakasta, napsautus
avaa silti kyseisen yksittäisen hälytyksen normaalin ikkunan päälle.

⌨️ **Kaikki näppäimistöllä:** `Alt+1`…`Alt+9` vaihtaa välilehtiä, `N` luo, `/` hakee, `F11` koko näyttö, `Alt+L`
lukitsee ja `?` luettelee pikakuvakkeet. `Ctrl+Shift+P` (`Cmd+Shift+P` macOS:ssä) avaa **komentopaletin** jokaisella
toiminto nimen mukaan: siirry välilehdelle, uuteen tehtävään tai muistiinpanoon, liity seuraavaan kokoukseen, kopioi päivän yhteenveto, vaihda ulkoasua, lukitse.

## 🎨 Kuusi skiniä

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Oletus</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Lasi</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Kevyt</b></td>
</tr>
</table>

Ja **Seuraa järjestelmää**, joka vaihtaa vaalean ja pimeän välillä käyttöjärjestelmän mukana. Kaikki läpäisevät AA-kontrastin.

## ⬇️ Asenna

Lataa asennusohjelma alustallesi osoitteesta **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Järjestelmä | Tiedosto |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (suositus) tai `.msi` |
| 🍎 macOS | `.dmg` Apple Siliconille tai Intelille |
| 🐧 Linux | `.AppImage`, `.deb` tai `.rpm` |

1. Ensimmäisellä käyttökerralla luot **pääsalasanan**. Ei palautusta: menetä salasana, menetä tiedot.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` macOS:ssä) näyttää ja piilottaa widgetin.
3. Valmis. Kun uusi versio toimitetaan, Canto ilmoittaa sinulle ja **Asetukset → Päivitykset** päivittyy yhdellä napsautuksella.

> [!HUOM]
> Asentajat eivät ole vielä allekirjoittaneet koodia: SmartScreen (Windows) ja Gatekeeper (macOS) varoittavat ensimmäisen käynnistyksen yhteydessä.
> Automaattiset päivitykset tarkistetaan projektin omalla allekirjoituksella ennen käynnistämistä.

Valmiit manifestit wingetille ja Homebrew'lle (sekä luuranko Flatpakille, tällä hetkellä estetty)
[`packaging/`](packaging/README.md) — valmisteltu ja vahvistettu paikallisesti, mutta ei vielä julkaistu niille
arkistot: julkaiseminen on ylläpitäjän manuaalinen päätös ja toimenpide.

## 🔒 Turvallisuus yhdellä silmäyksellä

| Kerros | Suojaus |
|---|---|
| Holvi | Argon2id (19 MiB, t=2) → AES-256-GCM, tuore nonce jokaisessa kirjoituksessa, atomikirjoitus `fsync` |
| Avain | Vain RAM, nollattu lukituksesta; konfiguroitavissa oleva automaattinen lukitus (5–60 minuuttia tyhjäkäynnillä, oletuksena 15 minuuttia) |
| Verkko | vain Rust-prosessi keskustelee verkon kanssa; verkkonäkymällä ei ole etälähdettä (CSP) eikä se koskaan näe tunnuksia |
| Google | valinnainen, vain `calendar.events.readonly`, `directory.readonly` (Työtilan kollegoiden valokuvat vierasluettelossa) plus profiili, OAuth PKCE:lla ja silmukalla |
| GitHub | valinnainen, salattu tunnus; kohteet avautuvat vain, jos linkki on `https://github.com/` |
| GitLab | valinnainen, salattu osoite ja tunnus; `https://` vain, ei uudelleenohjauksia, linkit vain määritetystä ilmentymästä |
| Päivitykset | asentaa vain projektin avaimella allekirjoitetun paketin; peukaloitu lataus hylätään ennen |

Täysi malli, varmuuskopiointi, yhdistäminen eri koneiden välillä ja kunkin tiedoston sijainti: [docs/seguranca.md](../seguranca.md).
Löysitkö vian? [SECURITY.md](../../SECURITY.md).

## 📚 Dokumentaatio

| Asiakirja | Mitä siinä on |
|---|---|
| 📖 [User guide](../uso.md) | välilehdet, toistuvat tehtävät, pikakuvakkeet, ulkoasut, saavutettavuus, ikkuna, päivitykset ja aloita järjestelmästä |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google agenda ja GitHub (henkilökohtainen tunnus tai laitevirta) |
| 🛡️ [Security and data](../seguranca.md) | uhkamalli, `.canto` varmuuskopiointi, yhdistäminen, salasanan vaihto, tiedostot levyllä |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify ja äänenvoimakkuustestit |
| 📝 [CHANGELOG](../../CHANGELOG.md) | mikä muuttui kussakin versiossa |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | ympäristö, testit, PRs ja julkaisun julkaiseminen |
| 🤖 [Agent guide](../../AGENTS.md) | sopimuksia ja ansoja kaikille, jotka muokkaavat koodia AI:lla |
| ⬇️ [Installation](../instalacao.md) | Asenna |
| 🗂️ [Tabs](../abas.md) | Näkyvät välilehdet |
| ⚙️ [Settings](../ajustes.md) | Asetukset |
| ⌨️ [Shortcuts](../atalhos.md) | Pikanäppäimet |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Kielet |

## 🛠️ Kehitys

Edellytykset: [Bun](https://bun.sh) ≥ 1.2, vakaa Rust ≥ 1.85 ja
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) järjestelmällesi.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Verkkonäkymät luodaan Rust-tilan jälkeen ja alusta on alustettu, joten käynnistyksen IPC-kutsut eivät voi kilpailla.

Jokainen PR käyttää CI:tä Windowsissa, macOS:ssä ja Linuxissa. Perinteiset `fix`, `feat` ja rikkovat sitoumukset yhdistettiin `main`
hanki SemVer-tunniste, luodut julkaisutiedot ja allekirjoitetut asennusohjelmat, jotka on rakennettu rinnakkain; julkaisu julkaistaan varmentamisen jälkeen (lisätietoja kohdassa
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Lisenssi

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Valmistettu: 🦀 Rust, ⚛️ React ja ☕ niille, jotka elävät kokousten välillä.</sub></div>
