import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { AttendanceController } from '../controller/attendance.controller';
import { createAttendanceSchema, updateAttendanceSchema } from '../validator/attendance.validator';

export const attendanceRoutes = Router();
const controller = new AttendanceController();

attendanceRoutes.use(authenticate);
attendanceRoutes.get('/', controller.list);
attendanceRoutes.get('/:id', controller.get);
attendanceRoutes.post('/', validate(createAttendanceSchema), controller.create);
attendanceRoutes.put('/:id', validate(updateAttendanceSchema), controller.update);
attendanceRoutes.delete('/:id', controller.remove);
