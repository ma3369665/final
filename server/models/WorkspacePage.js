import db from '../db/init.js';

class WorkspacePage {
  static getAllForUser(userId) {
    const stmt = db.prepare('SELECT * FROM workspace_pages WHERE userId = ? ORDER BY id ASC');
    const rows = stmt.all(userId);
    return rows.map(r => ({ ...r, isPublic: r.isPublic === 1 }));
  }

  static create(id, userId, title, type, isPublic, content, databaseType) {
    const stmt = db.prepare(`
      INSERT INTO workspace_pages (id, userId, title, type, isPublic, content, databaseType)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(id, userId, title, type, isPublic ? 1 : 0, content || '', databaseType || null);
    return this.get(id);
  }

  static get(id) {
    const stmt = db.prepare('SELECT * FROM workspace_pages WHERE id = ?');
    const row = stmt.get(id);
    if (!row) return null;
    return { ...row, isPublic: row.isPublic === 1 };
  }

  static update(id, userId, updates) {
    const keys = Object.keys(updates);
    if (keys.length === 0) return this.get(id);

    const sets = keys.map(k => `${k} = ?`).join(', ');
    const values = keys.map(k => {
      if (k === 'isPublic') return updates[k] ? 1 : 0;
      return updates[k];
    });

    values.push(id, userId);

    const stmt = db.prepare(`
      UPDATE workspace_pages 
      SET ${sets}
      WHERE id = ? AND userId = ?
    `);
    
    const result = stmt.run(...values);
    if (result.changes === 0) return null;
    return this.get(id);
  }

  static delete(id, userId) {
    const stmt = db.prepare('DELETE FROM workspace_pages WHERE id = ? AND userId = ?');
    const result = stmt.run(id, userId);
    return result.changes > 0;
  }
}

export default WorkspacePage;
