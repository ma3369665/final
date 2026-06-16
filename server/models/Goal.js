import db from '../db/init.js';

export const Goal = {
  getAllForUser: (userId) => {
    const stmt = db.prepare('SELECT * FROM goals WHERE userId = ?');
    return stmt.all(userId);
  },

  create: (userId, data) => {
    const id = 'goal_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO goals (id, userId, label, type, progress, icon, color)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(id, userId, data.label, data.type || 'Weekly', data.progress || 0, data.icon || '🎯', data.color || '#3b82f6');
    return Goal.getById(id, userId);
  },

  getById: (id, userId) => {
    const stmt = db.prepare('SELECT * FROM goals WHERE id = ? AND userId = ?');
    return stmt.get(id, userId);
  },

  update: (id, userId, updates) => {
    const allowedFields = ['label', 'type', 'progress', 'icon', 'color'];
    const fieldsToUpdate = Object.keys(updates).filter(k => allowedFields.includes(k));
    
    if (fieldsToUpdate.length === 0) return Goal.getById(id, userId);

    const setClause = fieldsToUpdate.map(f => `${f} = @${f}`).join(', ');
    const stmt = db.prepare(`UPDATE goals SET ${setClause} WHERE id = @id AND userId = @userId`);
    
    stmt.run({ ...updates, id, userId });
    return Goal.getById(id, userId);
  },

  delete: (id, userId) => {
    const stmt = db.prepare('DELETE FROM goals WHERE id = ? AND userId = ?');
    stmt.run(id, userId);
  }
};
