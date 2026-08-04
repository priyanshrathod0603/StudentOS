import { supabase } from '../../../config/supabase';
import type { SubjectRecord } from '../types/subjects.types';

export class SubjectsRepository {
  private readonly table = 'subjects';

  async findAll(profileId: string): Promise<SubjectRecord[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []) as SubjectRecord[];
  }

  async findById(id: string, profileId: string): Promise<SubjectRecord | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    return (data as SubjectRecord | null) ?? null;
  }

  async create(input: Partial<SubjectRecord>, profileId: string): Promise<SubjectRecord> {
    const payload = { ...input, profile_id: profileId, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return data as SubjectRecord;
  }

  async update(id: string, profileId: string, input: Partial<SubjectRecord>): Promise<SubjectRecord | null> {
    const payload = { ...input, updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    return data as SubjectRecord | null;
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
