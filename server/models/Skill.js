import db from '../db/init.js';

class Skill {
  static getAllForUser(userId) {
    const stmt = db.prepare('SELECT * FROM skills WHERE userId = ? ORDER BY pct DESC');
    return stmt.all(userId);
  }

  static create(id, userId, name) {
    const stmt = db.prepare(`
      INSERT INTO skills (id, userId, name, pct, tasksCompleted, lastTouched)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const now = new Date().toISOString();
    stmt.run(id, userId, name, 0, 0, now);
    return this.get(id);
  }

  static get(id) {
    const stmt = db.prepare('SELECT * FROM skills WHERE id = ?');
    return stmt.get(id);
  }

  static update(id, userId, pct, tasksCompleted) {
    const stmt = db.prepare(`
      UPDATE skills 
      SET pct = ?, tasksCompleted = ?, lastTouched = ?
      WHERE id = ? AND userId = ?
    `);
    const now = new Date().toISOString();
    const result = stmt.run(pct, tasksCompleted, now, id, userId);
    if (result.changes === 0) return null;
    return this.get(id);
  }

  static delete(id, userId) {
    const stmt = db.prepare('DELETE FROM skills WHERE id = ? AND userId = ?');
    const result = stmt.run(id, userId);
    return result.changes > 0;
  }
}

export default Skill;
