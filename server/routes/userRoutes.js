import express from 'express';
import { getUsers, updateUserRole } from '../controllers/userController.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', getUsers);
router.patch('/:id/role', authorizeRoles('admin'), updateUserRole);

export default router;
