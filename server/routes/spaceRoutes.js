import express from 'express';
import {
  getSpaces,
  createSpace,
  joinSpace,
  addAssignment,
  inviteMember,
  removeMember,
  updatePermissions,
  giveMemberXp,
  submitAssignment,
  gradeSubmission,
  updateAssignmentStatus,
  addAnnouncement,
  addResource,
  addChatMessage
} from '../controllers/spaceController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

router.get('/', getSpaces);
router.post('/', createSpace);

router.post('/:id/join', joinSpace);
router.post('/:id/assignments', addAssignment);

// Member Management
router.post('/:id/members', inviteMember);
router.delete('/:id/members/:memberId', removeMember);
router.put('/:id/members/:memberId/permissions', updatePermissions);
router.post('/:id/members/:memberId/xp', giveMemberXp);

// Assignments & Submissions
router.put('/assignments/:id/status', updateAssignmentStatus);
router.post('/assignments/:id/submit', submitAssignment);
router.put('/assignments/:id/submissions/:memberId', gradeSubmission);

// Media / Comm
router.post('/:id/announcements', addAnnouncement);
router.post('/:id/resources', addResource);
router.post('/:id/messages', addChatMessage);

export default router;
