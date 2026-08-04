import { supabase } from '../../../config/supabase';
import type { NotificationRecord } from '../types/notifications.types';

export class NotificationsRepository {
  private readonly table = 'notifications';

  async findAll(profileId: string): Promise<NotificationRecord[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []) as NotificationRecord[];
  }

  async findById(id: string, profileId: string): Promise<NotificationRecord | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    return (data as NotificationRecord | null) ?? null;
  }

  async create(input: Partial<NotificationRecord>, profileId: string): Promise<NotificationRecord> {
    const payload = { ...input, profile_id: profileId, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return data as NotificationRecord;
  }

  async update(id: string, profileId: string, input: Partial<NotificationRecord>): Promise<NotificationRecord | null> {
    const payload = { ...input, updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    return data as NotificationRecord | null;
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
