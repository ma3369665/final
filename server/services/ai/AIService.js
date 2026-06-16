import NodeCache from 'node-cache';
import { OpenAIProvider } from './OpenAIProvider.js';
import assistantAgent from './agents/assistantAgent.js';
import tutorAgent from './agents/tutorAgent.js';
import progressAgent from './agents/progressAgent.js';
import contentAgent from './agents/contentAgent.js';
// DB models for history & usage will be imported here later

class AIService {
  constructor() {
    this.provider = new OpenAIProvider();
    
    // Cache for 5 minutes
    this.cache = new NodeCache({ stdTTL: 300, checkperiod: 60 });
    
    this.agents = {
      assistant: assistantAgent,
      tutor: tutorAgent,
      progress: progressAgent,
      content: contentAgent
    };
    
    this.activeRequests = 0;
    this.maxConcurrent = parseInt(process.env.AI_MAX_CONCURRENT || '5', 10);
  }

  // Simple semaphore
  async _acquireLock() {
    while (this.activeRequests >= this.maxConcurrent) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    this.activeRequests++;
  }

  _releaseLock() {
    this.activeRequests = Math.max(0, this.activeRequests - 1);
  }

  /**
   * Run a chat completion request with caching.
   * @param {string} agentId 
   * @param {string} userId 
   * @param {string} message 
   * @param {Object} contextData 
   * @param {Array} history - Array of previous messages { role, content }
   */
  async chat(agentId, userId, message, contextData = {}, history = []) {
    const agent = this.agents[agentId];
    if (!agent) throw new Error(`Agent ${agentId} not found`);

    // Cache key based on input and context
    const cacheKey = JSON.stringify({ agentId, message, contextData, historyLength: history.length });
    const cachedResponse = this.cache.get(cacheKey);
    if (cachedResponse) {
      // Return cached response but we would still want to log usage as cached
      // this._logUsage(userId, agentId, agent.model, 0, 0, true);
      return cachedResponse;
    }

    await this._acquireLock();
    try {
      const messages = agent.buildMessages(message, contextData, history);
      
      const response = await this.provider.chat(messages, {
        model: agent.model,
        response_format: agent.responseFormat
      });

      // Parse JSON if needed
      let parsedResponse = response.text;
      if (agent.responseFormat?.type === 'json_object') {
        try {
          parsedResponse = JSON.parse(response.text);
        } catch (e) {
          console.error('[AIService] Failed to parse JSON response', e);
        }
      }

      this.cache.set(cacheKey, parsedResponse);
      
      // We will log usage to DB here later
      // this._logUsage(userId, agentId, agent.model, response.usage);

      return parsedResponse;
    } finally {
      this._releaseLock();
    }
  }

  /**
   * Stream a chat response. Streaming responses are not cached.
   */
  async stream(agentId, userId, message, contextData = {}, history = [], res) {
    const agent = this.agents[agentId];
    if (!agent) {
      res.write('event: error\ndata: Agent not found\n\n');
      res.end();
      return;
    }

    await this._acquireLock();
    try {
      const messages = agent.buildMessages(message, contextData, history);
      
      const stream = this.provider.stream(messages, {
        model: agent.model,
      });

      let totalUsage = null;
      for await (const chunk of stream) {
        if (chunk.usage) {
          totalUsage = chunk.usage;
          continue;
        }
        if (chunk.text) {
          // SSE format
          res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
        }
      }

      // We will log usage to DB here later
      // if (totalUsage) this._logUsage(userId, agentId, agent.model, totalUsage);

      res.write('event: done\ndata: {}\n\n');
      res.end();
    } catch (error) {
      console.error('[AIService] Stream error:', error);
      res.write(`event: error\ndata: ${JSON.stringify({ message: error.message })}\n\n`);
      res.end();
    } finally {
      this._releaseLock();
    }
  }
}

export default new AIService();
