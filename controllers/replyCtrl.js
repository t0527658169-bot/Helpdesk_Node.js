const Reply  = require('../models/Reply');
const Ticket = require('../models/Ticket');
const Notif  = require('../models/Notif');

// קבלת כל התגובות של כרטיס — ממוין לפי זמן יצירה
exports.getByTicket = async (req, res, next) => {
  try {
    const replies = await Reply.find({ ticket: req.params.ticketId })
      .populate('user', 'name role avatar')
      .sort('createdAt');
    res.json({ success: true, data: replies });
  } catch (err) { next(err); }
};

// הוספת תגובה חדשה ושידורה בסוקט (צ'אט בזמן אמת)
exports.add = async (req, res, next) => {
  try {
    const { message }   = req.body;
    const { ticketId }  = req.params;

    // ולידציה על תוכן ההודעה
    if (!message || !message.trim())
      return res.status(400).json({ success: false, message: 'הודעה לא יכולה להיות ריקה' });

    const ticket = await Ticket.findById(ticketId);
    if (!ticket)
      return res.status(404).json({ success: false, message: 'הכרטיס לא נמצא' });

    const reply = await Reply.create({ ticket: ticketId, user: req.user._id, message });
    await reply.populate('user', 'name role avatar');

    // שידור ההודעה לכל המחוברים לחדר הכרטיס
    const io = req.app.get('io');
    io.to(ticketId).emit('new-reply', reply);

    // התראה לעובד שפתח את הכרטיס (אם הוא לא כותב ההודעה)
    if (ticket.worker.toString() !== req.user._id.toString()) {
      await Notif.create({
        user:    ticket.worker,
        message: `נוספה תגובה חדשה לכרטיס "${ticket.title}"`
      });
      io.to(ticket.worker.toString()).emit('notification', {
        message: `תגובה חדשה בכרטיס "${ticket.title}"`
      });
    }

    res.status(201).json({ success: true, data: reply });
  } catch (err) { next(err); }
};
