import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const url = process.env.SUPABASE_URL || '';
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

console.log('Testing Supabase connection to:', url);

const supabase = createClient(url, key);

async function checkTables() {
  const tables = [
    'profiles',
    'study_sessions',
    'todos',
    'attendance',
    'finance_transactions',
    'calendar_events',
    'notes',
    'assignments',
    'reports_cache'
  ];

  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('*').limit(1);
    if (error) {
      console.log(`Table '${table}': ERROR ->`, error);
    } else {
      console.log(`Table '${table}': OK (Rows: ${data?.length})`);
    }
  }
}

checkTables();
