import express from 'express';
import { getComments, createComment, deleteComment } from '../controllers/commentController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/task/:taskId', getComments);
router.post('/task/:taskId', createComment);
router.delete('/:commentId', deleteComment);

export default router;
