import db from '../db/init.js';

export const Task = {
  getAllForUser: (userId) => {
    const stmt = db.prepare('SELECT * FROM tasks WHERE userId = ? ORDER BY sortOrder ASC, createdAt DESC');
    const tasks = stmt.all(userId);
    
    const subtaskStmt = db.prepare('SELECT * FROM task_subtasks WHERE taskId = ?');
    for (let task of tasks) {
      task.subtasks = subtaskStmt.all(task.id);
      task.completed = !!task.completed; // SQLite stores booleans as 1/0
    }
    return tasks;
  },

  create: (userId, taskData) => {
    const id = 'task_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO tasks (id, userId, title, description, priority, dueDate, xp)
      VALUES (@id, @userId, @title, @description, @priority, @dueDate, @xp)
    `);
    
    stmt.run({
      id,
      userId,
      title: taskData.title,
      description: taskData.description || '',
      priority: taskData.priority || 'Medium',
      dueDate: taskData.dueDate || null,
      xp: taskData.xp || 20
    });

    return Task.getById(id, userId);
  },

  getById: (id, userId) => {
    const stmt = db.prepare('SELECT * FROM tasks WHERE id = ? AND userId = ?');
    const task = stmt.get(id, userId);
    if (!task) return null;

    const subtaskStmt = db.prepare('SELECT * FROM task_subtasks WHERE taskId = ?');
    task.subtasks = subtaskStmt.all(id);
    task.completed = !!task.completed;
    return task;
  },

  update: (id, userId, updates) => {
    const allowedFields = ['title', 'description', 'priority', 'status', 'completed', 'dueDate', 'sortOrder'];
    const fieldsToUpdate = Object.keys(updates).filter(k => allowedFields.includes(k));
    
    if (fieldsToUpdate.length === 0) return Task.getById(id, userId);

    // Convert booleans to 1/0
    if (updates.completed !== undefined) {
      updates.completed = updates.completed ? 1 : 0;
    }

    const setClause = fieldsToUpdate.map(f => `${f} = @${f}`).join(', ');
    const stmt = db.prepare(`UPDATE tasks SET ${setClause} WHERE id = @id AND userId = @userId`);
    
    stmt.run({ ...updates, id, userId });
    return Task.getById(id, userId);
  },

  delete: (id, userId) => {
    const stmt = db.prepare('DELETE FROM tasks WHERE id = ? AND userId = ?');
    stmt.run(id, userId);
  },

  // Subtasks
  addSubtask: (taskId, userId, title) => {
    // Ensure task belongs to user
    const task = Task.getById(taskId, userId);
    if (!task) throw new Error('Task not found');

    const id = 'sub_' + Date.now();
    const stmt = db.prepare('INSERT INTO task_subtasks (id, taskId, title) VALUES (?, ?, ?)');
    stmt.run(id, taskId, title);
    
    return Task.getById(taskId, userId);
  },

  updateSubtask: (taskId, subtaskId, userId, updates) => {
    const task = Task.getById(taskId, userId);
    if (!task) throw new Error('Task not found');

    if (updates.completed !== undefined) {
      const val = updates.completed ? 1 : 0;
      const stmt = db.prepare('UPDATE task_subtasks SET completed = ? WHERE id = ? AND taskId = ?');
      stmt.run(val, subtaskId, taskId);
    }
    
    if (updates.title !== undefined) {
      const stmt = db.prepare('UPDATE task_subtasks SET title = ? WHERE id = ? AND taskId = ?');
      stmt.run(updates.title, subtaskId, taskId);
    }

    return Task.getById(taskId, userId);
  },

  deleteSubtask: (taskId, subtaskId, userId) => {
    const task = Task.getById(taskId, userId);
    if (!task) throw new Error('Task not found');

    const stmt = db.prepare('DELETE FROM task_subtasks WHERE id = ? AND taskId = ?');
    stmt.run(subtaskId, taskId);
    
    return Task.getById(taskId, userId);
  }
};
