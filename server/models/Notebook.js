import db from '../db/init.js';

export const Notebook = {
  getAllForUser: (userId) => {
    const stmt = db.prepare('SELECT * FROM notebooks WHERE userId = ? ORDER BY sortOrder ASC, createdAt DESC');
    const notebooks = stmt.all(userId);

    const tagStmt = db.prepare('SELECT * FROM notebook_tags WHERE notebookId = ?');
    for (let nb of notebooks) {
      nb.tags = tagStmt.all(nb.id);
      if (nb.blocks) nb.blocks = JSON.parse(nb.blocks);
    }
    return notebooks;
  },

  create: (userId, data) => {
    const id = 'notebook_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO notebooks (id, userId, label, icon, coverImage, folderName, htmlContent, blocks)
      VALUES (@id, @userId, @label, @icon, @coverImage, @folderName, @htmlContent, @blocks)
    `);

    stmt.run({
      id,
      userId,
      label: data.label || 'New Notebook',
      icon: data.icon || '📄',
      coverImage: data.coverImage || null,
      folderName: data.folderName || 'General',
      htmlContent: data.htmlContent || '',
      blocks: data.blocks ? JSON.stringify(data.blocks) : '[]'
    });

    if (data.tags && Array.isArray(data.tags)) {
      const tagStmt = db.prepare('INSERT INTO notebook_tags (id, notebookId, label, color) VALUES (?, ?, ?, ?)');
      for (let tag of data.tags) {
        tagStmt.run('tag_' + Date.now() + Math.random().toString(36).substr(2, 5), id, tag.label, tag.color || '#e2e8f0');
      }
    }

    return Notebook.getById(id, userId);
  },

  getById: (id, userId) => {
    const stmt = db.prepare('SELECT * FROM notebooks WHERE id = ? AND userId = ?');
    const nb = stmt.get(id, userId);
    if (!nb) return null;

    const tagStmt = db.prepare('SELECT * FROM notebook_tags WHERE notebookId = ?');
    nb.tags = tagStmt.all(id);
    if (nb.blocks) nb.blocks = JSON.parse(nb.blocks);
    
    return nb;
  },

  update: (id, userId, updates) => {
    const allowedFields = ['label', 'icon', 'coverImage', 'folderName', 'htmlContent', 'blocks', 'sortOrder'];
    const fieldsToUpdate = Object.keys(updates).filter(k => allowedFields.includes(k));

    if (fieldsToUpdate.length > 0) {
      const params = { ...updates, id, userId };
      if (params.blocks) params.blocks = JSON.stringify(params.blocks);

      const setClause = fieldsToUpdate.map(f => `${f} = @${f}`).join(', ');
      const stmt = db.prepare(`UPDATE notebooks SET ${setClause}, updatedAt = CURRENT_TIMESTAMP WHERE id = @id AND userId = @userId`);
      stmt.run(params);
    }

    // Handle tags update if provided
    if (updates.tags && Array.isArray(updates.tags)) {
      db.transaction(() => {
        db.prepare('DELETE FROM notebook_tags WHERE notebookId = ?').run(id);
        const tagStmt = db.prepare('INSERT INTO notebook_tags (id, notebookId, label, color) VALUES (?, ?, ?, ?)');
        for (let tag of updates.tags) {
          tagStmt.run('tag_' + Date.now() + Math.random().toString(36).substr(2, 5), id, tag.label, tag.color || '#e2e8f0');
        }
      })();
    }

    return Notebook.getById(id, userId);
  },

  delete: (id, userId) => {
    const stmt = db.prepare('DELETE FROM notebooks WHERE id = ? AND userId = ?');
    stmt.run(id, userId);
  }
};
