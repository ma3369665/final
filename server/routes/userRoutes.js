import express from 'express';
import { body, validationResult, param } from 'express-validator';
import { getDirectory, getUser, updateMe, uploadImage } from '../controllers/userController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

router.use(requireAuth);

router.get('/directory', getDirectory);

router.put('/me', 
  [
    body('name').optional().isLength({ min: 2, max: 50 }).trim(),
    body('bio').optional().isString().isLength({ max: 500 }).trim(),
    body('handle').optional().isString().trim(),
    body('location').optional().isString().trim(),
  ],
  validate,
  updateMe
);

// We use express.json({ limit: '10mb' }) just for this route to override the global 2mb limit if needed
// Note: router-level express.json() parses the body if it hasn't been parsed yet.
router.put('/me/:type', 
  express.json({ limit: '10mb' }),
  [
    param('type').isIn(['avatar', 'cover']).withMessage('Invalid image type'),
    body('image').notEmpty().withMessage('Image data is required').isString()
  ],
  validate,
  uploadImage
);

router.get('/:id', getUser);

export default router;
