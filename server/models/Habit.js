import db from '../db/init.js';

export const Habit = {
  getAllForUser: (userId) => {
    const stmt = db.prepare('SELECT * FROM habits WHERE userId = ?');
    const habits = stmt.all(userId);
    for(let h of habits) h.completed = !!h.completed;
    return habits;
  },

  create: (userId, data) => {
    const id = 'habit_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO habits (id, userId, name, color, bg)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    stmt.run(id, userId, data.name, data.color || '#3b82f6', data.bg || '#eff6ff');
    
    return Habit.getById(id, userId);
  },

  getById: (id, userId) => {
    const stmt = db.prepare('SELECT * FROM habits WHERE id = ? AND userId = ?');
    const habit = stmt.get(id, userId);
    if(habit) habit.completed = !!habit.completed;
    return habit;
  },

  update: (id, userId, updates) => {
    const allowedFields = ['name', 'streak', 'completed', 'lastCompletedDate', 'color', 'bg'];
    const fieldsToUpdate = Object.keys(updates).filter(k => allowedFields.includes(k));
    
    if (fieldsToUpdate.length === 0) return Habit.getById(id, userId);

    if (updates.completed !== undefined) {
      updates.completed = updates.completed ? 1 : 0;
    }

    const setClause = fieldsToUpdate.map(f => `${f} = @${f}`).join(', ');
    const stmt = db.prepare(`UPDATE habits SET ${setClause} WHERE id = @id AND userId = @userId`);
    
    stmt.run({ ...updates, id, userId });
    return Habit.getById(id, userId);
  },

  delete: (id, userId) => {
    const stmt = db.prepare('DELETE FROM habits WHERE id = ? AND userId = ?');
    stmt.run(id, userId);
  }
};
