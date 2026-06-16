import { FocusSession } from '../models/FocusSession.js';
import { Economy } from '../models/Economy.js';
import db from '../db/init.js';

export const getFocusSessions = (req, res) => {
  try {
    res.json(FocusSession.getAllForUser(req.user.userId));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch focus sessions' });
  }
};

export const createFocusSession = (req, res) => {
  try {
    const { duration, type } = req.body;
    let session;
    
    db.transaction(() => {
      session = FocusSession.create(req.user.userId, { duration, type });
      
      // If it was a work session, grant rewards
      if (type === 'work' && duration > 0) {
        // e.g. 50 XP and 25 coins for a session (simplified)
        Economy.addXp(req.user.userId, 50);
        Economy.addCoins(req.user.userId, 25);
      }
    })();
    
    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create focus session' });
  }
};
