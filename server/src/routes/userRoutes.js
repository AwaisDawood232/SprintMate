import { Router } from 'express';
import { searchUsers, listUsers, updateUserRole } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/search', searchUsers);
router.get('/', authorize('admin'), listUsers);
router.put('/:id/role', authorize('admin'), updateUserRole);

export default router;

