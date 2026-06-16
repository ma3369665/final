import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import statusMonitor from 'express-status-monitor';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import setupSockets from './socket/index.js';

import notionRoutes from './routes/notion.js';
import stateRoutes from './routes/state.js';
import authRoutes from './routes/authRoutes.js';
import economyRoutes from './routes/economyRoutes.js';
import petRoutes from './routes/petRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import habitRoutes from './routes/habitRoutes.js';
import goalRoutes from './routes/goalRoutes.js';
import notebookRoutes from './routes/notebookRoutes.js';
import focusRoutes from './routes/focusRoutes.js';
import flashcardRoutes from './routes/flashcardRoutes.js';
import postRoutes from './routes/postRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import spaceRoutes from './routes/spaceRoutes.js';
import storeRoutes from './routes/storeRoutes.js';
import challengeRoutes from './routes/challengeRoutes.js';
import socialRoutes from './routes/socialRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import channelRoutes from './routes/channelRoutes.js';
import driveRoutes from './routes/driveRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import gameRoutes from './routes/gameRoutes.js';
import userRoutes from './routes/userRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import calendarRoutes from './routes/calendarRoutes.js';
import skillRoutes from './routes/skillRoutes.js';
import workspacePageRoutes from './routes/workspacePageRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

function getAllowedOrigins() {
  if (!isProduction) {
    return ['http://localhost:5173', 'http://127.0.0.1:5173'];
  }

  const clientUrl = process.env.CLIENT_URL;
  if (!clientUrl) {
    console.warn('CLIENT_URL is not set; browser CORS requests may be blocked in production.');
    return [];
  }

  return clientUrl.split(',').map((origin) => origin.trim()).filter(Boolean);
}

const allowedOrigins = getAllowedOrigins();

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

setupSockets(io);

app.use(cors({
  origin(origin, callback) {
    if (!origin) {
      callback(null, true);
      return;
    }

    if (!isProduction) {
      callback(null, allowedOrigins.includes(origin));
      return;
    }

    if (allowedOrigins.length === 0) {
      callback(new Error('CLIENT_URL is not configured'));
      return;
    }

    callback(null, allowedOrigins.includes(origin));
  },
  credentials: true,
}));
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } })); // allow serving images across origins
app.use(morgan('dev'));

// Add APM status monitor (accessible at /status)
app.use(statusMonitor({ path: '/api/status' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per window
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', apiLimiter);

// Prevent DoS through large payloads
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ limit: '2mb', extended: true }));

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Make io accessible in routes if needed
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/economy', economyRoutes);
app.use('/api/pet', petRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/notebooks', notebookRoutes);
app.use('/api/focus', focusRoutes);
app.use('/api/flashcards', flashcardRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/spaces', spaceRoutes);
app.use('/api/store', storeRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/channels', channelRoutes);
app.use('/api/drive', driveRoutes);
app.use('/api/notion', notionRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/users', userRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/pages', workspacePageRoutes);
// Legacy state routes (keep for backward compatibility while migrating)
app.use('/api/state', stateRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Growgress Backend is running (SQLite)' });
});

app.use((err, req, res, next) => {
  console.error('[Server Error]:', err.stack);
  res.status(err.status || 500).json({ 
    error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message 
  });
});

// Setup WebSockets
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room ${roomId}`);
  });

  socket.on('leave_room', (roomId) => {
    socket.leave(roomId);
    console.log(`User ${socket.id} left room ${roomId}`);
  });

  socket.on('send_message', (data) => {
    // Broadcast to everyone else in the room
    socket.to(data.roomId).emit('receive_message', data);
  });

  socket.on('join_channel', (channelId) => {
    socket.join(`channel_${channelId}`);
  });

  socket.on('leave_channel', (channelId) => {
    socket.leave(`channel_${channelId}`);
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Optionally serve the built frontend when SERVE_FRONTEND=true
if (isProduction && process.env.SERVE_FRONTEND === 'true') {
  app.use(express.static(path.join(__dirname, '../dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
  });
}

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
