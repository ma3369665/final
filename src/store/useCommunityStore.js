import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { syncStorage } from './syncStorage.js';
import { useGamificationStore } from './useGamificationStore.js';
import apiClient from '../api/client.js';
import { socket } from '../api/socket.js';
import { useAuthStore } from './useAuthStore.js';

// Mock Data Definitions
const INITIAL_ROOMS = [
  {
    id: 'r1',
    name: 'Frontend Masters',
    description: 'React & Tailwind discussion',
    category: 'Coding',
    isPrivate: false,
    maxUsers: 10,
    mode: 'Discussion',
    voiceEnabled: true,
    videoEnabled: false,
    participants: [
      { id: 'u1', name: 'Alex Chen', status: 'online', role: 'admin' },
      { id: 'u2', name: 'Maria Garcia', status: 'studying', role: 'member' }
    ],
    messages: [
      { id: Date.now() - 10000, text: 'Welcome to the room!', sender: 'Alex Chen', isMe: false, time: '09:15 AM' }
    ],
    timer: { active: false, remaining: 25 * 60, duration: 25 * 60 },
    adminId: 'u1'
  },
  {
    id: 'r2',
    name: 'Deep Focus - Math',
    description: 'Strict silent mode.',
    category: 'Mathematics',
    isPrivate: false,
    maxUsers: 4,
    mode: 'Focus',
    voiceEnabled: false,
    videoEnabled: false,
    participants: [
      { id: 'u3', name: 'David Kim', status: 'focusing', role: 'admin' }
    ],
    messages: [],
    timer: { active: true, remaining: 12 * 60, duration: 25 * 60 },
    adminId: 'u3'
  }
];

const INITIAL_CHALLENGES = [
  { id: 1, title: "Daily Deep Work", description: "Complete 1 hour of focused study time today.", progress: 0, total: 60, type: "minutes", xp: 50, coins: 20, color: "bg-blue-500", joined: true, completed: false },
  { id: 2, title: "7-Day Streak", description: "Study every day for 7 days straight.", progress: 5, total: 7, type: "days", xp: 500, coins: 100, color: "bg-orange-500", joined: false, completed: false },
  { id: 3, title: "Social Butterfly", description: "Join 3 different study rooms this week.", progress: 1, total: 3, type: "count", xp: 200, coins: 50, color: "bg-purple-500", joined: true, completed: false },
];

const INITIAL_POSTS = [
  {
    id: 'p0',
    author: { id: 'sys', name: 'Growgress Team', avatar: '🌟', handle: '@growgress' },
    content: `Welcome to the Growgress Community! 🚀 Here is everything you can do here:

💬 Connect: A global feed to share your progress, tips, and daily wins!
📚 Study Rooms: Join virtual co-working spaces with voice and video support.
⏲️ Focus Together: Sync your pomodoro timer with friends for deep work.
🏆 Challenges: Complete daily/weekly tasks to earn huge XP and coin bonuses.
📈 Leaderboard: Compete globally to see who has the best study streak.
🎮 Games: Take a quick break with multiplayer minigames!
🤝 Friends: Find accountability partners and grow together.

Let's make this the most productive year ever! 🔥`,
    timestamp: "Just now",
    likes: 999,
    reposts: 150,
    views: 4500,
    isLikedByMe: false,
    isRepostedByMe: false,
    comments: []
  },
  {
    id: 'p1',
    author: { id: 'u2', name: 'Maria Garcia', avatar: 'M', handle: '@mariacodes' },
    content: "Just finished a massive 4-hour deep work session building my final React project. The Pomodoro technique is seriously a lifesaver. Time for a break! 🚀☕",
    timestamp: "2h ago",
    likes: 24,
    reposts: 3,
    views: 142,
    isLikedByMe: false,
    isRepostedByMe: false,
    comments: [
      { id: 'c1', authorName: 'Alex Chen', handle: '@alex_c', text: 'Huge congrats! What project was it?', timestamp: '1h ago' }
    ]
  },
  {
    id: 'p2',
    author: { id: 'u3', name: 'David Kim', avatar: 'D', handle: '@dkim_studies' },
    content: "Anyone else struggle with staying focused during algorithms study? Need accountability partners for the Focus Together queue!",
    timestamp: "4h ago",
    likes: 12,
    reposts: 1,
    views: 89,
    isLikedByMe: true,
    isRepostedByMe: false,
    comments: []
  }
];

const useCommunityStore = create(
  persist(
    (set, get) => ({
  // --- CORE USER STATE ---
  currentUser: { 
    id: 'me', 
    name: 'You', 
    status: 'online', 
    role: 'user', 
    avatar: 'Y',
    handle: '@you',
    location: 'San Francisco, CA',
    bio: 'Building React architectures, studying algorithms, and mastering the Pomodoro technique. Currently on a 14-day streak! 🚀',
    profileImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&h=256&q=80',
    coverImage: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1200&h=400&q=80',
    contactInfo: {
      email: 'hello@example.com',
      website: 'myportfolio.com',
      twitter: '@growgress_user',
      github: 'github.com/myusername'
    }
  },
  coins: 150,
  xp: 320,
  level: 4,
  petMood: 'idle', // 'idle', 'active', 'happy', 'sad'
  dailyGamePlays: 0,
  currentView: 'The Feed',
  studyTimeTotalMinutes: 120, // Total studied time
  isMatchmaking: false,
  posts: [],
  
  // --- ROOMS STATE ---
  rooms: [],
  activeRoomId: null,
  communicationState: {
    voiceActive: false,
    videoActive: false,
    muted: false
  },

  // --- FRIENDS STATE ---
  friends: [],
  friendRequests: [],
  
  fetchFriends: async () => {
    try {
      const res = await apiClient.get('/social/friends');
      set({ friends: res.data });
    } catch (e) { console.error('Failed to fetch friends', e); }
  },

  usersDirectory: [],

  fetchUsersDirectory: async () => {
    try {
      const res = await apiClient.get('/users/directory');
      set({ usersDirectory: res.data });
    } catch (e) { console.error('Failed to fetch users directory', e); }
  },

  // --- CHALLENGES & LEADERBOARD ---
  challenges: [],
  fetchChallenges: async () => {
    try {
      const res = await apiClient.get('/challenges');
      set({ challenges: res.data.length > 0 ? res.data : INITIAL_CHALLENGES });
    } catch (e) { console.error('Failed to fetch challenges', e); }
  },
  leaderboard: [],
  fetchLeaderboard: async () => {
    try {
      const res = await apiClient.get('/leaderboard');
      // Mark 'isMe' locally
      const meId = get().currentUser?.id;
      const lb = res.data.map(u => ({ ...u, isMe: u.id === meId }));
      set({ leaderboard: lb });
    } catch (e) { console.error('Failed to fetch leaderboard', e); }
  },

  // --- COMMUNICATIONS (GLOBAL CHAT) ---
  publicChannels: [],
  fetchChannels: async () => {
    try {
      const res = await apiClient.get('/channels');
      set({ publicChannels: res.data });
    } catch (e) { console.error('Failed to fetch channels', e); }
  },
  directMessages: [],
  fetchDMs: async () => {
    try {
      const res = await apiClient.get('/social/dm');
      set({ directMessages: res.data });
    } catch (e) { console.error('Failed to fetch DMs', e); }
  },
  
  // --- DM PANEL STATE ---
  dmPanel: { isOpen: false, handle: null },
  
  // --- PROFILE VIEW STATE ---
  viewedUserId: null,
  
  // --- NOTIFICATIONS & TOASTS ---
  notifications: [
    { id: Date.now(), text: 'System initialized. Welcome to the Community!', type: 'system', read: false }
  ],
  toasts: [],

  // ==========================================
  // ACTIONS
  // ==========================================
  
  setCurrentView: (view) => set({ currentView: view }),
  setViewedUserId: (id) => set({ viewedUserId: id }),
  
  openDmPanel: (handle) => set({ dmPanel: { isOpen: true, handle } }),
  closeDmPanel: () => set((state) => ({ dmPanel: { ...state.dmPanel, isOpen: false } })),
  
  updateUser: (updates) => set((state) => {
    get().addToast("Profile updated successfully", "success");
    return { currentUser: { ...state.currentUser, ...updates } };
  }),
  
  addReward: (xpGain, coinGain) => set((state) => {
    const newXp = state.xp + xpGain;
    const level = Math.floor(newXp / 100) + 3;
    
    useGamificationStore.getState().updatePetGrowth(xpGain);

    // Check if level up occurred
    if (level > state.level) {
      get().addNotification(`Leveled up to Level ${level}!`, 'reward');
    }

    return {
      xp: newXp,
      coins: state.coins + coinGain,
      level,
      petMood: 'happy' // Temporarily happy
    };
  }),

  setPetMood: (mood) => set({ petMood: mood }),

  fetchNotifications: async () => {
    try {
      const res = await apiClient.get('/notifications');
      set({ notifications: res.data });
    } catch (e) { console.error('Failed to fetch notifications', e); }
  },

  addNotification: async (text, type = 'info') => {
    try {
      // You could theoretically hit `POST /notifications` here if we built it.
      // But for now, we'll optimistically update state:
      const newNotif = { id: Date.now(), text, type, read: false };
      set((state) => ({
        notifications: [newNotif, ...state.notifications]
      }));
      get().addToast(text, type);
    } catch (e) { console.error(e); }
  },

  addToast: (textOrObj, type = 'info') => {
    // Support both addToast("text", "type") and addToast({ id, text, type })
    let toastText, toastType;
    if (typeof textOrObj === 'object' && textOrObj !== null) {
      toastText = textOrObj.text;
      toastType = textOrObj.type || type;
    } else {
      toastText = textOrObj;
      toastType = type;
    }
    const id = Date.now() + Math.random();
    set((state) => ({
      toasts: [...state.toasts, { id, text: toastText, type: toastType }]
    }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter(t => t.id !== id)
      }));
    }, 4000);
  },

  recordGamePlay: (coinsReward) => {
    set((state) => {
      if (state.dailyGamePlays >= 3) {
        get().addToast("Daily play limit reached. Try again tomorrow!", 'error');
        return state;
      }
      get().addNotification(`You earned ${coinsReward} coins!`, 'reward');
      get().addReward(0, coinsReward);
      return { dailyGamePlays: state.dailyGamePlays + 1 };
    });
  },

  removeToast: (id) => set((state) => ({
    toasts: state.toasts.filter(t => t.id !== id)
  })),

  markNotificationsRead: async () => {
    try {
      await apiClient.put('/notifications/read-all');
      set((state) => ({
        notifications: state.notifications.map(n => ({ ...n, read: true }))
      }));
    } catch (e) { console.error('Failed to mark notifications read', e); }
  },


  // --- ROOM ACTIONS ---
  fetchRooms: async () => {
    try {
      const res = await apiClient.get('/rooms');
      set({ rooms: res.data.length > 0 ? res.data : INITIAL_ROOMS });
    } catch (e) { console.error('Failed to fetch rooms', e); }
  },
  
  startMatchmaking: (goal) => {
    set({ isMatchmaking: true });
    get().addToast("Searching for a focus partner...", "info");
    socket.emit('join_matchmaking', { preference: 'study' });
    get().addToast("Looking for a study partner...", "info");
  },

  cancelMatchmaking: () => {
    set({ isMatchmaking: false });
    socket.emit('leave_matchmaking');
    get().addToast("Matchmaking cancelled.", "info");
  },

  createRoom: async (roomData) => {
    try {
      const res = await apiClient.post('/rooms', roomData);
      set((state) => ({
        rooms: [res.data, ...state.rooms],
        activeRoomId: res.data.id,
        petMood: 'active'
      }));
    } catch (e) { console.error('Failed to create room', e); }
  },

  joinRoom: async (roomId) => {
    try {
      await apiClient.post(`/rooms/${roomId}/join`);
      await get().fetchRooms();
      set({ activeRoomId: roomId, petMood: 'active' });
      socket.emit('join_room', roomId);
      get().addNotification(`Joined room!`);
    } catch (e) { 
      get().addNotification("Cannot join room. It might be full.", 'error');
    }
  },

  joinMatchmaking: async () => {
    try {
      const res = await apiClient.post('/rooms/matchmake');
      await get().fetchRooms();
      set({ activeRoomId: res.data.roomId, petMood: 'active' });
      socket.emit('join_room', res.data.roomId);
      get().addNotification(`Matchmaking found a room!`);
    } catch (e) {
      get().addNotification("No public rooms available right now. Creating one instead...", 'info');
      // Could fallback to creating a room here
    }
  },

  leaveRoom: async () => {
    const roomId = get().activeRoomId;
    if (!roomId) return;

    try {
      await apiClient.post(`/rooms/${roomId}/leave`);
      socket.emit('leave_room', roomId);
      await get().fetchRooms();
      set({
        activeRoomId: null,
        communicationState: { voiceActive: false, videoActive: false, muted: false },
        petMood: 'idle'
      });
    } catch (e) { console.error('Failed to leave room', e); }
  },

  sendRoomMessage: (roomId, text) => {
    // We emit to socket. The server will save it and broadcast back 'new_room_message'
    socket.emit('send_room_message', { roomId, text });
  },

  updateRoomTimer: (roomId, changes, emit = true) => {
    if (emit) {
      socket.emit('sync_timer', { roomId, ...changes });
    }
    
    set((state) => {
      // Simulated XP logic if timer ticks down
      if (changes.remaining && changes.remaining % 60 === 0 && changes.active) {
        // User earns 1 XP per minute (simulated by checking if it crossed a minute threshold)
        get().addStudyTime(1);
      }

      return {
        rooms: state.rooms.map(r => 
          r.id === roomId ? { ...r, timer: { ...r.timer, ...changes } } : r
        )
      };
    });
  },

  kickUser: (roomId, userId) => set((state) => ({
    rooms: state.rooms.map(r => 
      r.id === roomId ? { ...r, participants: r.participants.filter(p => p.id !== userId) } : r
    )
  })),

  // --- COMMUNICATION ACTIONS ---
  toggleVoice: () => set(state => ({
    communicationState: { ...state.communicationState, voiceActive: !state.communicationState.voiceActive }
  })),
  toggleVideo: () => set(state => ({
    communicationState: { ...state.communicationState, videoActive: !state.communicationState.videoActive }
  })),
  toggleMute: () => set(state => ({
    communicationState: { ...state.communicationState, muted: !state.communicationState.muted }
  })),

  // --- PROGRESS ACTIONS ---
  addStudyTime: (minutes) => set((state) => {
    const newTotal = state.studyTimeTotalMinutes + minutes;
    useGamificationStore.getState().updatePetGrowth(minutes * 5);
    
    // Check challenges
    const updatedChallenges = state.challenges.map(c => {
      if (!c.joined || c.completed) return c;
      if (c.type === 'minutes') {
        const newProgress = Math.min(c.progress + minutes, c.total);
        if (newProgress >= c.total) {
          get().completeChallenge(c.id);
        }
        return { ...c, progress: newProgress };
      }
      return c;
    });

    return {
      studyTimeTotalMinutes: newTotal,
      challenges: updatedChallenges,
      xp: state.xp + (minutes * 2) // 2 XP per minute
    };
  }),

  toggleJoinChallenge: async (challengeId) => {
    try {
      await apiClient.post(`/challenges/${challengeId}/join`);
      set((state) => ({
        challenges: state.challenges.map(c => 
          c.id === challengeId ? { ...c, joined: !c.joined } : c
        )
      }));
    } catch (e) { console.error('Failed to toggle challenge', e); }
  },

  completeChallenge: async (challengeId) => {
    try {
      const res = await apiClient.post(`/challenges/${challengeId}/complete`);
      set((state) => {
        const challenge = state.challenges.find(c => c.id === challengeId);
        if (challenge) {
          get().addReward(res.data.xpGained, res.data.coinsGained);
          get().addNotification(`Challenge Completed: ${challenge.title}!`, 'reward');
        }
        return {
          challenges: state.challenges.map(c => 
            c.id === challengeId ? { ...c, completed: true, progress: c.total } : c
          )
        };
      });
    } catch (e) { console.error('Failed to complete challenge', e); }
  },

  // --- FRIEND ACTIONS ---
  sendFriendRequest: async (userId) => {
    try {
      await apiClient.post('/social/friends/request', { receiverId: userId });
      get().addNotification('Friend request sent!', 'success');
    } catch (e) { console.error('Failed to send request', e); }
  },

  acceptFriendRequest: async (requestId) => {
    try {
      await apiClient.post(`/social/friends/requests/${requestId}/accept`);
      await get().fetchFriends();
      set((state) => ({
        friendRequests: state.friendRequests.filter(req => req.id !== requestId)
      }));
    } catch (e) { console.error('Failed to accept request', e); }
  },

  rejectFriendRequest: async (requestId) => {
    try {
      await apiClient.post(`/social/friends/requests/${requestId}/reject`);
      set((state) => ({
        friendRequests: state.friendRequests.filter(req => req.id !== requestId)
      }));
    } catch (e) { console.error('Failed to reject request', e); }
  },

  // --- PUBLIC CHAT ACTIONS ---
  sendPublicMessage: (channelId, text) => {
    socket.emit('send_channel_message', { channelId, text });
  },

  sendDirectMessage: (receiverId, text) => {
    socket.emit('send_dm', { receiverId, text });
  },

  // --- SOCIAL FEED (CONNECT) ACTIONS ---
  fetchPosts: async () => {
    try {
      const res = await apiClient.get('/posts');
      set({ posts: res.data.length > 0 ? res.data : INITIAL_POSTS });
    } catch (e) { console.error('Failed to fetch posts', e); }
  },

  addPost: async (content, imageUrl = null) => {
    try {
      const res = await apiClient.post('/posts', { content, imageUrl });
      set((state) => ({ posts: [res.data, ...state.posts] }));
      get().addToast("Post published!", "success");
    } catch (e) { console.error('Failed to add post', e); }
  },

  toggleLikePost: async (postId) => {
    try {
      const res = await apiClient.post(`/posts/${postId}/like`);
      set((state) => ({
        posts: state.posts.map(p => p.id === postId ? res.data : p)
      }));
    } catch (e) { console.error('Failed to like post', e); }
  },

  repostPost: (postId) => set((state) => ({
    // Ignoring full backend repost support for now to keep things simple
    posts: state.posts.map(p => {
      if (p.id === postId && !p.isRepostedByMe) {
        get().addToast("Reposted to your feed!", "success");
        return { 
          ...p, 
          isRepostedByMe: true, 
          reposts: p.reposts + 1 
        };
      }
      return p;
    })
  })),

  addCommentToPost: async (postId, text) => {
    try {
      const res = await apiClient.post(`/posts/${postId}/comments`, { text });
      set((state) => ({
        posts: state.posts.map(p => p.id === postId ? res.data : p)
      }));
    } catch (e) { console.error('Failed to add comment', e); }
  },

  // --- SOCKET LISTENERS ---
  initSocketListeners: () => {
    // Remove existing listeners to avoid duplicates
    socket.off('new_room_message');
    socket.off('new_channel_message');
    socket.off('new_direct_message');
    socket.off('match_found');
    socket.off('timer_sync');

    socket.on('new_room_message', (msg) => {
      set(state => {
        const rooms = [...state.rooms];
        const roomIdx = rooms.findIndex(r => r.id === msg.roomId);
        if (roomIdx > -1) {
          const isMe = msg.senderId === useAuthStore.getState().user?.id;
          const formattedMsg = {
            id: msg.id,
            text: msg.text,
            sender: msg.senderName || 'User',
            isMe: isMe,
            time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          rooms[roomIdx] = { ...rooms[roomIdx], messages: [...rooms[roomIdx].messages, formattedMsg] };
        }
        return { rooms };
      });
    });

    socket.on('new_channel_message', (msg) => {
      set(state => {
        const isMe = msg.senderId === useAuthStore.getState().user?.id;
        const formattedMsg = {
          id: msg.id,
          text: msg.text,
          sender: msg.senderName || 'User',
          isMe: isMe,
          time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        return {
          publicChannels: state.publicChannels.map(c => 
            c.id === msg.channelId ? { ...c, messages: [...c.messages, formattedMsg] } : c
          )
        };
      });
    });

    socket.on('new_direct_message', (msg) => {
      get().fetchDMs(); // Simplest way to sync DMs right now
    });

    socket.on('match_found', (data) => {
      set({ activeRoomId: data.roomId, petMood: 'active', isMatchmaking: false });
      socket.emit('join_room', data.roomId);
      get().addNotification(`Match found! Joining room...`, 'success');
    });

    socket.on('timer_sync', (data) => {
      // The admin emitted this, we update our local state without re-emitting
      get().updateRoomTimer(data.roomId, data, false);
    });
  }

    }),
    {
      name: 'growgress-community-store',
      storage: syncStorage,
    }
  )
);

export default useCommunityStore;
