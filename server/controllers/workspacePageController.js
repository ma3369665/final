import WorkspacePage from '../models/WorkspacePage.js';
import { v4 as uuidv4 } from 'uuid';

export const getPages = (req, res) => {
  try {
    const pages = WorkspacePage.getAllForUser(req.userId);
    res.json(pages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createPage = (req, res) => {
  try {
    const { title, type, isPublic, content, databaseType } = req.body;
    if (!title || !type) return res.status(400).json({ error: 'Title and type are required' });

    const newPage = WorkspacePage.create(uuidv4(), req.userId, title, type, isPublic, content, databaseType);
    res.status(201).json(newPage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updatePage = (req, res) => {
  try {
    const updates = req.body;
    const updated = WorkspacePage.update(req.params.id, req.userId, updates);
    
    if (!updated) {
      return res.status(404).json({ error: 'Page not found' });
    }
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deletePage = (req, res) => {
  try {
    const success = WorkspacePage.delete(req.params.id, req.userId);
    if (!success) {
      return res.status(404).json({ error: 'Page not found' });
    }
    res.json({ message: 'Page deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
