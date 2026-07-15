const User = require('../models/User');

// קבלת כל המשתמשים — מנהל בלבד, ללא שדה הסיסמה
exports.getAll = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort('name');
    res.json({ success: true, data: users });
  } catch (err) { next(err); }
};

// עדכון תפקיד משתמש — מנהל בלבד
exports.setRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    // ולידציה על תפקיד חוקי
    if (!['worker', 'tech', 'admin'].includes(role))
      return res.status(400).json({ success: false, message: 'תפקיד לא חוקי' });

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    if (!user)
      return res.status(404).json({ success: false, message: 'המשתמש לא נמצא' });

    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

// העלאת אווטאר — כל משתמש מחובר יכול לעדכן את שלו
exports.uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file)
      return res.status(400).json({ success: false, message: 'לא הועלה קובץ' });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: req.file.filename },
      { new: true }
    ).select('-password');

    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};
