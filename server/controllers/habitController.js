import { Habit } from '../models/Habit.js';

export const getHabits = (req, res) => {
  try {
    const habits = Habit.getAllForUser(req.user.userId);
    res.json(habits);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch habits' });
  }
};

export const createHabit = (req, res) => {
  try {
    const habit = Habit.create(req.user.userId, req.body);
    res.status(201).json(habit);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create habit' });
  }
};

export const updateHabit = (req, res) => {
  try {
    const habit = Habit.update(req.params.id, req.user.userId, req.body);
    if (!habit) return res.status(404).json({ error: 'Habit not found' });
    res.json(habit);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update habit' });
  }
};

export const deleteHabit = (req, res) => {
  try {
    Habit.delete(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete habit' });
  }
};
