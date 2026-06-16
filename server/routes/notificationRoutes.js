import express from 'express';
import { getNotifications, markAllRead, createNotification } from '../controllers/notificationController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', getNotifications);
router.post('/', createNotification);
router.put('/read-all', markAllRead);

export default router;
