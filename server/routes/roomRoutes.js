import express from 'express';
import { getRooms, getRoom, createRoom, joinRoom, leaveRoom, addMessage, matchmake } from '../controllers/roomController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

router.get('/', getRooms);
router.post('/matchmake', matchmake);
router.get('/:id', getRoom);
router.post('/', createRoom);

router.post('/:id/join', joinRoom);
router.post('/:id/leave', leaveRoom);
router.post('/:id/messages', addMessage);

export default router;
