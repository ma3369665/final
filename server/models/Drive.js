import db from '../db/init.js';

export const Drive = {
  getAll: (userId) => {
    return db.prepare('SELECT * FROM drive_assets WHERE userId = ? ORDER BY date DESC').all(userId);
  },

  getById: (id, userId) => {
    return db.prepare('SELECT * FROM drive_assets WHERE id = ? AND userId = ?').get(id, userId);
  },

  create: (userId, data) => {
    const id = 'asset_' + Date.now();
    const date = new Date().toISOString().split('T')[0];
    
    db.prepare(`
      INSERT INTO drive_assets (id, userId, name, type, category, size, date, aiStatus, folderId, content, fileUrl)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, userId, data.name, data.type, data.category || 'Other', 
      data.size || '0 KB', date, data.aiStatus || 'processed', 
      data.folderId || null, data.content || '', data.fileUrl || ''
    );
    
    return Drive.getById(id, userId);
  },

  update: (id, userId, updates) => {
    const current = Drive.getById(id, userId);
    if (!current) return null;
    
    const newName = updates.name !== undefined ? updates.name : current.name;
    const newFolderId = updates.folderId !== undefined ? updates.folderId : current.folderId;
    
    db.prepare(`
      UPDATE drive_assets SET name = ?, folderId = ? WHERE id = ? AND userId = ?
    `).run(newName, newFolderId, id, userId);
    
    return Drive.getById(id, userId);
  },

  delete: (id, userId) => {
    db.prepare('DELETE FROM drive_assets WHERE id = ? AND userId = ?').run(id, userId);
    return true;
  }
};
