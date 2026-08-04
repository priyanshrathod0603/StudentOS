import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { NotesController } from '../controller/notes.controller';
import { createNoteSchema, updateNoteSchema } from '../validator/notes.validator';

export const notesRoutes = Router();
const controller = new NotesController();

notesRoutes.use(authenticate);
notesRoutes.get('/', controller.list);
notesRoutes.get('/:id', controller.get);
notesRoutes.post('/', validate(createNoteSchema), controller.create);
notesRoutes.put('/:id', validate(updateNoteSchema), controller.update);
notesRoutes.delete('/:id', controller.remove);
