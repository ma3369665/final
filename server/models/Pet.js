import db from '../db/init.js';

export const Pet = {
  getForUser: (userId) => {
    const stmt = db.prepare('SELECT * FROM pets WHERE userId = ?');
    const pet = stmt.get(userId);
    if (pet && pet.milestonesHit) pet.milestonesHit = JSON.parse(pet.milestonesHit);
    if (pet && pet.emotions) pet.emotions = JSON.parse(pet.emotions);
    return pet;
  },

  updateStats: (userId, updates) => {
    const fields = Object.keys(updates);
    if (fields.length === 0) return;

    // Handle JSON stringification for specific fields if needed
    const params = { ...updates, userId };
    if (params.milestonesHit) params.milestonesHit = JSON.stringify(params.milestonesHit);
    if (params.emotions) params.emotions = JSON.stringify(params.emotions);

    const setClause = fields.map(f => `${f} = @${f}`).join(', ');
    const stmt = db.prepare(`
      UPDATE pets 
      SET ${setClause}
      WHERE userId = @userId
    `);
    
    stmt.run(params);
    return Pet.getForUser(userId);
  },

  interact: (userId, growthDelta, hapDelta, engDelta = 0, fulDelta = 0, restDelta = 0) => {
    const stmt = db.prepare(`
      UPDATE pets 
      SET 
        growth = growth + ?,
        hap = MIN(100, MAX(0, hap + ?)),
        eng = MIN(100, MAX(0, eng + ?)),
        ful = MIN(100, MAX(0, ful + ?)),
        rest = MIN(100, MAX(0, rest + ?)),
        lastInteraction = CURRENT_TIMESTAMP,
        totalInteractions = totalInteractions + 1
      WHERE userId = ?
    `);
    stmt.run(growthDelta, hapDelta, engDelta, fulDelta, restDelta, userId);
    return Pet.getForUser(userId);
  }
};
