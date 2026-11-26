import { Router } from 'express';
import * as project from '../controllers/projectController.js';
import * as rules from '../validators/projectValidators.js';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { loadProject, requireProjectRole } from '../middleware/projectAccess.js';
import * as issue from '../controllers/issueController.js';
import * as issueRules from '../validators/issueValidators.js';
import * as sprint from '../controllers/sprintController.js';
import * as sprintRules from '../validators/sprintValidators.js';
import { projectActivity } from '../controllers/activityController.js';

const router = Router();
router.use(protect);

router.get('/', project.listProjects);
router.post('/', rules.createProjectRules, validate, project.createProject);

router.get('/:id', loadProject, project.getProject);
router.put('/:id', loadProject, requireProjectRole('admin'), rules.updateProjectRules, validate, project.updateProject);
router.delete('/:id', loadProject, requireProjectRole('admin'), project.deleteProject);
router.post('/:id/star', loadProject, project.toggleStar);

router.post('/:id/members', loadProject, requireProjectRole('admin'), rules.addMemberRules, validate, project.addMember);
router.put('/:id/members/:userId', loadProject, requireProjectRole('admin'), rules.memberRoleRules, validate, project.updateMemberRole);
router.delete('/:id/members/:userId', loadProject, project.removeMember);


router.get('/:id/issues', loadProject, issue.listIssues);
router.post('/:id/issues', loadProject, requireProjectRole('admin', 'member'), issueRules.createIssueRules, validate, issue.createIssue);

router.get('/:id/sprints', loadProject, sprint.listSprints);
router.post('/:id/sprints', loadProject, requireProjectRole('admin', 'member'), sprintRules.createSprintRules, validate, sprint.createSprint);

router.get('/:id/activity', loadProject, projectActivity);

export default router;

