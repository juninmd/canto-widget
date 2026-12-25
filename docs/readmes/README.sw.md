<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · **Kiswahili** · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **Majukumu yenye vikumbusho, madokezo, historia ya ubao wa kunakili, ajenda yenye arifa za mkutano, nakala na GitHub PRs yako
> katika kidirisha kidogo kilichobandikwa kwenye kona ya skrini.** Inatokea na `Ctrl+Alt+C`, hujificha wakati huhitaji
> na huweka kila kitu kwa njia fiche kwenye mashine yako, bila akaunti na seva.

## 🌐 Lugha

Canto inatoa **lugha 42 za kiolesura**, kila moja ikiwa na README yake. Chagua yako katika **Mipangilio → Lugha**;
kiteuzi kinachotafutwa hutumia majina ya lugha asilia, na hali ya kiotomatiki hufuata lugha yako msingi ya mfumo.
Kiarabu, Kiebrania na Kiajemi hutumia maandishi kutoka kulia kwenda kushoto. Katalogi za lugha za ziada hupakia inapohitajika.

Katalogi mpya 40 za kiolesura na tafsiri 31 mpya za README ni tafsiri za mashine na hazijafanywa
kukaguliwa na wazungumzaji asilia. Kireno na Kiingereza zinasalia kuwa katalogi za kiolesura asili. Maandiko ya tray na
vichwa vya arifa hufuata lugha iliyochaguliwa; baadhi ya maelezo ya tahadhari ya muunganisho yanarudi kwa Kiingereza,
na makosa ya nyuma yanasalia kwa Kireno. Sintaksia ya kichwa cha kazi huweka maneno msingi ya Kireno na Kiingereza yaliyopo.


## ✨ Kwa nini Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

Ikiwa unaishi kati ya mikutano, PRs na vipengee vidogo vinavyosubiri, utaishia na programu tano zimefunguliwa. Canto inaweka yote ndani
sehemu moja.

🔒 **Imesimbwa kwa chaguomsingi.** Argon2id + AES-256-GCM yenye nenosiri kuu; ufunguo huwapo tu kwenye RAM.
Windows Hello hiari.

🏠 **Data yako itasalia nawe.** Telemetry sifuri, seva sifuri, hakuna akaunti inayohitajika. Hifadhi rudufu ni moja iliyosimbwa
`.canto` faili.

⏰ **Hutaikosa.** Dakika 1 kabla ya mkutano na wakati wa ukumbusho, wijeti hujitokeza, hucheza sauti na
hutuma arifa, na **ahirisha kwa dakika 10**.

🪶 **Nyepesi.** Tauri v2 (Rust + mwonekano wa tovuti wa mfumo) badala ya Electron: kisakinishi cha MB 9.7.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **Imesasishwa kila wakati.** Masasisho kutoka ndani ya programu na husakinisha tu kile kilichotiwa saini na ufunguo wa mradi wenyewe.

</td>
</tr>
</table>

## 🧰 Vipengele

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ Kazi zinazokukumbusha

Orodha ya ukaguzi ya kila siku yenye wakati na marudio (kila siku, siku za wiki au kila wiki). Andika **`Daily at 9:30am`** na
ukumbusho tayari umewekwa; ongeza **`!high`** (au `!alta`, `!média`, `!baixa`) kwa kipaumbele, au ubofye kitone kwenye safu mlalo ili kukizungusha. Majina marefu hufunga badala ya kukatwa. **Kipima muda** cha kulenga kazi yoyote: ipe makadirio, bonyeza ▶ na upau uliobandikwa chini ya kila kichupo huhesabu muda dhidi yake (nyekundu unapoipitia); wakati unahifadhiwa kwenye kuba kila dakika. **Muhtasari wa siku** tayari kubandika (majukumu, muda uliolenga, mikutano yenye jumla ya muda, PRs/MRs iliyofunguliwa, kuunganishwa, kukaguliwa na kufungwa bila kuunganishwa), ripoti **ya kila wiki na kila mwezi** katika alama chini, na **vuta juu ya vipengee vinavyosubiri ** kutoka jana. **Kunasa kwa haraka** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` kwenye macOS) huweka kazi au dokezo kutoka kwa programu yoyote, bila kufungua wijeti.

</td>
</tr>
<tr>
<td>

### 📅 Mkutano unaanza? Inakuambia.

Jiunge na mkutano unaofuata na `Ctrl+Alt+M` (`Ctrl+Cmd+M` kwenye macOS). Usajili ukishindwa, Canto hujaribu
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` kwenye macOS); menyu ya trei inabaki inapatikana ikiwa zote mbili hazipatikani.

Matukio ya leo yanatoka Google Kalenda (kusoma-tu). Dakika moja kabla, wijeti inaruka kwenye skrini na
**jiunge na Meet**, hucheza sauti na kutuma arifa ya mfumo, kwa kichupo kipi umewasha au hata ikiwa imefichwa.
Kila kadi inaonyesha beji na jibu lako (imekubaliwa, labda, imekataliwa, inangoja). Bofya tukio ili kuona ni nani aliyepanga
hiyo, ajenda, kila mgeni aliye na avatar ya mwanzo na jibu lake, na viambatisho, kama maelezo ya Gemini.
Mstari wa juu unakuambia **nafasi inayofuata ya bila malipo** ya angalau dakika 15 (mialiko iliyokataliwa na matukio ya siku nzima hayafanyiki.
count), na matukio yanayopishana hupata beji ya **migogoro** inayotaja tukio lingine. Mwonekano wa **Leo** unaongoza mkutano ukiendelea (muda uliosalia, kitufe cha kujiunga, onyo la mgongano) au unaofuata, kisha **siku katika mstari mmoja** (mikutano, majukumu na muda wa bure katika saa za kazi, wakati wa mkutano, muda wa bure na mizozo ikihesabiwa) na rekodi moja ya matukio ambapo mikutano, majukumu yaliyo na muda na mapengo yasiyolipishwa ni safu mlalo zenyewe: pengo ambalo tayari limetolewa ili kutosheleza jambo ambalo halijaisha.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ Vidokezo kama kadi

Kadi zinazoweza kutafutwa zilizo na `#tags`, bandika juu na kichujio cha lebo cha mbofyo mmoja; kila kadi inaonyesha mwanzo wa noti **iliyotolewa** (majina, orodha hakiki, msimbo, viungo), si alama ghafi. Kihariri **WYSIWYG** chenye kompakt
upau wa umbizo (kwa herufi nzito, italiki, msimbo, kichwa, orodha, orodha za ukaguzi unazoweka sawa katika maandishi, vizuizi vya msimbo kwa sintaksia
kuangazia, viungo, picha) na njia za mkato za kuashiria unapoandika (`# `, `- `, `[ ] `, ` ``` `); *MD** kugeuza
inaonyesha alama ghafi, ambayo bado ni jinsi madokezo yanavyohifadhiwa, kutafutwa, kusawazishwa na kusafirishwa. Viungo hufunguliwa na
`Ctrl`+bofya, http(za) pekee. Bandika, dondosha au ambatisha picha (PNG, JPEG, GIF, WebP hadi MB 2), kila moja ikiwa imefungwa kivyake.
faili iliyosimbwa, iliyoonyeshwa ndani ya dokezo na kama vijipicha kwenye kadi; wanakaa kwenye mashine hii, nje ya `.canto`
chelezo. Hushughulikia maelfu ya noti: orodha imepangwa na utafutaji unashughulikia zote.

</td>
</tr>
<tr>
<td>

### 📋 Ubao wa kunakili ambao hausahau kamwe (au kuvuja)

Historia iliyosimbwa kwa utaftaji na pini; inatambua viungo, rangi na msimbo. Elea kipengee ili **kunakili iliyoandikwa upya**:
JSON imeumbizwa au kuunganishwa, maandishi kwenye mstari mmoja, UPPERCASE au herufi ndogo (ingizo la historia lisalia jinsi lilivyokuwa). Nakala kubwa (logi ya MB 100) haifanyi hivyo
kufungia chochote: inaweka mwanzo na inakuonya. Kwenye Windows, inaruka alama yoyote ya wasimamizi wa nenosiri kama
nyeti.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 GitHub yako kwa mtazamo tu

**Maoni yaliyoombwa kutoka kwangu**, niliyokabidhiwa, PRs na masuala niliyofungua, kwa PR aikoni ya toleo na nani alifungua
hiyo. Rasimu, PRs **inasubiri ukaguzi wako** na PRs **zilizokwama** kwa wiki moja zitatoweka, na kila PR hubeba ndogo
**beji ya CI** (iliyopitishwa, imeshindwa, inaendesha au hakuna CI) kutoka kwa ukaguzi wa ahadi yake kuu. Wakati mtu ** anaomba yako
hakiki**, arifa ya Mfumo wa Uendeshaji inakuambia (washa kwa chaguo-msingi, izime kwenye Mipangilio). Chuja kwa maandishi, `repo:` au `label:`, PRs pekee au matoleo pekee, panga kwa sasisho, uundaji au maoni, na
tembeza kwa **onyesha zaidi**. Badili hadi mwonekano wa **Maoni** ili kuona gridi ya **orodha ya Watoa maoni** ya kila mtu ambaye alitoa maoni kwenye PRs yako (avatars, beji za binadamu dhidi ya roboti, hesabu za maoni, utafutaji, kichujio cha roboti, uwekaji kurasa unaoendelea) na maoni yao. Pia inasaidia **GitLab.com na inayojiendesha yenyewe GitLab**, ikiwa na akiba ya dakika 5 ambayo
inaheshimu kikomo cha viwango. Ingia kwa kutumia tokeni ya kibinafsi ya kusoma tu au kutoka kwa kivinjari (mtiririko wa kifaa).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam bila kuacha wijeti

Vichupo vidogo vinne vya Steam: **orodha ya matamanio** (punguzo kubwa kwanza, kila moja na kile inachohifadhi), **wauzaji wakuu**
iliyoorodheshwa, **cheza sasa** (kila mchezo Steam inaripoti kwa wiki mbili zilizopita) na **katalogi iliyopangwa kwa ukadiriaji**, iliyo ukurasa
ikiwa na **pakia zaidi** ili ifike kwenye duka lingine. Kila safu mlalo hubeba **sanaa ya kibonge**, **alama ya ukaguzi**
na maneno ya Steam na inathaminiwa na hakiki ngapi, bei iliyovuka, bei katika reais na nini
punguzo huokoa - na orodha inaongeza jumla ya uokoaji. Orodha za umma zinahitaji tu **SteamID64** yako; chaguo
**Steam Kitufe API cha Wavuti** huongeza michezo ya hivi majuzi pamoja na saa zake za kucheza. Kichupo kinaanza kwa chaguomsingi, kisanduku cha kuteua kimoja kikiwa mbali
katika Mipangilio.

</td>
</tr>
<tr>
<td>

### ⚙️ Mipangilio na masasisho ya kiotomatiki

Kubadilisha nenosiri kuu, Windows Hello, `.canto` chelezo, folda iliyosawazishwa na unganisho otomatiki (Dropbox,
OneDrive, Syncthing...), anza na mfumo na sehemu ya **Sasisho**, na **toleo lililosakinishwa** na
**iliyochapishwa hivi punde** kando kando na kitufe cha kusasisha na kuwasha upya.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

Pia ina 🎙️ **Mikutano**, kichupo kidogo cha Ajenda karibu na Orodha na Siku: Madokezo na nakala za Gemini kutoka.
wiki mbili zilizopita, pamoja na `.vtt`, `.srt`, `.txt` na `.md` nakala kutoka kwa folda ya ndani, iliyosafishwa na kutafutwa.

🤖 **Miundo ya AI** (kwenye upau wa kichupo kwa chaguomsingi, **hakuna API ufunguo au akaunti**): LLM zimeorodheshwa kwa
[Artificial Analysis](https://artificialanalysis.ai) **Intelligence Index**, iliyosomwa kutoka kwa ukurasa wake wa ubao wa wanaoongoza wa umma,
kwa upau wa alama, mtayarishi, bei kwa kila tokeni na kasi ya 1M, inaweza kupangwa kulingana na akili, bei au kasi. Inachukua saa
mara nyingi zaidi kila baada ya saa 3, na kuchagua kuingia 🔔 hukuarifu wakati a
modeli ** inaingia 10 za juu** au **inapanda ndani yake** (inaangaliwa kila baada ya saa 6 wakati kuba imefunguliwa), na
beji "mpya" na "juu" kwa wiki.

🌙 **Usisumbue:** katika Mipangilio au trei, nyamaza arifa za mkutano, vikumbusho vya kazi, arifa za hali na kila
arifa ya mfumo kwa dakika 30, 1 h, 2 h, hadi kesho au hadi uizima. Mwezi kwenye upau wa juu unaonyesha
inapoisha; mbofyo mmoja huizima. Inasalia kuanza upya na kuishia yenyewe.

🔔 **Kila tahadhari katika skrini moja:** kengele kwenye kichwa (hesabu na rangi wakati kitu chochote kinasubiri) hufungua
arifa juu ya dirisha zima katika hali yoyote: kadi moja kwa tahadhari na vitendo vyake, **ondoa yote **, na ni nini
kutatuliwa leo chini yao - bila chochote kinachosubiri, ni jinsi unavyofikia logi ya leo. Kutoka kwenye kizimbani, bonyeza
bado inafungua arifa hiyo moja juu ya dirisha la kawaida.

⌨️ **Kila kitu kwa kibodi:** `Alt+1`…`Alt+9` badilisha vichupo, `N` huunda, `/` utafutaji, `F11` skrini nzima, `Alt+L`
kufuli na `?` kuorodhesha njia za mkato. `Ctrl+Shift+P` (`Cmd+Shift+P` kwenye macOS) hufungua **paleti ya amri** na kila
kitendo kwa jina: nenda kwenye kichupo, kazi mpya au dokezo, jiunge na mkutano unaofuata, nakili muhtasari wa siku, badilisha ngozi, funga.

## 🎨 Ngozi sita

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>Chaguomsingi</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>Dracula</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>Kioo</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>Nuru</b></td>
</tr>
</table>

Na **Fuata mfumo**, ambao hubadilisha kati ya mwanga na giza pamoja na OS. Wote hupita tofauti ya AA.

## ⬇️ Sakinisha

Pakua kisakinishi cha jukwaa lako kutoka **[Releases](https://github.com/juninmd/canto-widget/releases)**:

| Mfumo | Faili |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (inapendekezwa) au `.msi` |
| 🍎 macOS | `.dmg` kwa Apple Silicon au Intel |
| 🐧 Linux | `.AppImage`, `.deb` au `.rpm` |

1. Unapokimbia kwanza unaunda **nenosiri kuu**. Hakuna urejeshaji: poteza nenosiri, poteza data.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` kwenye macOS) inaonyesha na kuficha wijeti.
3. Imefanywa. Toleo jipya linaposafirishwa, Canto hukuarifu, na **Mipangilio → Masasisho** husasisha kwa mbofyo mmoja.

> [!KUMBUKA]
> Visakinishi bado havijatiwa saini na msimbo: SmartScreen (Windows) na Gatekeeper (macOS) wanaonya kwenye uzinduzi wa kwanza.
> Masasisho ya kiotomatiki yanathibitishwa dhidi ya sahihi ya mradi kabla ya kutekelezwa.

Maonyesho yaliyo tayari ya Winget na Homebrew (pamoja na mifupa ya Flatpak, iliyozuiwa kwa sasa) moja kwa moja
[`packaging/`](packaging/README.md) - imetayarishwa na kuthibitishwa ndani ya nchi, lakini bado haijachapishwa kwa hizo
hazina: uchapishaji ni uamuzi wa mwongozo na hatua ya mtunzaji.

## 🔒 Usalama kwa muhtasari

| Tabaka | Ulinzi |
|---|---|
| Vault | Argon2id (MiB 19, t=2) → AES-256-GCM, nonce mpya kwa kila maandishi, andika atomiki kwa `fsync` |
| Ufunguo | RAM pekee, sifuri kwenye kufuli; kufuli kiotomatiki inayoweza kusanidiwa (dakika 5 hadi 60 bila kufanya kitu, dakika 15 kwa chaguo-msingi) |
| Mtandao | mchakato wa Rust pekee ndio huzungumza na mtandao; mwonekano wa wavuti hauna asili ya mbali (CSP) na hauoni ishara kamwe |
| Google | kwa hiari, `calendar.events.readonly` pekee, `directory.readonly` (picha za wafanyakazi wenzako katika orodha ya wageni) pamoja na wasifu, OAuth na PKCE na loopback |
| GitHub | hiari, ishara iliyosimbwa; bidhaa hufunguliwa tu ikiwa kiungo ni `https://github.com/` |
| GitLab | hiari, anwani iliyosimbwa na ishara; `https://` pekee, hakuna uelekezaji kwingine, viungo kutoka kwa mfano uliosanidiwa pekee |
| Taarifa | inasakinisha tu kifurushi kilichotiwa saini na ufunguo wa mradi; upakuaji ulioharibiwa hutupwa kabla ya kuendeshwa |

Muundo kamili, chelezo, unganisha kwenye mashine zote na mahali ambapo kila faili huishi: [docs/seguranca.md](../seguranca.md).
Umepata dosari? [SECURITY.md](../../SECURITY.md).

## 📚 Nyaraka

| Hati | Kuna nini ndani yake |
|---|---|
| 📖 [User guide](../uso.md) | vichupo, kazi zinazojirudia, njia za mkato, ngozi, ufikiaji, dirisha, masasisho na anza na mfumo |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google ajenda na GitHub (tokeni ya kibinafsi au mtiririko wa kifaa) |
| 🛡️ [Security and data](../seguranca.md) | mfano tishio, `.canto` chelezo, unganisha, mabadiliko ya nenosiri, faili kwenye diski |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify na majaribio ya kiasi |
| 📝 [CHANGELOG](../../CHANGELOG.md) | nini kilibadilika katika kila toleo |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | mazingira, majaribio, PRs na jinsi ya kuchapisha toleo |
| 🤖 [Agent guide](../../AGENTS.md) | mikataba na mitego kwa mtu yeyote anayehariri msimbo kwa kutumia AI |
| ⬇️ [Installation](../instalacao.md) | Sakinisha |
| 🗂️ [Tabs](../abas.md) | Vichupo vinavyoonekana |
| ⚙️ [Settings](../ajustes.md) | Mipangilio |
| ⌨️ [Shortcuts](../atalhos.md) | Njia za mkato za kibodi |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | Lugha |

## 🛠️ Maendeleo

Masharti: [Bun](https://bun.sh) ≥ 1.2, thabiti Rust ≥ 1.85 na
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) kwa mfumo wako.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Mionekano ya wavuti huundwa baada ya hali ya Rust na trei huanzishwa, kwa hivyo simu za IPC zinazowashwa haziwezi kukimbia usanidi.

Kila PR huendesha CI kwenye Windows, macOS na Linux. Ahadi za kawaida `fix`, `feat` na kuvunja zimeunganishwa kuwa `main`
pata lebo ya SemVer, madokezo ya kutolewa yaliyotolewa na visakinishi vilivyotiwa saini vilivyojengwa sambamba; toleo linachapishwa baada ya uthibitishaji (maelezo katika
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 Leseni

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Imetengenezwa na 🦀 Rust, ⚛️ React na ☕ kwa wale wanaoishi kati ya mikutano.</sub></div>
