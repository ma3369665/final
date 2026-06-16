import db from '../db/init.js';

export const Economy = {
  getForUser: (userId) => {
    const stmt = db.prepare('SELECT * FROM user_economy WHERE userId = ?');
    return stmt.get(userId);
  },

  addXp: (userId, amount) => {
    const stmt = db.prepare(`
      UPDATE user_economy 
      SET xp = xp + ? 
      WHERE userId = ?
    `);
    stmt.run(amount, userId);
    return Economy.getForUser(userId);
  },

  addCoins: (userId, amount) => {
    const stmt = db.prepare(`
      UPDATE user_economy 
      SET coins = coins + ? 
      WHERE userId = ?
    `);
    stmt.run(amount, userId);
    return Economy.getForUser(userId);
  },
  
  removeCoins: (userId, amount) => {
    // Make sure they don't go below 0 (optional, but good practice)
    const stmt = db.prepare(`
      UPDATE user_economy 
      SET coins = MAX(0, coins - ?) 
      WHERE userId = ?
    `);
    stmt.run(amount, userId);
    return Economy.getForUser(userId);
  }
};
