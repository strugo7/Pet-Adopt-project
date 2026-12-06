# WarmPaws (בית חם) – Pet Adopt API

שרת Node.js + Express לאתר אימוץ בעלי חיים, עם מסד נתונים MySQL.
המבנה מצטבר מתרגילים 1–3: Routes → Controllers → Models → MySQL.

## הרצה

דרישות: Node.js ו-MySQL.

```bash
cd api
npm install
cp .env.example .env        # ולמלא סיסמה/משתמש של MySQL
mysql -u root -p < db/schema.sql   # יוצר את מסד warmpaws והטבלאות
mysql -u root -p < db/seed.sql     # נתוני התחלה
npm start                   # http://localhost:3000
```

## מבנה

```
api/
  app.js          יצירת השרת, חיבור הנתיבים, 404 ומטפל שגיאות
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
