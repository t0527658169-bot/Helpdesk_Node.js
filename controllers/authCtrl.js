const jwt  = require('jsonwebtoken');
const User = require('../models/User');

// פונקציה ליצירת טוקן JWT
const makeToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// ולידציה של פורמט אימייל
const validEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// הרשמת משתמש חדש
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    // בדיקות ולידציה לפני יצירת המשתמש
    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'שם, אימייל וסיסמה הם שדות חובה' });
    if (!validEmail(email))
      return res.status(400).json({ success: false, message: 'כתובת אימייל לא תקינה' });
    if (password.length < 6)
      return res.status(400).json({ success: false, message: 'סיסמה חייבת להכיל לפחות 6 תווים' });

    // בדיקה שהאימייל לא קיים כבר
    const exists = await User.findOne({ email });
    if (exists)
      return res.status(400).json({ success: false, message: 'אימייל כבר קיים במערכת' });

    // הרשמה ציבורית — תמיד worker. שינוי תפקיד מותר רק למנהל
    const user = await User.create({ name, email, password, role: 'worker', phone });
    res.status(201).json({ success: true, token: makeToken(user._id) });
  } catch (err) { next(err); }
};

// התחברות משתמש קיים
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // ולידציה לפני שליחה למסד
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'אימייל וסיסמה הם שדות חובה' });
    if (!validEmail(email))
      return res.status(400).json({ success: false, message: 'כתובת אימייל לא תקינה' });

    // בדיקת פרטי ההתחברות
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'פרטי התחברות שגויים' });

    res.json({
      success: true,
      token: makeToken(user._id),
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar }
    });
  } catch (err) { next(err); }
};

// קבלת פרטי המשתמש המחובר
exports.me = (req, res) => {
  res.json({ success: true, user: req.user });
};
