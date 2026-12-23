# L09 — אתר אישי, Cloudflare Worker ו-Quick Tunnel (בר)

פרויקט Full-Stack חינמי במסגרת קורס AI (תרגיל L09, שלבים B0–B5):
- אתר סטטי רספונסיבי בעברית (RTL): [`site/index.html`](site/index.html)
- API חי על Cloudflare Worker: [`worker/worker.js`](worker/worker.js)
- עמוד שרת מקומי ו-Quick Tunnel: [`local/hello.html`](local/hello.html) + [`local/serve.mjs`](local/serve.mjs)
- תרשים ארכיטקטורה (Mermaid): [`diagram.md`](diagram.md)
- מסמך דרישות (PRD): [`PRD.md`](PRD.md)
- תיעוד שימוש ב-AI: [`ai-usage.md`](ai-usage.md)

## קישורים חיים (Live URLs — קבועים)

- **אתר סטטי חי (Cloudflare Pages — `pages.dev`):** https://l09-site-bar.pages.dev
  - כתובת פריסה נוכחית: https://c14b9cf7.l09-site-bar.pages.dev
- **Cloudflare Worker API (`workers.dev`):** https://l09-nuts-api-bar.bar-savti2411.workers.dev
  - מנה 1 (מכיל אגוזי מלך): https://l09-nuts-api-bar.bar-savti2411.workers.dev/?dish=1
  - מנה 2 (ללא אגוזים): https://l09-nuts-api-bar.bar-savti2411.workers.dev/?dish=2
  - מנה 3 (מכיל פיסטוק ואגוזים): https://l09-nuts-api-bar.bar-savti2411.workers.dev/?dish=3
- **מאגר GitHub (פרטי):** https://github.com/barsavti2411/l09-fullstack-bar

## סטטוס דרישות B0–B5

| שלב | תיאור | סטטוס |
|---|---|---|
| B0 | הגדרת סביבה, מאגר GitHub פרטי, `.gitignore`, שירותים חינמיים בלבד | הושלם ואומת |
| B1 | מסמך דרישות `PRD.md` מלא בעברית | הושלם ואומת |
| B2 | אתר סטטי רספונסיבי בעברית (RTL) פרוס על Cloudflare Pages (`pages.dev`) | הושלם ואומת |
| B3 | Cloudflare Worker API קבוע (`workers.dev`) עם JSON, CORS וטיפול בשגיאות | הושלם ואומת |
| B4 | חיבור האתר ל-Worker הקבוע (`fetch`), בדיקת 3 הכפתורים והתשובות | הושלם ואומת |
| B5 | Quick Tunnel ציבורי (לפני ואחרי סגירה), `diagram.md`, `ai-usage.md`, פתרון תקלות והשתקפות אבטחה | הושלם ואומת |

## בדיקות API חיות (מאומתות על ה-Worker הקבוע)

| בקשה | סטטוס HTTP | CORS | תגובה |
|---|---:|---|---|
| `GET /?dish=1` | `200 OK` | `*` | `{"dish":"סלט ירוק עם אגוזי מלך","nuts":true,"answer":"כן, יש אגוזי מלך במנה."}` |
| `GET /?dish=2` | `200 OK` | `*` | `{"dish":"שקשוקה ביתית","nuts":false,"answer":"לא, אין אגוזים במנה."}` |
| `GET /?dish=3` | `200 OK` | `*` | `{"dish":"בקלאווה פיסטוק ואגוזים","nuts":true,"answer":"כן, יש פיסטוק ואגוזים במנה."}` |
| `GET /?dish=99` | `404 Not Found` | `*` | `{"error":"Dish '99' not found. Available dishes: 1, 2, 3."}` |
| `GET /?dish=abc` | `400 Bad Request` | `*` | `{"error":"Invalid 'dish' parameter. Expected a positive integer (1, 2, or 3)."}` |
| `GET /` | `400 Bad Request` | `*` | `{"error":"Missing query parameter 'dish'. Use ?dish=1, ?dish=2, or ?dish=3.","available":["1","2","3"]}` |
| `OPTIONS /?dish=1` | `204 No Content` | `*` | `Access-Control-Allow-Methods: GET, OPTIONS` |
| `POST /?dish=1` | `405 Method Not Allowed` | `*` | `{"error":"Method not allowed. Use GET."}` |

## ראיות Quick Tunnel (`cloudflared`) — לפני ואחרי סגירה

- **קובץ רשמי:** `cloudflared-windows-amd64.exe` גרסה `2026.12.2` (נשמר מקומית ב-`bin/cloudflared.exe`, מוחרג ב-`.gitignore`).
- **אימות SHA256:** `6957105acaf646bd45a85f651057bde93738a7124dc41d6324f8abfe530a7264` (תואם במלואו).
- **כתובת ציבורית זמנית שנבדקה:** `https://hay-offered-division-innocent.trycloudflare.com`
- **בזמן שהטאנל פתוח (Before):**
  - `cloudflared` עבר את כל בדיקות ה-pre-check במצב `PASS` והתחבר ב-QUIC (`location=mrs07`, `cloudflared_tunnel_ha_connections 1`).
  - לאחר כ-4 דקות של פרסום DNS ב-Cloudflare (`104.16.230.132`, `104.16.231.132`), הכתובת הציבורית החזירה **`HTTP 200 OK`** (`CF-Ray: a6e919d3dd2ffc6b-TLV`) עם `"You are now inside my laptop"` והשעון החי **`19:31:28`**.
  - מונה הבקשות שעברו דרך הטאנל (`cloudflared_tunnel_total_requests`) עלה ל-`5`.
  - נשמר צילום מסך אמיתי: [`screenshots/04-tunnel-open.png`](screenshots/04-tunnel-open.png).
- **לאחר סגירת הטאנל והשרת המקומי (After):**
  - תהליך `cloudflared.exe` ושרת `127.0.0.1:8080` נסגרו במלואם.
  - פנייה חוזרת לאותה כתובת בדיוק (`https://hay-offered-division-innocent.trycloudflare.com/`) החזירה **`HTTP 530` / `Error 1033 (Cloudflare Tunnel error)`** — `Ray ID: a6e91ade1dc17d9e-MRS • 2026-12-23 17:32:19 UTC`.
  - נשמר צילום מסך אמיתי: [`screenshots/05-tunnel-closed.png`](screenshots/05-tunnel-closed.png).

## צילומי מסך

1. **אתר Pages חי במובייל (390×844, עברית RTL):**
   ![Mobile Site](screenshots/01-mobile-site.png)
2. **תגובת JSON חיה מה-Worker הקבוע (`?dish=1`):**
   ![Worker JSON](screenshots/02-worker-json.png)
3. **כל 3 כפתורי "יש בזה אגוזים?" עובדים מול ה-Worker הקבוע:**
   ![Working Button](screenshots/03-button-working.png)
4. **Quick Tunnel ציבורי פתוח (`hay-offered-division-innocent.trycloudflare.com`, `"You are now inside my laptop"` + שעון חי):**
   ![Public Quick Tunnel Open](screenshots/04-tunnel-open.png)
5. **אותה כתובת Quick Tunnel לאחר סגירה (HTTP 530 / Error 1033):**
   ![Closed Tunnel](screenshots/05-tunnel-closed.png)

## פתרון תקלות (Troubleshooting)

1. **מעבר מפריסה זמנית (`--temporary`) לפריסה קבועה:** לאחר התחברות ל-Cloudflare (`wrangler whoami`), ה-Worker נפרס קבוע תחת `l09-nuts-api-bar.bar-savti2411.workers.dev` ונמחקה כל תלות בכתובת הזמנית `tulip-gallimimus.workers.dev`.
2. **יצירת פרויקט Pages קלאסי (`pages.dev`) ב-Wrangler 4.177:** `wrangler pages project create` מנותב כברירת מחדל ל-Workers; שימוש חד-פעמי ב-`--force` יצר את הפרויקט הקבוע `l09-site-bar.pages.dev`, ולאחר מכן `wrangler pages deploy site --project-name l09-site-bar --branch main` פעל ישירות מול Cloudflare Pages.
3. **עיכוב פרסום DNS ב-`trycloudflare.com`:** גם בהרצה השנייה, ה-DNS הציבורי של `hay-offered-division-innocent.trycloudflare.com` החזיר `NXDOMAIN` במשך כ-4 דקות לפני שפורסם (`104.16.230.132`, `104.16.231.132`). המתנה עד לפרסום איפשרה צילום אמיתי של `HTTP 200 OK`, ולאחר סגירת התהליך התקבל `HTTP 530 / Error 1033`.
4. **כיווניות טקסט (BiDi) ב-JSON בעברית:** תצוגת JSON הגולמית בדפדפן עשויה להפוך את סדר הטקסט בשורה בגלל שילוב עברית/אנגלית; בפועל המפתחות והערכים תקינים (`dish`, `nuts`, `answer`).

## השתקפות אבטחה (Security Reflection)

- **סודות ו-Git Hygiene:** קובץ `.gitignore` מחריג קבצי `.env`, `.dev.vars`, טוקנים, מפתחות, קבצי הרצה (`*.exe`, `bin/`), לוגים (`*.log`) ותלויות (`node_modules/`). אין ב-Git אסימוני גישה או קובצי הרצה.
- **עיקרון ההרשאה המינימלית וצמצום חשיפה:**
  - השרת המקומי הוגש ל-`127.0.0.1:8080` בלבד (לא `0.0.0.0`), כך שאינו חשוף לרשת המקומית ישירות.
  - תהליך ה-Quick Tunnel הופעל רק לבדיקה וצילום ראיות, ונסגר מיד לאחר מכן (אומת באמצעות `Error 1033`).
- **בדיקת קלט ו-CORS:** ה-Worker מאפשר רק `GET` ו-`OPTIONS`, בודק את הפרמטר `dish` עם regex למספר שלם חיובי, ומחזיר שגיאות JSON ברורות. `Access-Control-Allow-Origin: *` מתאים כאן כי ה-API ציבורי ומחזיר נתוני דמו בלבד ללא מידע אישי או אימות.
- **בטיחות מזון ואחריות:** המידע הוא נתוני דמו לימודיים בלבד ואינו מהווה ייעוץ רפואי; באתר מופיעה הבהרה ברורה בנושא.

## הרצה מקומית

```powershell
# שרת מקומי לעמוד Hello
node local/serve.mjs
# פתח http://127.0.0.1:8080

# פתיחת Quick Tunnel זמני
.\bin\cloudflared.exe tunnel --url http://127.0.0.1:8080 --no-autoupdate

# פריסת Worker קבוע
npx wrangler deploy --config worker/wrangler.toml

# פריסת אתר ל-Cloudflare Pages
npx wrangler pages deploy site --project-name l09-site-bar --branch main
```
