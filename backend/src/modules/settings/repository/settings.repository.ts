import { supabase } from '../../../config/supabase';
import type { SettingRecord } from '../types/settings.types';

export class SettingsRepository {
  private readonly table = 'settings';

  async findAll(profileId: string): Promise<SettingRecord[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []) as SettingRecord[];
  }

  async findById(id: string, profileId: string): Promise<SettingRecord | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    return (data as SettingRecord | null) ?? null;
  }

  async create(input: Partial<SettingRecord>, profileId: string): Promise<SettingRecord> {
    const payload = { ...input, profile_id: profileId, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return data as SettingRecord;
  }

  async update(id: string, profileId: string, input: Partial<SettingRecord>): Promise<SettingRecord | null> {
    const payload = { ...input, updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    return data as SettingRecord | null;
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
