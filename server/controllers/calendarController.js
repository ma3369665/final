import { Calendar } from '../models/Calendar.js';

export const getEvents = (req, res) => {
  try {
    res.json(Calendar.getAllForUser(req.user.userId));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch events' });
  }
};

export const createEvent = (req, res) => {
  try {
    const event = Calendar.create(req.user.userId, req.body);
    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const updateEvent = (req, res) => {
  try {
    const event = Calendar.update(req.params.id, req.user.userId, req.body);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json(event);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteEvent = (req, res) => {
  try {
    Calendar.delete(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
