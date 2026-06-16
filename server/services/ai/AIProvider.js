export class AIProvider {
  /**
   * Send a chat request to the AI provider.
   * @param {Array} messages - Array of message objects { role, content }
   * @param {Object} options - Provider-specific options (model, maxTokens, temperature)
   * @returns {Promise<string>} The AI's response text.
   */
  async chat(messages, options = {}) {
    throw new Error('chat() method must be implemented by concrete AI provider');
  }

  /**
   * Stream a chat response from the AI provider.
   * @param {Array} messages - Array of message objects { role, content }
   * @param {Object} options - Provider-specific options (model, maxTokens, temperature)
   * @returns {AsyncGenerator<string, void, unknown>} An async generator yielding string chunks.
   */
  async *stream(messages, options = {}) {
    throw new Error('stream() method must be implemented by concrete AI provider');
  }
}
