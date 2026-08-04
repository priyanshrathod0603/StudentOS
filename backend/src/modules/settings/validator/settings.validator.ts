import { z } from 'zod';

export const createSettingSchema = z.object({
  title: z.string().min(1),
});

export const updateSettingSchema = createSettingSchema.partial();
