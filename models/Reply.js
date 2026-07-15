const mongoose = require('mongoose');

// סכמת תגובה — הודעת צ'אט בתוך קריאה
const schema = new mongoose.Schema({
  ticket:  { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },
  message: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Reply', schema);
