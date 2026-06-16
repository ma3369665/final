import { Goal } from '../models/Goal.js';

export const getGoals = (req, res) => {
  try {
    res.json(Goal.getAllForUser(req.user.userId));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch goals' });
  }
};

export const createGoal = (req, res) => {
  try {
    res.status(201).json(Goal.create(req.user.userId, req.body));
  } catch (error) {
    res.status(500).json({ error: 'Failed to create goal' });
  }
};

export const updateGoal = (req, res) => {
  try {
    const goal = Goal.update(req.params.id, req.user.userId, req.body);
    if (!goal) return res.status(404).json({ error: 'Goal not found' });
    res.json(goal);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update goal' });
  }
};

export const deleteGoal = (req, res) => {
  try {
    Goal.delete(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete goal' });
  }
};
