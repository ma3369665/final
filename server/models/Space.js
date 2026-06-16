import db from '../db/init.js';

export const Space = {
  getAllForUser: (userId) => {
    // Get spaces where user is creator or member
    const stmt = db.prepare(`
      SELECT DISTINCT s.*, 
        (SELECT COUNT(*) FROM space_members m WHERE m.spaceId = s.id) as memberCount
      FROM spaces s
      LEFT JOIN space_members m ON m.spaceId = s.id
      WHERE s.creatorId = ? OR m.userId = ?
      ORDER BY s.createdAt DESC
    `);
    
    const spaces = stmt.all(userId, userId);

    const memberStmt = db.prepare(`
      SELECT m.*, u.name, u.avatar, u.handle 
      FROM space_members m
      JOIN users u ON m.userId = u.id
      WHERE m.spaceId = ?
    `);

    const assignStmt = db.prepare(`
      SELECT * FROM space_assignments WHERE spaceId = ?
    `);

    const subStmt = db.prepare(`
      SELECT * FROM space_submissions WHERE assignmentId = ?
    `);

    const announceStmt = db.prepare(`
      SELECT * FROM space_announcements WHERE spaceId = ? ORDER BY date DESC
    `);

    const resourceStmt = db.prepare(`
      SELECT * FROM space_resources WHERE spaceId = ?
    `);

    const chatStmt = db.prepare(`
      SELECT * FROM space_chat_messages WHERE spaceId = ? ORDER BY time ASC
    `);

    for (let space of spaces) {
      space.members = memberStmt.all(space.id);
      
      const assignments = assignStmt.all(space.id);
      for (let a of assignments) {
        a.submissions = subStmt.all(a.id);
      }
      space.assignments = assignments;

      space.announcements = announceStmt.all(space.id);
      space.resources = resourceStmt.all(space.id);
      space.chatMessages = chatStmt.all(space.id);
    }

    return spaces;
  },

  create: (creatorId, data) => {
    const id = 'space_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO spaces (id, name, creatorId, color)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(id, data.name, creatorId, data.color || '#3b82f6');
    
    // Auto join as admin/advisor
    db.prepare(`
      INSERT INTO space_members (id, spaceId, userId, role)
      VALUES (?, ?, ?, ?)
    `).run('mem_' + Date.now(), id, creatorId, 'advisor');

    return Space.getById(id, creatorId);
  },

  getById: (id, userId) => {
    const stmt = db.prepare(`
      SELECT s.*, 
        (SELECT COUNT(*) FROM space_members m WHERE m.spaceId = s.id) as memberCount
      FROM spaces s
      WHERE s.id = ?
    `);
    const space = stmt.get(id);
    if (!space) return null;

    const memberStmt = db.prepare(`
      SELECT m.*, u.name, u.avatar, u.handle 
      FROM space_members m
      JOIN users u ON m.userId = u.id
      WHERE m.spaceId = ?
    `);
    space.members = memberStmt.all(id);

    const assignStmt = db.prepare(`
      SELECT * FROM space_assignments WHERE spaceId = ?
    `);
    const subStmt = db.prepare(`
      SELECT * FROM space_submissions WHERE assignmentId = ?
    `);
    const assignments = assignStmt.all(id);
    for (let a of assignments) {
      a.submissions = subStmt.all(a.id);
    }
    space.assignments = assignments;

    space.announcements = db.prepare('SELECT * FROM space_announcements WHERE spaceId = ? ORDER BY date DESC').all(id);
    space.resources = db.prepare('SELECT * FROM space_resources WHERE spaceId = ?').all(id);
    space.chatMessages = db.prepare('SELECT * FROM space_chat_messages WHERE spaceId = ? ORDER BY time ASC').all(id);

    return space;
  },

  join: (spaceId, userId, role = 'student') => {
    const check = db.prepare('SELECT 1 FROM space_members WHERE spaceId = ? AND userId = ?').get(spaceId, userId);
    if (!check) {
      db.prepare(`
        INSERT INTO space_members (id, spaceId, userId, role)
        VALUES (?, ?, ?, ?)
      `).run('mem_' + Date.now(), spaceId, userId, role);
    }
    return Space.getById(spaceId, userId);
  },

  addAssignment: (spaceId, data) => {
    const id = 'assn_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO space_assignments (id, spaceId, title, deadline, priority, xp, type)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(id, spaceId, data.title, data.deadline || null, data.priority || 'Normal', data.xp || 100, data.type || 'quiz');
    
    // Add pending submissions for all students in the space
    const students = db.prepare("SELECT id FROM space_members WHERE spaceId = ? AND role = 'student'").all(spaceId);
    const insertSub = db.prepare(`
      INSERT INTO space_submissions (id, assignmentId, memberId, status)
      VALUES (?, ?, ?, 'pending')
    `);
    for (let s of students) {
      insertSub.run('sub_' + Date.now() + Math.random(), id, s.id);
    }
    
    return Space.getById(spaceId);
  },

  inviteMember: (spaceId, userId, role = 'student') => {
    const memId = 'mem_' + Date.now();
    db.prepare(`
      INSERT INTO space_members (id, spaceId, userId, role)
      VALUES (?, ?, ?, ?)
    `).run(memId, spaceId, userId, role);

    // If student, add them to all existing active assignments
    if (role === 'student') {
      const assignments = db.prepare("SELECT id FROM space_assignments WHERE spaceId = ? AND status != 'completed'").all(spaceId);
      const insertSub = db.prepare(`
        INSERT INTO space_submissions (id, assignmentId, memberId, status)
        VALUES (?, ?, ?, 'pending')
      `);
      for (let a of assignments) {
        insertSub.run('sub_' + Date.now() + Math.random(), a.id, memId);
      }
    }

    return Space.getById(spaceId);
  },

  removeMember: (spaceId, memberId) => {
    db.prepare('DELETE FROM space_members WHERE id = ? AND spaceId = ?').run(memberId, spaceId);
    return Space.getById(spaceId);
  },

  updatePermissions: (spaceId, memberId, permissions) => {
    // Merge JSON permissions
    const stmt = db.prepare('SELECT permissions FROM space_members WHERE id = ?');
    const existing = stmt.get(memberId);
    if (!existing) return null;
    
    const currPerms = existing.permissions ? JSON.parse(existing.permissions) : {};
    const newPerms = { ...currPerms, ...permissions };
    
    db.prepare('UPDATE space_members SET permissions = ? WHERE id = ? AND spaceId = ?').run(JSON.stringify(newPerms), memberId, spaceId);
    return Space.getById(spaceId);
  },

  giveXp: (spaceId, memberId, amount) => {
    db.prepare('UPDATE space_members SET xp = xp + ? WHERE id = ? AND spaceId = ?').run(amount, memberId, spaceId);
    return Space.getById(spaceId);
  },

  submitAssignment: (assignmentId, memberId, answer) => {
    db.prepare(`
      UPDATE space_submissions 
      SET status = 'submitted', answer = ? 
      WHERE assignmentId = ? AND memberId = ?
    `).run(answer, assignmentId, memberId);
    return true; // We usually fetch spaces after
  },

  gradeSubmission: (assignmentId, memberId, status, feedback) => {
    db.prepare(`
      UPDATE space_submissions 
      SET status = ?, feedback = ? 
      WHERE assignmentId = ? AND memberId = ?
    `).run(status, feedback, assignmentId, memberId);
    return true;
  },

  updateAssignmentStatus: (assignmentId, status) => {
    db.prepare('UPDATE space_assignments SET status = ? WHERE id = ?').run(status, assignmentId);
    return true;
  },

  addAnnouncement: (spaceId, author, text, type = 'text') => {
    const id = 'an_' + Date.now();
    db.prepare(`
      INSERT INTO space_announcements (id, spaceId, author, text, type)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, spaceId, author, text, type);
    return Space.getById(spaceId);
  },

  addResource: (spaceId, name, type, size, url = null) => {
    const id = 'r_' + Date.now();
    db.prepare(`
      INSERT INTO space_resources (id, spaceId, name, type, size, url)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, spaceId, name, type, size, url);
    return Space.getById(spaceId);
  },

  addChatMessage: (spaceId, sender, text, isAdvisor = false) => {
    const id = 'c_' + Date.now();
    db.prepare(`
      INSERT INTO space_chat_messages (id, spaceId, sender, text, isAdvisor)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, spaceId, sender, text, isAdvisor ? 1 : 0);
    return Space.getById(spaceId);
  }
};
