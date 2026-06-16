import db from '../db/init.js';

export const Game = {
  recordPlay: (userId, gameId, score, coinsEarned) => {
    // A user can only earn coins up to 3 times a day.
    // Let's check how many times they played today
    const today = new Date().toISOString().split('T')[0];
    const checkStmt = db.prepare(`
      SELECT COUNT(*) as playCount 
      FROM game_sessions 
      WHERE userId = ? AND date(playedAt) = date(?)
    `);
    const result = checkStmt.get(userId, today);
    const playCount = result.playCount;

    let actualCoins = coinsEarned;
    if (playCount >= 3) {
      actualCoins = 0; // Exceeded daily coin limit for games
    }

    const id = 'game_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO game_sessions (id, userId, gameId, score, coinsEarned)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(id, userId, gameId, score, actualCoins);

    // If coins were earned, update user's economy
    if (actualCoins > 0) {
      db.prepare('UPDATE user_economy SET coins = coins + ? WHERE userId = ?').run(actualCoins, userId);
    }

    const userStmt = db.prepare('SELECT coins FROM user_economy WHERE userId = ?');
    const user = userStmt.get(userId);

    return { 
      sessionId: id, 
      coinsEarned: actualCoins, 
      playCountToday: playCount + 1,
      totalCoins: user.coins
    };
  }
};
