import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { ProfileController } from '../controller/profile.controller';
import { profileUpdateSchema } from '../validator/profile.validator';

export const profileRoutes = Router();
const controller = new ProfileController();

profileRoutes.use(authenticate);
profileRoutes.get('/me', controller.me);
profileRoutes.put('/me', validate(profileUpdateSchema), controller.update);
