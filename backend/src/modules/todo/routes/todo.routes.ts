import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { TodoController } from '../controller/todo.controller';
import { createTodoSchema, updateTodoSchema } from '../validator/todo.validator';

export const todoRoutes = Router();
const controller = new TodoController();

todoRoutes.use(authenticate);
todoRoutes.get('/', controller.list);
todoRoutes.get('/:id', controller.get);
todoRoutes.post('/', validate(createTodoSchema), controller.create);
todoRoutes.put('/:id', validate(updateTodoSchema), controller.update);
todoRoutes.delete('/:id', controller.remove);
