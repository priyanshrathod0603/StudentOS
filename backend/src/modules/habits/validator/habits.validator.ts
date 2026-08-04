import { z } from 'zod';

export const createHabitSchema = z.object({
  title: z.string().min(1),
});

export const updateHabitSchema = createHabitSchema.partial();
