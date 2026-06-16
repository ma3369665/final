import express from 'express';
import { getChallenges, toggleJoin, completeChallenge } from '../controllers/challengeController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

router.get('/', getChallenges);
router.post('/:id/join', toggleJoin);
router.post('/:id/complete', completeChallenge);

export default router;
