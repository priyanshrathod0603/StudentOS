import { z } from 'zod';

export const createNotificationSchema = z.object({
  title: z.string().min(1),
});

export const updateNotificationSchema = createNotificationSchema.partial();
