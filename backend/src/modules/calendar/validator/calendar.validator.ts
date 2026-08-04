import { z } from 'zod';

export const createCalendarEventSchema = z.object({
  title: z.string().min(1),
});

export const updateCalendarEventSchema = createCalendarEventSchema.partial();
