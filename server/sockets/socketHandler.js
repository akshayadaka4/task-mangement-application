import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

let io = null;
const onlineUsers = new Map(); // userId -> { socketId, user }

const JWT_SECRET = process.env.JWT_SECRET || 'taskpulse_super_secret_jwt_key_2026';

export function initializeSockets(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
    }
  });

  // Socket middleware for authentication
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
    if (token) {
      jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (!err && decoded) {
          socket.user = decoded;
        }
      });
    }
    next();
  });

  io.on('connection', (socket) => {
    const user = socket.user;
    if (user) {
      onlineUsers.set(user.id, {
        socketId: socket.id,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
      });

      // Join user specific private room for direct notifications
      socket.join(`user_${user.id}`);

      // Broadcast updated online users list
      io.emit('presence:list', Array.from(onlineUsers.values()).map(entry => entry.user));
      io.emit('user:joined', { user, onlineCount: onlineUsers.size });
      console.log(`[Socket] User connected: ${user.name} (${user.id}) | Online: ${onlineUsers.size}`);
    } else {
      console.log(`[Socket] Anonymous client connected: ${socket.id}`);
    }

    // Join Project / Task Room
    socket.on('join:room', (roomName) => {
      socket.join(roomName);
    });

    socket.on('leave:room', (roomName) => {
      socket.leave(roomName);
    });

    // Real-time typing indicators
    socket.on('task:typing', ({ taskId, userName, isTyping }) => {
      socket.broadcast.emit('task:typing', { taskId, userName, isTyping });
    });

    // Request active presence
    socket.on('presence:request', () => {
      socket.emit('presence:list', Array.from(onlineUsers.values()).map(entry => entry.user));
    });

    socket.on('disconnect', () => {
      if (user) {
        onlineUsers.delete(user.id);
        io.emit('presence:list', Array.from(onlineUsers.values()).map(entry => entry.user));
        io.emit('user:left', { userId: user.id, onlineCount: onlineUsers.size });
        console.log(`[Socket] User disconnected: ${user.name} | Online: ${onlineUsers.size}`);
      }
    });
  });

  return io;
}

export function getIO() {
  return io;
}
