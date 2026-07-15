// בדיקת הרשאות לפי תפקיד — משמש לאחר middleware האימות
const allow = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'אין הרשאה לפעולה זו' });
  }
  next();
};

module.exports = allow;
