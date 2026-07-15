const router  = require('express').Router();
const ctrl    = require('../controllers/authCtrl');
const protect = require('../middleware/auth');

// נתיבי אימות — הרשמה, התחברות, פרטי משתמש מחובר
router.post('/register', ctrl.register);
router.post('/login',    ctrl.login);
router.get('/me',        protect, ctrl.me);

module.exports = router;
