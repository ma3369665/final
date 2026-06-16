import { StudyRoom } from '../models/StudyRoom.js';
import { Channel } from '../models/Channel.js';
import { DM } from '../models/DM.js';
import { User } from '../models/User.js';
import jwt from 'jsonwebtoken';

const matchmakingQueue = [];

export default function setupSockets(io) {
  // Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super-secret-fallback-key');
      socket.user = decoded; // { userId, email }
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.userId} (${socket.id})`);

    // Join user's personal room for DMs and notifications
    socket.join(socket.user.userId);

    // --- Rooms ---
    socket.on('join_room', (roomId) => {
      socket.join(roomId);
      console.log(`User ${socket.user.userId} joined room ${roomId}`);
      // Broadcast join event
      socket.to(roomId).emit('room_event', { type: 'join', userId: socket.user.userId, roomId });
    });

    socket.on('leave_room', (roomId) => {
      socket.leave(roomId);
      console.log(`User ${socket.user.userId} left room ${roomId}`);
      socket.to(roomId).emit('room_event', { type: 'leave', userId: socket.user.userId, roomId });
    });

    socket.on('send_room_message', (data) => {
      // data: { roomId, text }
      try {
        const msg = StudyRoom.addMessage(data.roomId, socket.user.userId, data.text);
        io.to(data.roomId).emit('new_room_message', msg);
      } catch (err) {
        console.error('Failed to send room message', err);
      }
    });

    // --- Channels ---
    socket.on('join_channel', (channelId) => {
      socket.join(channelId);
    });

    socket.on('leave_channel', (channelId) => {
      socket.leave(channelId);
    });

    socket.on('send_channel_message', (data) => {
      // data: { channelId, text }
      try {
        const msg = Channel.sendMessage(data.channelId, socket.user.userId, data.text);
        io.to(data.channelId).emit('new_channel_message', msg);
      } catch (err) {
        console.error('Failed to send channel message', err);
      }
    });

    // --- Direct Messages ---
    socket.on('send_dm', (data) => {
      // data: { receiverId, text }
      try {
        const msg = DM.sendMessage(socket.user.userId, data.receiverId, data.text);
        // Send to receiver
        io.to(data.receiverId).emit('new_direct_message', msg);
        // Send back to sender so they can render it
        socket.emit('new_direct_message', msg);
      } catch (err) {
        console.error('Failed to send DM', err);
      }
    });

    // --- Matchmaking ---
    socket.on('join_matchmaking', (preferences) => {
      console.log(`User ${socket.user.userId} joined matchmaking`);
      
      const userEntry = {
        userId: socket.user.userId,
        socketId: socket.id,
        preferences: preferences || {}
      };

      matchmakingQueue.push(userEntry);

      // Simple matchmaking: match any 2 users in queue
      if (matchmakingQueue.length >= 2) {
        const p1 = matchmakingQueue.shift();
        const p2 = matchmakingQueue.shift();

        // Create a temporary room or just notify both
        const matchRoomId = `match_${Date.now()}`;
        
        io.to(p1.socketId).emit('match_found', { partnerId: p2.userId, roomId: matchRoomId });
        io.to(p2.socketId).emit('match_found', { partnerId: p1.userId, roomId: matchRoomId });
      }
    });

    socket.on('leave_matchmaking', () => {
      const idx = matchmakingQueue.findIndex(u => u.userId === socket.user.userId);
      if (idx !== -1) {
        matchmakingQueue.splice(idx, 1);
      }
    });

    // --- Study Room Timer Sync ---
    // If a room admin starts/stops/updates a timer, broadcast to room
    socket.on('sync_timer', (data) => {
      // data: { roomId, action, remaining, active, duration }
      socket.to(data.roomId).emit('timer_sync', data);
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.userId} (${socket.id})`);
      const idx = matchmakingQueue.findIndex(u => u.socketId === socket.id);
      if (idx !== -1) {
        matchmakingQueue.splice(idx, 1);
      }
    });
  });
}
