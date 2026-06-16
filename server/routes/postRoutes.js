import express from 'express';
import { getPosts, createPost, deletePost, toggleLike, addComment } from '../controllers/postController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

router.get('/', getPosts);
router.post('/', createPost);
router.delete('/:id', deletePost);

router.post('/:id/like', toggleLike);
router.post('/:id/comments', addComment);

export default router;
