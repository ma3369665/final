import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, Send, BookOpen, Lightbulb, Code2, ListOrdered, HelpCircle, 
  GraduationCap, Beaker, History, Calculator, X, ArrowRight, Play, 
  CheckCircle2, AlertCircle, Layers, Plus, Check, RefreshCw, Terminal,
  Maximize2, Minimize2, BookmarkPlus
} from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';

const subjects = [
  { id: 'biology', label: 'Biology', icon: Beaker, color: 'emerald', gradient: 'from-emerald-500 to-teal-600' },
  { id: 'history', label: 'History', icon: History, color: 'orange', gradient: 'from-orange-500 to-rose-600' },
  { id: 'cs', label: 'Computer Science', icon: Code2, color: 'blue', gradient: 'from-blue-500 to-indigo-600' },
  { id: 'math', label: 'Mathematics', icon: Calculator, color: 'fuchsia', gradient: 'from-fuchsia-500 to-purple-600' },
];

const colorMap = {
  emerald: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30', ring: 'ring-emerald-500/20', solid: 'bg-emerald-500', shadow: 'shadow-emerald-500/20' },
  orange: { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/30', ring: 'ring-orange-500/20', solid: 'bg-orange-500', shadow: 'shadow-orange-500/20' },
  blue: { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30', ring: 'ring-blue-500/20', solid: 'bg-blue-500', shadow: 'shadow-blue-500/20' },
  fuchsia: { bg: 'bg-fuchsia-500/20', text: 'text-fuchsia-400', border: 'border-fuchsia-500/30', ring: 'ring-fuchsia-500/20', solid: 'bg-fuchsia-500', shadow: 'shadow-fuchsia-500/20' },
};

const greetings = {
  biology: "Hello! I'm your Biology AI Tutor. I specialize in cellular respiration, genetics, ecology, and anatomy. What concept would you like to explore today?",
  history: "Welcome! I'm your History AI Tutor. From ancient civilizations to modern geopolitics — ask me anything. What period or event interests you?",
  cs: "Hey there! I'm your Computer Science AI Tutor. I can help with algorithms, data structures, system design, and code debugging. What are you working on?",
  math: "Hi! I'm your Mathematics AI Tutor. Algebra, calculus, linear algebra, statistics — I've got you covered. What problem would you like to tackle?",
};

// Rich Knowledge Base for Dynamic Whiteboard & Follow-ups
const KNOWLEDGE_BASE = {
  biology: {
    default: {
      type: 'explanation',
      title: 'Mitochondria — The Powerhouse',
      keyTerms: ['ATP', 'Oxidative Phosphorylation', 'Electron Transport Chain'],
      content: "Mitochondria generate most of the cell's supply of **adenosine triphosphate (ATP)**, used as a source of chemical energy. This process is called **oxidative phosphorylation** and involves the **electron transport chain** embedded in the inner mitochondrial membrane.",
      followUp: "Would you like me to break down the Electron Transport Chain step by step?"
    },
    followUp: {
      type: 'steps',
      title: 'Electron Transport Chain (ETC)',
      steps: [
        { label: 'Complex I & II Activation', desc: 'NADH and FADH2 donate electrons to the chain, pumping protons into the intermembrane space.' },
        { label: 'Coenzyme Q Transfer', desc: 'Electrons are shuttled to Complex III, maintaining the proton gradient.' },
        { label: 'Cytochrome c & Complex IV', desc: 'Electrons reduce oxygen to form water, the final electron acceptor.' },
        { label: 'ATP Synthase Generation', desc: 'Protons flow back into the matrix through ATP synthase, driving the phosphorylation of ADP to ATP.' }
      ]
    }
  },
  history: {
    default: {
      type: 'steps',
      title: 'Causes of the French Revolution',
      steps: [
        { label: 'Financial Crisis', desc: 'France was deeply in debt after supporting the American Revolution and lavish spending by the monarchy.' },
        { label: 'Social Inequality', desc: 'The rigid estate system placed heavy tax burdens on the Third Estate (commoners) while clergy and nobles were exempt.' },
        { label: 'Enlightenment Ideas', desc: 'Philosophers like Voltaire and Rousseau spread ideas of liberty, equality, and popular sovereignty.' },
        { label: 'Food Scarcity', desc: 'Poor harvests in 1788 led to bread shortages and skyrocketing prices, fueling public anger.' },
      ],
      followUp: "Would you like to explore the Reign of Terror and Robespierre's role?"
    },
    followUp: {
      type: 'explanation',
      title: 'The Reign of Terror (1793–1794)',
      keyTerms: ['Committee of Public Safety', 'Robespierre', 'Guillotine', 'Jacobins'],
      content: "The Reign of Terror was a period of extreme violence during the French Revolution, led by **Maximilien Robespierre** and the **Committee of Public Safety**. Designed to purge enemies of the Revolution, it resulted in the execution of over 17,000 citizens via the **guillotine** before Robespierre himself was overthrown."
    }
  },
  cs: {
    default: {
      type: 'code',
      title: 'Binary Search — O(log n)',
      language: 'python',
      code: `def binary_search(arr, target):\n    left, right = 0, len(arr) - 1\n    while left <= right:\n        mid = (left + right) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return -1\n\n# Example execution:\nmy_list = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]\nprint(binary_search(my_list, 23))`,
      explanation: "Binary search works by repeatedly dividing the search interval in half. It requires a **sorted array** and runs in **O(log n)** time.",
      followUp: "Would you like to see how QuickSort achieves O(n log n) sorting?"
    },
    followUp: {
      type: 'code',
      title: 'QuickSort Algorithm',
      language: 'python',
      code: `def quicksort(arr):\n    if len(arr) <= 1:\n        return arr\n    pivot = arr[len(arr) // 2]\n    left = [x for x in arr if x < pivot]\n    middle = [x for x in arr if x == pivot]\n    right = [x for x in arr if x > pivot]\n    return quicksort(left) + middle + quicksort(right)\n\n# Example execution:\nprint(quicksort([3, 6, 8, 10, 1, 2, 1]))`,
      explanation: "QuickSort is a divide-and-conquer algorithm. It picks an element as a **pivot** and partitions the given array around the picked pivot."
    }
  },
  math: {
    default: {
      type: 'explanation',
      title: 'The Chain Rule',
      keyTerms: ['Composite Function', 'Derivative', 'Inner Function', 'Outer Function'],
      content: "If you have a **composite function** f(g(x)), the **chain rule** states that the derivative is: **f'(g(x)) · g'(x)**. You differentiate the **outer function** first (keeping the inner function intact), then multiply by the derivative of the **inner function**.",
      followUp: "Want to see a step-by-step example differentiating y = sin(x² + 4)?"
    },
    followUp: {
      type: 'steps',
      title: 'Differentiating y = sin(x² + 4)',
      steps: [
        { label: 'Identify Outer & Inner', desc: 'Outer function f(u) = sin(u). Inner function g(x) = x² + 4.' },
        { label: 'Derivative of Outer', desc: "f'(u) = cos(u). Substituting inner function gives cos(x² + 4)." },
        { label: 'Derivative of Inner', desc: "g'(x) = 2x (derivative of x² is 2x, derivative of 4 is 0)." },
        { label: 'Multiply Together', desc: "dy/dx = cos(x² + 4) · 2x = 2x cos(x² + 4)." }
      ]
    }
  }
};

const MOCK_QUIZZES = {
  biology: {
    title: 'Cellular Biology Mastery Quiz',
    questions: [
      { q: 'Which organelle is responsible for ATP synthesis?', options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi Apparatus'], ans: 1 },
      { q: 'What is the final electron acceptor in the electron transport chain?', options: ['Carbon Dioxide', 'NADH', 'Oxygen', 'ATP'], ans: 2 }
    ]
  },
  history: {
    title: 'French Revolution Quiz',
    questions: [
      { q: 'Who was the monarch of France at the start of the French Revolution?', options: ['Louis XIV', 'Louis XVI', 'Napoleon Bonaparte', 'Charles X'], ans: 1 },
      { q: 'Which group led the Reign of Terror?', options: ['Girondins', 'Committee of Public Safety', 'First Estate', 'Royalists'], ans: 1 }
    ]
  },
  cs: {
    title: 'Data Structures & Algorithms Quiz',
    questions: [
      { q: 'What is the worst-case time complexity of QuickSort?', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], ans: 2 },
      { q: 'Which data structure operates on a Last-In, First-Out (LIFO) basis?', options: ['Queue', 'Stack', 'Linked List', 'Tree'], ans: 1 }
    ]
  },
  math: {
    title: 'Calculus Derivatives Quiz',
    questions: [
      { q: 'What is the derivative of sin(x)?', options: ['cos(x)', '-cos(x)', 'sec(x)', 'tan(x)'], ans: 0 },
      { q: 'Using the power rule, what is the derivative of x⁴?', options: ['4x³', '4x⁴', '3x⁴', 'x³'], ans: 0 }
    ]
  }
};

export default function StudyOSAITutor() {
  const { maximizedView, setMaximizedView, addSource } = useStudyStore();
  const [activeSubject, setActiveSubject] = useState('biology');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [whiteboardContent, setWhiteboardContent] = useState(null);
  
  // Interactive Simulation States
  const [codeOutput, setCodeOutput] = useState(null);
  const [isRunningCode, setIsRunningCode] = useState(false);

  // Modern Toast State
  const [toastMessage, setToastMessage] = useState(null);
  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Modals State
  const [activeQuiz, setActiveQuiz] = useState(null); // Quiz object when open
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const [isFlashcardModalOpen, setIsFlashcardModalOpen] = useState(false);
  const [savedFlashcards, setSavedFlashcards] = useState(false);

  const messagesEndRef = useRef(null);
  const theme = colorMap[subjects.find(s => s.id === activeSubject)?.color || 'emerald'];

  // Initialize greeting & default whiteboard when subject switches
  useEffect(() => {
    setMessages([{ id: 'greeting', sender: 'ai', text: greetings[activeSubject], type: 'text' }]);
    setWhiteboardContent(KNOWLEDGE_BASE[activeSubject].default);
    setCodeOutput(null);
  }, [activeSubject]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSubmit = (e, customText = null) => {
    e?.preventDefault();
    const query = customText || input;
    if (!query.trim() || isTyping) return;

    const userMsg = { id: Date.now().toString(), sender: 'user', text: query, type: 'text' };
    setMessages(prev => [...prev, userMsg]);
    if (!customText) setInput('');
    setIsTyping(true);
    setCodeOutput(null);

    // Simulate intelligent AI analysis
    setTimeout(() => {
      const isFollowUp = query.toLowerCase().includes('step') || query.toLowerCase().includes('quicksort') || query.toLowerCase().includes('reign') || query.toLowerCase().includes('example');
      const wbData = isFollowUp ? KNOWLEDGE_BASE[activeSubject].followUp : KNOWLEDGE_BASE[activeSubject].default;

      const aiMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: isFollowUp 
          ? `Here is the detailed breakdown you requested! I've updated the whiteboard with the exact mechanics.` 
          : `Great question! Let me explain this concept visually on the whiteboard.`,
        type: 'text',
        hasWhiteboard: true
      };

      setMessages(prev => [...prev, aiMsg]);
      setWhiteboardContent(wbData);
      setIsTyping(false);
    }, 1500);
  };

  const handleRunCode = () => {
    setIsRunningCode(true);
    setCodeOutput(null);
    setTimeout(() => {
      setIsRunningCode(false);
      setCodeOutput(activeSubject === 'cs' && whiteboardContent?.title.includes('QuickSort') ? '[1, 1, 2, 3, 6, 8, 10]' : '4');
    }, 1200);
  };

  const SubjectIcon = subjects.find(s => s.id === activeSubject)?.icon || Beaker;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={maximizedView === 'tutor' ? "fixed inset-0 z-[300] w-full h-full flex overflow-hidden font-sans text-slate-200 bg-[#0a0c10]" : "w-full h-full flex overflow-hidden font-sans text-slate-200 relative bg-[#0a0c10]"}
    >
      {/* Ambient background glow */}
      <div className={`absolute top-0 right-0 w-[600px] h-[600px] ${theme.bg} blur-[120px] pointer-events-none rounded-full opacity-40`} />

      {/* LEFT: AI Chat Interface */}
      <div className="flex-1 flex flex-col relative z-10 min-w-0 border-r border-white/10 bg-[#050505]/40">
        
        {/* Header with subject controls */}
        <div className="px-6 pt-6 pb-4 shrink-0 bg-white/[0.01] border-b border-white/5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-12 h-12 rounded-2xl ${theme.bg} ${theme.text} flex items-center justify-center shadow-lg shrink-0`}>
                <GraduationCap size={24} />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-bold text-white tracking-tight truncate">AI Tutor Studio</h1>
                <p className="text-xs text-slate-400 font-medium truncate">Your interactive study copilot, grounded in university curriculum.</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button 
                onClick={() => {
                  setActiveQuiz(MOCK_QUIZZES[activeSubject]);
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 ${theme.solid} text-white font-bold text-xs rounded-xl shadow-lg hover:scale-105 transition-all`}
              >
                <Sparkles size={14} /> Practice Quiz
              </button>
            </div>
          </div>

          {/* Subject Switcher Pills */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {subjects.map(sub => {
              const isActive = activeSubject === sub.id;
              const Icon = sub.icon;
              return (
                <button
                  key={sub.id}
                  onClick={() => setActiveSubject(sub.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? `bg-gradient-to-r ${sub.gradient} text-white shadow-lg scale-105 ring-2 ring-white/20`
                      : 'bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon size={14} />
                  {sub.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 scrollbar-hide">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ai' && (
                  <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${subjects.find(s => s.id === activeSubject)?.gradient} flex items-center justify-center mr-3 mt-1 shrink-0 shadow-lg text-white font-bold`}>
                    <Sparkles size={16} />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-2xl px-5 py-4 text-sm leading-relaxed shadow-lg ${
                  msg.sender === 'user'
                    ? `bg-gradient-to-br ${subjects.find(s => s.id === activeSubject)?.gradient} text-white rounded-br-sm font-medium`
                    : 'bg-white/[0.04] border border-white/10 text-slate-200 rounded-bl-sm backdrop-blur-md'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  {msg.hasWhiteboard && whiteboardContent && (
                    <div 
                      onClick={() => setWhiteboardContent(KNOWLEDGE_BASE[activeSubject].default)}
                      className={`mt-3 pt-3 border-t border-white/10 flex items-center gap-2 ${theme.text} text-xs font-bold cursor-pointer hover:underline`}
                    >
                      <Lightbulb size={14} /> View explanation on Whiteboard <ArrowRight size={14} />
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <div className="flex items-start">
              <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${subjects.find(s => s.id === activeSubject)?.gradient} flex items-center justify-center mr-3 shrink-0 text-white`}>
                <Sparkles size={16} />
              </div>
              <div className="bg-white/[0.04] border border-white/10 rounded-2xl rounded-bl-sm px-5 py-4 flex items-center gap-2 shadow-lg">
                <div className="flex gap-1.5">
                  <div className={`w-2 h-2 rounded-full ${theme.solid} animate-bounce`} style={{ animationDelay: '0ms' }} />
                  <div className={`w-2 h-2 rounded-full ${theme.solid} animate-bounce`} style={{ animationDelay: '150ms' }} />
                  <div className={`w-2 h-2 rounded-full ${theme.solid} animate-bounce`} style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Box */}
        <div className="p-6 pt-0 shrink-0">
          <form onSubmit={(e) => handleSubmit(e)} className="relative bg-white/5 border border-white/10 rounded-2xl shadow-2xl focus-within:border-white/30 transition-colors">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask your ${subjects.find(s => s.id === activeSubject)?.label} AI Tutor anything...`}
              className="w-full bg-transparent border-none pl-5 pr-16 py-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-0"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl ${theme.solid} text-white flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 shadow-lg ${theme.shadow}`}
            >
              <Send size={16} className={input.trim() ? 'translate-x-0.5 -translate-y-0.5' : ''} />
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT: Dynamic Interactive Whiteboard */}
      <div className="w-[460px] shrink-0 bg-white/[0.02] flex flex-col overflow-hidden relative z-10 shadow-2xl">
        <div className="h-16 px-6 flex items-center justify-between border-b border-white/5 shrink-0 bg-[#050505]">
          <h3 className="text-sm font-bold text-white flex items-center gap-2.5">
            <Lightbulb size={18} className={theme.text} /> Interactive Whiteboard
          </h3>
          {whiteboardContent && (
            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  addSource({
                    title: `AI Tutor: ${whiteboardContent.title}`,
                    type: 'text',
                    snippet: whiteboardContent.content || whiteboardContent.explanation || whiteboardContent.steps?.map(s => s.label).join(', ') || 'AI Tutor concept breakdown.'
                  });
                  triggerToast("Successfully exported to Study Hub Sources!");
                }}
                className={`px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold ${theme.text} transition-colors flex items-center gap-1.5`}
                title="Export concept breakdown to Study Hub Sources"
              >
                <BookmarkPlus size={14} /> Export to Study Hub
              </button>
              <button 
                onClick={() => { setIsFlashcardModalOpen(true); setSavedFlashcards(false); }}
                className={`px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold ${theme.text} transition-colors flex items-center gap-1.5`}
                title="Generate Flashcards from Whiteboard"
              >
                <Layers size={14} /> Flashcards
              </button>
              <button onClick={() => setWhiteboardContent(null)} className="p-1.5 hover:bg-white/10 rounded-xl text-slate-500 hover:text-white transition-colors">
                <X size={16} />
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <AnimatePresence mode="wait">
            {whiteboardContent ? (
              <motion.div
                key={whiteboardContent.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Title & Badge */}
                <div className="border-b border-white/5 pb-4">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${theme.text} bg-white/5 px-2.5 py-1 rounded-md border border-white/10`}>
                    {whiteboardContent.type === 'steps' ? 'Step-by-Step Breakdown' : whiteboardContent.type === 'code' ? 'Interactive Code Sandbox' : 'Concept Explanation'}
                  </span>
                  <h2 className="text-xl font-bold text-white mt-3">{whiteboardContent.title}</h2>
                </div>

                {/* Explanation Content */}
                {whiteboardContent.type === 'explanation' && (
                  <>
                    <div className={`bg-white/[0.03] border ${theme.border} rounded-2xl p-5 shadow-inner`}>
                      <p className="text-sm text-slate-200 leading-relaxed font-normal">{whiteboardContent.content}</p>
                    </div>
                    {whiteboardContent.keyTerms && (
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Key Vocabulary Terms</h4>
                        <div className="flex flex-wrap gap-2">
                          {whiteboardContent.keyTerms.map(term => (
                            <span key={term} className={`px-3 py-1.5 rounded-xl ${theme.bg} ${theme.text} text-xs font-bold border ${theme.border} shadow-sm`}>
                              {term}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {whiteboardContent.followUp && (
                      <div 
                        onClick={(e) => handleSubmit(e, whiteboardContent.followUp)}
                        className={`p-4 rounded-2xl border border-dashed ${theme.border} ${theme.bg} flex items-center gap-3 cursor-pointer hover:bg-white/[0.08] transition-all group shadow-lg`}
                      >
                        <HelpCircle size={18} className={`${theme.text} shrink-0 group-hover:scale-110 transition-transform`} />
                        <span className="text-sm font-medium text-slate-200 group-hover:text-white flex-1">{whiteboardContent.followUp}</span>
                        <ArrowRight size={16} className={`${theme.text} shrink-0 opacity-0 group-hover:opacity-100 transition-opacity`} />
                      </div>
                    )}
                  </>
                )}

                {/* Steps Content */}
                {whiteboardContent.type === 'steps' && (
                  <div className="space-y-4">
                    {whiteboardContent.steps.map((step, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex gap-4 p-3 bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 hover:border-white/10 rounded-2xl transition-colors"
                      >
                        <div className={`w-8 h-8 rounded-xl ${theme.solid} text-white flex items-center justify-center text-xs font-black shrink-0 shadow-lg ${theme.shadow}`}>
                          {i + 1}
                        </div>
                        <div className="flex-1 pt-1 min-w-0">
                          <h4 className="text-sm font-bold text-white mb-1 truncate">{step.label}</h4>
                          <p className="text-xs text-slate-400 leading-relaxed font-normal">{step.desc}</p>
                        </div>
                      </motion.div>
                    ))}
                    {whiteboardContent.followUp && (
                      <div 
                        onClick={(e) => handleSubmit(e, whiteboardContent.followUp)}
                        className={`p-4 rounded-2xl border border-dashed ${theme.border} ${theme.bg} flex items-center gap-3 cursor-pointer hover:bg-white/[0.08] transition-all group shadow-lg mt-6`}
                      >
                        <HelpCircle size={18} className={`${theme.text} shrink-0 group-hover:scale-110 transition-transform`} />
                        <span className="text-sm font-medium text-slate-200 group-hover:text-white flex-1">{whiteboardContent.followUp}</span>
                        <ArrowRight size={16} className={`${theme.text} shrink-0 opacity-0 group-hover:opacity-100 transition-opacity`} />
                      </div>
                    )}
                  </div>
                )}

                {/* Code Content Sandbox */}
                {whiteboardContent.type === 'code' && (
                  <div className="space-y-4">
                    <div className="bg-[#0d1117] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                      <div className="px-5 py-3 bg-white/[0.03] border-b border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Code2 size={14} className={theme.text} />
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{whiteboardContent.language} Sandbox</span>
                        </div>
                        <button 
                          onClick={handleRunCode}
                          disabled={isRunningCode}
                          className={`flex items-center gap-1.5 px-3 py-1.5 ${theme.solid} hover:opacity-90 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow-lg transition-all`}
                        >
                          {isRunningCode ? <RefreshCw size={12} className="animate-spin" /> : <Play size={12} />}
                          {isRunningCode ? 'Running...' : 'Run Code'}
                        </button>
                      </div>
                      <pre className="p-5 text-xs leading-relaxed text-emerald-300 font-mono overflow-x-auto scrollbar-hide shadow-inner">
                        <code>{whiteboardContent.code}</code>
                      </pre>
                    </div>

                    {/* Interactive Terminal Output */}
                    <AnimatePresence>
                      {codeOutput && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="bg-black border border-white/10 rounded-2xl p-4 font-mono text-xs shadow-2xl"
                        >
                          <div className="flex items-center gap-2 text-slate-500 border-b border-white/10 pb-2 mb-2">
                            <Terminal size={14} />
                            <span>Terminal Output</span>
                          </div>
                          <p className="text-white font-bold">{codeOutput}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className={`bg-white/[0.03] border ${theme.border} rounded-2xl p-5 shadow-inner`}>
                      <p className="text-sm text-slate-200 leading-relaxed font-normal">{whiteboardContent.explanation}</p>
                    </div>

                    {whiteboardContent.followUp && (
                      <div 
                        onClick={(e) => handleSubmit(e, whiteboardContent.followUp)}
                        className={`p-4 rounded-2xl border border-dashed ${theme.border} ${theme.bg} flex items-center gap-3 cursor-pointer hover:bg-white/[0.08] transition-all group shadow-lg`}
                      >
                        <HelpCircle size={18} className={`${theme.text} shrink-0 group-hover:scale-110 transition-transform`} />
                        <span className="text-sm font-medium text-slate-200 group-hover:text-white flex-1">{whiteboardContent.followUp}</span>
                        <ArrowRight size={16} className={`${theme.text} shrink-0 opacity-0 group-hover:opacity-100 transition-opacity`} />
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center text-center gap-4 px-8 min-h-[300px]"
              >
                <div className={`w-16 h-16 rounded-2xl ${theme.bg} ${theme.text} flex items-center justify-center shadow-lg`}>
                  <Lightbulb size={28} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white mb-2">Whiteboard is Empty</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">Ask your AI Tutor a question and watch it generate interactive visual breakdowns, step-by-step guides, and executable code sandboxes right here.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* --- PORTALED MODALS FOR PERFECT FULL-SCREEN EXPERIENCE --- */}

      {/* AI Practice Quiz Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {activeQuiz && (
            <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/80 backdrop-blur-lg">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-8 max-w-2xl w-full max-h-[85vh] shadow-2xl flex flex-col gap-6 relative overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`p-2.5 rounded-xl shrink-0 shadow-inner ${theme.bg} ${theme.text}`}>
                      <Sparkles size={20} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-white text-base truncate">{activeQuiz.title}</h3>
                      <p className="text-xs text-slate-400">AI Generated Practice Session</p>
                    </div>
                  </div>
                  <button onClick={() => setActiveQuiz(null)} className="p-2 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 space-y-6 scrollbar-hide">
                  {activeQuiz.questions.map((qObj, qIdx) => (
                    <div key={qIdx} className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 space-y-4 shadow-inner">
                      <h4 className="font-bold text-white text-sm">Q{qIdx + 1}: {qObj.q}</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {qObj.options.map((opt, optIdx) => {
                          const isSelected = quizAnswers[qIdx] === optIdx;
                          const isCorrect = qObj.ans === optIdx;
                          let btnStyle = 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10';

                          if (quizSubmitted) {
                            if (isCorrect) btnStyle = 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400 font-bold';
                            else if (isSelected) btnStyle = 'bg-red-500/20 border-red-500/40 text-red-400 line-through';
                          } else if (isSelected) {
                            btnStyle = `${theme.bg} ${theme.border} ${theme.text} font-bold ring-2 ${theme.ring}`;
                          }

                          return (
                            <button
                              key={optIdx}
                              disabled={quizSubmitted}
                              onClick={() => setQuizAnswers(prev => ({ ...prev, [qIdx]: optIdx }))}
                              className={`p-3.5 rounded-xl border text-xs text-left transition-all flex items-center justify-between ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && isCorrect && <CheckCircle2 size={16} className="text-emerald-400 shrink-0 ml-2" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10 shrink-0">
                  <div className="text-xs text-slate-400 font-medium">
                    {quizSubmitted ? (
                      <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                        <CheckCircle2 size={16} /> Quiz Graded Successfully!
                      </span>
                    ) : (
                      <span>Answer all questions to grade your quiz.</span>
                    )}
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setActiveQuiz(null)}
                      className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all text-xs"
                    >
                      Close
                    </button>
                    {!quizSubmitted ? (
                      <button 
                        onClick={() => {
                          if (Object.keys(quizAnswers).length < activeQuiz.questions.length) {
                            triggerToast("Please answer all questions before submitting!");
                            return;
                          }
                          setQuizSubmitted(true);
                        }}
                        className={`px-6 py-2.5 ${theme.solid} text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-all text-xs`}
                      >
                        Submit Quiz
                      </button>
                    ) : (
                      <button 
                        onClick={() => { setQuizAnswers({}); setQuizSubmitted(false); }}
                        className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all text-xs flex items-center gap-1.5"
                      >
                        <RefreshCw size={14} /> Retake Quiz
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

      {/* AI Flashcard Deck Creator Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {isFlashcardModalOpen && (
            <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/80 backdrop-blur-lg">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-8 max-w-xl w-full shadow-2xl flex flex-col gap-6 relative overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`p-2.5 rounded-xl shrink-0 shadow-inner ${theme.bg} ${theme.text}`}>
                      <Layers size={20} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-white text-base truncate">Generated Flashcard Deck</h3>
                      <p className="text-xs text-slate-400">Extracted from Whiteboard notes</p>
                    </div>
                  </div>
                  <button onClick={() => setIsFlashcardModalOpen(false)} className="p-2 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>

                <div className="space-y-3 max-h-60 overflow-y-auto pr-2 scrollbar-hide">
                  <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl flex flex-col gap-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Question</span>
                    <p className="text-xs font-bold text-white">{whiteboardContent?.title || 'Concept Summary'}</p>
                    <span className="text-[10px] font-bold text-slate-500 uppercase mt-2">Answer</span>
                    <p className="text-xs text-slate-300">{whiteboardContent?.content || whiteboardContent?.explanation || 'Detailed breakdown generated from tutor notes.'}</p>
                  </div>
                  <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl flex flex-col gap-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Question</span>
                    <p className="text-xs font-bold text-white">Key Vocabulary & Terms</p>
                    <span className="text-[10px] font-bold text-slate-500 uppercase mt-2">Answer</span>
                    <p className="text-xs text-slate-300">{(whiteboardContent?.keyTerms || ['ATP', 'Mitochondria', 'Cellular Biology']).join(', ')}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10 shrink-0">
                  <span className="text-xs text-slate-400 font-medium">
                    {savedFlashcards ? <span className="text-emerald-400 font-bold flex items-center gap-1"><Check size={14} /> Saved to Knowledge Base</span> : '2 Cards Generated'}
                  </span>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setIsFlashcardModalOpen(false)} 
                      className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all text-xs"
                    >
                      Close
                    </button>
                    <button 
                      disabled={savedFlashcards}
                      onClick={() => setSavedFlashcards(true)} 
                      className={`px-6 py-2.5 ${theme.solid} hover:opacity-90 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg transition-all text-xs flex items-center gap-1.5`}
                    >
                      <Plus size={14} /> {savedFlashcards ? 'Saved' : 'Save Deck'}
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

      {/* Modern Toast Notification */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {toastMessage && (
            <motion.div 
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className="fixed bottom-8 right-8 z-[800] bg-slate-900/95 backdrop-blur-xl border border-fuchsia-500/30 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 ring-1 ring-white/10"
            >
              <div className="w-8 h-8 rounded-xl bg-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center shrink-0 shadow-inner">
                <Sparkles size={16} />
              </div>
              <span className="text-xs font-bold text-white">{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

    </motion.div>
  );
}
