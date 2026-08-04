import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { StudyPlannerController } from '../controller/study-planner.controller';
import { createStudySessionSchema, updateStudySessionSchema } from '../validator/study-planner.validator';

export const studyPlannerRoutes = Router();
const controller = new StudyPlannerController();

studyPlannerRoutes.use(authenticate);
studyPlannerRoutes.get('/', controller.list);
studyPlannerRoutes.get('/:id', controller.get);
studyPlannerRoutes.post('/', validate(createStudySessionSchema), controller.create);
studyPlannerRoutes.put('/:id', validate(updateStudySessionSchema), controller.update);
studyPlannerRoutes.delete('/:id', controller.remove);
