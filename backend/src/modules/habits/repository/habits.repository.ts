import { supabase } from '../../../config/supabase';
import type { HabitRecord } from '../types/habits.types';

export class HabitsRepository {
  private readonly table = 'habits';

  async findAll(profileId: string): Promise<HabitRecord[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []) as HabitRecord[];
  }

  async findById(id: string, profileId: string): Promise<HabitRecord | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    return (data as HabitRecord | null) ?? null;
  }

  async create(input: Partial<HabitRecord>, profileId: string): Promise<HabitRecord> {
    const payload = { ...input, profile_id: profileId, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return data as HabitRecord;
  }

  async update(id: string, profileId: string, input: Partial<HabitRecord>): Promise<HabitRecord | null> {
    const payload = { ...input, updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    return data as HabitRecord | null;
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
