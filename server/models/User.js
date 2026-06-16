import db from '../db/init.js';

export const User = {
  create: (userData) => {
    const stmt = db.prepare(`
      INSERT INTO users (id, name, email, password, dateOfBirth, gender, mode, handle, profileImage, coverImage, createdAt, updatedAt)
      VALUES (@id, @name, @email, @password, @dateOfBirth, @gender, @mode, @handle, @profileImage, @coverImage, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `);
    stmt.run(userData);
    return userData;
  },

  findByEmail: (email) => {
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    return stmt.get(email);
  },

  findById: (id) => {
    const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
    return stmt.get(id);
  },

  updateProfile: (id, updates) => {
    // Generate SET clause dynamically
    const fields = Object.keys(updates);
    if (fields.length === 0) return;

    const setClause = fields.map(f => `${f} = @${f}`).join(', ');
    const stmt = db.prepare(`
      UPDATE users 
      SET ${setClause}, updatedAt = CURRENT_TIMESTAMP 
      WHERE id = @id
    `);
    
    stmt.run({ ...updates, id });
  },

  getAllDirectory: () => {
    const stmt = db.prepare(`
      SELECT id, name, handle, bio, location, hometown, work, education, gender, profileImage, coverImage, mode, createdAt
      FROM users
    `);
    return stmt.all();
  }
};
