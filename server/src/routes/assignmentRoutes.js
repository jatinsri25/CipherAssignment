import { Router } from 'express';
import {
  executeAssignmentQuery,
  getAssignmentDetails,
  getAssignments
} from '../services/assignmentService.js';
import { generateHint } from '../services/hintService.js';

export const assignmentRouter = Router();

assignmentRouter.get('/', async (_req, res, next) => {
  try {
    const assignments = await getAssignments();
    res.json({ assignments });
  } catch (error) {
    next(error);
  }
});

assignmentRouter.get('/:id', async (req, res, next) => {
  try {
    const assignmentId = req.params.id;
    validateAssignmentId(assignmentId);

    const assignment = await getAssignmentDetails(assignmentId);
    res.json({ assignment });
  } catch (error) {
    next(error);
  }
});

assignmentRouter.post('/:id/execute', async (req, res, next) => {
  try {
    const assignmentId = req.params.id;
    validateAssignmentId(assignmentId);

    const query = String(req.body.query || '');
    const userId = req.userId || 'anonymous';

    const execution = await executeAssignmentQuery({
      assignmentId,
      query,
      userId
    });

    res.json(execution);
  } catch (error) {
    next(error);
  }
});

assignmentRouter.post('/:id/hint', async (req, res, next) => {
  try {
    const assignmentId = req.params.id;
    validateAssignmentId(assignmentId);

    const assignment = await getAssignmentDetails(assignmentId);
    const userQuery = String(req.body.query || '');
    const hint = await generateHint({ assignment, userQuery });

    res.json({ hint });
  } catch (error) {
    next(error);
  }
});

function validateAssignmentId(assignmentId) {
  if (!assignmentId || typeof assignmentId !== 'string' || assignmentId.length < 1) {
    const error = new Error('Invalid assignment id.');
    error.statusCode = 400;
    throw error;
  }
}
