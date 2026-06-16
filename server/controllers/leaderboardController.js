import { Leaderboard } from '../models/Leaderboard.js';

export const getLeaderboard = (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    res.json(Leaderboard.getTopUsers(limit));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
};
