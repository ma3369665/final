import db from '../db/init.js';

export const Calendar = {
  getAllForUser: (userId) => {
    const stmt = db.prepare('SELECT * FROM calendar_events WHERE userId = ? ORDER BY date ASC, time ASC');
    return stmt.all(userId);
  },

  create: (userId, data) => {
    const id = 'evt_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO calendar_events (id, userId, title, date, time, type, description)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id, userId, data.title, data.date, data.time || null, 
      data.type || 'general', data.description || null
    );
    
    return Calendar.getById(id, userId);
  },

  getById: (id, userId) => {
    return db.prepare('SELECT * FROM calendar_events WHERE id = ? AND userId = ?').get(id, userId);
  },

  update: (id, userId, updates) => {
    const current = Calendar.getById(id, userId);
    if (!current) return null;
    
    const allowedFields = ['title', 'date', 'time', 'type', 'description'];
    const fieldsToUpdate = Object.keys(updates).filter(k => allowedFields.includes(k));

    if (fieldsToUpdate.length > 0) {
      const params = { ...updates, id, userId };
      const setClause = fieldsToUpdate.map(f => `${f} = @${f}`).join(', ');
      const stmt = db.prepare(`UPDATE calendar_events SET ${setClause} WHERE id = @id AND userId = @userId`);
      stmt.run(params);
    }

    return Calendar.getById(id, userId);
  },

  delete: (id, userId) => {
    db.prepare('DELETE FROM calendar_events WHERE id = ? AND userId = ?').run(id, userId);
    return true;
  }
};
