import { Router } from 'express';
import * as issue from '../controllers/issueController.js';
import * as rules from '../validators/issueValidators.js';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { loadIssue, requireProjectRole } from '../middleware/projectAccess.js';

const router = Router();
router.use(protect);

const canEdit = requireProjectRole('admin', 'member');

router.get('/mine', issue.myIssues);
router.get('/:issueId', loadIssue, issue.getIssue);
router.put('/:issueId', loadIssue, canEdit, rules.updateIssueRules, validate, issue.updateIssue);
router.delete('/:issueId', loadIssue, canEdit, issue.deleteIssue);
router.post('/:issueId/comments', loadIssue, canEdit, rules.commentRules, validate, issue.addComment);
router.delete('/:issueId/comments/:commentId', loadIssue, canEdit, issue.deleteComment);

export default router;

