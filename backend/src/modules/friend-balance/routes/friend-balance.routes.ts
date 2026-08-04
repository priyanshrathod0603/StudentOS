import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { FriendBalanceController } from '../controller/friend-balance.controller';
import { createFriendBalanceSchema, updateFriendBalanceSchema } from '../validator/friend-balance.validator';

export const friendBalanceRoutes = Router();
const controller = new FriendBalanceController();

friendBalanceRoutes.use(authenticate);
friendBalanceRoutes.get('/', controller.list);
friendBalanceRoutes.get('/:id', controller.get);
friendBalanceRoutes.post('/', validate(createFriendBalanceSchema), controller.create);
friendBalanceRoutes.put('/:id', validate(updateFriendBalanceSchema), controller.update);
friendBalanceRoutes.delete('/:id', controller.remove);
