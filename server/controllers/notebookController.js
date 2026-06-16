import { Notebook } from '../models/Notebook.js';

export const getNotebooks = (req, res) => {
  try {
    res.json(Notebook.getAllForUser(req.user.userId));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch notebooks' });
  }
};

export const createNotebook = (req, res) => {
  try {
    res.status(201).json(Notebook.create(req.user.userId, req.body));
  } catch (error) {
    res.status(500).json({ error: 'Failed to create notebook' });
  }
};

export const updateNotebook = (req, res) => {
  try {
    const notebook = Notebook.update(req.params.id, req.user.userId, req.body);
    if (!notebook) return res.status(404).json({ error: 'Notebook not found' });
    res.json(notebook);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update notebook' });
  }
};

export const deleteNotebook = (req, res) => {
  try {
    Notebook.delete(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete notebook' });
  }
};
