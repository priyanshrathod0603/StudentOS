import { supabase } from '../../../config/supabase';
import type { AttendanceRecord } from '../types/attendance.types';

export class AttendanceRepository {
  private readonly table = 'attendance_records';

  async findAll(profileId: string): Promise<AttendanceRecord[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []).map(row => ({
      id: row.id,
      profileId: row.profile_id,
      subject: row.notes || 'General Lecture',
      status: row.status || 'present',
      date: row.date || new Date().toISOString().split('T')[0],
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })) as AttendanceRecord[];
  }

  async findById(id: string, profileId: string): Promise<AttendanceRecord | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      subject: data.notes || 'General Lecture',
      status: data.status || 'present',
      date: data.date || new Date().toISOString().split('T')[0],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as AttendanceRecord;
  }

  async create(input: Record<string, unknown>, profileId: string): Promise<AttendanceRecord> {
    const payload = {
      profile_id: profileId,
      date: input.date || new Date().toISOString().split('T')[0],
      status: input.status || 'present',
      notes: input.subject || input.notes || 'General Lecture',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return {
      id: data.id,
      profileId: data.profile_id,
      subject: data.notes || 'General Lecture',
      status: data.status || 'present',
      date: data.date,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as AttendanceRecord;
  }

  async update(id: string, profileId: string, input: Record<string, unknown>): Promise<AttendanceRecord | null> {
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.date) payload.date = input.date;
    if (input.status) payload.status = input.status;
    if (input.subject || input.notes) payload.notes = input.subject || input.notes;

    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      subject: data.notes || 'General Lecture',
      status: data.status || 'present',
      date: data.date,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as AttendanceRecord;
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
