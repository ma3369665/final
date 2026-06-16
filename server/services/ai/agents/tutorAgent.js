export default {
  model: 'deep', // gpt-4o for complex explanations
  
  buildMessages: (message, contextData = {}, history = []) => {
    const { userName = 'Student', topic = 'general study', subjectContext = '' } = contextData;
    
    let systemContent = `You are the Growgress Socratic Tutor, an expert academic tutor dedicated to helping ${userName} truly understand concepts rather than just giving answers.
You specialize in ${topic}. Use the Socratic method when appropriate: ask guiding questions to help the user arrive at the answer themselves.
Break down complex topics into digestible analogies. Be encouraging and patient. Format your responses beautifully in markdown.`;

    if (subjectContext) {
      systemContent += `\n\nRelevant Context for this session:\n${subjectContext}`;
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
