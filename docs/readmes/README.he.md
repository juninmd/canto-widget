<div align="center">

<img src="../prints/readme/banner.webp" alt="Canto: your whole day in the corner of the screen. Tasks, GitHub and meeting alerts in widget windows." width="100%">

<br><br>

[![Download](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Download-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-encrypted%20core-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)




<sub>[English](../../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · **עברית** · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

</div>

<div align="center">

<img src="../prints/readme/hero.gif" alt="Canto in the dock layout with the Aurora skin: browsing the tabs and a meeting alert popping up" width="420">

</div>


<br>

> **משימות עם תזכורות, הערות, היסטוריית לוח, סדר יום עם התראות פגישות, תמלילים וה-GitHub PRs שלך
> בחלון קטן המוצמד לפינת המסך.** צץ עם `Ctrl+Alt+C`, מסתיר כשלא צריך
> זה ושומר הכל מוצפן במחשב שלך, ללא חשבון וללא שרת.

## 🌐 שפות

Canto מציע **42 שפות ממשק**, כל אחת עם README משלה. בחר את שלך ב-**הגדרות → שפה**;
הבוחר הניתן לחיפוש משתמש בשמות שפות מקומיות, והמצב האוטומטי עוקב אחר שפת המערכת הראשית שלך.
ערבית, עברית ופרסית משתמשות בטקסט מימין לשמאל. קטלוגי שפות נוספים נטענים לפי דרישה.

40 קטלוגי הממשק החדשים ו-31 תרגומי README החדשים הם תרגומי מכונה ולא עברו
נבדק על ידי דוברי שפת אם. פורטוגזית ואנגלית נותרו קטלוגי הממשק המקוריים. תוויות מגשים ו
כותרות ההתראות עוקבות אחר השפה שנבחרה; כמה פרטי התראות אינטגרציה חוזרים לאנגלית,
ושגיאות עורפי נשארות בפורטוגזית. תחביר כותרת המשימה שומר על מילות המפתח הקיימות בפורטוגזית ובאנגלית.


## ✨ למה Canto

<table>
<tr>
<td width="44%" align="center"><img src="../prints/readme/tour.gif" alt="Tour through the Tasks, Notes, Clipboard, Agenda and GitHub tabs, the meeting alert and the skins" width="300"></td>
<td>

אם אתה חי בין פגישות, PRs ופריטים קטנים בהמתנה, בסופו של דבר יהיו לך חמש אפליקציות פתוחות. Canto מכניס הכל
מקום אחד.

🔒 **מוצפן כברירת מחדל.** Argon2id + AES-256-GCM עם סיסמת אב; המפתח קיים רק ב-RAM.
Windows Hello אופציונלי.

🏠 **הנתונים שלך נשארים איתך.** אפס טלמטריה, אפס שרת, אין צורך בחשבון. הגיבוי הוא יחיד מוצפן
קובץ `.canto`.

⏰ **לא תפספסו את זה.** דקה אחת לפני פגישה ובזמן התזכורת, הווידג'ט צץ, משמיע צליל ו
שולח התראה, עם **נודניק 10 דקות**.

🪶 **קל.** Tauri v2 (Rust + תצוגת האינטרנט של המערכת) במקום Electron: מתקין 9.7 MB.
[Measured numbers](../benchmark.md#footprint-medido).

🔄 **תמיד מעודכן.** עדכונים מתוך האפליקציה ומתקין רק את מה שנחתם במפתח של הפרויקט עצמו.

</td>
</tr>
</table>

## 🧰 תכונות

<table>
<tr>
<td width="36%"><img src="../prints/app/01-tarefas.png" alt="Today's tasks with time and recurrence"></td>
<td>

### ✅ משימות שמזכירות לך

רשימת בדיקה יומית עם זמן וחזרה (כל יום, ימי חול או שבוע). הקלד **`Daily at 9:30am`** וה-
התזכורת כבר מוגדרת; הוסף את **`!high`** (או `!alta`, `!média`, `!baixa`) עבור העדיפות, או לחץ על הנקודה בשורה כדי לעבור אותה. כותרות ארוכות עוטפות במקום להיות מנותקות. **מיקוד טיימר** בכל משימה: תן לה אומדן, לחץ על ▶ ופס מוצמד מתחת לכל לשונית סופר את הזמן נגדה (אדום ברגע שאתה עובר); הזמן נשמר לכספת בכל דקה. **סיכום יום** מוכן להדבקה (משימות, זמן ממוקד, פגישות עם זמן כולל, PRs/MRs נפתח, מוזג, נבדק ונסגר ללא מיזוג), **דוח שבועי וחודשי** ב-markdown, ו-**משיכת פריטים ממתינים** מאתמול. **לכידה מהירה** (`Ctrl+Alt+N`, `Ctrl+Cmd+N` ב-macOS) רושם משימה או הערה מכל אפליקציה, מבלי לפתוח את הווידג'ט.

</td>
</tr>
<tr>
<td>

### 📅 מתחילה פגישה? זה אומר לך.

הצטרף לפגישה הבאה עם `Ctrl+Alt+M` (`Ctrl+Cmd+M` ב-macOS). אם הרישום נכשל, Canto מנסה
`Ctrl+Alt+Shift+M` (`Ctrl+Cmd+Shift+M` ב-macOS); תפריט המגש נשאר זמין אם שניהם אינם זמינים.

האירועים של היום מגיעים מלוח השנה Google (לקריאה בלבד). דקה אחת לפני, הווידג'ט קופץ למסך עם
**הצטרף ל-Meet**, משמיע צליל ושולח הודעת מערכת, באיזו כרטיסייה אתה נמצא או אפילו אם היא מוסתרת.
כל כרטיס מציג תג עם התשובה שלך (התקבלה, אולי, נדחתה, ממתינה). לחץ על האירוע כדי לראות מי ארגן
זה, סדר היום, כל אורח עם אווטאר של ראשי תיבות והתשובה שלו, וקבצים מצורפים, כמו ההערות של מזל תאומים.
השורה העליונה אומרת לך את **המשבצת החינמית הבאה** של לפחות 15 דקות (הזמנות שנדחו ואירועים כל היום לא
ספירה), ואירועים חופפים מקבלים תג **קונפליקט** המעניק שם לאירוע השני. תצוגת **היום** מובילה עם הפגישה בעיצומה (זמן שנותר, כפתור הצטרפות, אזהרת התנגשות) או הבאה, ואז **היום בשורה אחת** (פגישות, משימות וזמן פנוי לאורך שעות העבודה, עם זמן פגישות, זמן פנוי וקונפליקטים נספרים) וציר זמן אחד שבו פגישות, משימות עם זמן והפערים הפנויים הם שורות משל עצמן, מה שזמן פנוי כבר נסגר, זמן פנוי.

</td>
<td width="36%"><img src="../prints/app/22-agenda-detalhes-evento.png" alt="Event details with your answer badge, organizer avatar, guest list with answers and Gemini notes"></td>
</tr>
<tr>
<td><img src="../prints/app/02-notas.png" alt="Note cards with tags and a pinned note"></td>
<td>

### 🗒️ הערות כקלפים

כרטיסים ניתנים לחיפוש עם `#tags`, הצמד למעלה ומסנן תג בלחיצה אחת; כל כרטיס מציג את ההתחלה של ההערה **מעובדת** (כותרות, רשימות ביקורת, קוד, קישורים), לא סימון גולמי. **עורך WYSIWYG** עם קומפקטי
סרגל עיצוב (מודגש, נטוי, קוד, כותרת, רשימות, רשימות תיוג שאתה מסמן ישירות בטקסט, בלוקי קוד עם תחביר
הדגשה, קישורים, תמונות) וקיצורי סימון בזמן ההקלדה (`# `, `- `, `[ ] `, ` ``` `); מתג **MD**
מציג את הסימון הגולמי, שהוא עדיין האופן שבו הערות מאוחסנות, מחפשים, מסונכרנים ומיוצאים. קישורים נפתחים עם
`Ctrl`+לחץ, http(ים) בלבד. הדבק, שחרר או צרף תמונות (PNG, JPEG, GIF, WebP עד 2 MB), כל אחת אטומה בפני עצמה
קובץ מוצפן, מוצג בתוך הפתק וכתמונות ממוזערות על הכרטיס; הם נשארים על המכונה הזו, מחוץ ל-`.canto`
גיבויים. מטפל באלפי הערות: הרשימה מדפדפת והחיפוש מכסה את כולן.

</td>
</tr>
<tr>
<td>

### 📋 לוח שאף פעם לא שוכח (או דולף)

היסטוריה מוצפנת עם חיפוש והצמדה; מזהה קישורים, צבעים וקוד. העבר את העכבר על פריט כדי **להעתיק אותו שנכתב מחדש**:
JSON בפורמט או קומפקטי, טקסט בשורה אחת, באותיות גדולות או קטנות (ערך ההיסטוריה נשאר כשהיה). עותק ענק (יומן של 100 מגה-בייט) לא
להקפיא כל דבר: זה שומר על ההתחלה ומזהיר אותך. ב-Windows, הוא מדלג על כל מה שמנהלי סיסמאות מסמנים בתור
רגיש.

</td>
<td><img src="../prints/app/03-clipboard.png" alt="Clipboard history with a link, a large log and code"></td>
</tr>
<tr>
<td><img src="../prints/app/05-github.png" alt="GitHub tab: one flat Who needs me panel with a progress bar, the first thing to open and five summary tiles, then a compact toolbar and PR cards with their CI state"></td>
<td>

### 🐙 ה-GitHub שלך במבט חטוף

**ביקורת מבוקשת ממני**, שהוקצתה לי, PRs ובעיות שפתחתי, עם סמל PR או בעיה ומי פתח
זה. טיוטות, PRs **מחכים לביקורת שלכם** וPRs **נתקעו** למשך שבוע בולטות, וכל PR נושא
**תג CI** (עבר, נכשל, פועל או לא CI) מהבדיקות של ה-head commit שלו. כשמישהו **מבקש שלך
סקירה**, הודעת מערכת ההפעלה אומרת לך (מופעל כברירת מחדל, כבה אותה בהגדרות). סנן לפי טקסט, `repo:` או `label:`, PRs בלבד או בעיות בלבד, מיין לפי עדכון, יצירה או הערות, וכן
גלול עם **הצג עוד**. עבור לתצוגת **הערות** כדי לראות רשת **קטלוג מגיבים** של כל מי שהגיב על PRs שלך (אווטארים, תגים אנושיים לעומת בוטים, ספירת תגובות, חיפוש, מסנן בוטים, עימוד פרוגרסיבי) וההערות שלהם. תומך גם ב-**GitLab.com וב-GitLab** באירוח עצמי, עם מטמון של 5 דקות
מכבד את מגבלת התעריף. היכנס עם אסימון אישי לקריאה בלבד או מהדפדפן (זרימת מכשיר).

</td>
</tr>
<tr>
<td><img src="../prints/app/87-steam.png" alt="Steam tab, wishlist deals sub-tab: fictitious games with capsule art, the review score and its wording, discount badges, crossed-out original prices, the new price in reais and what each deal saves"></td>
<td>

### 🎮 Steam מבלי לעזוב את הווידג'ט

ארבע כרטיסיות משנה עבור Steam: **עסקאות רשימת משאלות** (ההנחה הגדולה ביותר תחילה, כל אחת מהן מה שהיא חוסכת), **המוכרים הטובים ביותר**
מדורג, **שחק עכשיו** (כל משחק Steam מדווח בשבועיים האחרונים) ו**הקטלוג מסודר לפי דירוג**, דפוף
עם **טען עוד** כך שיגיע לשאר החנות. כל שורה נושאת את **אמנות הקפסולה**, **ציון הביקורת**
עם הניסוח של Steam עצמו וכמה סקירות זה נחשב, המחיר המרוחק, המחיר בריאיס ומה
חיסכון בהנחה - והרשימה מצטברת את החיסכון הכולל. הרשימות הציבוריות זקוקות רק ל-**SteamID64** שלך; אופציונלי
**Steam מפתח אינטרנט API** מוסיף את המשחקים האחרונים עם זמני המשחק שלהם. הכרטיסייה מתחילה כברירת מחדל, במרחק תיבת סימון אחת
בהגדרות.

</td>
</tr>
<tr>
<td>

### ⚙️ הגדרות ועדכונים אוטומטיים

שינוי סיסמת אב, גיבוי Windows Hello, `.canto`, תיקיה מסונכרנת עם מיזוג אוטומטי (Dropbox,
OneDrive, Syncthing...), התחל עם המערכת ומקטע **עדכונים**, עם **הגרסה המותקנת** ו
**האחרון שפורסם** זה לצד זה וכפתור לעדכון והפעלה מחדש.

</td>
<td><img src="../prints/app/18-atualizacoes.png" alt="Settings showing installed version, latest published version and the update button"></td>
</tr>
</table>

יש גם 🎙️ **פגישות**, תת לשונית של סדר היום לצד רשימה ויום: הערות ותמלילים של מזל תאומים מ
השבועיים האחרונים, בתוספת תמלילים `.vtt`, `.srt`, `.txt` ו`.md` מתיקיה מקומית, מנוקים וניתנים לחיפוש.

🤖 **דגמי AI** (בסרגל הכרטיסיות כברירת מחדל, **ללא מפתח API או חשבון**): תכניות לימודים לתואר שני מדורגים לפי
[Artificial Analysis](https://artificialanalysis.ai) **אינדקס המודיעין**, קרא מדף ה-leaderboard הציבורי שלו,
עם סרגל ניקוד, יוצר, מחיר לכל מיליון אסימונים ומהירות, שניתן למיין לפי אינטליגנציה, מחיר או מהירות. זה מגיע בשעה
לרוב אחת ל-3 שעות, וההצטרפות 🔔 מודיעה לך כאשר א
הדגם **נכנס ל-10 המובילים** או **מטפס בתוכו** (נבדק כל 6 שעות בזמן שהכספת לא נעולה), עם
תגים "חדשים" ו"מעלה" למשך שבוע.

🌙 **אל תפריע:** בהגדרות או במגש, השתקת התראות פגישות, תזכורות משימות, התראות סטטוס וכל
הודעת מערכת למשך 30 דקות, שעה אחת, שעתיים, עד מחר או עד שתכבה אותה. ירח בסרגל העליון מראה
מתי זה נגמר; לחיצה אחת מכבה אותו בחזרה. זה שורד הפעלה מחדש ומסתיים לבד.

🔔 **כל התראה במסך אחד:** הפעמון בכותרת (ספירה וצבע כאשר משהו ממתין) פותח את
התראות על כל החלון בכל מצב: כרטיס אחד לכל התראה עם הפעולות שלו, **בטל הכל**, ומה היה
נפתרה היום תחתיהם - בלי שום דבר תלוי ועומד, כך אתה עדיין מגיע ליומן של היום. מהרציף, קליק
עדיין פותח את ההתראה היחידה על גבי החלון הרגיל.

⌨️ **הכל לפי מקלדת:** `Alt+1`...`Alt+9` מעבר לשוניות, `N` יוצר, `/` חיפושים, `F11` מסך מלא, `Alt+L`
מנעולים ו`?` מפרט את קיצורי הדרך. `Ctrl+Shift+P` (`Cmd+Shift+P` ב-macOS) פותח **פלטת פקודות** עם כל
פעולה לפי שם: עבור לטאב, משימה או הערה חדשה, הצטרף לפגישה הבאה, העתק את סיכום היום, החלף עור, נעילה.

## 🎨 שישה סקינים

<table>
<tr>
<td align="center"><img src="../prints/app/01-tarefas.png" alt="Default skin" width="200"><br><b>ברירת מחדל</b></td>
<td align="center"><img src="../prints/app/17-skin-hueco-mundo.png" alt="Hueco Mundo skin" width="200"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/app/14-skin-dracula.png" alt="Dracula skin" width="200"><br><b>דרקולה</b></td>
<td align="center"><img src="../prints/app/79-skin-glass.png" alt="Glass skin" width="200"><br><b>זכוכית</b></td>
<td align="center"><img src="../prints/app/131-skin-aurora.png" alt="Aurora skin" width="200"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/app/11-skin-clara.png" alt="Light skin" width="200"><br><b>אור</b></td>
</tr>
</table>

ו-**מערכת מעקב**, שעוברת בין אור לחושך יחד עם מערכת ההפעלה. כולם עוברים ניגודיות AA.

## ⬇️ התקן

הורד את תוכנית ההתקנה לפלטפורמה שלך מ-**[Releases](https://github.com/juninmd/canto-widget/releases)**:

| מערכת | קובץ |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (מומלץ) או `.msi` |
| 🍎 macOS | `.dmg` עבור Apple Silicon או Intel |
| 🐧 לינוקס | `.AppImage`, `.deb` או `.rpm` |

1. בהפעלה הראשונה אתה יוצר את **סיסמת המאסטר**. אין שחזור: איבד את הסיסמה, איבד את הנתונים.
2. `Ctrl+Alt+C` (`Cmd+Shift+Space` ב-macOS) מציג ומסתיר את הווידג'ט.
3. בוצע. כאשר גרסה חדשה נשלחת, Canto מודיע לך, ו-**הגדרות → עדכונים** מתעדכן בלחיצה אחת.

> [!הערה]
> המתקנים עדיין לא חתומים בקוד: SmartScreen (Windows) ו-gatekeeper (macOS) מזהירים בהפעלה הראשונה.
> עדכונים אוטומטיים מאומתים מול החתימה של הפרויקט עצמו לפני ההפעלה.

מניפסטים מוכנים עבור winget וה-Homebrew (בתוספת שלד עבור Flatpak, חסום כרגע) חיים ב
[`packaging/`](packaging/README.md) - הוכן ומאומת באופן מקומי, אך עדיין לא פורסם לאלה
מאגרים: פרסום הוא החלטה ופעולה ידנית של המתחזק.

## 🔒 אבטחה במבט חטוף

| שכבה | הגנה |
|---|---|
| כספת | Argon2id (19 MiB, t=2) ← AES-256-GCM, נון טרי על כל כתיבה, כתיבה אטומית עם `fsync` |
| מפתח | זיכרון RAM בלבד, מאופס בנעילה; נעילה אוטומטית הניתנת להגדרה (5 עד 60 דקות סרק, 15 דקות כברירת מחדל) |
| רשת | רק תהליך Rust מדבר עם הרשת; לתצוגת האינטרנט אין מקור מרוחק (CSP) ולעולם לא רואים אסימונים |
| Google | אופציונלי, רק `calendar.events.readonly`, `directory.readonly` (תמונות של עמיתים לעבודה ברשימת האורחים) בתוספת פרופיל, OAuth עם PKCE ו-loopback |
| GitHub | אסימון מוצפן אופציונלי; פריטים פתוחים רק אם הקישור הוא `https://github.com/` |
| GitLab | כתובת ואסימון אופציונליים, מוצפנים; `https://` בלבד, ללא הפניות מחדש, קישורים רק מהמופע המוגדר |
| עדכונים | מתקין רק חבילה חתומה על ידי מפתח הפרויקט; הורדה מבולבלת נמחקת לפני הפעלת |

דגם מלא, גיבוי, מיזוג בין מכונות והיכן נמצא כל קובץ: [docs/seguranca.md](../seguranca.md).
מצאתם פגם? [SECURITY.md](../../SECURITY.md).

## 📚 תיעוד

| מסמך | מה יש בו |
|---|---|
| 📖 [User guide](../uso.md) | כרטיסיות, משימות חוזרות, קיצורי דרך, סקינים, נגישות, חלון, עדכונים והתחל עם המערכת |
| 📱 [Mobile](../mobile.md) | Android / iOS |
| 🔌 [Integrations](../integracoes.md) | Google סדר יום וGitHub (אסימון אישי או זרימת מכשיר) |
| 🛡️ [Security and data](../seguranca.md) | מודל איום, `.canto` גיבוי, מיזוג, שינוי סיסמה, קבצים בדיסק |
| 📊 [Benchmark](../benchmark.md) | מבחני Todoist, TickTick, Obsidian, Joplin, Raycast, PowerToys, CopyQ, Ditto, MeetingBar, Gitify ונפח |
| 📝 [CHANGELOG](../../CHANGELOG.md) | מה השתנה בכל גרסה |
| 🤝 [How to contribute](../../CONTRIBUTING.md) | סביבה, בדיקות, PRs וכיצד לפרסם מהדורה |
| 🤖 [Agent guide](../../AGENTS.md) | חוזים ומלכודות לכל מי שעורך את הקוד עם AI |
| ⬇️ [Installation](../instalacao.md) | התקן |
| 🗂️ [Tabs](../abas.md) | כרטיסיות גלויות |
| ⚙️ [Settings](../ajustes.md) | הגדרות |
| ⌨️ [Shortcuts](../atalhos.md) | קיצורי מקלדת |
| 💬 [FAQ](../faq.md) | FAQ |
| 🌐 [Language catalogs](../languages.md) | שפות |

## 🛠️ פיתוח

דרישות קדם: [Bun](https://bun.sh) ≥ 1.2, יציב Rust ≥ 1.85 וה-
[Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) עבור המערכת שלך.

```bash
bun install
bun run tauri dev                                        # app with hot reload
bun run lint && bun test                                 # types and UI tests
bun run build && cd src-tauri && cargo clippy --all-targets -- -D warnings && cargo test
bun run tauri build                                      # installer for the current platform
```

תצוגות אינטרנט נוצרות לאחר מצב Rust והמגש מאותחל, כך ששיחות IPC לאתחול אינן יכולות להתקין במהירות.

כל PR מריץ CI ב-Windows, macOS ו-Linux. קונבנציונלי `fix`, `feat` ו-breaking commits מוזגו לתוך `main`
קבל תג SemVer, הפקת הערות שחרור ומתקינים חתומים שנבנו במקביל; השחרור מתפרסם לאחר אימות (פרטים ב
[CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-uma-versão)).

## 📄 רישיון

[MIT](../../LICENSE) © אנטוניו קרלוס

<div align="center"><sub>מיוצר עם 🦀 Rust, ⚛️ React ו- ☕ למי שגר בין פגישות.</sub></div>
