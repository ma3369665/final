import { Game } from '../models/Game.js';

export const recordPlay = (req, res) => {
  try {
    const { gameId, score, coinsEarned } = req.body;
    if (!gameId) {
      return res.status(400).json({ error: 'gameId is required' });
    }

    const result = Game.recordPlay(req.user.userId, gameId, score || 0, coinsEarned || 0);
    res.json(result);
  } catch (error) {
    console.error('Record play error:', error);
    res.status(500).json({ error: 'Failed to record game play' });
  }
};
