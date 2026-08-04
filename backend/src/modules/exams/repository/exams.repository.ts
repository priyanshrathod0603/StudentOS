import { supabase } from '../../../config/supabase';
import type { ExamRecord } from '../types/exams.types';

export class ExamsRepository {
  private readonly table = 'exams';

  async findAll(profileId: string): Promise<ExamRecord[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []) as ExamRecord[];
  }

  async findById(id: string, profileId: string): Promise<ExamRecord | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    return (data as ExamRecord | null) ?? null;
  }

  async create(input: Partial<ExamRecord>, profileId: string): Promise<ExamRecord> {
    const payload = { ...input, profile_id: profileId, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return data as ExamRecord;
  }

  async update(id: string, profileId: string, input: Partial<ExamRecord>): Promise<ExamRecord | null> {
    const payload = { ...input, updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    return data as ExamRecord | null;
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
