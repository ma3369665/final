import aiService from '../services/ai/AIService.js';
import { AI } from '../models/AI.js';
import { User } from '../models/User.js';
import { Economy } from '../models/Economy.js';
import { Pet } from '../models/Pet.js';
import { aiInsightsData } from '../../src/components/Progress/mockData.js'; // Fallback mock

const FALLBACK_INSIGHTS = {
  strengths: [
    { id: 's1', label: 'Deep focus sprints', score: 92, icon: 'Target' },
    { id: 's2', label: 'Morning consistency', score: 88, icon: 'TrendingUp' }
  ],
  weaknesses: [
    { id: 'w1', label: 'Afternoon fatigue dips', score: 38, icon: 'Battery' }
  ],
  patterns: [
    { id: 'p1', label: 'Peak window', value: '9-11 AM', detail: 'Highest focus density' }
  ],
  burnoutRisk: {
    level: 'moderate',
    score: 42,
    message: 'Spread sessions more evenly to avoid burnout.'
  },
  recommendations: [
    { id: 'r1', priority: 'high', title: 'Schedule 2 focus blocks before noon', reason: 'Based on your data.' }
  ]
};

export const getInsights = async (req, res) => {
  const userId = req.user?.userId;
  
  try {
    const user = User.findById(userId);
    const economy = Economy.findByUserId(userId);
    const pet = Pet.findByUserId(userId);
    
    // Create stats context
    const statsContext = {
      xp: economy?.xp || 0,
      streak: economy?.streak || 0,
      productivityScore: economy?.productivityScore || 0,
      petLevel: pet?.growth || 0
    };

    const insights = await aiService.chat('progress', userId, "Analyze my progress.", {
      userName: user?.name,
      stats: statsContext
    });
    
    res.json(insights);
  } catch (error) {
    console.error('AI Insights failed, using fallback:', error.message);
    res.json(FALLBACK_INSIGHTS);
  }
};

export const chat = async (req, res) => {
  const userId = req.user?.userId;
  const { message, conversationId } = req.body;
  
  const user = User.findById(userId);
  let convId = conversationId;

  if (!convId) {
    convId = AI.createConversation(userId, 'assistant', message.substring(0, 30) + '...');
  }

  // Get history
  const history = AI.getConversationHistory(convId, 20);
  
  // Set headers for SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    // Save user message to DB
    AI.addMessage(convId, 'user', message);
    
    // Create an accumulator for the full text to save at the end
    let fullResponse = '';
    
    // Override res.write to capture the text
    const originalWrite = res.write;
    res.write = function(chunk, encoding, callback) {
      const str = chunk.toString();
      if (str.startsWith('data: ') && !str.includes('event:')) {
        try {
          const data = JSON.parse(str.substring(6));
          if (data.text) fullResponse += data.text;
        } catch(e) {}
      }
      return originalWrite.call(res, chunk, encoding, callback);
    };

    await aiService.stream('assistant', userId, message, {
      userName: user?.name,
      currentPage: req.headers.referer || 'unknown'
    }, history, res);
    
    // End response implicitly ends via aiService, but we need to save message
    if (fullResponse) {
      AI.addMessage(convId, 'assistant', fullResponse);
    }
  } catch (error) {
    console.error('Chat error:', error);
    if (!res.headersSent) {
      res.json({ reply: 'I am currently offline or missing an API key. How can I help you later?' });
    }
  }
};

export const tutor = async (req, res) => {
  const userId = req.user?.userId;
  const { message, conversationId, topic, context } = req.body;
  
  const user = User.findById(userId);
  let convId = conversationId;

  if (!convId) {
    convId = AI.createConversation(userId, 'tutor', topic || 'Study Session');
  }

  const history = AI.getConversationHistory(convId, 20);
  
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    AI.addMessage(convId, 'user', message);
    let fullResponse = '';
    const originalWrite = res.write;
    res.write = function(chunk, encoding, callback) {
      const str = chunk.toString();
      if (str.startsWith('data: ') && !str.includes('event:')) {
        try {
          const data = JSON.parse(str.substring(6));
          if (data.text) fullResponse += data.text;
        } catch(e) {}
      }
      return originalWrite.call(res, chunk, encoding, callback);
    };

    await aiService.stream('tutor', userId, message, {
      userName: user?.name,
      topic: topic,
      subjectContext: context
    }, history, res);
    
    if (fullResponse) {
      AI.addMessage(convId, 'assistant', fullResponse);
    }
  } catch (error) {
    console.error('Tutor error:', error);
  }
};

export const generateContent = async (req, res) => {
  const userId = req.user?.userId;
  const { prompt, documentContent } = req.body;
  
  try {
    const user = User.findById(userId);
    const content = await aiService.chat('content', userId, prompt, {
      userName: user?.name,
      documentContent
    });
    
    res.json({ content });
  } catch (error) {
    console.error('Content generation failed:', error.message);
    res.status(500).json({ error: 'Generation failed' });
  }
};

export const getConversations = (req, res) => {
  const userId = req.user?.userId;
  const { agentId } = req.query;
  const convs = AI.getConversations(userId, agentId);
  res.json(convs);
};

export const getConversationHistory = (req, res) => {
  const { id } = req.params;
  const history = AI.getConversationHistory(id);
  res.json(history);
};

export const deleteConversation = (req, res) => {
  const userId = req.user?.userId;
  const { id } = req.params;
  const success = AI.deleteConversation(id, userId);
  res.json({ success });
};

export const getUsage = (req, res) => {
  const userId = req.user?.userId;
  const usage = AI.getUserUsageStats(userId);
  res.json(usage || { totalTokens: 0, totalRequests: 0 });
};
