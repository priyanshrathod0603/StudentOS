import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { ExamsController } from '../controller/exams.controller';
import { createExamSchema, updateExamSchema } from '../validator/exams.validator';

export const examsRoutes = Router();
const controller = new ExamsController();

examsRoutes.use(authenticate);
examsRoutes.get('/', controller.list);
examsRoutes.get('/:id', controller.get);
examsRoutes.post('/', validate(createExamSchema), controller.create);
examsRoutes.put('/:id', validate(updateExamSchema), controller.update);
examsRoutes.delete('/:id', controller.remove);
