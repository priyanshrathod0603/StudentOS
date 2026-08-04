import { z } from 'zod';

export const createAttendanceSchema = z.object({
  title: z.string().optional(),
  subject: z.string().optional(),
  status: z.enum(['present', 'absent', 'cancelled', 'late', 'holiday']).optional(),
  date: z.string().optional(),
});

export const updateAttendanceSchema = createAttendanceSchema.partial();
