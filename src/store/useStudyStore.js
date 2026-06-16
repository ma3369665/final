import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { syncStorage } from './syncStorage.js';
import { arrayMove } from '@dnd-kit/sortable';
import { useGamificationStore } from './useGamificationStore.js';
import apiClient from '../api/client.js';

// Helper to calculate required XP for next level (Level * 1000)
const calculateXpThreshold = (level) => level * 1000;

export const useStudyStore = create(
  persist(
    (set, get) => ({
  // --- FOCUS MODE STATE ---
  skills: [],
  fetchSkills: async () => {
    try {
      const res = await apiClient.get('/skills');
      set({ skills: res.data });
    } catch (e) { console.error('Failed to fetch skills', e); }
  },
  addSkill: async (skill) => {
    try {
      const res = await apiClient.post('/skills', { name: skill.name });
      set((state) => ({ skills: [...state.skills, res.data] }));
    } catch (e) { console.error('Failed to add skill', e); }
  },
  advanceSkill: async (skillName, xp) => {
    try {
      const state = get();
      const sk = state.skills.find(s => s.name === skillName);
      if (!sk) return;
      
      let newPct = sk.pct + Math.round(xp / 3);
      let newCompleted = sk.tasksCompleted + 1;
      if (newPct >= 100) newPct = newPct % 100;
      
      const res = await apiClient.put(`/skills/${sk.id}`, { pct: newPct, tasksCompleted: newCompleted });
      
      set((state) => ({
        skills: state.skills.map(s => s.id === sk.id ? res.data : s)
      }));
    } catch (e) { console.error('Failed to advance skill', e); }
  },
  focusMode: {
    active: false,
    isCompact: true,
    isRunning: false,
    isBreak: false,
    timeLeft: 25 * 60,
    customWorkTime: 25 * 60,
    customBreakTime: 5 * 60,
    sessionsCompleted: 0,
    history: [], // { type: 'work' | 'break', duration: number, date: string }
  },
  maximizedView: null, // 'focus', 'tasks', 'notes', etc.
  setMaximizedView: (view) => set({ maximizedView: view }),
  toggleFocusMode: () => set((state) => ({
    focusMode: { ...state.focusMode, active: !state.focusMode.active }
  })),
  toggleFocusCompact: () => set((state) => ({
    focusMode: { ...state.focusMode, isCompact: !state.focusMode.isCompact }
  })),
  setCustomTimes: (workMin, breakMin) => set((state) => ({
    focusMode: {
      ...state.focusMode,
      customWorkTime: workMin * 60,
      customBreakTime: breakMin * 60,
      timeLeft: state.focusMode.isBreak ? breakMin * 60 : workMin * 60
    }
  })),
  startFocusTimer: () => set((state) => ({
    focusMode: { ...state.focusMode, isRunning: true }
  })),
  pauseFocusTimer: () => set((state) => ({
    focusMode: { ...state.focusMode, isRunning: false }
  })),
  tickFocusTimer: () => set((state) => {
    if (state.focusMode.timeLeft <= 0) return state;
    return {
      focusMode: { ...state.focusMode, timeLeft: state.focusMode.timeLeft - 1 }
    };
  }),
  resetFocusTimer: () => set((state) => ({
    focusMode: { 
      ...state.focusMode, 
      isRunning: false, 
      timeLeft: state.focusMode.isBreak ? state.focusMode.customBreakTime : state.focusMode.customWorkTime 
    }
  })),
  completeFocusSession: async () => {
    const state = get();
    const wasBreak = state.focusMode.isBreak;
    const historyItem = {
      type: wasBreak ? 'break' : 'work',
      duration: wasBreak ? state.focusMode.customBreakTime : state.focusMode.customWorkTime,
      date: new Date().toISOString()
    };

    // Auto-switch to the other mode
    const isNowBreak = !wasBreak;

    let newSessions = state.focusMode.sessionsCompleted;
    if (!wasBreak) newSessions += 1;

    try {
      // Record session in backend
      await apiClient.post('/focus', {
        type: historyItem.type,
        duration: historyItem.duration
      });
      
      // If work session, backend adds XP/Coins. Let's refresh gamification store
      if (!wasBreak) {
        const gamification = useGamificationStore.getState();
        gamification.fetchPet();
        gamification.fetchEconomy();
      }
    } catch (e) { console.error('Failed to save focus session', e); }

    set((state) => ({
      focusMode: { 
        ...state.focusMode, 
        isRunning: false, 
        isBreak: isNowBreak,
        timeLeft: isNowBreak ? state.focusMode.customBreakTime : state.focusMode.customWorkTime,
        sessionsCompleted: newSessions,
        history: [historyItem, ...state.focusMode.history].slice(0, 10)
      }
    }));
  },
  skipBreak: () => set((state) => ({
    focusMode: {
      ...state.focusMode,
      isBreak: false,
      isRunning: false,
      timeLeft: state.focusMode.customWorkTime
    }
  })),

  // --- TASK MANAGEMENT STATE ---
  tasks: [],
  calendarEvents: [],
  isTaskModalOpen: false,
  setTaskModalOpen: (isOpen) => set({ isTaskModalOpen: isOpen }),
  isCommandPaletteOpen: false,
  setCommandPaletteOpen: (isOpen) => set({ isCommandPaletteOpen: isOpen }),
  isGlobalAIOpen: false,
  setGlobalAIOpen: (isOpen) => set({ isGlobalAIOpen: isOpen }),
  
  fetchTasks: async () => {
    try {
      const res = await apiClient.get('/tasks');
      set({ tasks: res.data });
    } catch (e) { console.error(e); }
  },

  addTask: async (task) => {
    try {
      const res = await apiClient.post('/tasks', task);
      set((state) => ({
        tasks: [...state.tasks, res.data],
        activityLog: [{ type: 'task_created', title: task.title, date: new Date().toISOString() }, ...state.activityLog].slice(0, 50)
      }));
    } catch (e) { console.error(e); }
  },
  fetchCalendarEvents: async () => {
    try {
      const res = await apiClient.get('/calendar');
      set({ calendarEvents: res.data });
    } catch (e) { console.error('Failed to fetch calendar events', e); }
  },
  addCalendarEvent: async (event) => {
    try {
      const res = await apiClient.post('/calendar', event);
      set((state) => ({
        calendarEvents: [...state.calendarEvents, res.data]
      }));
    } catch (e) { console.error('Failed to add calendar event', e); }
  },
  removeCalendarEvent: async (id) => {
    try {
      await apiClient.delete(`/calendar/${id}`);
      set((state) => ({
        calendarEvents: state.calendarEvents.filter(e => e.id !== id)
      }));
    } catch (e) { console.error('Failed to delete calendar event', e); }
  },
  editTask: async (id, updates) => {
    try {
      const res = await apiClient.put(`/tasks/${id}`, updates);
      set((state) => ({
        tasks: state.tasks.map((t) => t.id === id ? res.data : t)
      }));
    } catch (e) { console.error(e); }
  },
  deleteTask: async (id) => {
    try {
      await apiClient.delete(`/tasks/${id}`);
      set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== id)
      }));
    } catch (e) { console.error(e); }
  },
  // Subtask management
  addSubtask: async (taskId, subtaskTitle) => {
    try {
      const res = await apiClient.post(`/tasks/${taskId}/subtasks`, { title: subtaskTitle });
      set((state) => ({
        tasks: state.tasks.map(t => t.id === taskId ? { ...t, subtasks: [...(t.subtasks || []), res.data] } : t)
      }));
    } catch (e) { console.error(e); }
  },
  toggleSubtask: async (taskId, subtaskId) => {
    try {
      const res = await apiClient.patch(`/tasks/${taskId}/subtasks/${subtaskId}/toggle`);
      set((state) => ({
        tasks: state.tasks.map(t => t.id === taskId ? { ...t, subtasks: (t.subtasks || []).map(st => st.id === subtaskId ? { ...st, completed: res.data.completed } : st) } : t)
      }));
    } catch (e) { console.error(e); }
  },
  deleteSubtask: async (taskId, subtaskId) => {
    try {
      await apiClient.delete(`/tasks/${taskId}/subtasks/${subtaskId}`);
      set((state) => ({
        tasks: state.tasks.map(t => t.id === taskId ? { ...t, subtasks: (t.subtasks || []).filter(st => st.id !== subtaskId) } : t)
      }));
    } catch (e) { console.error(e); }
  },
  toggleTaskCompletion: async (id) => {
    try {
      const res = await apiClient.patch(`/tasks/${id}/toggle`);
      const updatedTask = res.data;
      
      const gamification = useGamificationStore.getState();
      gamification.fetchPet(); // Refresh pet/economy data from backend since it was updated there
      gamification.fetchEconomy();

      set((state) => ({
        tasks: state.tasks.map((t) => t.id === id ? updatedTask : t),
        activityLog: [{ type: updatedTask.completed ? 'task_completed' : 'task_uncompleted', title: updatedTask.title, date: new Date().toISOString() }, ...state.activityLog].slice(0, 50)
      }));
    } catch (e) { console.error(e); }
  },
  reorderTasks: (oldIndex, newIndex) => set((state) => ({
    tasks: arrayMove(state.tasks, oldIndex, newIndex)
  })),

  // --- HABITS STATE ---
  habits: [],
  fetchHabits: async () => {
    try {
      const res = await apiClient.get('/habits');
      set({ habits: res.data });
    } catch (e) { console.error(e); }
  },
  addHabit: async (habit) => {
    try {
      const res = await apiClient.post('/habits', habit);
      set((state) => ({ habits: [...state.habits, res.data] }));
    } catch (e) { console.error(e); }
  },
  toggleHabit: async (id) => {
    try {
      const state = get();
      const habit = state.habits.find(h => h.id === id);
      if(!habit) return;
      
      const newCompleted = !habit.completed;
      const res = await apiClient.put(`/habits/${id}`, { completed: newCompleted, streak: newCompleted ? habit.streak + 1 : Math.max(0, habit.streak - 1) });
      
      set((state) => ({
        habits: state.habits.map(h => h.id === id ? res.data : h)
      }));
    } catch (e) { console.error(e); }
  },
  deleteHabit: async (id) => {
    try {
      await apiClient.delete(`/habits/${id}`);
      set((state) => ({ habits: state.habits.filter(h => h.id !== id) }));
    } catch (e) { console.error(e); }
  },

  // --- DRIVE ASSETS STATE (persisted) ---
  driveAssets: [
    { id: 101, name: 'Biology_101_Syllabus.pdf', type: 'pdf', category: 'Document', size: '2.4 MB', date: 'Today', aiStatus: 'processed', folderId: null, content: 'BIOLOGY 101: INTRODUCTION TO CELLULAR BIOLOGY\n\nCourse Objectives:\n1. Understand the fundamental structures of eukaryotic and prokaryotic cells.\n2. Analyze the primary metabolic pathways including glycolysis and the Krebs cycle.\n3. Explore genetic inheritance and molecular biology basics.\n\nGrading Policy:\n- Midterm Exam: 30%\n- Laboratory Reports: 30%\n- Final Comprehensive Exam: 40%' },
    { id: 102, name: 'Lecture_3_Recording.mp3', type: 'audio', category: 'Media', size: '45.1 MB', date: 'Today', aiStatus: 'processed', folderId: null, content: 'Audio Recording transcript: "Welcome back everyone. Today we are diving into cellular respiration..."' },
    { id: 103, name: 'Cellular Respiration Crash Course', type: 'youtube', category: 'Web', size: 'Link', date: 'Yesterday', aiStatus: 'processed', folderId: null, content: 'https://www.youtube.com/watch?v=sample_cellular_respiration' },
    { id: 104, name: 'Chapter_4_Slides.pptx', type: 'presentation', category: 'Document', size: '12.8 MB', date: 'Oct 22', aiStatus: 'processed', folderId: null, content: 'CHAPTER 4: MEMBRANE DYNAMICS & TRANSPORT\n\nSlide 1: Lipid Bilayer Architecture\nSlide 2: Passive vs Active Transport\nSlide 3: Sodium-Potassium Pump Mechanism' },
    { id: 105, name: 'Study_Group_Notes.docx', type: 'document', category: 'Document', size: '1.1 MB', date: 'Oct 20', aiStatus: 'processed', folderId: null, content: 'Notes from Tuesday Study Session:\n- Sarah explained the difference between mitosis and meiosis.' },
    { id: 106, name: 'mitochondria_diagram.png', type: 'image', category: 'Media', size: '4.2 MB', date: 'Oct 18', aiStatus: 'processed', folderId: null, content: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80' },
    { id: 107, name: 'Midterm Archives', type: 'folder', category: 'Folder', size: '—', date: 'Oct 15', aiStatus: 'processed', folderId: null },
    { id: 108, name: '2025_Practice_Exam.pdf', type: 'pdf', category: 'Document', size: '5.1 MB', date: 'Oct 15', aiStatus: 'processed', folderId: 107, content: 'PRACTICE EXAM 2025\n\nQ1: Describe the function of the Golgi apparatus.' }
  ],
  // --- DRIVE ASSETS ACTIONS ---
  fetchAssets: async () => {
    try {
      const res = await apiClient.get('/drive');
      set({ driveAssets: res.data });
    } catch (e) { console.error('Failed to fetch drive assets', e); }
  },

  addDriveAsset: async (assetObj) => {
    try {
      await apiClient.post('/drive', assetObj);
      await get().fetchAssets();
    } catch (e) { console.error('Failed to add asset', e); }
  },

  deleteDriveAsset: async (id) => {
    try {
      await apiClient.delete(`/drive/${id}`);
      await get().fetchAssets();
    } catch (e) { console.error('Failed to delete asset', e); }
  },
  updateDriveAsset: async (id, updates) => {
    try {
      await apiClient.put(`/drive/${id}`, updates);
      await get().fetchAssets();
    } catch (e) { console.error('Failed to update asset', e); }
  },

  // --- FLASHCARD DECKS STATE ---
  flashcardDecks: [],
  fetchFlashcards: async () => {
    try {
      const res = await apiClient.get('/flashcards');
      set({ flashcardDecks: res.data });
    } catch (e) { console.error(e); }
  },
  addFlashcardDeck: async (deck) => {
    try {
      const res = await apiClient.post('/flashcards', deck);
      set((state) => ({ flashcardDecks: [...state.flashcardDecks, res.data] }));
    } catch (e) { console.error(e); }
  },
  addCardToDeck: async (deckId, card) => {
    try {
      const res = await apiClient.post(`/flashcards/${deckId}/cards`, card);
      set((state) => ({
        flashcardDecks: state.flashcardDecks.map(d => d.id === deckId ? { ...d, cards: [...d.cards, res.data] } : d)
      }));
    } catch (e) { console.error(e); }
  },
  removeCardFromDeck: async (deckId, cardId) => {
    try {
      await apiClient.delete(`/flashcards/${deckId}/cards/${cardId}`);
      set((state) => ({
        flashcardDecks: state.flashcardDecks.map(d => d.id === deckId ? { ...d, cards: d.cards.filter(c => c.id !== cardId) } : d)
      }));
    } catch (e) { console.error(e); }
  },
  updateDeckStats: async (deckId, stats) => {
    try {
      await apiClient.patch(`/flashcards/${deckId}/stats`, stats);
      set((state) => ({
        flashcardDecks: state.flashcardDecks.map(d => d.id === deckId ? { ...d, sessionStats: stats, lastStudied: new Date().toISOString() } : d)
      }));
    } catch (e) { console.error(e); }
  },
  deleteFlashcardDeck: async (deckId) => {
    try {
      await apiClient.delete(`/flashcards/${deckId}`);
      set((state) => ({ flashcardDecks: state.flashcardDecks.filter(d => d.id !== deckId) }));
    } catch (e) { console.error(e); }
  },

  // --- ACTIVITY LOG ---
  activityLog: [],
  addActivity: (activity) => set((state) => ({
    activityLog: [{ id: Date.now().toString(), date: new Date().toISOString(), ...activity }, ...state.activityLog].slice(0, 50)
  })),

  // --- CUSTOM NOTEBOOKS STATE (NOTION CLONE) ---
  customNotebooks: [],
  fetchNotebooks: async () => {
    try {
      const res = await apiClient.get('/notebooks');
      set({ customNotebooks: res.data });
    } catch (e) { console.error('Failed to fetch notebooks', e); }
  },
  addCustomNotebook: async (notebook) => {
    try {
      const res = await apiClient.post('/notebooks', notebook);
      set((state) => ({
        customNotebooks: [...state.customNotebooks, res.data],
        activityLog: [{ type: 'notebook_created', title: notebook.label, date: new Date().toISOString() }, ...state.activityLog].slice(0, 50)
      }));
      return res.data;
    } catch (e) { console.error(e); throw e; }
  },
  updateCustomNotebook: async (id, updates) => {
    try {
      const res = await apiClient.put(`/notebooks/${id}`, updates);
      set((state) => ({
        customNotebooks: state.customNotebooks.map(nb => nb.id === id ? res.data : nb)
      }));
    } catch (e) { console.error(e); }
  },
  deleteCustomNotebook: async (id) => {
    try {
      await apiClient.delete(`/notebooks/${id}`);
      set((state) => ({
        customNotebooks: state.customNotebooks.filter(nb => nb.id !== id)
      }));
    } catch (e) { console.error(e); }
  },
  reorderNotebooks: (oldIndex, newIndex) => set((state) => ({
    customNotebooks: arrayMove(state.customNotebooks, oldIndex, newIndex)
  })),

  // --- NOTEBOOK LM STATES (STUDY HUB) ---
  isNotebookLeftOpen: true,
  toggleNotebookLeft: () => set((state) => ({ isNotebookLeftOpen: !state.isNotebookLeftOpen })),
  isNotebookRightOpen: false,
  toggleNotebookRight: () => set((state) => ({ isNotebookRightOpen: !state.isNotebookRightOpen })),

  sources: [
    { id: '1', title: 'Biology Chapter 4: Cell Structure', type: 'pdf', snippet: 'Cells are the basic building blocks of all living things...' },
    { id: '2', title: 'History 101 Notes', type: 'text', snippet: 'The Industrial Revolution transitioned from creating goods by hand to using machines...' }
  ],
  addSource: (source) => set((state) => ({
    sources: [{ id: Date.now().toString(), ...source }, ...state.sources]
  })),
  removeSource: (id) => set((state) => ({
    sources: state.sources.filter(s => s.id !== id)
  })),

  audioOverview: {
    status: 'idle', // idle, generating, ready, playing
    progress: 0,
    duration: 0,
    currentTime: 0,
    hosts: ['Alex', 'Sarah']
  },
  setAudioStatus: (status) => set((state) => ({
    audioOverview: { ...state.audioOverview, status }
  })),

  aiChat: {
    isOpen: false,
    messages: [
      { id: '1', sender: 'ai', text: 'Hi! I am your Study Hub Assistant, grounded in your uploaded sources. What would you like to know?', citations: [] }
    ]
  },
  toggleAiChat: () => set((state) => ({
    aiChat: { ...state.aiChat, isOpen: !state.aiChat.isOpen }
  })),
  addAiChatMessage: (msg) => set((state) => ({
    aiChat: { 
      ...state.aiChat, 
      messages: [...state.aiChat.messages, { id: Date.now().toString(), ...msg }] 
    }
  })),

  // --- GAMIFICATION STATE ---
  gamification: {
    xp: 0,
    level: 1,
    petName: 'Pixel',
    petGrowth: 0,
    justLeveledUp: false
  },
  clearLevelUp: () => set((state) => ({
    gamification: { ...state.gamification, justLeveledUp: false }
  })),

  // --- ENVIRONMENT CONTROLS STATE ---
  environment: {
    backgroundAmbiance: 'none',
    isDarkMode: true,
  },
  setBackgroundAmbiance: (ambiance) => set((state) => ({
    environment: { ...state.environment, backgroundAmbiance: ambiance }
  })),
  toggleDarkMode: () => set((state) => ({
    environment: { ...state.environment, isDarkMode: !state.environment.isDarkMode }
  })),

  // --- WORKSPACE STATE ---
  pages: [],
  activePageId: null,
  fetchPages: async () => {
    try {
      const res = await apiClient.get('/pages');
      set({ pages: res.data, activePageId: res.data.length > 0 ? res.data[0].id : null });
    } catch (e) { console.error('Failed to fetch pages', e); }
  },
  addPage: async (title, type) => {
    try {
      const res = await apiClient.post('/pages', { title, type, isPublic: false, content: '', databaseType: type === 'database' ? 'kanban' : undefined });
      set((state) => ({ pages: [...state.pages, res.data], activePageId: res.data.id }));
    } catch (e) { console.error('Failed to add page', e); }
  },
  updatePage: async (id, updates) => {
    try {
      const res = await apiClient.put(`/pages/${id}`, updates);
      set((state) => ({
        pages: state.pages.map(p => p.id === id ? res.data : p)
      }));
    } catch (e) { console.error('Failed to update page', e); }
  },
  deletePage: async (id) => {
    try {
      await apiClient.delete(`/pages/${id}`);
      set((state) => {
        const newPages = state.pages.filter(p => p.id !== id);
        const newActiveId = state.activePageId === id 
          ? (newPages.length > 0 ? newPages[0].id : null) 
          : state.activePageId;
        return { pages: newPages, activePageId: newActiveId };
      });
    } catch (e) { console.error('Failed to delete page', e); }
  },
  setActivePage: (id) => set({ activePageId: id }),
  grantEditorXp: () => set((state) => {
    useGamificationStore.getState().addXp(5);
    // 5 XP, no coins for just typing, to prevent farming
    let newPetGrowth = Math.min(100, state.gamification.petGrowth + 2);
    useGamificationStore.getState().updatePetGrowth(newPetGrowth);
    let newLevel = state.gamification.level;
    let justLeveledUp = state.gamification.justLeveledUp;

    const threshold = calculateXpThreshold(newLevel);
    if (useGamificationStore.getState().xp >= threshold) {
      newLevel += 1;
      newPetGrowth = 0;
      justLeveledUp = true;
    }

    return {
      gamification: {
        ...state.gamification, petGrowth: newPetGrowth, level: newLevel, justLeveledUp
      }
    };
  }),
}),
{
  name: 'growgress-study-store',
  storage: syncStorage,
}
)
);
