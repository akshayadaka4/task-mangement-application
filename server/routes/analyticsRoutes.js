import express from 'express';
import { getWorkspaceStats } from '../controllers/analyticsController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/stats', getWorkspaceStats);

export default router;
