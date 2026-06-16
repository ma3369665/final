import db from '../db/init.js';

export const Friend = {
  getFriends: (userId) => {
    // Both pending and accepted
    const stmt = db.prepare(`
      SELECT f.status, f.createdAt, u.id, u.name, u.handle, u.avatar
      FROM friends f
      JOIN users u ON (f.friendId = u.id AND f.userId = ?) OR (f.userId = u.id AND f.friendId = ?)
      WHERE f.status = 'accepted'
    `);
    
    const pendingStmt = db.prepare(`
      SELECT f.status, f.createdAt, u.id, u.name, u.handle, u.avatar
      FROM friends f
      JOIN users u ON f.userId = u.id
      WHERE f.friendId = ? AND f.status = 'pending'
    `);

    return {
      friends: stmt.all(userId, userId),
      requests: pendingStmt.all(userId)
    };
  },

  sendRequest: (userId, friendId) => {
    if (userId === friendId) throw new Error('Cannot friend yourself');
    
    const exists = db.prepare(`
      SELECT 1 FROM friends 
      WHERE (userId = ? AND friendId = ?) OR (userId = ? AND friendId = ?)
    `).get(userId, friendId, friendId, userId);
    
    if (exists) throw new Error('Friend request already exists or already friends');

    db.prepare('INSERT INTO friends (userId, friendId, status) VALUES (?, ?, ?)')
      .run(userId, friendId, 'pending');
      
    return true;
  },

  acceptRequest: (userId, friendId) => {
    // userId is the receiver, friendId is the sender
    const info = db.prepare('UPDATE friends SET status = ? WHERE userId = ? AND friendId = ?')
      .run('accepted', friendId, userId);
      
    if (info.changes === 0) throw new Error('Request not found');
    return true;
  },

  rejectRequest: (userId, friendId) => {
    db.prepare('DELETE FROM friends WHERE userId = ? AND friendId = ?')
      .run(friendId, userId);
    return true;
  },

  unfriend: (userId, friendId) => {
    db.prepare(`
      DELETE FROM friends 
      WHERE (userId = ? AND friendId = ?) OR (userId = ? AND friendId = ?)
    `).run(userId, friendId, friendId, userId);
    return true;
  }
};
