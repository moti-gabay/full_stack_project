<div dir="rtl">

# באגים שנמצאו: זרימת ההתחברות (UI + שרת)

## סבב 2 (2026-12-06): שגיאת 404 בהתחברות `POST //api/auth/login`

✅ = תוקן, ⚠️ = פתוח. **הכול תוקן.** נבדק: `tsc` של `server` עובר בלי שגיאות, 22/22 טסטים של vitest עוברים, `tsc` של `UI` עובר בלי שגיאות.

| # | סטטוס | קובץ | הבאג | התיקון |
|---|---|---|---|---|
| R1 | ✅ | `UI/.env` + `UI/next.config.ts` | `API_URL` הסתיים ב־`/`. ה־rewrite בונה `${API_URL}/api/:path*`, ולכן Express קיבל `//api/auth/login`. הנתיב לא תואם ל־`/api/auth`, והבקשה נפלה ל־`notFound`, כלומר 404. | הסרת `/` בסוף הכתובת בקונפיג: `.replace(/\/+$/, "")`. צריך להפעיל מחדש את `next dev`, כי ה־rewrites נקראים רק בעלייה. |
| R2 | ✅ (תוקן על ידך) | `UI/lib/api.ts` | `` fetch(`api${path}`) `` בלי `/` בהתחלה, ולכן הנתיב חושב יחסית לעמוד הנוכחי (`/tasks/1` → `/tasks/api/...`). | `` `/api${path}` `` |
| R3 | ✅ | `UI/lib/server-api.ts` | `` `${API_URL}/api/${path}` `` כש־`path = "/auth/me"` נותן `/api//auth/me`. אותו 404, ולכן `getCurrnetUser()` תמיד נכשל וה־Header אף פעם לא הציג את המשתמש. | `` `${API_URL}/api${path}` `` + אותה הסרה של `/` בסוף. |
| R4 | ✅ | `UI/lib/server-api.ts` | ב־`requireUser()` חסר `await` לפני `getCurrnetUser()`. לכן `user` היה Promise, שתמיד נחשב truthy, וההפניה (redirect) לא קרתה אף פעם. | `await getCurrnetUser()` |
| R5 | ✅ | `server/routes/auth.ts` | 401 בהתחברות החזיר `{ msg }`, אבל `errorText()` ב־UI קורא את `error`. לכן המשתמש ראה `"Request faild"` במקום "invalid credentials". | `{ error: "invalid credentials" }` |
| R6 | ✅ | `server/middlewere/errorHadler.ts` | `EvalError.name === "CastError"` בדק שם של מחלקה גלובלית, ולא את השגיאה עצמה. ObjectId לא תקין (למשל `DELETE /api/tasks/abc`) החזיר 500. | `err.name === "CastError"` |
| R7 | ✅ | `server/middlewere/errorHadler.ts` | שגיאת כתיב `"entity.pase.failed"`, ולכן body עם JSON שבור החזיר 500 במקום 400. | `"entity.parse.failed"` |
| R8 | ✅ | `server/middlewere/requireAuth.ts` | שגיאת כתיב `req.get('authorzation')`, ולכן `Authorization: Bearer` אף פעם לא עבד. | `'authorization'` |
| R9 | ✅ | `server/routes/auth.ts` | `/me` בדק שוב את `req.cookies.token` אחרי `requireAuth`. כך הוא דחה משתמשים עם Bearer token שכבר עברו את `requireAuth`. | הוסרה הבדיקה הכפולה. |
| R10 | ✅ | `server/routes/auth.ts` | ב־rate limiter הוגדרו גם `max: 5` וגם `limit: 20`. ההגדרות סותרות, ו־`max` כבר deprecated. | נשאר רק `limit: 20`. |
| R11 | ✅ | `server/utils/utils.ts` | `verifyToken` החזיר `-1` כשלא היה secret. `-1` עובר כ־payload, ואז `payload.userId` הוא `undefined`. ממילא זה קוד מת, כי ל־`config.jwt_secret` תמיד היה ערך ברירת מחדל. | תמיד `jwt.verify`. |
| R12 | ✅ | `UI/lib/auth.ts` | `login()` הוגדר כמחזיר `{ user: User }`, אבל השרת מחזיר `{ ok: true }`. `registerReq()` הוגדר כמחזיר `{ user }`, אבל השרת מחזיר `{ id, email }`. | הטיפוסים תואמים עכשיו לתשובות האמיתיות. |
| R13 | ✅ | `server/config.ts` | כש־`JWT_SECRET` חסר, נעשה שימוש בברירת המחדל `"secrt"`. אם המשתנה חסר ב־production, כל אחד יכול לזייף טוקנים. | זריקת שגיאה בעלייה אם `JWT_SECRET` חסר. `npm start` לא טוען את `.env`, אז צריך להגדיר את המשתנה ב־shell או ב־Render. |
| R14 | ✅ | `server/routes/task.ts` | `GET /:id` השתמש ב־`find`, ולכן החזיר מערך, ו־`[]` במקום 404. `DELETE /:id` דילג על `idParams` וביצע `findById` + בדיקת בעלות + `findByIdAndDelete` (3 שלבים עם race condition). ב־`POST /` היו ענפים מתים אחרי zod שהחזירו 200 על "שגיאות". `try { } catch { throw new Error(err) }` החליף את השגיאה המקורית, ולכן ה־handlers של zod ושל CastError ב־`errorHandler` אף פעם לא ראו אותה. | `GET /:id` → `findOne` + `HttpError(404)`. `DELETE` → `idParams.parse` + `findOneAndDelete({ _id, userId })` אטומי → 404. הקוד המת וה־try/catch הוסרו (Express 5 מעביר שגיאות async לבד). |
| R15 | ✅ | `server/middlewere/errorHadler.ts` | מפתח כפול (11000) החזיר 400 `"Alredy exists"`. | `409 "Already exists"`. אף טסט לא הסתמך על 400. |

---

## סבב 1

נכתב ב־2026-11-07. הסטטוסים עודכנו ב־2026-12-06 לפי הקוד הנוכחי.

## שרת (`server/`)

| # | סטטוס | קובץ | הבאג | התיקון |
|---|---|---|---|---|
| 1 | ✅ | `routes/auth.ts` | `signToken` היה `async` ולא חיכו לו עם `await`. לכן העוגייה הכילה Promise, שעבר סריאליזציה כ־`token=j:{}`, ו־`/me` אף פעם לא הצליח לאמת אותו. | `signToken` סינכרוני עכשיו, וקוד ההתחברות פעיל. |
| 2 | ✅ | `routes/auth.ts` | ההתחברות דרשה `name` ומצאה את המשתמש לפי אימייל בלבד. הסיסמה לא נבדקה אף פעם, כך שכל מי שידע אימייל יכול היה להתחבר. | מקבלים `email` + `password`, בודקים עם `compare()`, ומחזירים 401 `invalid credentials`. |
| 3 | ✅ | `app.ts` | `cors({ origin: '*', credentials: true })`: דפדפנים דוחים origin של wildcard כש־credentials פעיל. | `origin` עם רשימה מפורשת של כתובות. |
| 4 | ✅ | `app.ts` | `cookie-parser` הותקן אבל לא חובר לאפליקציה, ולכן `req.cookies` היה `undefined` ב־`/me`. | `app.use(cookieParser())` |
| 5 | ✅ | `routes/auth.ts` | רישום עם אימייל כפול: `throw new Error(err)` החזיר מ־Express דף שגיאה 500 ב־**HTML**, שה־UI לא יכול לפענח. | מטופל ב־`errorHandler` (ראה R15). |
| 6 | ✅ | `model/user.ts` | `require: true` היא לא אופציה של Mongoose (הנכון הוא `required`), ולכן אף שדה לא היה באמת חובה. | `required: true` |
| 7 | ✅ | `db/db.ts` | `mongoConntct()` זורק שגיאה, אבל אף אחד לא מחכה לו. אם Mongo למטה, השרת נשאר באוויר וכל שאילתה נתקעת ~10 שניות ואז נכשלת. | `console.error` + `process.exit(1)` |
| 8 | ✅ | `routes/auth.ts` | ה־`maxAge` של העוגייה היה 15 דקות, אבל ה־JWT תקף ליום שלם, אז משתמשים נותקו מוקדם. | `maxAge: 24 * 60 * 60 * 1000` |
| 9 | ✅ | `routes/auth.ts` | ברישום נבדקו `name` ו־`email` אבל לא `password`. `hash(undefined)` זורק שגיאה, ולכן המשתמש קיבל 500 במקום 400. | ולידציה עם zod (`registerSchema`) מחזירה 400. |
| 10 | ✅ | `routes/auth.ts` | `/me` החזיר `{ userId: jwtPayload }` מקונן. | מחזיר `{ user: { id, name, email, role } }`. |
| 11 | ✅ | `utils/utils.ts` | כש־`JWT_SECRET` חסר, הטוקן הפך בשקט ל־`-1`. | ראה R11 ו־R13. |
| 12 | ✅ | `app.ts`, `config.ts` | `process.loadEnvFile()` רץ פעמיים, בנוסף ל־`--env-file-if-exists`. | נשאר רק הדגל ב־CLI. |

## UI (`UI/`)

| # | סטטוס | קובץ | הבאג | התיקון |
|---|---|---|---|---|
| 13 | ✅ | `app/(auth)/layout.tsx` | ה־prop נקרא `{Children}` (עם C גדולה). Next מעביר `children`, ולכן עמודי login/register לא הוצגו. | `{ children }: { children: React.ReactNode }` |
| 14 | ✅ | `lib/api.ts` | שגיאות כתיב ב־header: `'Conntent-Type': "appliction/json"`. לכן fetch שלח `text/plain` ו־`express.json()` דילג על ה־body: **`req.body` היה `undefined`**. | `'Content-Type': "application/json"` |
| 15 | ✅ | `lib/api.ts` | חסר `credentials: "include"`, ולכן הדפדפן זרק את עוגיית ה־`token`. | נוסף `credentials: "include"`. |
| 16 | ✅ | `app/(auth)/login/page.tsx` | העמוד הציג את `components/LoginForm.tsx` הריק במקום את הטופס האמיתי. | משתמש עכשיו ב־`components/forms/LoginForm.tsx`. |
| 17 | ✅ | `components/forms/LoginForm.tsx` | `useRouter` יובא מ־`"next/router"`. זה ה־Pages Router, ובתוך `app/` הוא זורק שגיאה. | `import { useRouter } from "next/navigation"` |
| 18 | ✅ | `components/forms/LoginForm.tsx` | `import { error } from "console"` מכניס מודול של Node לקומפוננטת client. | ה־import הוסר. |
| 19 | ✅ | `lib/api.ts` | `errorText()` קורא את `body.error`, אבל השרת שלח `{ msg }`. | השרת שולח עכשיו `error` (ראה R5). |
| 20 | ✅ | `lib/auth.ts` | הטיפוס של `login()` לא תאם לתשובה של השרת. | ראה R12. |
| 21 | ✅ | `components/forms/LoginForm.tsx` (הגרסה הישנה) | `if (errors) setErrors(error)` בדק את ה־state הישן במקום את התוצאה החדשה. | ירד בשכתוב ל־react-hook-form. |

## לא באגים, אבל עדיין חסרים בזרימת ההתחברות

- `app/page.tsx` מפנה את `/` ל־`/login` לכולם. בזכות `proxy.ts`, משתמש מחובר מגיע בסוף ל־`/tasks`, אבל דרך redirect מיותר. אפשר להפנות ישר לפי העוגייה.
- אחרי התחברות מוצלחת כדאי להוסיף `router.refresh()` אחרי `router.replace("/tasks")`, כדי שה־Header (קומפוננטת שרת) יתעדכן.

</div>
