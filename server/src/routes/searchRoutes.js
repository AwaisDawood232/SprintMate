import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { search } from '../controllers/searchController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Limits search requests so the database is not flooded while typing.
const limiter = rateLimit({ windowMs: 60 * 1000, max: 120 });

router.get('/', protect, limiter, search);

export default router;


