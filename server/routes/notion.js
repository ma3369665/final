import express from 'express';
import { getDatabaseData } from '../controllers/notionController.js';

const router = express.Router();

router.get('/data', getDatabaseData);

export default router;
