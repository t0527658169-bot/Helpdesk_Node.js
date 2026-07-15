const router  = require('express').Router();
const ctrl    = require('../controllers/ticketCtrl');
const protect = require('../middleware/auth');
const allow   = require('../middleware/role');
const upload  = require('../middleware/upload');

// כל נתיבי הכרטיסים מוגנים באימות
router.use(protect);

// קבלת רשימת כרטיסים וכרטיס בודד — לכל תפקיד
router.get('/',    ctrl.getAll);
router.get('/:id', ctrl.getOne);

// יצירת כרטיס — עובד בלבד, עם אפשרות העלאת קובץ
router.post('/', allow('worker'), upload.single('file'), ctrl.create);

// עדכון כרטיס — טכנאי ומנהל
router.put('/:id', allow('tech', 'admin'), ctrl.update);

// מחיקת כרטיס — מנהל בלבד
router.delete('/:id', allow('admin'), ctrl.remove);

module.exports = router;
