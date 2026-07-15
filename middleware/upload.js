const multer = require('multer');
const path   = require('path');

// הגדרת שמירת קבצים מועלים לתיקיית uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

// סינון סוגי קבצים — מאפשר רק תמונות ו-PDF
const filter = (req, file, cb) => {
  const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.pdf'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('סוג קובץ לא מורשה — מותרים: jpg, jpeg, png, gif, pdf'), false);
  }
};

const upload = multer({
  storage,
  fileFilter: filter,
  limits: { fileSize: 5 * 1024 * 1024 } // מקסימום 5MB
});

module.exports = upload;
