import { Store } from '../models/Store.js';
import NodeCache from 'node-cache';

// Cache for 5 minutes (300 seconds)
const myCache = new NodeCache({ stdTTL: 300 });

export const getProducts = (req, res) => {
  try {
    const cat = req.query.cat || 'all';
    const cacheKey = `products_${cat}`;
    const cachedData = myCache.get(cacheKey);
    
    if (cachedData) {
      return res.json(cachedData);
    }
    
    const products = Store.getProducts(req.query.cat);
    myCache.set(cacheKey, products);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

export const getInventory = (req, res) => {
  try {
    res.json(Store.getInventory(req.user.userId));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
};

export const purchaseItem = (req, res) => {
  try {
    const result = Store.purchaseItem(req.user.userId, req.body.productId, req.body.qty || 1);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message || 'Failed to purchase item' });
  }
};

export const equipAccessory = (req, res) => {
  try {
    Store.equipAccessory(req.user.userId, req.body.slot, req.body.productId);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message || 'Failed to equip accessory' });
  }
};

export const getEquipped = (req, res) => {
  try {
    res.json(Store.getEquipped(req.user.userId));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch equipped accessories' });
  }
};
