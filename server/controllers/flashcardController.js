import { Flashcard } from '../models/Flashcard.js';

export const getDecks = (req, res) => {
  try {
    res.json(Flashcard.getDecksForUser(req.user.userId));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch decks' });
  }
};

export const createDeck = (req, res) => {
  try {
    res.status(201).json(Flashcard.createDeck(req.user.userId, req.body));
  } catch (error) {
    res.status(500).json({ error: 'Failed to create deck' });
  }
};

export const deleteDeck = (req, res) => {
  try {
    Flashcard.deleteDeck(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete deck' });
  }
};

export const addCard = (req, res) => {
  try {
    const card = Flashcard.addCard(req.params.id, req.user.userId, req.body);
    res.status(201).json(card);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add card' });
  }
};

export const removeCard = (req, res) => {
  try {
    Flashcard.removeCard(req.params.cardId, req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete card' });
  }
};

export const updateDeckStats = (req, res) => {
  try {
    Flashcard.updateStats(req.params.id, req.user.userId, req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update stats' });
  }
};
