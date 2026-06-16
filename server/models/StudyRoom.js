import db from '../db/init.js';

export const StudyRoom = {
  getAll: () => {
    // Return all rooms, joining the number of active participants
    const stmt = db.prepare(`
      SELECT 
        r.*, 
        (SELECT COUNT(*) FROM room_participants p WHERE p.roomId = r.id) as currentUsers
      FROM study_rooms r
      ORDER BY r.createdAt DESC
    `);
    
    return stmt.all();
  },

  create: (adminId, data) => {
    const id = 'room_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO study_rooms (id, name, description, category, isPrivate, maxUsers, mode, voiceEnabled, videoEnabled, adminId)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id, 
      data.name, 
      data.description || '', 
      data.category || 'General', 
      data.isPrivate ? 1 : 0, 
      data.maxUsers || 10, 
      data.mode || 'Discussion', 
      data.voiceEnabled ? 1 : 0, 
      data.videoEnabled ? 1 : 0, 
      adminId
    );
    
    // Automatically add admin as participant
    db.prepare('INSERT INTO room_participants (roomId, userId, role) VALUES (?, ?, ?)').run(id, adminId, 'admin');
    
    return StudyRoom.getById(id);
  },

  getById: (id) => {
    const stmt = db.prepare(`
      SELECT 
        r.*, 
        (SELECT COUNT(*) FROM room_participants p WHERE p.roomId = r.id) as currentUsers
      FROM study_rooms r
      WHERE r.id = ?
    `);
    
    const room = stmt.get(id);
    if (!room) return null;
    
    // Convert boolean fields
    room.isPrivate = !!room.isPrivate;
    room.voiceEnabled = !!room.voiceEnabled;
    room.videoEnabled = !!room.videoEnabled;

    const participantStmt = db.prepare(`
      SELECT p.*, u.name, u.handle, u.avatar 
      FROM room_participants p
      JOIN users u ON p.userId = u.id
      WHERE p.roomId = ?
    `);
    room.participants = participantStmt.all(id);

    const messageStmt = db.prepare(`
      SELECT m.*, u.name as senderName, u.avatar as senderAvatar 
      FROM room_messages m
      JOIN users u ON m.senderId = u.id
      WHERE m.roomId = ?
      ORDER BY m.createdAt ASC
      LIMIT 100
    `);
    room.messages = messageStmt.all(id);

    return room;
  },

  join: (roomId, userId) => {
    const check = db.prepare('SELECT 1 FROM room_participants WHERE roomId = ? AND userId = ?').get(roomId, userId);
    if (!check) {
      db.prepare('INSERT INTO room_participants (roomId, userId) VALUES (?, ?)').run(roomId, userId);
    }
    return StudyRoom.getById(roomId);
  },

  leave: (roomId, userId) => {
    db.prepare('DELETE FROM room_participants WHERE roomId = ? AND userId = ?').run(roomId, userId);
    return StudyRoom.getById(roomId);
  },

  matchmake: (userId) => {
    // Find a public room with < maxUsers
    const stmt = db.prepare(`
      SELECT r.id 
      FROM study_rooms r
      LEFT JOIN room_participants p ON r.id = p.roomId
      WHERE r.isPrivate = 0
      GROUP BY r.id
      HAVING COUNT(p.userId) < r.maxUsers
      ORDER BY RANDOM()
      LIMIT 1
    `);
    const room = stmt.get();
    
    if (room) {
      return StudyRoom.join(room.id, userId);
    }
    return null;
  },

  addMessage: (roomId, senderId, text) => {
    const id = 'msg_' + Date.now();
    db.prepare('INSERT INTO room_messages (id, roomId, senderId, text) VALUES (?, ?, ?, ?)').run(id, roomId, senderId, text);
    
    // Fetch newly created message with sender info
    const stmt = db.prepare(`
      SELECT m.*, u.name as senderName, u.avatar as senderAvatar 
      FROM room_messages m
      JOIN users u ON m.senderId = u.id
      WHERE m.id = ?
    `);
    return stmt.get(id);
  }
};
