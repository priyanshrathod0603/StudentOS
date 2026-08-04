import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { SettingsController } from '../controller/settings.controller';
import { createSettingSchema, updateSettingSchema } from '../validator/settings.validator';

export const settingsRoutes = Router();
const controller = new SettingsController();

settingsRoutes.use(authenticate);
settingsRoutes.get('/', controller.list);
settingsRoutes.get('/:id', controller.get);
settingsRoutes.post('/', validate(createSettingSchema), controller.create);
settingsRoutes.put('/:id', validate(updateSettingSchema), controller.update);
settingsRoutes.delete('/:id', controller.remove);
