import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { FinanceAccountController } from '../controller/finance-accounts.controller';
import { createFinanceAccountSchema, updateFinanceAccountSchema } from '../validator/finance-accounts.validator';

export const financeAccountRoutes = Router();
const controller = new FinanceAccountController();

financeAccountRoutes.use(authenticate);
financeAccountRoutes.get('/', controller.list);
financeAccountRoutes.get('/:id', controller.get);
financeAccountRoutes.post('/', validate(createFinanceAccountSchema), controller.create);
financeAccountRoutes.put('/:id', validate(updateFinanceAccountSchema), controller.update);
financeAccountRoutes.delete('/:id', controller.remove);