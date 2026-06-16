import express from 'express';
import { getEconomy, addXp, addCoins } from '../controllers/economyController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', getEconomy);
router.post('/xp', addXp);
router.post('/coins', addCoins);

export default router;
