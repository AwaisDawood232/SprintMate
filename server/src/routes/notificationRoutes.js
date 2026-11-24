import { Router } from 'express';
import * as n from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/', n.listNotifications);
router.put('/read-all', n.markAllRead);
router.put('/:id/read', n.markRead);

export default router;


