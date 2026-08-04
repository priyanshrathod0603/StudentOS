import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const url = process.env.SUPABASE_URL || '';
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(url, key);

async function checkColumns() {
  const map: Record<string, any> = {
    profiles: { id: '379cbc14-b45a-4d13-9c2e-95d9f6c755b9' },
    attendance_records: { profile_id: '379cbc14-b45a-4d13-9c2e-95d9f6c755b9', date: '2026-08-05', status: 'present' },
    study_sessions: { profile_id: '379cbc14-b45a-4d13-9c2e-95d9f6c755b9', title: 'Test Session' },
    todos: { profile_id: '379cbc14-b45a-4d13-9c2e-95d9f6c755b9', title: 'Test Todo' },
    finance_transactions: { profile_id: '379cbc14-b45a-4d13-9c2e-95d9f6c755b9', type: 'expense', amount: 10.50 },
    calendar_events: { profile_id: '379cbc14-b45a-4d13-9c2e-95d9f6c755b9', title: 'Test Event', starts_at: new Date().toISOString() },
    notes: { profile_id: '379cbc14-b45a-4d13-9c2e-95d9f6c755b9', title: 'Test Note', content: 'Test Content' },
    assignments: { profile_id: '379cbc14-b45a-4d13-9c2e-95d9f6c755b9', title: 'Test Assignment', due_date: '2026-08-10' },
  };

  for (const [table, samplePayload] of Object.entries(map)) {
    console.log(`\n--- Testing INSERT into '${table}' ---`);
    const { data, error } = await supabase.from(table).insert(samplePayload).select('*').single();
    if (error) {
      console.log(`INSERT '${table}' ERROR:`, error);
    } else {
      console.log(`INSERT '${table}' SUCCESS:`, data);
      // cleanup test insert
      if (data.id) {
        await supabase.from(table).delete().eq('id', data.id);
      }
    }
  }
}

checkColumns();
