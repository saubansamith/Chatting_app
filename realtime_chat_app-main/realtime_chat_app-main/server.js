import { createServer } from 'http';
import { Server } from 'socket.io';

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

const rooms = new Map();
const userPresence = new Map();

const MAX_MESSAGES_PER_ROOM = 20;

function getRoomData(roomName) {
  if (!rooms.has(roomName)) {
    rooms.set(roomName, {
      messages: [],
      users: new Set(),
      typingUsers: new Set()
    });
  }
  return rooms.get(roomName);
}

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_room', ({ roomName, username }) => {
    socket.join(roomName);

    socket.username = username;
    socket.currentRoom = roomName;

    const roomData = getRoomData(roomName);
    roomData.users.add(username);

    userPresence.set(socket.id, {
      username,
      roomName,
      online: true,
      lastSeen: new Date()
    });

    socket.emit('room_history', {
      messages: roomData.messages,
      users: Array.from(roomData.users)
    });

    io.to(roomName).emit('user_joined', {
      username,
      users: Array.from(roomData.users),
      timestamp: new Date()
    });

    io.to(roomName).emit('presence_update', {
      username,
      online: true
    });

    console.log(`${username} joined room: ${roomName}`);
  });

  socket.on('send_message', ({ roomName, username, message }) => {
    const roomData = getRoomData(roomName);

    const messageData = {
      id: Date.now() + Math.random(),
      username,
      message,
      timestamp: new Date(),
      readBy: [username]
    };

    roomData.messages.push(messageData);

    if (roomData.messages.length > MAX_MESSAGES_PER_ROOM) {
      roomData.messages.shift();
    }

    io.to(roomName).emit('new_message', messageData);

    roomData.typingUsers.delete(username);
    io.to(roomName).emit('typing_update', {
      typingUsers: Array.from(roomData.typingUsers)
    });
  });

  socket.on('typing', ({ roomName, username, isTyping }) => {
    const roomData = getRoomData(roomName);

    if (isTyping) {
      roomData.typingUsers.add(username);
    } else {
      roomData.typingUsers.delete(username);
    }

    socket.to(roomName).emit('typing_update', {
      typingUsers: Array.from(roomData.typingUsers)
    });
  });

  socket.on('mark_read', ({ roomName, username, messageId }) => {
    const roomData = getRoomData(roomName);
    const message = roomData.messages.find(m => m.id === messageId);

    if (message && !message.readBy.includes(username)) {
      message.readBy.push(username);

      io.to(roomName).emit('read_receipt', {
        messageId,
        username,
        readBy: message.readBy
      });
    }
  });

  socket.on('leave_room', ({ roomName, username }) => {
    socket.leave(roomName);

    const roomData = getRoomData(roomName);
    roomData.users.delete(username);
    roomData.typingUsers.delete(username);

    io.to(roomName).emit('user_left', {
      username,
      users: Array.from(roomData.users),
      timestamp: new Date()
    });

    io.to(roomName).emit('presence_update', {
      username,
      online: false
    });

    console.log(`${username} left room: ${roomName}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);

    const presence = userPresence.get(socket.id);
    if (presence) {
      const { username, roomName } = presence;
      const roomData = getRoomData(roomName);

      roomData.users.delete(username);
      roomData.typingUsers.delete(username);

      io.to(roomName).emit('user_left', {
        username,
        users: Array.from(roomData.users),
        timestamp: new Date()
      });

      io.to(roomName).emit('presence_update', {
        username,
        online: false
      });

      userPresence.delete(socket.id);
    }
  });
});

const PORT = 3001;
httpServer.listen(PORT, () => {
  console.log(`WebSocket server running on port ${PORT}`);
});
