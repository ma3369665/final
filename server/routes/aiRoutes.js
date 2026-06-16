import express from 'express';
import { 
  getInsights, 
  chat, 
  tutor, 
  generateContent,
  getConversations,
  getConversationHistory,
  deleteConversation,
  getUsage
} from '../controllers/aiController.js';
import { requireAuth } from '../middleware/auth.js';
import rateLimit from 'express-rate-limit';

const router = express.Router();

const aiLimiter = rateLimit({
  windowMs: parseInt(process.env.AI_RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 mins
  max: parseInt(process.env.AI_RATE_LIMIT_MAX || '30', 10),
  message: 'Too many AI requests from this IP, please try again after 15 minutes'
});

router.use(requireAuth);
router.use(aiLimiter);

// AI Generation Endpoints
router.get('/insights', getInsights);
router.post('/chat', chat);
router.post('/tutor', tutor);
router.post('/content/generate', generateContent);

// Conversation History & Management
router.get('/conversations', getConversations);
router.get('/conversations/:id', getConversationHistory);
router.delete('/conversations/:id', deleteConversation);

// Usage Tracking
router.get('/usage', getUsage);

export default router;
