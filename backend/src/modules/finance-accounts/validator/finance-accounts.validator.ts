import { z } from 'zod';

const VALID_ACCOUNT_TYPES = ['wallet', 'bank', 'upi', 'card', 'cash', 'investment', 'savings'] as const;

export const createFinanceAccountSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.enum(VALID_ACCOUNT_TYPES, { errorMap: () => ({ message: 'Invalid account type' }) }),
  balance: z.number().optional(),
  currency: z.string().optional(),
});

export const updateFinanceAccountSchema = createFinanceAccountSchema.partial();