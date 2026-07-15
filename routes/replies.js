// mergeParams מאפשר גישה ל-ticketId מנתיב ההורה
const router  = require('express').Router({ mergeParams: true });
const ctrl    = require('../controllers/replyCtrl');
const protect = require('../middleware/auth');

// נתיבי תגובות (צ'אט בתוך קריאה) — מוגנים
router.use(protect);

router.get('/',  ctrl.getByTicket);
router.post('/', ctrl.add);

module.exports = router;
