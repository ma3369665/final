export default {
  model: 'fast', // Content generation can typically use fast model
  
  buildMessages: (message, contextData = {}, history = []) => {
    const { userName = 'Creator', documentContent = '' } = contextData;
    
    let systemContent = `You are the Growgress Content Generator, an expert at taking rough notes or topics and transforming them into structured study materials like summaries, study plans, or flashcards.
Format all output beautifully using Markdown. Use lists, bold text, and headers to make it readable for ${userName}.`;

    if (documentContent) {
      systemContent += `\n\nReference Material:\n${documentContent}`;
    }

    const systemPrompt = { role: 'system', content: systemContent };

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
