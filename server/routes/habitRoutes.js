import express from 'express';
import { getHabits, createHabit, updateHabit, deleteHabit } from '../controllers/habitController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', getHabits);
router.post('/', createHabit);
router.put('/:id', updateHabit); // Includes toggle via partial update
router.delete('/:id', deleteHabit);

export default router;
