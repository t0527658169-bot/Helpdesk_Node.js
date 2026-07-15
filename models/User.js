const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

// סכמת משתמש — שם, אימייל, סיסמה מוצפנת, תפקיד, טלפון, אווטאר
const schema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role:     { type: String, enum: ['worker', 'tech', 'admin'], default: 'worker' },
  phone:    { type: String, default: '' },
  avatar:   { type: String, default: '' }
}, { timestamps: true });

// הצפנת סיסמה לפני כל שמירה (רק אם שונתה)
schema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// מתודה להשוואת סיסמה בהתחברות
schema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('User', schema);
