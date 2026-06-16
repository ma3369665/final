import express from 'express';
import { getProducts, getInventory, purchaseItem, equipAccessory, getEquipped } from '../controllers/storeController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Products can be public or auth. Let's make it auth for now.
router.use(requireAuth);

router.get('/products', getProducts);
router.get('/inventory', getInventory);
router.post('/purchase', purchaseItem);
router.put('/equip', equipAccessory);
router.get('/equip', getEquipped);

export default router;
