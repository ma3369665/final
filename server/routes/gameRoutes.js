import express from 'express';
import { recordPlay } from '../controllers/gameController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.post('/play', recordPlay);

export default router;
