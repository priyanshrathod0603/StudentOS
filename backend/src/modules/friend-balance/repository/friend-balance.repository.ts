import { supabase } from '../../../config/supabase';
import type { FriendBalanceRecord } from '../types/friend-balance.types';

export class FriendBalanceRepository {
  private readonly table = 'friend-balance';

  async findAll(profileId: string): Promise<FriendBalanceRecord[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []) as FriendBalanceRecord[];
  }

  async findById(id: string, profileId: string): Promise<FriendBalanceRecord | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    return (data as FriendBalanceRecord | null) ?? null;
  }

  async create(input: Partial<FriendBalanceRecord>, profileId: string): Promise<FriendBalanceRecord> {
    const payload = { ...input, profile_id: profileId, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return data as FriendBalanceRecord;
  }

  async update(id: string, profileId: string, input: Partial<FriendBalanceRecord>): Promise<FriendBalanceRecord | null> {
    const payload = { ...input, updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    return data as FriendBalanceRecord | null;
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
