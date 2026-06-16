import db from '../db/init.js';

export const Leaderboard = {
  getTopUsers: (limit = 10) => {
    const stmt = db.prepare(`
      SELECT u.id, u.name, u.handle, u.avatar, e.xp
      FROM users u
      JOIN user_economy e ON u.id = e.userId
      ORDER BY e.xp DESC
      LIMIT ?
    `);
    
    const users = stmt.all(limit);
    
    // Add rank and derive level
    return users.map((user, index) => ({
      ...user,
      level: Math.floor((user.xp || 0) / 1000) + 1,
      rank: index + 1
    }));
  }
};
