import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { NotificationsController } from '../controller/notifications.controller';
import { createNotificationSchema, updateNotificationSchema } from '../validator/notifications.validator';

export const notificationsRoutes = Router();
const controller = new NotificationsController();

notificationsRoutes.use(authenticate);
notificationsRoutes.get('/', controller.list);
notificationsRoutes.get('/:id', controller.get);
notificationsRoutes.post('/', validate(createNotificationSchema), controller.create);
notificationsRoutes.put('/:id', validate(updateNotificationSchema), controller.update);
notificationsRoutes.delete('/:id', controller.remove);
