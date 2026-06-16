import db from '../db/init.js';
import { Economy } from './Economy.js';

export const Challenge = {
  getAll: (userId) => {
    // Return all challenges, left joined with user_challenges
    const stmt = db.prepare(`
      SELECT c.*, 
             COALESCE(uc.joined, 0) as joined, 
             COALESCE(uc.progress, 0) as progress, 
             COALESCE(uc.completed, 0) as completed
      FROM challenges c
      LEFT JOIN user_challenges uc ON c.id = uc.challengeId AND uc.userId = ?
    `);
    
    const challenges = stmt.all(userId);
    // Convert boolean fields
    for (let c of challenges) {
      c.joined = !!c.joined;
      c.completed = !!c.completed;
    }
    return challenges;
  },

  toggleJoin: (challengeId, userId) => {
    const exists = db.prepare('SELECT 1 FROM user_challenges WHERE challengeId = ? AND userId = ?').get(challengeId, userId);
    if (exists) {
      db.prepare('UPDATE user_challenges SET joined = NOT joined WHERE challengeId = ? AND userId = ?').run(challengeId, userId);
    } else {
      db.prepare('INSERT INTO user_challenges (userId, challengeId, joined) VALUES (?, ?, 1)').run(userId, challengeId);
    }
    return true;
  },

  complete: (challengeId, userId) => {
    let result = null;
    
    db.transaction(() => {
      const state = db.prepare(`
        SELECT c.*, uc.completed 
        FROM challenges c
        JOIN user_challenges uc ON c.id = uc.challengeId
        WHERE c.id = ? AND uc.userId = ?
      `).get(challengeId, userId);

      if (!state || state.completed) return; // already completed or not joined

      // Mark as completed
      db.prepare('UPDATE user_challenges SET completed = 1, progress = ? WHERE challengeId = ? AND userId = ?')
        .run(state.total, challengeId, userId);

      // Award XP and Coins
      if (state.xpReward > 0) Economy.addXp(userId, state.xpReward);
      if (state.coinsReward > 0) Economy.addCoins(userId, state.coinsReward);

      result = { xpGained: state.xpReward, coinsGained: state.coinsReward };
    })();

    return result;
  }
};
