# WarmPaws (בית חם) – Pet Adopt API

שרת Node.js + Express לאתר אימוץ בעלי חיים, עם מסד נתונים MySQL.
המבנה מצטבר מתרגילים 1–3: Routes → Controllers → Models → MySQL.

## הרצה

דרישות: Node.js ו-MySQL.

```bash
cp .env.example .env        # בתיקיית השורש, ולמלא כתובת/משתמש/סיסמה של MySQL
cd api
npm install
mysql -u root -p < db/schema.sql   # יוצר את מסד warmpaws והטבלאות
mysql -u root -p --default-character-set=utf8mb4 < db/seed.sql   # נתוני התחלה
npm start                   # http://localhost:3000
```

פרטי ההתחברות למסד נקראים רק ממשתני סביבה בקובץ `.env` שבשורש הפרויקט
(`SQL_SERVER_ADDRESS`, `SQL_SERVER_PORT`, `SQL_SERVER_USERNAME`, `SQL_SERVER_PASSWORD`, ואופציונלית `SQL_DATABASE_NAME`, `PORT`).
אין בקוד שום פרטי התחברות קשיחים. הקובץ `.env` מוחרג ב-`.gitignore` ולא עולה ל-GitHub. אם חסר משתנה, השרת נעצר עם הודעה ברורה.

### הקמת המסד דרך MySQL Workbench (במקום שורת הפקודה)

1. פותחים את Workbench ומתחברים ל-`Local instance` (משתמש `root` והסיסמה שבחרתם בהתקנה).
2. `File > Open SQL Script...` ובוחרים את `api/db/schema.sql`, ואז מריצים עם הברק ⚡ (Execute).
3. אותו דבר עם `api/db/seed.sql`.
4. לוחצים Refresh בחלון `SCHEMAS` ורואים את המסד `warmpaws` עם 4 הטבלאות.
5. ב-`.env` שבשורש הפרויקט שמים את אותו משתמש וסיסמה (`SQL_SERVER_USERNAME`, `SQL_SERVER_PASSWORD`). ב-Windows אפשר ליצור את הקובץ עם `copy .env.example .env`.

אחרי `npm start` כל הוספה, עדכון או מחיקה דרך ה-API נראים מיד ב-Workbench (`SELECT * FROM animals;` וכו').

## בדיקות מול המסד

```bash
cd api
npm start        # בטרמינל אחד
npm test         # בטרמינל שני
```

הבדיקה (`api/tests/crud.test.js`) מריצה על כל ישות את המחזור POST → GET → PUT → GET → DELETE → GET (404). אחרי כל כתיבה היא מוודאת ב-`SELECT` ישירות מול MySQL שהשינוי נשמר.
היא בודקת גם מקרי שגיאה: מזהה לא תקין (400), רשומה שלא קיימת (404), שדות חסרים (400), JSON שבור (400), אימייל כפול (409), מפתח זר לא קיים (400), מחיקת מקלט שיש בו בעלי חיים (409) וניסיון SQL Injection.
כל רשומות הבדיקה נמחקות בסוף.

## מבנה

```
api/
  app.js          יצירת השרת, חיבור הנתיבים, 404 ומטפל שגיאות
  config.js       טעינת משתני הסביבה מ-.env
  db.js           חיבור (pool) ל-MySQL
  routes/         נתיבים לכל ישות
  controllers/    טיפול בבקשה ובתשובה (ולידציה, קודי סטטוס)
  models/         שאילתות SQL מול המסד
  utils/          פונקציות עזר לולידציה
  db/             schema.sql, seed.sql
```

## נתיבים

לכל אחת מהישויות `animals`, `shelters`, `users`, `adoption-requests` (כתובת `/api/<ישות>`):

| שיטה | כתובת | תיאור | תשובה |
|------|-------|-------|-------|
| GET | `/api/<ישות>` | כל הרשומות | 200 |
| GET | `/api/<ישות>/search?<פרמטר>=` | חיפוש: animals `species`, shelters `city`, users `role`, adoption-requests `status` | 200 |
| GET | `/api/<ישות>/:id` | רשומה אחת | 200 / 400 / 404 |
| POST | `/api/<ישות>` | יצירה (JSON ב-body) | 201 / 400 / 409 |
| PUT | `/api/<ישות>/:id` | עדכון מלא | 200 / 400 / 404 |
| DELETE | `/api/<ישות>/:id` | מחיקה | 200 / 404 / 409 |

בנוסף: `GET /` (בדיקת חיים), `GET /api/animals/featured`, וכל כתובת אחרת מחזירה 404.

## טבלת נתיבים מלאה (לתיעוד תרגיל 3)

| מה מוחזר | כתובת API | פונקציית Controller | פונקציית Model | HTTP |
|---|---|---|---|---|
| מערך של כל בעלי החיים | `/api/animals` | `animalsController.getAnimals` | `animals.getAll` | GET |
| מערך בעלי חיים נבחרים | `/api/animals/featured` | `animalsController.getFeatured` | `animals.getFeatured` | GET |
| חיפוש לפי סוג | `/api/animals/search?species=` | `animalsController.searchAnimals` | `animals.searchBySpecies` | GET |
| בעל חיים אחד | `/api/animals/:id` | `animalsController.getById` | `animals.getById` | GET |
| שמירת בעל חיים | `/api/animals` | `animalsController.createAnimal` | `animals.create` | POST |
| עדכון בעל חיים | `/api/animals/:id` | `animalsController.updateAnimal` | `animals.update` | PUT |
| מחיקת בעל חיים | `/api/animals/:id` | `animalsController.deleteAnimal` | `animals.remove` | DELETE |
| מערך של כל המקלטים | `/api/shelters` | `sheltersController.getShelters` | `shelters.getAll` | GET |
| חיפוש לפי עיר | `/api/shelters/search?city=` | `sheltersController.searchShelters` | `shelters.searchByCity` | GET |
| מקלט אחד | `/api/shelters/:id` | `sheltersController.getById` | `shelters.getById` | GET |
| שמירת מקלט | `/api/shelters` | `sheltersController.createShelter` | `shelters.create` | POST |
| עדכון מקלט | `/api/shelters/:id` | `sheltersController.updateShelter` | `shelters.update` | PUT |
| מחיקת מקלט | `/api/shelters/:id` | `sheltersController.deleteShelter` | `shelters.remove` | DELETE |
| מערך של כל המשתמשים | `/api/users` | `usersController.getUsers` | `users.getAll` | GET |
| חיפוש לפי תפקיד | `/api/users/search?role=` | `usersController.searchUsers` | `users.searchByRole` | GET |
| משתמש אחד | `/api/users/:id` | `usersController.getById` | `users.getById` | GET |
| שמירת משתמש | `/api/users` | `usersController.createUser` | `users.create` | POST |
| עדכון משתמש | `/api/users/:id` | `usersController.updateUser` | `users.update` | PUT |
| מחיקת משתמש | `/api/users/:id` | `usersController.deleteUser` | `users.remove` | DELETE |
| מערך של כל בקשות האימוץ | `/api/adoption-requests` | `adoptionRequestsController.getRequests` | `adoptionRequests.getAll` | GET |
| חיפוש לפי סטטוס | `/api/adoption-requests/search?status=` | `adoptionRequestsController.searchRequests` | `adoptionRequests.searchByStatus` | GET |
| בקשת אימוץ אחת | `/api/adoption-requests/:id` | `adoptionRequestsController.getById` | `adoptionRequests.getById` | GET |
| שמירת בקשת אימוץ | `/api/adoption-requests` | `adoptionRequestsController.createRequest` | `adoptionRequests.create` | POST |
| עדכון בקשת אימוץ | `/api/adoption-requests/:id` | `adoptionRequestsController.updateRequest` | `adoptionRequests.update` | PUT |
| מחיקת בקשת אימוץ | `/api/adoption-requests/:id` | `adoptionRequestsController.deleteRequest` | `adoptionRequests.remove` | DELETE |
