import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { FinanceController } from '../controller/finance.controller';
import { createFinanceTransactionSchema, updateFinanceTransactionSchema } from '../validator/finance.validator';

export const financeRoutes = Router();
const controller = new FinanceController();

financeRoutes.use(authenticate);
financeRoutes.get('/', controller.list);
financeRoutes.get('/:id', controller.get);
financeRoutes.post('/', validate(createFinanceTransactionSchema), controller.create);
financeRoutes.put('/:id', validate(updateFinanceTransactionSchema), controller.update);
financeRoutes.delete('/:id', controller.remove);
