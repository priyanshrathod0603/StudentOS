import { z } from 'zod';

export const createExamSchema = z.object({
  title: z.string().min(1),
});

export const updateExamSchema = createExamSchema.partial();
