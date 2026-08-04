import { z } from 'zod';

export const createFinanceAccountSchema = z.object({
  title: z.string().min(1),
});

export const updateFinanceAccountSchema = createFinanceAccountSchema.partial();
