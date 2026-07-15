// אתחול לוגיקת Socket.IO — ניהול חדרים ואירועים
const initSocket = (io) => {
  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id);

    // הצטרפות לחדר אישי לקבלת התראות
    socket.on('join-user', (userId) => {
      socket.join(userId);
    });

    // הצטרפות לחדר כרטיס לצ'אט בזמן אמת
    socket.on('join-ticket', (ticketId) => {
      socket.join(ticketId);
    });

    // עזיבת חדר הכרטיס
    socket.on('leave-ticket', (ticketId) => {
      socket.leave(ticketId);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
    });
  });
};

module.exports = initSocket;
