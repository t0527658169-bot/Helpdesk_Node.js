const router  = require('express').Router();
const ctrl    = require('../controllers/userCtrl');
const protect = require('../middleware/auth');
const allow   = require('../middleware/role');
const upload  = require('../middleware/upload');

// כל נתיבי המשתמשים מוגנים
router.use(protect);

// קבלת כל המשתמשים ועדכון תפקיד — מנהל בלבד
router.get('/',         allow('admin'), ctrl.getAll);
router.put('/:id/role', allow('admin'), ctrl.setRole);

// העלאת אווטאר — כל משתמש מחובר
router.put('/avatar', upload.single('avatar'), ctrl.uploadAvatar);

module.exports = router;
