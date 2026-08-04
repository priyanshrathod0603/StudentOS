import { z } from 'zod';

export const createAssignmentSchema = z.object({
  title: z.string().min(1),
});

export const updateAssignmentSchema = createAssignmentSchema.partial();
