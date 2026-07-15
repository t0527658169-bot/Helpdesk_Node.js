const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const dotenv     = require('dotenv');
const connectDB  = require('./config/db');
const errorHandler = require('./middleware/error');
const initSocket = require('./socket/index');

// טעינת משתני סביבה
dotenv.config();

// חיבור למסד הנתונים
connectDB();

const app    = express();
const server = http.createServer(app);

// הגדרת Socket.IO על גבי השרת
const io = new Server(server, { cors: { origin: '*' } });
initSocket(io);

// שמירת io על האפליקציה לגישה מכל קונטרולר
app.set('io', io);

// פרסור בקשות JSON
app.use(express.json());

// הגשת קבצי הפרונטאנד והקבצים שהועלו
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// ניתוב
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/tickets', require('./routes/tickets'));
app.use('/api/tickets/:ticketId/replies', require('./routes/replies'));
app.use('/api/users',   require('./routes/users'));

//מטפל שגיאות גלובלי
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
