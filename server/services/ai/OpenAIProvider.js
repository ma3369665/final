import OpenAI from 'openai';
import { AIProvider } from './AIProvider.js';

export class OpenAIProvider extends AIProvider {
  constructor() {
    super();
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || '',
    });
    
    // Map internal aliases to actual models
    this.modelMap = {
      'fast': process.env.AI_MODEL_FAST || 'gpt-4o-mini',
      'deep': process.env.AI_MODEL_DEEP || 'gpt-4o',
    };
  }

  _getModelName(modelAlias) {
    return this.modelMap[modelAlias] || modelAlias || this.modelMap['fast'];
  }

  async chat(messages, options = {}) {
    if (!this.openai.apiKey) {
      throw new Error('OPENAI_API_KEY is not set');
    }

    const { model = 'fast', temperature = 0.7, maxTokens = 2000, ...rest } = options;
    const actualModel = this._getModelName(model);

    try {
      const response = await this.openai.chat.completions.create({
        model: actualModel,
        messages,
        temperature,
        max_tokens: maxTokens,
        ...rest
      });

      return {
        text: response.choices[0].message.content,
        usage: response.usage // { prompt_tokens, completion_tokens, total_tokens }
      };
    } catch (error) {
      console.error('[OpenAIProvider] Error in chat:', error.message);
      throw error;
    }
  }

  async *stream(messages, options = {}) {
    if (!this.openai.apiKey) {
      throw new Error('OPENAI_API_KEY is not set');
    }

    const { model = 'fast', temperature = 0.7, maxTokens = 2000, ...rest } = options;
    const actualModel = this._getModelName(model);

    try {
      const stream = await this.openai.chat.completions.create({
        model: actualModel,
        messages,
        temperature,
        max_tokens: maxTokens,
        stream: true,
        stream_options: { include_usage: true },
        ...rest
      });

      let totalUsage = null;
      for await (const chunk of stream) {
        if (chunk.usage) {
          totalUsage = chunk.usage;
        }
        const delta = chunk.choices[0]?.delta?.content || '';
        if (delta) {
          yield { text: delta };
        }
      }
      
      // Yield usage as a final object
      if (totalUsage) {
        yield { usage: totalUsage };
      }
    } catch (error) {
      console.error('[OpenAIProvider] Error in stream:', error.message);
      throw error;
    }
  }
}
