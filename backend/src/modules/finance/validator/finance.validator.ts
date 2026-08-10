import { z } from 'zod';

const VALID_TRANSACTION_TYPES = ['income', 'expense', 'transfer', 'investment', 'savings', 'borrow', 'lend'] as const;
const VALID_ACCOUNT_TYPES = ['wallet', 'bank', 'upi', 'card', 'cash', 'investment', 'savings'] as const;

export const createFinanceTransactionSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  amount: z.number().positive('Amount must be positive'),
  type: z.enum(VALID_TRANSACTION_TYPES, { errorMap: () => ({ message: 'Invalid transaction type' }) }),
  category: z.string().min(1, 'Category is required'),
  // Accounts are user-created records.  Their id, not their display name/type,
  // is what must be sent by the client.
  accountId: z.string().uuid('A valid account is required'),
  date: z.string().datetime('A valid date is required'),
  notes: z.string().optional(),
  recurring: z.boolean().optional(),
  recurringPeriod: z.enum(['daily', 'weekly', 'monthly', 'yearly']).optional(),
});

export const updateFinanceTransactionSchema = createFinanceTransactionSchema.partial();

export const createFinanceAccountSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.enum(VALID_ACCOUNT_TYPES, { errorMap: () => ({ message: 'Invalid account type' }) }),
  balance: z.number().optional(),
});

export const updateFinanceAccountSchema = createFinanceAccountSchema.partial();
