import { Task } from '../models/Task.js';
import { Economy } from '../models/Economy.js';
import db from '../db/init.js';

export const getTasks = (req, res) => {
  try {
    const tasks = Task.getAllForUser(req.user.userId);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
};

export const createTask = (req, res) => {
  try {
    const task = Task.create(req.user.userId, req.body);
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
};

export const updateTask = (req, res) => {
  try {
    const task = Task.update(req.params.id, req.user.userId, req.body);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task' });
  }
};

export const toggleTask = (req, res) => {
  try {
    const userId = req.user.userId;
    const task = Task.getById(req.params.id, userId);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const newStatus = !task.completed;
    
    let updatedTask;
    db.transaction(() => {
      updatedTask = Task.update(task.id, userId, { completed: newStatus, status: newStatus ? 'done' : 'todo' });
      
      // Award XP/Coins if completed
      if (newStatus) {
        Economy.addXp(userId, task.xp || 20);
        Economy.addCoins(userId, 10); // Standard task completion reward
      } else {
        // Maybe remove if un-completed, leaving out for simplicity unless required
      }
    })();

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ error: 'Failed to toggle task' });
  }
};

export const deleteTask = (req, res) => {
  try {
    Task.delete(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
};

// Subtask methods
export const addSubtask = (req, res) => {
  try {
    const task = Task.addSubtask(req.params.id, req.user.userId, req.body.title);
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add subtask' });
  }
};

export const updateSubtask = (req, res) => {
  try {
    const task = Task.updateSubtask(req.params.id, req.params.subId, req.user.userId, req.body);
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update subtask' });
  }
};

export const deleteSubtask = (req, res) => {
  try {
    const task = Task.deleteSubtask(req.params.id, req.params.subId, req.user.userId);
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete subtask' });
  }
};
