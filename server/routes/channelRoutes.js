import express from 'express';
import { getChannels, sendMessage } from '../controllers/channelController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);
router.get('/', getChannels);
router.post('/:id/messages', sendMessage);

export default router;
