import { Notification } from '../models/Notification.js';

export const getNotifications = (req, res) => {
  try {
    const notifs = Notification.getAllForUser(req.user.userId);
    res.json(notifs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

export const markAllRead = (req, res) => {
  try {
    Notification.markAllRead(req.user.userId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to mark notifications as read' });
  }
};

export const createNotification = (req, res) => {
  try {
    const notif = Notification.create(req.user.userId, req.body.text, req.body.type || 'info');
    res.status(201).json(notif);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
