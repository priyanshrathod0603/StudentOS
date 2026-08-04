import { supabase } from '../../../config/supabase';
import type { ReportRecord } from '../types/reports.types';

export class ReportsRepository {
  private readonly table = 'reports';

  async findAll(profileId: string): Promise<ReportRecord[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []) as ReportRecord[];
  }

  async findById(id: string, profileId: string): Promise<ReportRecord | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    return (data as ReportRecord | null) ?? null;
  }

  async create(input: Partial<ReportRecord>, profileId: string): Promise<ReportRecord> {
    const payload = { ...input, profile_id: profileId, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return data as ReportRecord;
  }

  async update(id: string, profileId: string, input: Partial<ReportRecord>): Promise<ReportRecord | null> {
    const payload = { ...input, updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    return data as ReportRecord | null;
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
