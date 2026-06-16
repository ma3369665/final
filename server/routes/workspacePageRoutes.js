import express from 'express';
import { getPages, createPage, updatePage, deletePage } from '../controllers/workspacePageController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', getPages);
router.post('/', createPage);
router.put('/:id', updatePage);
router.delete('/:id', deletePage);

export default router;
