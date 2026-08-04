import { supabase } from '../../../config/supabase';
import type { TimetableEntryRecord } from '../types/timetable.types';

export class TimetableRepository {
  private readonly table = 'timetable';

  async findAll(profileId: string): Promise<TimetableEntryRecord[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []) as TimetableEntryRecord[];
  }

  async findById(id: string, profileId: string): Promise<TimetableEntryRecord | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    return (data as TimetableEntryRecord | null) ?? null;
  }

  async create(input: Partial<TimetableEntryRecord>, profileId: string): Promise<TimetableEntryRecord> {
    const payload = { ...input, profile_id: profileId, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return data as TimetableEntryRecord;
  }

  async update(id: string, profileId: string, input: Partial<TimetableEntryRecord>): Promise<TimetableEntryRecord | null> {
    const payload = { ...input, updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    return data as TimetableEntryRecord | null;
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
