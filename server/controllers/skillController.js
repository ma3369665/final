import Skill from '../models/Skill.js';
import { v4 as uuidv4 } from 'uuid';

export const getSkills = (req, res) => {
  try {
    const skills = Skill.getAllForUser(req.userId);
    res.json(skills);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createSkill = (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });

    const newSkill = Skill.create(uuidv4(), req.userId, name);
    res.status(201).json(newSkill);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateSkill = (req, res) => {
  try {
    const { pct, tasksCompleted } = req.body;
    const updated = Skill.update(req.params.id, req.userId, pct, tasksCompleted);
    
    if (!updated) {
      return res.status(404).json({ error: 'Skill not found' });
    }
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteSkill = (req, res) => {
  try {
    const success = Skill.delete(req.params.id, req.userId);
    if (!success) {
      return res.status(404).json({ error: 'Skill not found' });
    }
    res.json({ message: 'Skill deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
