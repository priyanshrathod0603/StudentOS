import { z } from 'zod';

export const createFriendBalanceSchema = z.object({
  title: z.string().min(1),
});

export const updateFriendBalanceSchema = createFriendBalanceSchema.partial();
