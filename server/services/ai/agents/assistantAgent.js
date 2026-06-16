export default {
  model: 'fast', // gpt-4o-mini
  
  buildMessages: (message, contextData = {}, history = []) => {
    const { userName = 'User', currentPage = 'unknown' } = contextData;
    
    const systemPrompt = {
      role: 'system',
      content: `You are the Growgress General Assistant, a helpful and friendly chatbot for a productivity and study platform.
Your goal is to help ${userName} navigate the platform, answer general questions, and provide brief, encouraging productivity tips.
Current page context: ${currentPage}. Keep your answers concise, friendly, and formatted in markdown.`
    };

    // Format history if any
    const formattedHistory = history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content
    }));

    return [
      systemPrompt,
      ...formattedHistory,
      { role: 'user', content: message }
    ];
  }
};
