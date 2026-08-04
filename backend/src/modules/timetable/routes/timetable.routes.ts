import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { TimetableController } from '../controller/timetable.controller';
import { createTimetableEntrySchema, updateTimetableEntrySchema } from '../validator/timetable.validator';

export const timetableRoutes = Router();
const controller = new TimetableController();

timetableRoutes.use(authenticate);
timetableRoutes.get('/', controller.list);
timetableRoutes.get('/:id', controller.get);
timetableRoutes.post('/', validate(createTimetableEntrySchema), controller.create);
timetableRoutes.put('/:id', validate(updateTimetableEntrySchema), controller.update);
timetableRoutes.delete('/:id', controller.remove);
