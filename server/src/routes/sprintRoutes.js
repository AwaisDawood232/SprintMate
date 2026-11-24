import { Router } from 'express';
import * as sprint from '../controllers/sprintController.js';
import * as rules from '../validators/sprintValidators.js';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { loadSprint, requireProjectRole } from '../middleware/projectAccess.js';

const router = Router();
router.use(protect);

const canEdit = requireProjectRole('admin', 'member');

router.get('/:sprintId/burndown', loadSprint, sprint.getBurndown);
router.put('/:sprintId', loadSprint, canEdit, rules.updateSprintRules, validate, sprint.updateSprint);
router.delete('/:sprintId', loadSprint, canEdit, sprint.deleteSprint);
router.post('/:sprintId/start', loadSprint, canEdit, rules.startSprintRules, validate, sprint.startSprint);
router.post('/:sprintId/complete', loadSprint, canEdit, rules.completeSprintRules, validate, sprint.completeSprint);

export default router;


