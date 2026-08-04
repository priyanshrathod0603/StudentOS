import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  FIREBASE_PROJECT_ID: z.string().min(1).optional().default('local-project'),
  FIREBASE_CLIENT_EMAIL: z.string().min(1).optional().default('local@example.com'),
  FIREBASE_PRIVATE_KEY: z.string().min(1).optional().default('placeholder-private-key'),
  SUPABASE_URL: z.string().url().optional().default('http://127.0.0.1:54321'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional().default('local-service-role'),
  SUPABASE_ANON_KEY: z.string().min(1).optional().default('local-anon-key'),
  STORAGE_BUCKET: z.string().min(1).optional().default('local-bucket'),
  LOG_LEVEL: z.string().default('info'),
});

export const env = envSchema.parse(process.env);
export type Env = typeof env;
