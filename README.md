# L09 — אתר אישי, Cloudflare Worker ו-Quick Tunnel (בר)

פרויקט Full-Stack חינמי במסגרת קורס AI (תרגיל L09, שלבים B0–B5):
- אתר סטטי רספונסיבי בעברית (RTL): [`site/index.html`](site/index.html)
- API חי על Cloudflare Worker: [`worker/worker.js`](worker/worker.js)
- עמוד שרת מקומי ו-Quick Tunnel: [`local/hello.html`](local/hello.html) + [`local/serve.mjs`](local/serve.mjs)
- תרשים ארכיטקטורה (Mermaid): [`diagram.md`](diagram.md)
- מסמך דרישות (PRD): [`PRD.md`](PRD.md)
- תיעוד שימוש ב-AI: [`ai-usage.md`](ai-usage.md)

## קישורים חיים (Live URLs)

- **Cloudflare Worker API (`workers.dev`):** https://l09-nuts-api-bar.tulip-gallimimus.workers.dev
  - מנה 1 (מכיל אגוזי מלך): https://l09-nuts-api-bar.tulip-gallimimus.workers.dev/?dish=1
  - מנה 2 (ללא אגוזים): https://l09-nuts-api-bar.tulip-gallimimus.workers.dev/?dish=2
  - מנה 3 (מכיל פיסטוק ואגוזים): https://l09-nuts-api-bar.tulip-gallimimus.workers.dev/?dish=3
- **אתר סטטי חי (Workers Static Assets):** https://l09-site-bar.tulip-gallimimus.workers.dev
- **מאגר GitHub (פרטי):** https://github.com/barsavti2411/l09-fullstack-bar

> **הערת פריסה:** במחשב זה לא נמצאה התחברות קיימת ל-Cloudflare (`wrangler whoami`). הפריסה בוצעה באמצעות החשבון הזמני החינמי של Wrangler (`wrangler deploy --temporary`, ללא התחברות). מאחר ש-`wrangler pages deploy` אינו תומך ב-`--temporary`, האתר נפרס כ-Workers Static Assets תחת `workers.dev` במקום `pages.dev`. כדי לשמר את החשבון ולפרוס ל-`pages.dev` נדרשת התחברות ידנית ל-Cloudflare (`npx wrangler login` או פתיחת קישור ה-Claim שנמסר למשתמש בלבד — הקישור/טוקן **לא** נשמרו ב-Git).

## בדיקות API חיות (מאומתות)

| בקשה | סטטוס HTTP | CORS | תגובה |
|---|---:|---|---|
| `GET /?dish=1` | `200 OK` | `*` | `{"dish":"סלט ירוק עם אגוזי מלך","nuts":true,"answer":"כן, יש אגוזי מלך במנה."}` |
| `GET /?dish=2` | `200 OK` | `*` | `{"dish":"שקשוקה ביתית","nuts":false,"answer":"לא, אין אגוזים במנה."}` |
| `GET /?dish=3` | `200 OK` | `*` | `{"dish":"בקלאווה פיסטוק ואגוזים","nuts":true,"answer":"כן, יש פיסטוק ואגוזים במנה."}` |
| `GET /?dish=99` | `404 Not Found` | `*` | `{"error":"Dish '99' not found. Available dishes: 1, 2, 3."}` |
| `GET /?dish=abc` | `400 Bad Request` | `*` | `{"error":"Invalid 'dish' parameter. Expected a positive integer (1, 2, or 3)."}` |
| `GET /` | `400 Bad Request` | `*` | `{"error":"Missing query parameter 'dish'..."}` |
| `OPTIONS /?dish=1` | `204 No Content` | `*` | `Access-Control-Allow-Methods: GET, OPTIONS` |

## ראיות Quick Tunnel (`cloudflared`)

- **קובץ רשמי:** `cloudflared-windows-amd64.exe` גרסה `2026.12.2` (נשמר מקומית ב-`bin/cloudflared.exe`, מוחרג ב-`.gitignore`).
- **אימות SHA256:**
  - Expected: `6957105acaf646bd45a85f651057bde93738a7124dc41d6324f8abfe530a7264`
  - Actual: `6957105acaf646bd45a85f651057bde93738a7124dc41d6324f8abfe530a7264`
  - Match: `True`
- **שרת מקומי (`127.0.0.1:8080`):** נבדק והחזיר `200 OK` עם `"You are now inside my laptop"` ושעון חי.
- **סטטוס Quick Tunnel (תועד בשקיפות — לא זויף):**
  - `cloudflared tunnel --url http://127.0.0.1:8080` התחבר בהצלחה לרשת Cloudflare (`Registered tunnel connection`, כל ה-pre-checks עברו במצב `PASS`) וקיבל כתובות `*.trycloudflare.com`, כולל `https://oxygen-music-aged-treat.trycloudflare.com`.
  - **עיכוב פרסום DNS חריג בצד Cloudflare:** מיד לאחר הפתיחה ובמשך 3+ דקות (12 דגימות כל 15 שניות), שרת ה-DNS הסמכותי של Cloudflare (`kevin.ns.cloudflare.com`), כמו גם `1.1.1.1` ו-`8.8.8.8`, החזירו `NXDOMAIN`. פנייה ישירה ל-IP של Cloudflare (`104.16.230.132`) בזמן העיכוב החזירה `HTTP 530 / Error 1016 (Origin DNS error)`.
  - **אימות לאחר סגירת הטאנל:** לאחר מספר דקות נוספות `oxygen-music-aged-treat.trycloudflare.com` פורסם ב-DNS (`A: 104.16.230.132, 104.16.231.132`, `AAAA: 2606:4700::6810:e684, 2606:4700::6810:e784`), וגישה אליו לאחר סגירת `cloudflared.exe` החזירה **Error 1033 (Cloudflare Tunnel error)** — `Ray ID: a6e8bf146b408cd1-TLV • 2026-12-23 16:29:39 UTC` (`05-tunnel-closed.png`).
  - תהליך `cloudflared.exe` וניסיון נוסף (`epic-keyword-under-looking.trycloudflare.com`, שלא פורסם תוך 400 שניות) נסגרו במלואם, וכן השרת המקומי נסגר.
  - מאחר שאף טאנל לא פורסם ב-DNS בזמן שהתהליך היה פעיל במסגרת זמן ההרצה, **לא נוצר צילום מסך מזויף** של טאנל ציבורי פעיל. במקום זאת נשמרו:
    - `04-local-hello-server.png` — צילום אמיתי של השרת המקומי (`http://127.0.0.1:8080`, שעון חי + `"You are now inside my laptop"`).
    - `05-tunnel-closed.png` — צילום אמיתי של **Error 1033** בכתובת `https://oxygen-music-aged-treat.trycloudflare.com` לאחר סגירת הטאנל.

## צילומי מסך

1. **אתר רספונסיבי במובייל (390×844, עברית RTL):**
   ![Mobile Site](screenshots/01-mobile-site.png)
2. **תגובת JSON חיה מה-Worker (`?dish=1`):**
   ![Worker JSON](screenshots/02-worker-json.png)
3. **כפתור "יש בזה אגוזים?" עובד מול ה-API החי:**
   ![Working Button](screenshots/03-button-working.png)
4. **שרת מקומי חי (`127.0.0.1:8080`, `"You are now inside my laptop"` + שעון חי):**
   *(הבהרה: צילום זה הוא של השרת המקומי ולא של `trycloudflare.com`, בעקבות עיכוב פרסום DNS בצד Cloudflare בזמן שהטאנל היה פתוח)*
   ![Local Hello Server](screenshots/04-local-hello-server.png)
5. **כתובת Quick Tunnel סגורה (`oxygen-music-aged-treat.trycloudflare.com` — Error 1033):**
   ![Closed Tunnel](screenshots/05-tunnel-closed.png)

## פתרון תקלות (Troubleshooting)

1. **אין התחברות קיימת ל-Cloudflare (`wrangler whoami`):** נעשה שימוש ב-`wrangler deploy --temporary` (חשבון זמני חינמי של Wrangler 4.177) לפריסת ה-Worker והאתר.
2. **`wrangler pages deploy` לא תומך ב-`--temporary`:** נפרס האתר הסטטי באמצעות `wrangler deploy --assets site --name l09-site-bar --temporary` על Workers Static Assets. לפריסת `pages.dev` נדרשת התחברות מלאה של המשתמש ל-Cloudflare.
3. **Quick Tunnel מציג `Registered tunnel connection` אבל מחזיר `curl (6) Could not resolve host`:**
   - נבדקו גם פרוטוקול `http2` וגם `--edge-ip-version 4`.
   - `oxygen-music-aged-treat.trycloudflare.com` החזיר `NXDOMAIN` במשך 3+ דקות על `kevin.ns.cloudflare.com`, `1.1.1.1` ו-`8.8.8.8`, ולאחר מכן פורסם והחזיר `Error 1033` (כי הטאנל כבר נסגר). טאנל נוסף (`epic-keyword-under-looking.trycloudflare.com`) לא פורסם ב-DNS גם לאחר 400 שניות.
   - זהו עיכוב פרסום DNS חריג בצד Cloudflare עבור `*.trycloudflare.com`. לאחר שהשירות יתייצב ניתן להריץ מחדש:
     ```powershell
     node local/serve.mjs
     .\bin\cloudflared.exe tunnel --url http://127.0.0.1:8080
     ```
4. **כיווניות טקסט (BiDi) ב-JSON בעברית:** תצוגת JSON הגולמית בדפדפן עשויה להפוך את סדר הטקסט בשורה בגלל שילוב עברית/אנגלית; בפועל המפתחות והערכים תקינים (`dish`, `nuts`, `answer`).

## השתקפות אבטחה (Security Reflection)

- **סודות ו-Git Hygiene:** קובץ `.gitignore` מחריג קבצי `.env`, `.dev.vars`, טוקנים, מפתחות, קבצי הרצה (`*.exe`, `bin/`), לוגים (`*.log`) ותלויות (`node_modules/`). קישור ה-Claim של החשבון הזמני **אינו** נשמר בקוד או ב-README.
- **עיקרון ההרשאה המינימלית וצמצום חשיפה:**
  - השרת המקומי הוגש ל-`127.0.0.1:8080` בלבד (לא `0.0.0.0`), כך שאינו חשוף לרשת המקומית ישירות.
  - תהליך ה-Quick Tunnel הופעל רק לבדיקה ונסגר מיד לאחר מכן.
- **בדיקת קלט ו-CORS:** ה-Worker מאפשר רק `GET` ו-`OPTIONS`, בודק את הפרמטר `dish` עם regex למספר שלם חיובי, ומחזיר שגיאות JSON ברורות. `Access-Control-Allow-Origin: *` מתאים כאן כי ה-API ציבורי ומחזיר נתוני דמו בלבד ללא מידע אישי או אימות.
- **בטיחות מזון ואחריות:** המידע הוא נתוני דמו לימודיים בלבד ואינו מהווה ייעוץ רפואי; באתר מופיעה הבהרה ברורה בנושא.

## הרצה מקומית

```powershell
# שרת מקומי לעמוד Hello
node local/serve.mjs
# פתח http://127.0.0.1:8080

# בדיקת Worker מקומית או פריסה
cd worker
npx wrangler deploy
```
