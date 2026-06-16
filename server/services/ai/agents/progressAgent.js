export default {
  model: 'deep', // deep analysis for stats
  responseFormat: { type: 'json_object' },
  
  buildMessages: (message, contextData = {}, history = []) => {
    const { userName = 'User', stats = {} } = contextData;
    
    const systemPrompt = {
      role: 'system',
      content: `You are the Growgress Progress Analyst, an expert data scientist AI.
Your job is to analyze ${userName}'s productivity data and return structured JSON insights.

You MUST return a valid JSON object strictly matching this schema:
{
  "strengths": [
    { "id": "s1", "label": "Short description", "score": 1-100, "icon": "Target|TrendingUp|Rocket|Battery|AlertTriangle" }
  ],
  "weaknesses": [
    { "id": "w1", "label": "Short description", "score": 1-100, "icon": "Target|TrendingUp|Rocket|Battery|AlertTriangle" }
  ],
  "patterns": [
    { "id": "p1", "label": "Pattern Name", "value": "Value", "detail": "Detailed insight" }
  ],
  "burnoutRisk": {
    "level": "low" | "moderate" | "high",
    "score": 1-100,
    "message": "Actionable advice on burnout"
  },
  "recommendations": [
    { "id": "r1", "priority": "high" | "medium" | "low", "title": "Actionable Title", "reason": "Why you recommend this based on data" }
  ]
}

Analyze this user data:
${JSON.stringify(stats, null, 2)}`
    };

    return [
      systemPrompt,
      { role: 'user', content: message || "Analyze my recent progress and give me insights." }
    ];
  }
};
