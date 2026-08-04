import { z } from 'zod';

export const createStudySessionSchema = z.object({
  title: z.string().min(1),
});

export const updateStudySessionSchema = createStudySessionSchema.partial();
