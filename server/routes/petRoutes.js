import express from 'express';
import { getPet, petInteraction, updatePetName } from '../controllers/petController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', getPet);
router.post('/name', updatePetName);
router.post('/:action', petInteraction); // handle interact, feed, play, nap, treat, toy, groom

export default router;
