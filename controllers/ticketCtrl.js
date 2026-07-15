const Ticket = require('../models/Ticket');
const Notif  = require('../models/Notif');

const STATUSES   = ['open', 'in-progress', 'resolved', 'closed'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

// קבלת כל הכרטיסים — מסוננת לפי תפקיד המשתמש
exports.getAll = async (req, res, next) => {
  try {
    let filter = {};
    // עובד רואה רק קריאות שלו, טכנאי ומנהל רואים הכל
    if (req.user.role === 'worker') filter.worker = req.user._id;

    const tickets = await Ticket.find(filter)
      .populate('worker', 'name email')
      .populate('tech',   'name email')
      .sort('-createdAt');

    res.json({ success: true, count: tickets.length, data: tickets });
  } catch (err) { next(err); }
};

// קבלת כרטיס בודד לפי מזהה
exports.getOne = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('worker', 'name email')
      .populate('tech',   'name email');

    if (!ticket)
      return res.status(404).json({ success: false, message: 'הכרטיס לא נמצא' });

    res.json({ success: true, data: ticket });
  } catch (err) { next(err); }
};

// יצירת כרטיס חדש — עובד בלבד
exports.create = async (req, res, next) => {
  try {
    const { title, desc, priority } = req.body;

    // ולידציה על שדות חובה ועדיפות
    if (!title || !desc)
      return res.status(400).json({ success: false, message: 'כותרת ותיאור הם שדות חובה' });
    if (priority && !PRIORITIES.includes(priority))
      return res.status(400).json({ success: false, message: 'עדיפות לא חוקית' });

    const ticket = await Ticket.create({
      title, desc, priority,
      worker: req.user._id,
      file: req.file ? req.file.filename : ''
    });

    // שידור לכל המחוברים על פתיחת קריאה חדשה
    const io = req.app.get('io');
    io.emit('new-ticket', { ticketId: ticket._id, title: ticket.title });

    res.status(201).json({ success: true, data: ticket });
  } catch (err) { next(err); }
};

// עדכון כרטיס — טכנאי ומנהל
exports.update = async (req, res, next) => {
  try {
    const { status, tech, priority } = req.body;

    // ולידציה על סטטוס ועדיפות
    if (status && !STATUSES.includes(status))
      return res.status(400).json({ success: false, message: 'סטטוס לא חוקי' });
    if (priority && !PRIORITIES.includes(priority))
      return res.status(400).json({ success: false, message: 'עדיפות לא חוקית' });

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { ...(status && { status }), ...(tech && { tech }), ...(priority && { priority }) },
      { new: true, runValidators: true }
    );
    if (!ticket)
      return res.status(404).json({ success: false, message: 'הכרטיס לא נמצא' });

    // שידור ויצירת התראה בעת שינוי סטטוס
    if (status) {
      const io = req.app.get('io');
      io.emit('status-changed', { ticketId: ticket._id, status: ticket.status });

      // שמירת התראה במסד ושליחה לעובד שפתח את הכרטיס
      await Notif.create({
        user:    ticket.worker,
        message: `סטטוס הכרטיס "${ticket.title}" שונה ל-${status}`
      });
      io.to(ticket.worker.toString()).emit('notification', {
        message: `סטטוס הכרטיס "${ticket.title}" שונה ל-${status}`
      });
    }

    res.json({ success: true, data: ticket });
  } catch (err) { next(err); }
};

// מחיקת כרטיס — מנהל בלבד
exports.remove = async (req, res, next) => {
  try {
    const ticket = await Ticket.findByIdAndDelete(req.params.id);
    if (!ticket)
      return res.status(404).json({ success: false, message: 'הכרטיס לא נמצא' });
    res.json({ success: true, message: 'הכרטיס נמחק בהצלחה' });
  } catch (err) { next(err); }
};
