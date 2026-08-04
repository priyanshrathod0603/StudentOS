import { z } from 'zod';

export const createSubjectSchema = z.object({
  title: z.string().min(1),
});

export const updateSubjectSchema = createSubjectSchema.partial();
