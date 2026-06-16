import db from '../db/init.js';
import { Economy } from './Economy.js';

export const Store = {
  getProducts: (category) => {
    if (category) {
      const stmt = db.prepare('SELECT * FROM store_products WHERE cat = ?');
      return stmt.all(category);
    }
    const stmt = db.prepare('SELECT * FROM store_products');
    return stmt.all();
  },

  getInventory: (userId) => {
    const stmt = db.prepare(`
      SELECT i.*, p.name, p.cat, p.description, p.imageUrl, p.rarity, p.effects
      FROM inventory_items i
      JOIN store_products p ON i.productId = p.id
      WHERE i.userId = ?
    `);
    return stmt.all(userId);
  },

  purchaseItem: (userId, productId, qty = 1) => {
    let result = null;
    
    db.transaction(() => {
      const product = db.prepare('SELECT * FROM store_products WHERE id = ?').get(productId);
      if (!product) throw new Error('Product not found');

      const cost = product.price * qty;
      const userEconomy = Economy.getForUser(userId);
      
      if (userEconomy.coins < cost) throw new Error('Not enough coins');

      // Deduct coins
      Economy.removeCoins(userId, cost);

      // Add to inventory
      const existing = db.prepare('SELECT id, qty FROM inventory_items WHERE userId = ? AND productId = ?').get(userId, productId);
      
      if (existing) {
        db.prepare('UPDATE inventory_items SET qty = qty + ? WHERE id = ?').run(qty, existing.id);
      } else {
        const id = 'inv_' + Date.now() + Math.random().toString(36).substr(2, 5);
        db.prepare('INSERT INTO inventory_items (id, userId, productId, qty) VALUES (?, ?, ?, ?)').run(id, userId, productId, qty);
      }

      result = { success: true, coinsRemaining: userEconomy.coins - cost };
    })();

    return result;
  },

  equipAccessory: (userId, slot, productId) => {
    // Verify ownership
    const owns = db.prepare('SELECT 1 FROM inventory_items WHERE userId = ? AND productId = ?').get(userId, productId);
    if (!owns) throw new Error('Item not owned');

    db.prepare(`
      INSERT INTO equipped_accessories (userId, slot, productId) 
      VALUES (?, ?, ?)
      ON CONFLICT(userId, slot) DO UPDATE SET productId = excluded.productId
    `).run(userId, slot, productId);

    return true;
  },

  getEquipped: (userId) => {
    return db.prepare('SELECT slot, productId FROM equipped_accessories WHERE userId = ?').all(userId);
  }
};
