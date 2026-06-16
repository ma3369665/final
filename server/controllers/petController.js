import { Pet } from '../models/Pet.js';
import { Economy } from '../models/Economy.js';
import db from '../db/init.js';

export const getPet = (req, res) => {
  try {
    const pet = Pet.getForUser(req.user.userId);
    if (pet) {
      const { petId, petName, userId, id, ...state } = pet;
      res.json({ petId, petName, state });
    } else {
      res.json(null);
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pet' });
  }
};

export const petInteraction = (req, res) => {
  try {
    const { action } = req.params;
    const userId = req.user.userId;
    let pet;

    // Interaction mappings (growth, hap, eng, ful, rest)
    // These values mimic the frontend logic
    switch (action) {
      case 'interact': // basic pet
        pet = Pet.interact(userId, 2, 3, 0, 0, 0);
        break;
      case 'feed':
        // Costs 10 coins, +15 ful, +5 hap
        db.transaction(() => {
          Economy.removeCoins(userId, 10);
          pet = Pet.interact(userId, 5, 5, 0, 15, 0);
        })();
        break;
      case 'play':
        pet = Pet.interact(userId, 5, 10, -5, -2, -5);
        break;
      case 'nap':
        pet = Pet.interact(userId, 2, 0, 15, -2, 20);
        break;
      case 'treat':
        db.transaction(() => {
          Economy.removeCoins(userId, 25);
          pet = Pet.interact(userId, 10, 20, 5, 10, 0);
        })();
        break;
      case 'toy':
        db.transaction(() => {
          Economy.removeCoins(userId, 50);
          pet = Pet.interact(userId, 15, 30, -10, 0, 0);
        })();
        break;
      case 'groom':
        db.transaction(() => {
          Economy.removeCoins(userId, 15);
          pet = Pet.interact(userId, 5, 15, 5, 0, 10);
        })();
        break;
      default:
        return res.status(400).json({ error: 'Unknown interaction' });
    }

    if (pet) {
      const { petId, petName, userId, id, ...state } = pet;
      res.json({ petId, petName, state });
    } else {
      res.json(pet);
    }
  } catch (error) {
    console.error('Pet interaction error:', error);
    res.status(500).json({ error: 'Failed to process interaction' });
  }
};

export const updatePetName = (req, res) => {
  try {
    const { name } = req.body;
    const pet = Pet.updateStats(req.user.userId, { petName: name });
    if (pet) {
      const { petId, petName, userId, id, ...state } = pet;
      res.json({ petId, petName, state });
    } else {
      res.json(pet);
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to rename pet' });
  }
};
