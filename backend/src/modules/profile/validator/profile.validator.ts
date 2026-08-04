import { z } from 'zod';

export const profileUpdateSchema = z.object({ fullName: z.string().min(2).optional() });
