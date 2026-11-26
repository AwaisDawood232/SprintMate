import { Router } from 'express';
import * as dashboard from '../controllers/dashboardController.js';
import * as rules from '../validators/dashboardValidators.js';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/', dashboard.listDashboards);
router.post('/', rules.createDashboardRules, validate, dashboard.createDashboard);
router.put('/:id', rules.updateDashboardRules, validate, dashboard.updateDashboard);
router.delete('/:id', dashboard.deleteDashboard);

export default router;
