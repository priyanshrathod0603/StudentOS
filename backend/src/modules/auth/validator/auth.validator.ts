import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2),
  firebaseUid: z.string().min(1),
  recoveryQuestion: z.string().min(1),
  recoveryAnswer: z.string().min(1),
  password: z.string().min(6),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const recoveryAnswerSchema = z.object({
  answer: z.string().min(1),
});
