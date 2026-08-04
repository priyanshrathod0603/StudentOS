import { supabase } from '../../../config/supabase';
import type { AssignmentRecord } from '../types/assignments.types';

export class AssignmentsRepository {
  private readonly table = 'assignments';

  async findAll(profileId: string): Promise<AssignmentRecord[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []).map(row => ({
      id: row.id,
      profileId: row.profile_id,
      title: row.title,
      subject: row.description || '',
      dueDate: row.due_date,
      priority: row.priority ?? 'medium',
      completed: row.completed ?? false,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })) as AssignmentRecord[];
  }

  async findById(id: string, profileId: string): Promise<AssignmentRecord | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.title,
      subject: data.description || '',
      dueDate: data.due_date,
      priority: data.priority ?? 'medium',
      completed: data.completed ?? false,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as AssignmentRecord;
  }

  async create(input: Record<string, unknown>, profileId: string): Promise<AssignmentRecord> {
    const payload = {
      profile_id: profileId,
      title: (input.title || 'New Assignment') as string,
      description: (input.subject || input.description || '') as string,
      due_date: (input.dueDate || new Date().toISOString().split('T')[0]) as string,
      priority: input.priority || 'medium',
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
      subject: data.description || '',
      dueDate: data.due_date,
      priority: data.priority ?? 'medium',
      completed: data.completed ?? false,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as AssignmentRecord;
  }

  async update(id: string, profileId: string, input: Record<string, unknown>): Promise<AssignmentRecord | null> {
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.title !== undefined) payload.title = input.title;
    if (input.subject || input.description) payload.description = input.subject || input.description;
    if (input.dueDate !== undefined) payload.due_date = input.dueDate;
    if (input.priority !== undefined) payload.priority = input.priority;
    if (input.completed !== undefined) payload.completed = Boolean(input.completed);

    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.title,
      subject: data.description || '',
      dueDate: data.due_date,
      priority: data.priority ?? 'medium',
      completed: data.completed ?? false,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as AssignmentRecord;
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
