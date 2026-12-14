# WarmPaws – בית חם

**שרת API לאתר אימוץ בעלי חיים** · תרגיל הגשה 3 · תכנות צד שרת

## תיאור קצר

WarmPaws הוא שרת Node.js + Express שמשמש כ-API לאתר אימוץ בעלי חיים. השרת שומר וקורא נתונים ממסד MySQL ומחזיר תשובות בפורמט JSON.
הקוד מחולק לשכבות: Routes → Controllers → Models → MySQL, עם קובץ אחד לכל ישות בכל שכבה. פונקציות ה-Model מבצעות את שאילתות ה-SQL (עם פרמטרים `?` נגד SQL Injection), וה-Controller קורא להן, בודק את הקלט ומחזיר קוד סטטוס מתאים.

הישויות במערכת:

- **animals** – בעלי חיים לאימוץ (שם, סוג, גזע, גיל, מין, גודל, סטטוס, מקלט)
- **shelters** – מקלטים (שם, עיר, טלפון, אימייל)
- **users** – משתמשים (מאמצים ומנהלים)
- **adoption-requests** – בקשות אימוץ שמקשרות בין משתמש לבעל חיים (סטטוס, תאריך, הודעה)

## מבנה הפרויקט

```
api/
  app.js          יצירת השרת, חיבור הנתיבים, 404 ומטפל שגיאות
  config.js       טעינת משתני הסביבה מ-.env
  db.js           חיבור (pool) ל-MySQL
  routes/         animals.js, shelters.js, users.js, adoptionRequests.js
  controllers/    animalsController.js, sheltersController.js, usersController.js, adoptionRequestsController.js
  models/         animals.js, shelters.js, users.js, adoptionRequests.js
  utils/          validate.js
  tests/          crud.test.js  (בדיקות CRUD מול המסד, npm test)
  db/             schema.sql, seed.sql
```

## טבלת נתיבים

| מה מוחזר | כתובת API | שם פונקציית Controller | שם פונקציית Model | HTTP |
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

קודי סטטוס: 200 הצלחה, 201 נוצר, 400 קלט שגוי, 404 לא נמצא, 409 התנגשות (אימייל כפול / רשומה בשימוש), 500 שגיאת שרת.

## פרטי השרת לחיבור מרוחק

| פרט | ערך |
|---|---|
| שם השרת | VMEDU500 |
| מערכת הפעלה | Windows Server 2019 Standard |
| כתובת IP | 192.168.210.168 |
| פורט ה-API | 3000 |
| כתובת בסיס | http://192.168.210.168:3000 |
| בדיקת חיים | `GET http://192.168.210.168:3000/` |
| דוגמה | `GET http://192.168.210.168:3000/api/animals` |
| מסד נתונים | MySQL 8.0, מסד `warmpaws`, פורט 3306, על אותו שרת |
| קוד המקור | https://github.com/strugo7/Pet-Adopt-project |

פרטי ההתחברות ל-MySQL (משתמש וסיסמה) לא מופיעים במסמך הזה ולא בקוד. השרת קורא אותם ממשתני סביבה בקובץ `.env`, והקובץ הזה לא עולה ל-GitHub.
