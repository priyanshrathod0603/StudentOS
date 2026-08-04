import { supabase } from '../../../config/supabase';
import type { StudySessionRecord } from '../types/study-planner.types';

export class StudyPlannerRepository {
  private readonly table = 'study_sessions';

  async findAll(profileId: string): Promise<StudySessionRecord[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []).map(row => ({
      id: row.id,
      profileId: row.profile_id,
      title: row.title,
      durationMinutes: row.duration_minutes ?? 60,
      completed: row.completed ?? false,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })) as StudySessionRecord[];
  }

  async findById(id: string, profileId: string): Promise<StudySessionRecord | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.title,
      durationMinutes: data.duration_minutes ?? 60,
      completed: data.completed ?? false,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as StudySessionRecord;
  }

  async create(input: Record<string, unknown>, profileId: string): Promise<StudySessionRecord> {
    const payload = {
      profile_id: profileId,
      title: (input.title || 'Study Session') as string,
      duration_minutes: Number(input.durationMinutes) || 60,
      completed: Boolean(input.completed),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.title,
      durationMinutes: data.duration_minutes ?? 60,
      completed: data.completed ?? false,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as StudySessionRecord;
  }

  async update(id: string, profileId: string, input: Record<string, unknown>): Promise<StudySessionRecord | null> {
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.title !== undefined) payload.title = input.title;
    if (input.durationMinutes !== undefined) payload.duration_minutes = Number(input.durationMinutes) || 60;
    if (input.completed !== undefined) payload.completed = Boolean(input.completed);

    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.title,
      durationMinutes: data.duration_minutes ?? 60,
      completed: data.completed ?? false,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as StudySessionRecord;
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
