import express from 'express';
import { 
  getFriends, sendFriendRequest, acceptFriendRequest, rejectFriendRequest, unfriend,
  getDMThreads, getDMMessages, sendDM
} from '../controllers/socialController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

// Friends
router.get('/friends', getFriends);
router.post('/friends/request', sendFriendRequest);
router.post('/friends/requests/:id/accept', acceptFriendRequest);
router.post('/friends/requests/:id/reject', rejectFriendRequest);
router.delete('/friends/:id', unfriend);

// DMs
router.get('/dm', getDMThreads);
router.get('/dm/:partnerId', getDMMessages);
router.post('/dm/:partnerId', sendDM);

export default router;
