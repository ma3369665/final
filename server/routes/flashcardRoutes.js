import express from 'express';
import { getDecks, createDeck, deleteDeck, addCard, removeCard, updateDeckStats } from '../controllers/flashcardController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

router.get('/', getDecks);
router.post('/', createDeck);
router.delete('/:id', deleteDeck);

router.post('/:id/cards', addCard);
router.delete('/:id/cards/:cardId', removeCard);

router.patch('/:id/stats', updateDeckStats);

export default router;
