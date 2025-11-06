import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
const httpServer = createServer(app);

// تنظیم CORS برای socket.io
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  }
});

app.use(cors());
app.use(express.json());

// ذخیره کاربران متصل
const users = new Map();

io.on('connection', (socket) => {
  console.log('کاربر جدید متصل شد:', socket.id);

  // وقتی کاربر نام خود را تنظیم می‌کند
  socket.on('setUsername', (username) => {
    users.set(socket.id, username);
    socket.broadcast.emit('userJoined', {
      username,
      message: `${username} به چت پیوست`,
      time: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
    });
    
    // ارسال لیست کاربران آنلاین به کاربر جدید
    const onlineUsers = Array.from(users.values());
    socket.emit('onlineUsers', onlineUsers);
    
    // به سایر کاربران اطلاع بده
    socket.broadcast.emit('userListUpdate', onlineUsers);
  });

  // دریافت پیام از کاربر
  socket.on('sendMessage', (data) => {
    const username = users.get(socket.id) || 'کاربر ناشناس';
    const messageData = {
      id: Date.now(),
      user: username,
      text: data.text,
      time: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      userId: socket.id
    };
    
    // ارسال پیام به همه کاربران
    io.emit('newMessage', messageData);
  });

  // وقتی کاربر تایپ می‌کند
  socket.on('typing', (data) => {
    const username = users.get(socket.id) || 'کاربر ناشناس';
    socket.broadcast.emit('userTyping', {
      username,
      isTyping: data.isTyping
    });
  });

  // وقتی کاربر قطع می‌شود
  socket.on('disconnect', () => {
    const username = users.get(socket.id);
    if (username) {
      users.delete(socket.id);
      socket.broadcast.emit('userLeft', {
        username,
        message: `${username} چت را ترک کرد`,
        time: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
      });
      
      const onlineUsers = Array.from(users.values());
      socket.broadcast.emit('userListUpdate', onlineUsers);
    }
    console.log('کاربر قطع شد:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`🚀 سرور Socket.IO در حال اجرا روی پورت ${PORT}`);
});

