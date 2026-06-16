import db from '../db/init.js';

export const DM = {
  getThreads: (userId) => {
    // Get latest message per friend
    const stmt = db.prepare(`
      SELECT d1.*, 
             u.id as partnerId, u.name as partnerName, u.handle as partnerHandle, u.avatar as partnerAvatar
      FROM direct_messages d1
      JOIN (
        SELECT MAX(createdAt) as max_time,
               CASE WHEN senderId = ? THEN receiverId ELSE senderId END as partner
        FROM direct_messages
        WHERE senderId = ? OR receiverId = ?
        GROUP BY partner
      ) d2 ON d1.createdAt = d2.max_time AND (d1.senderId = d2.partner OR d1.receiverId = d2.partner)
      JOIN users u ON u.id = d2.partner
      ORDER BY d1.createdAt DESC
    `);
    
    return stmt.all(userId, userId, userId);
  },

  getMessages: (userId, partnerId) => {
    const stmt = db.prepare(`
      SELECT d.*, u.name as senderName, u.avatar as senderAvatar
      FROM direct_messages d
      JOIN users u ON d.senderId = u.id
      WHERE (d.senderId = ? AND d.receiverId = ?) OR (d.senderId = ? AND d.receiverId = ?)
      ORDER BY d.createdAt ASC
    `);
    
    return stmt.all(userId, partnerId, partnerId, userId);
  },

  sendMessage: (senderId, receiverId, text) => {
    const id = 'dm_' + Date.now();
    db.prepare('INSERT INTO direct_messages (id, senderId, receiverId, text) VALUES (?, ?, ?, ?)')
      .run(id, senderId, receiverId, text);
    
    return DM.getMessage(id);
  },
  
  getMessage: (id) => {
    return db.prepare('SELECT * FROM direct_messages WHERE id = ?').get(id);
  }
};
