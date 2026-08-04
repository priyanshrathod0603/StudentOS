import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { AssignmentsController } from '../controller/assignments.controller';
import { createAssignmentSchema, updateAssignmentSchema } from '../validator/assignments.validator';

export const assignmentsRoutes = Router();
const controller = new AssignmentsController();

assignmentsRoutes.use(authenticate);
assignmentsRoutes.get('/', controller.list);
assignmentsRoutes.get('/:id', controller.get);
assignmentsRoutes.post('/', validate(createAssignmentSchema), controller.create);
assignmentsRoutes.put('/:id', validate(updateAssignmentSchema), controller.update);
assignmentsRoutes.delete('/:id', controller.remove);
