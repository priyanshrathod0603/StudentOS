import { supabase } from '../../../config/supabase';
import type { CalendarEventRecord } from '../types/calendar.types';

export class CalendarRepository {
  private readonly table = 'calendar_events';

  async findAll(profileId: string): Promise<CalendarEventRecord[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []).map(row => ({
      id: row.id,
      profileId: row.profile_id,
      title: row.title,
      description: row.description,
      startsAt: row.starts_at,
      date: row.starts_at ? row.starts_at.split('T')[0] : new Date().toISOString().split('T')[0],
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })) as CalendarEventRecord[];
  }

  async findById(id: string, profileId: string): Promise<CalendarEventRecord | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.title,
      description: data.description,
      startsAt: data.starts_at,
      date: data.starts_at ? data.starts_at.split('T')[0] : new Date().toISOString().split('T')[0],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as CalendarEventRecord;
  }

  async create(input: Record<string, unknown>, profileId: string): Promise<CalendarEventRecord> {
    const startsAt = (input.startsAt || (input.date ? `${input.date}T00:00:00Z` : new Date().toISOString())) as string;
    const payload = {
      profile_id: profileId,
      title: (input.title || 'New Event') as string,
      description: (input.description || input.type || 'Event') as string,
      starts_at: startsAt,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.title,
      description: data.description,
      startsAt: data.starts_at,
      date: data.starts_at ? data.starts_at.split('T')[0] : new Date().toISOString().split('T')[0],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as CalendarEventRecord;
  }

  async update(id: string, profileId: string, input: Record<string, unknown>): Promise<CalendarEventRecord | null> {
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.title !== undefined) payload.title = input.title;
    if (input.description || input.type) payload.description = input.description || input.type;
    if (input.date || input.startsAt) payload.starts_at = input.startsAt || `${input.date}T00:00:00Z`;

    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.title,
      description: data.description,
      startsAt: data.starts_at,
      date: data.starts_at ? data.starts_at.split('T')[0] : new Date().toISOString().split('T')[0],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as CalendarEventRecord;
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
