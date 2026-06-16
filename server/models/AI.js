import db from '../db/init.js';
import { v4 as uuidv4 } from 'uuid';

export const AI = {
  createConversation: (userId, agentId, title = 'New Chat') => {
    const id = uuidv4();
    db.prepare(`
      INSERT INTO ai_conversations (id, userId, agentId, title)
      VALUES (?, ?, ?, ?)
    `).run(id, userId, agentId, title);
    return id;
  },

  getConversations: (userId, agentId = null) => {
    if (agentId) {
      return db.prepare(`
        SELECT * FROM ai_conversations
        WHERE userId = ? AND agentId = ?
        ORDER BY updatedAt DESC
      `).all(userId, agentId);
    }
    return db.prepare(`
      SELECT * FROM ai_conversations
      WHERE userId = ?
      ORDER BY updatedAt DESC
    `).all(userId);
  },

  getConversationHistory: (conversationId, limit = 50) => {
    return db.prepare(`
      SELECT * FROM ai_messages
      WHERE conversationId = ?
      ORDER BY createdAt ASC
      LIMIT ?
    `).all(conversationId, limit);
  },

  addMessage: (conversationId, role, content, tokensUsed = 0, model = null) => {
    const id = uuidv4();
    db.prepare(`
      INSERT INTO ai_messages (id, conversationId, role, content, tokensUsed, model)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, conversationId, role, content, tokensUsed, model);

    db.prepare(`
      UPDATE ai_conversations SET updatedAt = CURRENT_TIMESTAMP WHERE id = ?
    `).run(conversationId);

    return id;
  },

  deleteConversation: (conversationId, userId) => {
    const stmt = db.prepare(`DELETE FROM ai_conversations WHERE id = ? AND userId = ?`);
    const info = stmt.run(conversationId, userId);
    return info.changes > 0;
  },

  logUsage: (userId, agentId, model, promptTokens = 0, completionTokens = 0, totalTokens = 0, latencyMs = 0, cached = false) => {
    const id = uuidv4();
    db.prepare(`
      INSERT INTO ai_usage (id, userId, agentId, model, promptTokens, completionTokens, totalTokens, latencyMs, cached)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, userId, agentId, model, promptTokens, completionTokens, totalTokens, latencyMs, cached ? 1 : 0);
  },

  getUserUsageStats: (userId) => {
    return db.prepare(`
      SELECT 
        SUM(totalTokens) as totalTokens,
        SUM(promptTokens) as totalPromptTokens,
        SUM(completionTokens) as totalCompletionTokens,
        COUNT(*) as totalRequests
      FROM ai_usage
      WHERE userId = ?
    `).get(userId);
  }
};
