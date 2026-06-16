import express from 'express';
import { getTasks, createTask, updateTask, toggleTask, deleteTask, addSubtask, updateSubtask, deleteSubtask } from '../controllers/taskController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', getTasks);
router.post('/', createTask);
router.put('/:id', updateTask);
router.patch('/:id/toggle', toggleTask);
router.delete('/:id', deleteTask);

// Subtasks
router.post('/:id/subtasks', addSubtask);
router.patch('/:id/subtasks/:subId/toggle', updateSubtask); // Usually toggle just updates completed
router.delete('/:id/subtasks/:subId', deleteSubtask);

export default router;
