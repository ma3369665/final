import db from './init.js';

const INITIAL_PRODUCTS = [
  // --- Themes ---
  { id: 'p1', name: 'Golden Fox Theme', cat: 'themes', price: 500, description: 'A legendary golden theme.', rarity: 'legendary', effects: JSON.stringify({ color: 'gold' }) },
  // --- Pets ---
  { id: 'p2', name: 'Study Owl Pet', cat: 'pets', price: 1000, description: 'A wise companion.', rarity: 'rare', effects: null },
  // --- Power-ups ---
  { id: 'p3', name: 'XP Booster x2', cat: 'powerups', price: 200, description: 'Double XP for 1 hour.', rarity: 'common', effects: JSON.stringify({ multiplier: 2, duration: 3600 }) },
  // --- Accessories ---
  { id: 'p5', name: 'Top Hat', cat: 'accessories', price: 300, description: 'A very dapper hat.', rarity: 'epic', effects: null },
  { id: 'acc-crown', name: 'Royal Crown', cat: 'accessories', price: 750, description: 'A crown fit for a study king.', rarity: 'legendary', effects: null },
  { id: 'acc-glasses', name: 'Scholar Glasses', cat: 'accessories', price: 150, description: 'See every answer clearly.', rarity: 'common', effects: null },
  { id: 'acc-scarf', name: 'Cozy Scarf', cat: 'accessories', price: 120, description: 'Keeps your pet warm and focused.', rarity: 'common', effects: null },
  // --- Pet Care (IDs match frontend useInventoryItem mapping) ---
  { id: 'pc-kibble', name: 'Kibble Pack', cat: 'petcare', price: 15, description: 'A quick snack to curb your pet\'s hunger.', rarity: 'common', effects: JSON.stringify({ ful: 25 }) },
  { id: 'pc-meal', name: 'Gourmet Meal', cat: 'petcare', price: 40, description: 'A full feast! Restores hunger and boosts happiness.', rarity: 'uncommon', effects: JSON.stringify({ ful: 50, hap: 10 }) },
  { id: 'pc-toy', name: 'Squeaky Toy', cat: 'petcare', price: 30, description: 'A fun toy that makes your pet happy.', rarity: 'common', effects: JSON.stringify({ hap: 20 }) },
  { id: 'pc-potion', name: 'Energy Potion', cat: 'petcare', price: 50, description: 'A sparkling brew that restores energy.', rarity: 'uncommon', effects: JSON.stringify({ eng: 40 }) },
  { id: 'pc-bed', name: 'Plush Pet Bed', cat: 'petcare', price: 60, description: 'A super-soft bed for deep rest.', rarity: 'rare', effects: JSON.stringify({ rest: 50 }) },
  { id: 'pc-crystal', name: 'Growth Crystal', cat: 'petcare', price: 200, description: 'A magical crystal that accelerates pet evolution.', rarity: 'epic', effects: JSON.stringify({ growthXP: 200 }) },
  { id: 'pc-elixir', name: 'Legendary Elixir', cat: 'petcare', price: 800, description: 'An ancient elixir granting massive growth. Extremely rare.', rarity: 'legendary', effects: JSON.stringify({ growthXP: 1000 }) },
];

export function seedStore() {
  const insertStmt = db.prepare(`
    INSERT INTO store_products (id, name, cat, price, description, rarity, effects)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET 
      name=excluded.name, 
      cat=excluded.cat, 
      price=excluded.price, 
      description=excluded.description,
      rarity=excluded.rarity,
      effects=excluded.effects
  `);

  const tx = db.transaction((products) => {
    for (const product of products) {
      insertStmt.run(
        product.id,
        product.name,
        product.cat,
        product.price,
        product.description,
        product.rarity,
        product.effects
      );
    }
  });

  tx(INITIAL_PRODUCTS);
  console.log('Store products seeded successfully.');
}

seedStore();
