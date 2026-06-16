import express from 'express';
import { getFocusSessions, createFocusSession } from '../controllers/focusController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

router.get('/', getFocusSessions);
router.post('/', createFocusSession);

export default router;
