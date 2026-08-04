import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const url = process.env.SUPABASE_URL || '';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(url, serviceKey);

async function run() {
  console.log('Testing RPC or SQL execution on Supabase...');
  // Try querying pg_tables or exec_sql
  const { data, error } = await supabase.rpc('exec_sql', { query: 'SELECT 1;' });
  console.log('RPC exec_sql result:', { data, error });
}

run();
