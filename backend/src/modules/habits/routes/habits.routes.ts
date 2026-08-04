import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { HabitsController } from '../controller/habits.controller';
import { createHabitSchema, updateHabitSchema } from '../validator/habits.validator';

export const habitsRoutes = Router();
const controller = new HabitsController();

habitsRoutes.use(authenticate);
habitsRoutes.get('/', controller.list);
habitsRoutes.get('/:id', controller.get);
habitsRoutes.post('/', validate(createHabitSchema), controller.create);
habitsRoutes.put('/:id', validate(updateHabitSchema), controller.update);
habitsRoutes.delete('/:id', controller.remove);
