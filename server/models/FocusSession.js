import db from '../db/init.js';

export const FocusSession = {
  getAllForUser: (userId) => {
    const stmt = db.prepare('SELECT * FROM focus_sessions WHERE userId = ? ORDER BY completedAt DESC LIMIT 50');
    return stmt.all(userId);
  },

  create: (userId, data) => {
    const id = 'focus_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO focus_sessions (id, userId, duration, type)
      VALUES (?, ?, ?, ?)
    `);
    
    stmt.run(id, userId, data.duration, data.type || 'work');
    
    const getStmt = db.prepare('SELECT * FROM focus_sessions WHERE id = ?');
    return getStmt.get(id);
  }
};
