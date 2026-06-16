import { Challenge } from '../models/Challenge.js';

export const getChallenges = (req, res) => {
  try {
    res.json(Challenge.getAll(req.user.userId));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch challenges' });
  }
};

export const toggleJoin = (req, res) => {
  try {
    Challenge.toggleJoin(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to toggle join' });
  }
};

export const completeChallenge = (req, res) => {
  try {
    const rewards = Challenge.complete(req.params.id, req.user.userId);
    if (!rewards) return res.status(400).json({ error: 'Cannot complete challenge' });
    res.json(rewards);
  } catch (error) {
    res.status(500).json({ error: 'Failed to complete challenge' });
  }
};
