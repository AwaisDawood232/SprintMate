import { Router } from 'express';
import { listTeam } from '../controllers/teamController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, listTeam);

export default router;