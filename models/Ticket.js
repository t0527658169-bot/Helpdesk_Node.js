const mongoose = require('mongoose');

// ערכים חוקיים לסטטוס ולעדיפות
const STATUSES   = ['open', 'in-progress', 'resolved', 'closed'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

// סכמת כרטיס (קריאת שירות)
const schema = new mongoose.Schema({
  title:    { type: String, required: true, trim: true },
  desc:     { type: String, required: true },
  priority: { type: String, enum: PRIORITIES, default: 'medium' },
  status:   { type: String, enum: STATUSES,   default: 'open' },
  worker:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tech:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  file:     { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Ticket', schema);
