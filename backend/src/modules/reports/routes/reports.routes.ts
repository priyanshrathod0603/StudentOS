import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { ReportsController } from '../controller/reports.controller';
import { createReportSchema, updateReportSchema } from '../validator/reports.validator';

export const reportsRoutes = Router();
const controller = new ReportsController();

reportsRoutes.use(authenticate);
reportsRoutes.get('/', controller.list);
reportsRoutes.get('/:id', controller.get);
reportsRoutes.post('/', validate(createReportSchema), controller.create);
reportsRoutes.put('/:id', validate(updateReportSchema), controller.update);
reportsRoutes.delete('/:id', controller.remove);
