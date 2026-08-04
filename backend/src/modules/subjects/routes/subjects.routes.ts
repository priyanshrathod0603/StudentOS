import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { SubjectsController } from '../controller/subjects.controller';
import { createSubjectSchema, updateSubjectSchema } from '../validator/subjects.validator';

export const subjectsRoutes = Router();
const controller = new SubjectsController();

subjectsRoutes.use(authenticate);
subjectsRoutes.get('/', controller.list);
subjectsRoutes.get('/:id', controller.get);
subjectsRoutes.post('/', validate(createSubjectSchema), controller.create);
subjectsRoutes.put('/:id', validate(updateSubjectSchema), controller.update);
subjectsRoutes.delete('/:id', controller.remove);
