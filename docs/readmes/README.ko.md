<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · **한국어** · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **알림, 메모, 클립보드 기록, 회의 알림이 포함된 안건, 기록 및 GitHub PRs이 포함된 작업
> 화면 모서리에 고정된 작은 창에서.** `Ctrl+Alt+C`으로 팝업되고, 필요하지 않을 때는 숨겨집니다.
> 계정이나 서버 없이 컴퓨터의 모든 것을 암호화된 상태로 유지합니다.

## 🌐 언어

Canto은 각각 고유한 README가 포함된 **42개의 인터페이스 언어**를 제공합니다. **설정 → 언어**에서 원하는 언어를 선택하세요.
검색 가능한 선택기는 모국어 이름을 사용하고 자동 모드는 기본 시스템 언어를 따릅니다.
아랍어, 히브리어, 페르시아어에서는 오른쪽에서 왼쪽으로 쓰는 텍스트를 사용합니다. 요청 시 추가 언어 카탈로그가 로드됩니다.

40개의 새로운 인터페이스 카탈로그와 31개의 새로운 README 번역은 기계 번역이며 아직 번역되지 않았습니다.
원어민이 리뷰했습니다. 포르투갈어와 영어는 원래 인터페이스 카탈로그로 유지됩니다. 트레이 라벨 및
알림 제목은 선택한 언어를 따릅니다. 일부 통합 알림 세부정보는 영어로 대체됩니다.
백엔드 오류는 포르투갈어로 남아 있습니다. 작업 제목 구문은 기존 포르투갈어 및 영어 키워드를 유지합니다.


## ✨ 왜 Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

회의, PRs 및 소규모 보류 항목 사이에 거주하는 경우 5개의 앱이 열려 있게 됩니다. Canto이 모든 것을 다 담았습니다
한 곳.

🔒 **기본적으로 암호화됩니다.** Argon2id + AES-256-GCM(마스터 비밀번호 포함); 키는 RAM에만 존재합니다.
Windows Hello 선택 사항입니다.

🏠 **귀하의 데이터는 그대로 유지됩니다.** 원격 측정, 서버 없음, 계정이 필요하지 않습니다. 백업은 단일 암호화됩니다.
`.canto` 파일.

⏰ **놓칠 수 없습니다.** 회의 1분 전, 알림 시간이 되면 위젯이 팝업되어 소리가 나고,
**10분 동안 다시 알림**과 함께 알림을 보냅니다.

🪶 **Light.** Electron 대신 Tauri v2(Rust + 시스템 웹뷰): 9.7MB 설치 프로그램.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **항상 최신 상태입니다.** 앱 내에서 업데이트하고 프로젝트 자체 키로 서명된 것만 설치합니다.

</td>
</tr>
</table>

## 🧰 기능

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ 상기시켜주는 작업

시간과 반복 횟수(매일, 주중 또는 매주)가 포함된 일일 체크리스트입니다. **`Daily at 9:30am`**를 입력하고
알림이 이미 설정되었습니다. 우선순위에 **`!high`**(또는 `!alta`, `!média`, `!baixa`)을 추가하거나 행의 점을 클릭하여 순환합니다. 긴 제목은 잘리지 않고 줄바꿈됩니다. 모든 작업에 대한 **포커스 타이머**: 추정치를 제공하고 ▶를 누르면 모든 탭 아래에 고정된 막대가 해당 작업에 대한 시간을 계산합니다(한 번 넘어가면 빨간색). 시간은 매분마다 저장소에 저장됩니다. **일 요약** 붙여넣기 가능(작업, 집중 시간, 총 시간이 포함된 회의, PRs/MRs 열기, 병합, 검토 및 병합 없이 종료), 마크다운의 **주간 및 월간 보고서**, 어제의 **보류 항목 가져오기**. **빠른 캡처**(macOS의 경우 `Ctrl+Alt+N`, `Ctrl+Cmd+N`)는 위젯을 열지 않고도 모든 앱에서 작업이나 메모를 기록합니다.

</td>
</tr>
<tr>
<td>

### 📅 회의가 시작되나요? 그것은 당신에게 알려줍니다.

`Ctrl+Alt+M`(macOS에서는 `Ctrl+Cmd+M`)과(와) 다음 회의에 참여하세요. 등록이 실패하면 Canto가 시도합니다.
`Ctrl+Alt+Shift+M`(macOS에서는 `Ctrl+Cmd+Shift+M`); 트레이 메뉴는 둘 다 사용할 수 없는 경우에도 계속 사용할 수 있습니다.

오늘의 일정은 Google 캘린더(읽기 전용)에서 가져왔습니다. 1분 전에 위젯이 다음과 같이 화면으로 점프합니다.
**Meet**에 가입하면 현재 탭이 있든 숨겨져 있든 상관없이 소리를 재생하고 시스템 알림을 보냅니다.
각 카드에는 답변(수락됨, 미정, 거부됨, 대기 중)이 포함된 배지가 표시됩니다. 누가 주최했는지 보려면 이벤트를 클릭하세요.
그것, 의제, 이니셜 아바타와 대답, 그리고 Gemini의 메모와 같은 첨부 파일이 있는 모든 손님.
맨 윗줄에는 최소 15분의 **다음 무료 슬롯**이 표시됩니다(거부된 초대 및 종일 이벤트는 그렇지 않음).
개수), 겹치는 이벤트에는 다른 이벤트의 이름을 지정하는 **충돌** 배지가 표시됩니다. **오늘** 보기는 진행 중인 회의(남은 시간, 참여 버튼, 충돌 경고) 또는 다음 회의, 그 다음 **한 줄의 하루**(업무 시간 전체의 회의, 작업 및 자유 시간, 회의 시간, 자유 시간 및 충돌 계산)와 회의, 시간이 있는 작업 및 여유 공백이 자체 행으로 표시되는 하나의 타임라인으로 이어집니다.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ 메모를 카드로

`#tags`, 상단 고정 및 원클릭 태그 필터로 검색 가능한 카드; 각 카드에는 원시 마크다운이 아닌 **렌더링된** 노트(제목, 체크리스트, 코드, 링크)의 시작이 표시됩니다. 컴팩트한 **WYSIWYG 편집기**
서식 지정 막대(굵게, 기울임꼴, 코드, 제목, 목록, 텍스트에서 바로 선택하는 체크리스트, 구문이 포함된 코드 블록)
강조 표시, 링크, 이미지) 및 마크다운 단축키(`# `, `- `, `[ ] `, ` ``` `); **MD** 토글
노트가 저장, 검색, 동기화 및 내보내는 방식인 원시 마크다운을 보여줍니다. 링크는 다음으로 열립니다.
`Ctrl`+클릭, http(s) 전용. 이미지(PNG, JPEG, GIF, WebP 최대 2MB)를 붙여넣거나 놓거나 첨부하세요. 각 이미지는 자체적으로 봉인됩니다.
암호화된 파일은 메모 내부와 카드의 썸네일로 표시됩니다. 그들은 `.canto` 외부에 있는 이 기계에 머물러 있습니다.
백업. 수천 개의 메모를 처리합니다. 목록이 페이지로 표시되고 모든 메모가 검색됩니다.

</td>
</tr>
<tr>
<td>

### 📋 절대 잊어버리지 않는(또는 새어나오는) 클립보드

검색 및 핀으로 암호화된 기록; 링크, 색상 및 코드를 인식합니다. **재작성된 항목을 복사**하려면 항목에 마우스를 가져가세요.
JSON 형식 또는 압축, 한 줄의 텍스트, 대문자 또는 소문자(기록 항목은 그대로 유지됨) 대용량 사본(100MB 로그)은 그렇지 않습니다.
무엇이든 고정하세요. 시작을 유지하고 경고합니다. Windows에서는 비밀번호 관리자가 표시한 내용을 건너뜁니다.
민감하다.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 귀하의 GitHub 개요

**나에게 요청한 검토**, 나에게 할당됨, PRs 및 내가 열었던 이슈, PR 또는 이슈 아이콘 및 열었던 이슈
그것. 초안, PRs **검토를 기다리는 중** 및 PRs **일주일 동안 중단됨**이 눈에 띄고 각 PR에는 작은
**CI 배지**(통과, 실패, 실행 중 또는 CI 없음)는 헤드 커밋 검사에서 가져옵니다. 누군가 **요청하면
검토**, OS 알림을 통해 알려줍니다(기본적으로 켜져 있으며 설정에서 꺼짐). 텍스트로 필터링(`repo:` 또는 `label:`, PRs만 또는 문제만), 업데이트, 생성 또는 댓글별로 정렬
**더 보기**로 스크롤하세요. **댓글** 보기로 전환하여 PRs(아바타, 사람 대 봇 배지, 댓글 수, 검색, 봇 필터, 점진적 페이지 매김)에 댓글을 단 모든 사람의 **댓글 작성자 카탈로그** 그리드와 해당 댓글을 확인하세요. 또한 **GitLab.com 및 자체 호스팅 GitLab**를 지원하며 5분 캐시를 통해
비율 제한을 존중합니다. 읽기 전용 개인 토큰을 사용하거나 브라우저(디바이스 흐름)에서 로그인하세요.

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam 위젯을 떠나지 않고

Steam에 대한 4개의 하위 탭: **위시리스트 거래**(가장 큰 할인부터, 각각 할인된 금액 포함), **최고 판매자**
순위, **지금 플레이**(지난 2주 동안 모든 게임 Steam 보고) 및 **등급순으로 정렬된 카탈로그**, 페이징됨
**더 많이 로드**하면 매장의 나머지 부분에도 도달할 수 있습니다. 모든 행에는 **캡슐 아트**, **리뷰 점수**가 표시됩니다.
Steam의 문구와 포함되는 리뷰 수, 줄을 그은 가격, 레알 가격 및
할인 절약 - 목록에 총 절약 금액이 합산됩니다. 공개 목록에는 **SteamID64**만 필요합니다. 선택 사항
**Steam 웹 API 키**는 최근 게임을 플레이 시간과 함께 추가합니다. 탭은 기본적으로 하나의 확인란으로 시작됩니다.
설정에서.

</td>
</tr>
<tr>
<td>

### ⚙️ 설정 및 자동 업데이트

마스터 비밀번호 변경, Windows Hello, `.canto` 백업, 자동 병합이 가능한 동기화 폴더(Dropbox,
OneDrive, 동기화...), 시스템 및 **업데이트** 섹션에서 **설치된 버전**으로 시작하고
**최신에 게시된** 항목이 나란히 있고 업데이트하고 다시 시작하는 버튼이 있습니다.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

또한 목록 및 날짜 옆에 있는 의제 하위 탭인 🎙️ **회의**가 있습니다.
지난 2주 동안의 내용과 로컬 폴더의 `.vtt`, `.srt`, `.txt` 및 `.md` 성적표가 정리되어 검색 가능합니다.

🤖 **AI 모델**(기본적으로 탭 표시줄에 **API 키 또는 계정 없음**): LLM은
[Artificial Analysis](https://artificialanalysis.ai) **지능 지수**, 공개 리더보드 페이지에서 읽음,
점수 표시줄, 생성자, 100만 토큰당 가격 및 속도를 제공하며 인텔리전스, 가격 또는 속도별로 정렬할 수 있습니다. 그것은에서 가져옵니다
대부분 3시간에 한 번씩, 선택 🔔을 통해 알림을 받을 수 있습니다.
모델이 **상위 10위 안에 진입**하거나 **그 안에 올라갑니다**(볼트가 잠금 해제된 동안 6시간마다 확인).
일주일 동안 "new" 및 "up" 배지를 획득합니다.

🌙 **방해 금지:** 설정 또는 트레이에서 회의 알림, 작업 알림, 상태 알림 및 모든 알림을 무음으로 설정합니다.
내일까지 또는 끌 때까지 30분, 1시간, 2시간 동안 시스템 알림을 받습니다. 상단 바에 달이 표시됩니다.
끝날 때; 한 번의 클릭으로 다시 꺼집니다. 다시 시작해도 유지되고 자체적으로 종료됩니다.

🔔 **한 화면의 모든 알림:** 헤더의 벨(보류 중인 항목의 개수 및 색상)이
모든 모드에서 전체 창에 대한 알림: 해당 작업이 포함된 알림당 하나의 카드, **모두 해제** 및 내용
오늘 해결되었습니다. 보류 중인 항목이 없으면 이것이 바로 오늘의 로그에 도달하는 방법입니다. 도크에서 클릭 한 번
여전히 일반 창 위에 해당 단일 경고가 열립니다.

⌨️ **키보드로 모든 작업:** `Alt+1`…`Alt+9` 탭 전환, `N` 생성, `/` 검색, `F11` 전체 화면, `Alt+L`
잠금 및 `?`에 바로가기가 나열되어 있습니다. `Ctrl+Shift+P`(macOS의 경우 `Cmd+Shift+P`)은 모든 명령이 포함된 **명령 팔레트**를 엽니다.
이름별 작업: 탭으로 이동, 새 작업 또는 메모, 다음 회의 참여, 오늘의 요약 복사, 스킨 전환, 잠금.

## 🎨 여섯 개의 스킨

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>기본값</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>휴에코 문도</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>드라큘라</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>유리</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>빛</b></td>
</tr>
</table>

그리고 OS에 따라 빛과 어둠을 전환하는 **Follow 시스템**도 있습니다. 모두 AA 대비를 통과합니다.

## ⬇️ 설치

**[Releases](https://github.com/juninmd/canto-widget/releases)**에서 해당 플랫폼에 맞는 설치 프로그램을 다운로드하세요.

| 시스템 | 파일 |
|---|---|
| 🪟 윈도우 10/11 | `Canto_x.y.z_x64-setup.exe`(권장) 또는 `.msi` |
| 🍎 맥OS | Apple Silicon 또는 Intel의 경우 `.dmg` |
| 🐧 리눅스 | `.AppImage`, `.deb` 또는 `.rpm` |

1. 처음 실행 시 **마스터 비밀번호**를 생성합니다. 복구할 수 없습니다. 비밀번호를 분실하면 데이터가 손실됩니다.
2. `Ctrl+Alt+C`(macOS의 경우 `Cmd+Shift+Space`)은 위젯을 표시하거나 숨깁니다.
3. 완료되었습니다. 새 버전이 출시되면 Canto에서 알림을 보내드리며, 클릭 한 번으로 **설정 → 업데이트**를 업데이트할 수 있습니다.

> [!참고]
> 설치 프로그램은 아직 코드 서명되지 않았습니다. SmartScreen(Windows) 및 Gatekeeper(macOS)는 처음 시작할 때 경고합니다.
> 자동 업데이트는 실행하기 전에 프로젝트 자체 서명에 대해 확인됩니다.

Winget 및 Homebrew에 대한 기성 매니페스트(현재 차단된 Flatpak용 스켈레톤 포함)가
[`packaging/`](packaging/README.md) — 현지에서 준비 및 확인되었지만 아직 해당 지역에 게시되지 않았습니다.
저장소: 게시는 관리자가 수동으로 결정하고 수행하는 작업입니다.

## 🔒 보안 개요

| 레이어 | 보호 |
|---|---|
| 금고 | Argon2id (19 MiB, t=2) → AES-256-GCM, 모든 쓰기에 대한 새로운 nonce, `fsync`를 사용한 원자 쓰기 |
| 열쇠 | RAM만 해당, 잠금 시 0으로 설정됨 구성 가능한 자동 잠금(유휴 시간 5~60분, 기본적으로 15분) |
| 네트워크 | Rust 프로세스만 네트워크와 통신합니다. webview에는 원격 원본(CSP)이 없으며 토큰이 표시되지 않습니다 |
| Google | 선택 사항, `calendar.events.readonly`, `directory.readonly`(게스트 목록의 작업 공간 동료 사진) 및 프로필, PKCE 및 루프백이 포함된 OAuth |
| GitHub | 선택사항, 암호화된 토큰; 링크가 `https://github.com/`인 경우에만 항목이 열립니다 |
| GitLab | 선택사항, 암호화된 주소 및 토큰 `https://`만, 리디렉션 없음, 구성된 인스턴스에서만 링크 |
| 업데이트 | 프로젝트 키로 서명된 패키지만 설치합니다. 변조된 다운로드는 실행 전에 삭제됩니다 |

전체 모델, 백업, 시스템 전체 및 각 파일이 있는 위치: [docs/seguranca.md](../seguranca.md).
결함을 발견했나요? [SECURITY.md](../../SECURITY.md).

## 📚 문서

| 문서 | 그 안에 무엇이 들어있나요 |
|---|---|
| 📖 [User guide](../uso.md) | 탭, 반복 작업, 바로가기, 스킨, 접근성, 창, 업데이트 및 시스템 시작 |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google 의제 및 GitHub(개인 토큰 또는 장치 흐름) |
| 🛡️ [Security and data](../seguranca.md) | 위협 모델, `.canto` 백업, 병합, 비밀번호 변경, 디스크의 파일 |
| 📊 [Benchmark](../benchmark.md) | Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify 및 볼륨 테스트 |
| 📝 [CHANGELOG](../../CHANGELOG.md) | 각 버전에서 변경된 사항 |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | 환경, 테스트, PRs 및 릴리스 게시 방법 |
| 🤖 [Agent guide](../../AGENTS.md) | AI로 코드를 편집하는 모든 사람을 위한 계약 및 함정 |
| ⬇️ [Installation](../instalacao.md) | 설치 |
| 🗂️ [Tabs](../abas.md) | 보이는 탭 |
| ⚙️ [Settings](../ajustes.md) | 설정 |
| ⌨️ [Shortcuts](../atalhos.md) | 키보드 단축키 |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | 언어 |

## 🛠️ 개발

전제 조건: [Bun](https://bun.sh) ≥ 1.2, 안정적 Rust ≥ 1.85 및
귀하의 시스템에 대한 [Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/).

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

Webview는 Rust 상태 이후에 생성되고 트레이가 초기화되므로 시작 IPC 호출은 경쟁 설정을 할 수 없습니다.

모든 PR은 Windows, macOS 및 Linux에서 CI를 실행합니다. 기존 `fix`, `feat` 및 중단 커밋이 `main`에 병합되었습니다.
SemVer 태그, 생성된 릴리스 노트 및 병렬로 구축된 서명된 설치 프로그램을 가져옵니다. 릴리스는 검증 후 게시됩니다(자세한 내용은
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 라이선스

[MIT](../../LICENSE) © 안토니오 카를로스

<div align="center"><sub>미팅 사이에 거주하시는 분들을 위해 🦀 Rust, ⚛️ React 및 주목으로 제작되었습니다.</sub></div>
