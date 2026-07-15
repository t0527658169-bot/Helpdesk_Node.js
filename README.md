# 🛠️ HelpDesk — מערכת תמיכה טכנית ארגונית

> מערכת Help Desk מלאה המדמה מערכת אמיתית הקיימת בארגונים וחברות.  
> מאפשרת לעובדים לפתוח קריאות שירות, לטכנאים לטפל בהן ולמנהלים לנהל את כל התהליך.

---

## 🚀 טכנולוגיות

| צד שרת | צד לקוח |
|---------|----------|
| Node.js + Express | HTML5 + CSS3 + Vanilla JS |
| MongoDB + Mongoose | Socket.IO Client |
| JWT (אימות) | Fetch API |
| Multer (העלאת קבצים) | SPA (Single Page App) |
| Socket.IO (זמן אמת) | |
| dotenv | |

---

## 📁 מבנה הפרויקט

```
helpdesk/
├── server.js              # נקודת כניסה — שרת Express + Socket.IO
├── .env                   # משתני סביבה (לא מועלה ל-Git)
├── config/
│   └── db.js              # חיבור למסד הנתונים MongoDB
├── models/
│   ├── User.js            # משתמש (שם, אימייל, סיסמה, תפקיד, טלפון, אווטאר)
│   ├── Ticket.js          # קריאת שירות (כותרת, תיאור, עדיפות, סטטוס)
│   ├── Reply.js           # תגובת צ'אט בתוך קריאה
│   └── Notif.js           # התראה למשתמש
├── middleware/
│   ├── auth.js            # אימות JWT — בודק טוקן בכל בקשה
│   ├── role.js            # הרשאות — מגביל גישה לפי תפקיד
│   ├── error.js           # מטפל שגיאות — מחזיר JSON אחיד
│   └── upload.js          # Multer — העלאת תמונות ו-PDF
├── controllers/
│   ├── authCtrl.js        # הרשמה, התחברות, פרטי משתמש
│   ├── ticketCtrl.js      # CRUD קריאות + אירועי סוקט
│   ├── replyCtrl.js       # צ'אט + התראות
│   └── userCtrl.js        # ניהול משתמשים + אווטאר
├── routes/
│   ├── auth.js            # /api/auth
│   ├── tickets.js         # /api/tickets
│   ├── replies.js         # /api/tickets/:id/replies
│   └── users.js           # /api/users
├── socket/
│   └── index.js           # ניהול חדרי Socket.IO
├── public/
│   ├── index.html         # כל מסכי הפרונטאנד (SPA)
│   ├── style.css          # עיצוב מלא
│   └── app.js             # לוגיקת צד לקוח
└── uploads/               # קבצים שהועלו (לא ב-Git)
```

---

## ⚡ התקנה והרצה

### דרישות מקדימות
- [Node.js](https://nodejs.org) גרסה 18+
- חשבון [MongoDB Atlas](https://cloud.mongodb.com) (חינמי)

### שלבים

```bash
# 1. שכפול הפרויקט
git clone https://github.com/YOUR_USERNAME/helpdesk.git
cd helpdesk

# 2. התקנת תלויות
npm install

# 3. יצירת קובץ סביבה
# צור קובץ .env עם הפרטים הבאים:

# 4. הפעלה
npm run dev
```

פתח בדפדפן: **http://localhost:5000**

### משתני סביבה (`.env`)

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/helpdesk
JWT_SECRET=your_strong_secret_key_here
JWT_EXPIRE=7d
```

---

## 👥 תפקידים והרשאות

| פעולה | עובד | טכנאי | מנהל |
|--------|:----:|:------:|:----:|
| פתיחת קריאה | ✅ | ❌ | ❌ |
| צפייה בקריאות | רק שלו | הכל | הכל |
| עדכון סטטוס / עדיפות | ❌ | ✅ | ✅ |
| הקצאת טכנאי לקריאה | ❌ | ❌ | ✅ |
| צ'אט בתוך קריאה | ✅ | ✅ | ✅ |
| ניהול משתמשים | ❌ | ❌ | ✅ |
| מחיקת קריאה | ❌ | ❌ | ✅ |

> **הרשמה ציבורית תמיד יוצרת עובד.** שינוי תפקיד אפשרי רק על ידי מנהל.

---

## 🌐 API Reference

### Auth — `/api/auth`

| Method | Endpoint | הרשאה | תיאור |
|--------|----------|--------|-------|
| `POST` | `/register` | פתוח | הרשמה — יוצר worker |
| `POST` | `/login` | פתוח | התחברות — מחזיר JWT |
| `GET` | `/me` | מחובר | פרטי משתמש מחובר |

### Tickets — `/api/tickets`

| Method | Endpoint | הרשאה | תיאור |
|--------|----------|--------|-------|
| `GET` | `/` | מחובר | רשימת קריאות (מסוננת לפי תפקיד) |
| `GET` | `/:id` | מחובר | קריאה בודדת |
| `POST` | `/` | worker | פתיחת קריאה + העלאת קובץ |
| `PUT` | `/:id` | tech, admin | עדכון סטטוס / עדיפות / טכנאי |
| `DELETE` | `/:id` | admin | מחיקה |

### Replies — `/api/tickets/:ticketId/replies`

| Method | Endpoint | תיאור |
|--------|----------|-------|
| `GET` | `/` | כל הודעות הצ'אט |
| `POST` | `/` | שליחת הודעה |

### Users — `/api/users`

| Method | Endpoint | הרשאה | תיאור |
|--------|----------|--------|-------|
| `GET` | `/` | admin | כל המשתמשים |
| `PUT` | `/:id/role` | admin | שינוי תפקיד |
| `PUT` | `/avatar` | מחובר | העלאת תמונת פרופיל |

---

## 🔌 Socket.IO Events

### Client → Server

| אירוע | פרמטר | תיאור |
|--------|--------|-------|
| `join-user` | `userId` | הצטרפות לחדר התראות אישי |
| `join-ticket` | `ticketId` | הצטרפות לצ'אט של קריאה |
| `leave-ticket` | `ticketId` | עזיבת חדר קריאה |

### Server → Client

| אירוע | מי מקבל | תיאור |
|--------|---------|-------|
| `new-ticket` | כולם | קריאה חדשה נפתחה |
| `status-changed` | כולם | סטטוס קריאה השתנה |
| `new-reply` | חדר הקריאה | הודעת צ'אט חדשה |
| `notification` | משתמש ספציפי | התראה אישית |

---

## 🗄️ מודלי מסד הנתונים

### User
```js
{ name, email, password (bcrypt), role, phone, avatar, timestamps }
```

### Ticket
```js
{ title, desc, priority, status, worker (ref), tech (ref), file, timestamps }
// priority: low | medium | high | urgent
// status:   open | in-progress | resolved | closed
```

### Reply
```js
{ ticket (ref), user (ref), message, createdAt }
```

### Notif
```js
{ user (ref), message, read, createdAt }
```

---

## 🔒 אבטחה

- סיסמאות מוצפנות עם **bcryptjs** (salt rounds: 10)
- אימות בכל בקשה מוגנת באמצעות **JWT Bearer Token**
- הרשאות נבדקות בשרת — לא רק בפרונטאנד
- העלאת קבצים מוגבלת לסוגים ספציפיים (jpg, png, gif, pdf) ו-5MB
- שגיאות מוחזרות כ-JSON אחיד — ללא חשיפת stack traces

---

## 🖥️ מסכי הממשק

| מסך | תיאור |
|------|-------|
| Login | כניסה עם אימייל וסיסמה |
| Register | הרשמה — תמיד כעובד |
| Dashboard | סיכום סטטיסטי של קריאות |
| רשימת קריאות | פילטור לפי סטטוס ועדיפות |
| יצירת קריאה | טופס + העלאת קובץ |
| עמוד קריאה | פרטים מלאים + צ'אט |
| ניהול משתמשים | שינוי תפקידים (Admin בלבד) |
| התראות | הודעות בזמן אמת |

---

## 📄 רישיון

ISC
