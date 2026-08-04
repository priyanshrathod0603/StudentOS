import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const url = process.env.SUPABASE_URL || '';
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(url, key);

async function check() {
  const tables = [
    'profiles',
    'attendance_records',
    'attendance',
    'study_sessions',
    'todos',
    'todo',
    'finance_transactions',
    'finance',
    'calendar_events',
    'calendar',
    'notes',
    'assignments',
    'reports_cache'
  ];

  for (const t of tables) {
    const { data, error } = await supabase.from(t).select('*').limit(1);
    if (error) {
      console.log(`[${t}] -> ERROR ${error.code}: ${error.message}`);
    } else {
      console.log(`[${t}] -> EXISTS!`);
    }
  }
}

check();
