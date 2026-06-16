import db from '../db/init.js';

export const Flashcard = {
  getDecksForUser: (userId) => {
    const stmt = db.prepare('SELECT * FROM flashcard_decks WHERE userId = ? ORDER BY id DESC');
    const decks = stmt.all(userId);
    
    const cardStmt = db.prepare('SELECT * FROM flashcards WHERE deckId = ?');
    for (let deck of decks) {
      deck.cards = cardStmt.all(deck.id);
      deck.sessionStats = { easy: 0, good: 0, hard: 0 }; // Default stats map
    }
    return decks;
  },

  createDeck: (userId, data) => {
    const id = 'deck_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO flashcard_decks (id, userId, name, sourceNotebook)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(id, userId, data.name, data.sourceNotebook || null);
    
    const getStmt = db.prepare('SELECT * FROM flashcard_decks WHERE id = ?');
    const deck = getStmt.get(id);
    deck.cards = [];
    return deck;
  },

  deleteDeck: (id, userId) => {
    const stmt = db.prepare('DELETE FROM flashcard_decks WHERE id = ? AND userId = ?');
    stmt.run(id, userId);
  },

  addCard: (deckId, userId, data) => {
    // verify ownership
    const deck = db.prepare('SELECT id FROM flashcard_decks WHERE id = ? AND userId = ?').get(deckId, userId);
    if (!deck) throw new Error('Deck not found');

    const id = 'card_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO flashcards (id, deckId, q, a)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(id, deckId, data.q, data.a);
    
    return db.prepare('SELECT * FROM flashcards WHERE id = ?').get(id);
  },

  removeCard: (cardId, deckId, userId) => {
    const deck = db.prepare('SELECT id FROM flashcard_decks WHERE id = ? AND userId = ?').get(deckId, userId);
    if (!deck) throw new Error('Deck not found');

    const stmt = db.prepare('DELETE FROM flashcards WHERE id = ? AND deckId = ?');
    stmt.run(cardId, deckId);
  },

  updateStats: (deckId, userId, stats) => {
    const deck = db.prepare('SELECT id FROM flashcard_decks WHERE id = ? AND userId = ?').get(deckId, userId);
    if (!deck) throw new Error('Deck not found');

    const easy = stats.easy || 0;
    const good = stats.good || 0;
    const hard = stats.hard || 0;

    const stmt = db.prepare(`
      UPDATE flashcard_decks 
      SET easyStats = easyStats + ?, goodStats = goodStats + ?, hardStats = hardStats + ?, lastStudied = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    stmt.run(easy, good, hard, deckId);
    
    return true;
  }
};
