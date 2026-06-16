import { useState, useCallback, useEffect } from 'react';
import apiClient from '../api/client.js';

export function useAiChat(agentEndpoint = '/ai/chat') {
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);

  // Load user conversations
  const loadConversations = useCallback(async (agentId) => {
    try {
      const res = await apiClient.get(`/ai/conversations?agentId=${agentId || ''}`);
      setConversations(res.data);
    } catch (err) {
      console.error('Failed to load conversations', err);
    }
  }, []);

  // Load a specific conversation's history
  const loadHistory = useCallback(async (conversationId) => {
    try {
      const res = await apiClient.get(`/ai/conversations/${conversationId}`);
      setMessages(res.data);
      setActiveConversationId(conversationId);
    } catch (err) {
      console.error('Failed to load history', err);
    }
  }, []);

  const sendMessage = useCallback(async (text, contextData = {}) => {
    if (!text.trim()) return;

    const userMessage = { role: 'user', content: text, id: Date.now().toString() };
    setMessages(prev => [...prev, userMessage]);
    setIsStreaming(true);
    setError(null);

    const assistantMessageId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { role: 'assistant', content: '', id: assistantMessageId }]);

    try {
      // Get the correct baseURL from apiClient since we need to use native fetch for SSE
      const baseURL = apiClient.defaults.baseURL;
      
      const authState = localStorage.getItem('auth-storage');
      let token = '';
      if (authState) {
        const { state } = JSON.parse(authState);
        token = state?.token || '';
      }

      const response = await fetch(`${baseURL}${agentEndpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: text,
          conversationId: activeConversationId,
          ...contextData
        })
      });

      if (!response.ok) {
        throw new Error('Failed to connect to AI service');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunkStr = decoder.decode(value, { stream: true });
          const lines = chunkStr.split('\n');
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.replace('data: ', '');
              if (dataStr === '{}') continue;
              try {
                const data = JSON.parse(dataStr);
                if (data.text) {
                  setMessages(prev => prev.map(msg => 
                    msg.id === assistantMessageId 
                      ? { ...msg, content: msg.content + data.text } 
                      : msg
                  ));
                }
              } catch (e) {
                // Ignore parse errors from partial chunks
              }
            } else if (line.startsWith('event: error')) {
               setError('AI stream encountered an error.');
            }
          }
        }
      }
    } catch (err) {
      console.error('AI Chat Error:', err);
      setError(err.message || 'Failed to get response');
    } finally {
      setIsStreaming(false);
    }
  }, [agentEndpoint, activeConversationId]);

  return {
    messages,
    setMessages,
    isStreaming,
    error,
    sendMessage,
    conversations,
    loadConversations,
    loadHistory,
    activeConversationId,
    setActiveConversationId
  };
}
