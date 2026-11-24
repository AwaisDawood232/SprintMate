import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as filter from '../controllers/filterController.js';
import * as rules from '../validators/filterValidators.js';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

// Limits how often queries can be run.
const limiter = rateLimit({ windowMs: 60 * 1000, max: 60 });

router.get('/', filter.listFilters);
router.post('/', rules.saveFilterRules, validate, filter.saveFilter);
router.post('/run', limiter, rules.runFilterRules, validate, filter.runFilter);
router.delete('/:id', filter.deleteFilter);

export default router;


