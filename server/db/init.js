import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveDbPath() {
  const configured = process.env.DATABASE_URL || process.env.SQLITE_PATH;
  if (!configured) {
    return path.join(__dirname, 'growgress.db');
  }
  if (configured.startsWith('file:')) {
    return configured.replace(/^file:\/\//, '').replace(/^file:/, '');
  }
  return configured;
}

const db = new Database(resolveDbPath());

// Add PRAGMAs for performance and foreign key support
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL'); // Faster writes under WAL mode
db.pragma('cache_size = -64000'); // 64MB cache size
db.pragma('foreign_keys = ON');

function initDb() {
  db.exec(`
    -- Users Table
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      dateOfBirth TEXT,
      gender TEXT,
      mode TEXT,
      avatar TEXT,
      handle TEXT UNIQUE,
      bio TEXT,
      location TEXT,
      hometown TEXT,
      work TEXT,
      education TEXT,
      website TEXT,
      profileImage TEXT,
      coverImage TEXT,
      contactInfo TEXT, -- JSON
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Pet Table
    CREATE TABLE IF NOT EXISTS pets (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      petId TEXT NOT NULL,
      petName TEXT NOT NULL,
      hap INTEGER DEFAULT 70,
      eng INTEGER DEFAULT 55,
      ful INTEGER DEFAULT 40,
      rest INTEGER DEFAULT 65,
      growth INTEGER DEFAULT 0,
      mood TEXT DEFAULT 'happy',
      moodOverrideUntil DATETIME,
      lastInteraction DATETIME,
      lastXPGain DATETIME,
      lastDecay DATETIME,
      lastPlayTime DATETIME,
      lastPetTime DATETIME,
      lastNapTime DATETIME,
      lastToyTime DATETIME,
      lastGroomTime DATETIME,
      emotions TEXT, -- JSON
      totalInteractions INTEGER DEFAULT 0,
      totalFocusMinutes INTEGER DEFAULT 0,
      milestonesHit TEXT, -- JSON array
      lastSessionDate TEXT,
      consecutiveDays INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- User Economy Table
    CREATE TABLE IF NOT EXISTS user_economy (
      userId TEXT PRIMARY KEY,
      coins INTEGER DEFAULT 3500,
      xp INTEGER DEFAULT 450,
      streak INTEGER DEFAULT 12,
      productivityScore INTEGER DEFAULT 87,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Store Products (Seed Data)
    CREATE TABLE IF NOT EXISTS store_products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      cat TEXT NOT NULL,
      price INTEGER NOT NULL,
      description TEXT,
      imageUrl TEXT,
      rarity TEXT,
      effects TEXT -- JSON
    );

    -- Inventory Items
    CREATE TABLE IF NOT EXISTS inventory_items (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      productId TEXT NOT NULL,
      qty INTEGER DEFAULT 1,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (productId) REFERENCES store_products (id) ON DELETE CASCADE
    );

    -- Equipped Accessories
    CREATE TABLE IF NOT EXISTS equipped_accessories (
      userId TEXT NOT NULL,
      slot TEXT NOT NULL,
      productId TEXT NOT NULL,
      PRIMARY KEY (userId, slot),
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (productId) REFERENCES store_products (id) ON DELETE CASCADE
    );

    -- Tasks
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      priority TEXT,
      status TEXT DEFAULT 'todo',
      completed BOOLEAN DEFAULT 0,
      xp INTEGER DEFAULT 20,
      dueDate DATETIME,
      sortOrder INTEGER,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Task Subtasks
    CREATE TABLE IF NOT EXISTS task_subtasks (
      id TEXT PRIMARY KEY,
      taskId TEXT NOT NULL,
      title TEXT NOT NULL,
      completed BOOLEAN DEFAULT 0,
      FOREIGN KEY (taskId) REFERENCES tasks (id) ON DELETE CASCADE
    );

    -- Habits
    CREATE TABLE IF NOT EXISTS habits (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      name TEXT NOT NULL,
      streak INTEGER DEFAULT 0,
      completed BOOLEAN DEFAULT 0,
      color TEXT,
      bg TEXT,
      lastCompletedDate TEXT,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Goals
    CREATE TABLE IF NOT EXISTS goals (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      label TEXT NOT NULL,
      type TEXT NOT NULL,
      progress INTEGER DEFAULT 0,
      icon TEXT,
      color TEXT,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Calendar Events
    CREATE TABLE IF NOT EXISTS calendar_events (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT,
      type TEXT,
      description TEXT,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Focus Sessions
    CREATE TABLE IF NOT EXISTS focus_sessions (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      type TEXT NOT NULL,
      duration INTEGER NOT NULL,
      completedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Notebooks
    CREATE TABLE IF NOT EXISTS notebooks (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      label TEXT NOT NULL,
      icon TEXT,
      coverImage TEXT,
      folderName TEXT,
      htmlContent TEXT,
      blocks TEXT, -- JSON
      sortOrder INTEGER,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Notebook Tags
    CREATE TABLE IF NOT EXISTS notebook_tags (
      id TEXT PRIMARY KEY,
      notebookId TEXT NOT NULL,
      label TEXT NOT NULL,
      color TEXT,
      FOREIGN KEY (notebookId) REFERENCES notebooks (id) ON DELETE CASCADE
    );

    -- Flashcard Decks
    CREATE TABLE IF NOT EXISTS flashcard_decks (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      name TEXT NOT NULL,
      sourceNotebook TEXT,
      easyStats INTEGER DEFAULT 0,
      goodStats INTEGER DEFAULT 0,
      hardStats INTEGER DEFAULT 0,
      lastStudied DATETIME,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Flashcards
    CREATE TABLE IF NOT EXISTS flashcards (
      id TEXT PRIMARY KEY,
      deckId TEXT NOT NULL,
      q TEXT NOT NULL,
      a TEXT NOT NULL,
      FOREIGN KEY (deckId) REFERENCES flashcard_decks (id) ON DELETE CASCADE
    );

    -- Drive Assets
    CREATE TABLE IF NOT EXISTS drive_assets (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      size TEXT,
      date TEXT,
      aiStatus TEXT,
      folderId TEXT,
      content TEXT,
      fileUrl TEXT,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (folderId) REFERENCES drive_assets (id) ON DELETE CASCADE
    );

    -- Posts
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      authorId TEXT NOT NULL,
      content TEXT,
      imageUrl TEXT,
      likes INTEGER DEFAULT 0,
      reposts INTEGER DEFAULT 0,
      views INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (authorId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Post Comments
    CREATE TABLE IF NOT EXISTS post_comments (
      id TEXT PRIMARY KEY,
      postId TEXT NOT NULL,
      authorId TEXT NOT NULL,
      text TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (postId) REFERENCES posts (id) ON DELETE CASCADE,
      FOREIGN KEY (authorId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Post Likes
    CREATE TABLE IF NOT EXISTS post_likes (
      userId TEXT NOT NULL,
      postId TEXT NOT NULL,
      PRIMARY KEY (userId, postId),
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (postId) REFERENCES posts (id) ON DELETE CASCADE
    );

    -- Study Rooms
    CREATE TABLE IF NOT EXISTS study_rooms (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      category TEXT,
      isPrivate BOOLEAN DEFAULT 0,
      maxUsers INTEGER DEFAULT 10,
      mode TEXT DEFAULT 'Discussion',
      voiceEnabled BOOLEAN DEFAULT 0,
      videoEnabled BOOLEAN DEFAULT 0,
      adminId TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (adminId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Room Participants
    CREATE TABLE IF NOT EXISTS room_participants (
      roomId TEXT NOT NULL,
      userId TEXT NOT NULL,
      role TEXT DEFAULT 'member',
      joinedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (roomId, userId),
      FOREIGN KEY (roomId) REFERENCES study_rooms (id) ON DELETE CASCADE,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Room Messages
    CREATE TABLE IF NOT EXISTS room_messages (
      id TEXT PRIMARY KEY,
      roomId TEXT NOT NULL,
      senderId TEXT NOT NULL,
      text TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (roomId) REFERENCES study_rooms (id) ON DELETE CASCADE,
      FOREIGN KEY (senderId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Growth Hub Spaces
    CREATE TABLE IF NOT EXISTS spaces (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      creatorId TEXT NOT NULL,
      color TEXT,
      xpRewardPool INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (creatorId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Space Members
    CREATE TABLE IF NOT EXISTS space_members (
      id TEXT PRIMARY KEY,
      spaceId TEXT NOT NULL,
      userId TEXT NOT NULL,
      role TEXT DEFAULT 'student',
      xp INTEGER DEFAULT 0,
      completionRate INTEGER DEFAULT 0,
      permissions TEXT, -- JSON
      FOREIGN KEY (spaceId) REFERENCES spaces (id) ON DELETE CASCADE,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
    );

    -- Space Assignments
    CREATE TABLE IF NOT EXISTS space_assignments (
      id TEXT PRIMARY KEY,
      spaceId TEXT NOT NULL,
      title TEXT NOT NULL,
      deadline DATETIME,
      priority TEXT,
      xp INTEGER DEFAULT 0,
      status TEXT DEFAULT 'active',
      type TEXT,
      FOREIGN KEY (spaceId) REFERENCES spaces (id) ON DELETE CASCADE
    );

    -- Space Submissions
    CREATE TABLE IF NOT EXISTS space_submissions (
      id TEXT PRIMARY KEY,
      assignmentId TEXT NOT NULL,
      memberId TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      answer TEXT,
      feedback TEXT,
      FOREIGN KEY (assignmentId) REFERENCES space_assignments (id) ON DELETE CASCADE,
      FOREIGN KEY (memberId) REFERENCES space_members (id) ON DELETE CASCADE
    );

    -- Space Announcements
    CREATE TABLE IF NOT EXISTS space_announcements (
      id TEXT PRIMARY KEY,
      spaceId TEXT NOT NULL,
      author TEXT NOT NULL,
      text TEXT NOT NULL,
      type TEXT DEFAULT 'text',
      date DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (spaceId) REFERENCES spaces (id) ON DELETE CASCADE
    );

    -- Space Resources
    CREATE TABLE IF NOT EXISTS space_resources (
      id TEXT PRIMARY KEY,
      spaceId TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      size TEXT,
      url TEXT,
      FOREIGN KEY (spaceId) REFERENCES spaces (id) ON DELETE CASCADE
    );

    -- Space Chat Messages
    CREATE TABLE IF NOT EXISTS space_chat_messages (
      id TEXT PRIMARY KEY,
      spaceId TEXT NOT NULL,
      sender TEXT NOT NULL,
      text TEXT NOT NULL,
      isAdvisor BOOLEAN DEFAULT 0,
      time DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (spaceId) REFERENCES spaces (id) ON DELETE CASCADE
    );
      -- Challenges
      CREATE TABLE IF NOT EXISTS challenges (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        total INTEGER NOT NULL,
        type TEXT NOT NULL,
        xpReward INTEGER DEFAULT 0,
        coinsReward INTEGER DEFAULT 0,
        color TEXT
      );

      -- User Challenges
      CREATE TABLE IF NOT EXISTS user_challenges (
        userId TEXT NOT NULL,
        challengeId TEXT NOT NULL,
        joined BOOLEAN DEFAULT 0,
        progress INTEGER DEFAULT 0,
        completed BOOLEAN DEFAULT 0,
        PRIMARY KEY (userId, challengeId),
        FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (challengeId) REFERENCES challenges (id) ON DELETE CASCADE
      );

      -- Friends
      CREATE TABLE IF NOT EXISTS friends (
        userId TEXT NOT NULL,
        friendId TEXT NOT NULL,
        status TEXT DEFAULT 'pending', -- 'pending', 'accepted'
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (userId, friendId),
        FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (friendId) REFERENCES users (id) ON DELETE CASCADE
      );

      -- Direct Messages
      CREATE TABLE IF NOT EXISTS direct_messages (
        id TEXT PRIMARY KEY,
        senderId TEXT NOT NULL,
        receiverId TEXT NOT NULL,
        text TEXT NOT NULL,
        isRead BOOLEAN DEFAULT 0,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (senderId) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (receiverId) REFERENCES users (id) ON DELETE CASCADE
      );
      -- Public Channels
      CREATE TABLE IF NOT EXISTS channels (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT DEFAULT 'public',
        description TEXT
      );

      -- Channel Messages
      CREATE TABLE IF NOT EXISTS channel_messages (
        id TEXT PRIMARY KEY,
        channelId TEXT NOT NULL,
        senderId TEXT NOT NULL,
        text TEXT NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (channelId) REFERENCES channels (id) ON DELETE CASCADE,
        FOREIGN KEY (senderId) REFERENCES users (id) ON DELETE CASCADE
      );

      -- Notifications
      CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        text TEXT NOT NULL,
        type TEXT DEFAULT 'info',
        read BOOLEAN DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
      );

      -- Game Sessions (Arcade)
      CREATE TABLE IF NOT EXISTS game_sessions (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        gameId TEXT NOT NULL,
        score INTEGER DEFAULT 0,
        coinsEarned INTEGER DEFAULT 0,
        playedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
      );

      -- Skills
      CREATE TABLE IF NOT EXISTS skills (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        name TEXT NOT NULL,
        pct INTEGER DEFAULT 0,
        tasksCompleted INTEGER DEFAULT 0,
        lastTouched DATETIME,
        FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
      );

      -- Workspace Pages
      CREATE TABLE IF NOT EXISTS workspace_pages (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        title TEXT NOT NULL,
        type TEXT NOT NULL,
        isPublic BOOLEAN DEFAULT 0,
        content TEXT,
        databaseType TEXT,
        FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
      );

      -- AI Conversations
      CREATE TABLE IF NOT EXISTS ai_conversations (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        agentId TEXT NOT NULL,
        title TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
      );

      -- AI Messages
      CREATE TABLE IF NOT EXISTS ai_messages (
        id TEXT PRIMARY KEY,
        conversationId TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        tokensUsed INTEGER DEFAULT 0,
        model TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (conversationId) REFERENCES ai_conversations (id) ON DELETE CASCADE
      );

      -- AI Usage Tracking
      CREATE TABLE IF NOT EXISTS ai_usage (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        agentId TEXT NOT NULL,
        model TEXT NOT NULL,
        promptTokens INTEGER DEFAULT 0,
        completionTokens INTEGER DEFAULT 0,
        totalTokens INTEGER DEFAULT 0,
        latencyMs INTEGER,
        cached BOOLEAN DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
      );

      INSERT OR IGNORE INTO channels (id, name, type, description) VALUES 
        ('c1', 'general', 'public', 'General chat'),
        ('c2', 'study-tips', 'public', 'Share your study tips'),
        ('c3', 'Math Study Group', 'group', 'Math enthusiasts');

      -- Indexes for performance optimization
      CREATE INDEX IF NOT EXISTS idx_pets_userId ON pets(userId);
      CREATE INDEX IF NOT EXISTS idx_tasks_userId ON tasks(userId);
      CREATE INDEX IF NOT EXISTS idx_task_subtasks_taskId ON task_subtasks(taskId);
      CREATE INDEX IF NOT EXISTS idx_habits_userId ON habits(userId);
      CREATE INDEX IF NOT EXISTS idx_goals_userId ON goals(userId);
      CREATE INDEX IF NOT EXISTS idx_focus_sessions_userId ON focus_sessions(userId);
      CREATE INDEX IF NOT EXISTS idx_flashcard_decks_userId ON flashcard_decks(userId);
      CREATE INDEX IF NOT EXISTS idx_flashcards_deckId ON flashcards(deckId);
      CREATE INDEX IF NOT EXISTS idx_posts_authorId ON posts(authorId);
      CREATE INDEX IF NOT EXISTS idx_post_comments_postId ON post_comments(postId);
      CREATE INDEX IF NOT EXISTS idx_channel_messages_channelId ON channel_messages(channelId);
      CREATE INDEX IF NOT EXISTS idx_direct_messages_sender_receiver ON direct_messages(senderId, receiverId);
      CREATE INDEX IF NOT EXISTS idx_ai_conversations_userId ON ai_conversations(userId);
      CREATE INDEX IF NOT EXISTS idx_ai_messages_conversationId ON ai_messages(conversationId);
      CREATE INDEX IF NOT EXISTS idx_ai_usage_userId ON ai_usage(userId);
  `);

  console.log('Database initialized successfully with schema.');
}

initDb();

export default db;
