import express from 'express';
import { getState, setState, removeState } from '../controllers/stateController.js';

const router = express.Router();

router.get('/:storeName', getState);
router.post('/:storeName', setState);
router.delete('/:storeName', removeState);

export default router;
