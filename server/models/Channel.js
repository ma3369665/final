import db from '../db/init.js';

export const Channel = {
  getAll: () => {
    const stmt = db.prepare(`
      SELECT c.*,
             (SELECT json_group_array(
               json_object(
                 'id', m.id,
                 'text', m.text,
                 'sender', u.name,
                 'senderId', u.id,
                 'time', m.createdAt
               )
             ) FROM (SELECT * FROM channel_messages WHERE channelId = c.id ORDER BY createdAt ASC) m
             JOIN users u ON m.senderId = u.id
             ) as messages
      FROM channels c
    `);
    
    return stmt.all().map(c => ({
      ...c,
      messages: JSON.parse(c.messages || '[]')
    }));
  },

  sendMessage: (channelId, senderId, text) => {
    const id = 'cmsg_' + Date.now();
    db.prepare('INSERT INTO channel_messages (id, channelId, senderId, text) VALUES (?, ?, ?, ?)')
      .run(id, channelId, senderId, text);
      
    return true;
  }
};
