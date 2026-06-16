import { Economy } from '../models/Economy.js';

export const getEconomy = (req, res) => {
  try {
    const economy = Economy.getForUser(req.user.userId);
    res.json(economy);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch economy' });
  }
};

export const addXp = (req, res) => {
  try {
    const { amount } = req.body;
    const economy = Economy.addXp(req.user.userId, amount || 0);
    res.json(economy);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update XP' });
  }
};

export const addCoins = (req, res) => {
  try {
    const { amount } = req.body;
    const economy = Economy.addCoins(req.user.userId, amount || 0);
    res.json(economy);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update coins' });
  }
};
