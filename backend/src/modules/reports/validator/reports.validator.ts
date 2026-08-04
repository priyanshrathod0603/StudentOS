import { z } from 'zod';

export const createReportSchema = z.object({
  title: z.string().min(1),
});

export const updateReportSchema = createReportSchema.partial();
