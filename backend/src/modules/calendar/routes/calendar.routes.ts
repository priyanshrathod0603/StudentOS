import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { CalendarController } from '../controller/calendar.controller';
import { createCalendarEventSchema, updateCalendarEventSchema } from '../validator/calendar.validator';

export const calendarRoutes = Router();
const controller = new CalendarController();

calendarRoutes.use(authenticate);
calendarRoutes.get('/', controller.list);
calendarRoutes.get('/:id', controller.get);
calendarRoutes.post('/', validate(createCalendarEventSchema), controller.create);
calendarRoutes.put('/:id', validate(updateCalendarEventSchema), controller.update);
calendarRoutes.delete('/:id', controller.remove);
