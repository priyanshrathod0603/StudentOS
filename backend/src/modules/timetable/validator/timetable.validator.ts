import { z } from 'zod';

export const createTimetableEntrySchema = z.object({
  title: z.string().min(1),
});

export const updateTimetableEntrySchema = createTimetableEntrySchema.partial();
