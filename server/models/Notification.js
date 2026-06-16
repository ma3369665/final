import db from '../db/init.js';

export const Notification = {
  getAllForUser: (userId) => {
    const stmt = db.prepare('SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC LIMIT 50');
    return stmt.all(userId);
  },

  create: (userId, text, type = 'info') => {
    const id = 'notif_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO notifications (id, userId, text, type)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(id, userId, text, type);
    return Notification.getById(id, userId);
  },

  getById: (id, userId) => {
    const stmt = db.prepare('SELECT * FROM notifications WHERE id = ? AND userId = ?');
    const notif = stmt.get(id, userId);
    return notif ? { ...notif, read: !!notif.read } : null;
  },

  markAllRead: (userId) => {
    const stmt = db.prepare('UPDATE notifications SET read = 1 WHERE userId = ? AND read = 0');
    stmt.run(userId);
  }
};
