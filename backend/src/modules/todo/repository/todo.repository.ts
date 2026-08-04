import { supabase } from '../../../config/supabase';
import type { TodoRecord } from '../types/todo.types';

export class TodoRepository {
  private readonly table = 'todos';

  async findAll(profileId: string): Promise<TodoRecord[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []).map(row => ({
      id: row.id,
      profileId: row.profile_id,
      title: row.title,
      completed: row.completed ?? false,
      priority: row.priority ?? 'medium',
      dueDate: row.due_date,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })) as TodoRecord[];
  }

  async findById(id: string, profileId: string): Promise<TodoRecord | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.title,
      completed: data.completed ?? false,
      priority: data.priority ?? 'medium',
      dueDate: data.due_date,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as TodoRecord;
  }

  async create(input: Record<string, unknown>, profileId: string): Promise<TodoRecord> {
    const payload = {
      profile_id: profileId,
      title: (input.title || 'New Task') as string,
      completed: Boolean(input.completed),
      priority: input.priority || 'medium',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.title,
      completed: data.completed ?? false,
      priority: data.priority ?? 'medium',
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as TodoRecord;
  }

  async update(id: string, profileId: string, input: Record<string, unknown>): Promise<TodoRecord | null> {
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.title !== undefined) payload.title = input.title;
    if (input.completed !== undefined) payload.completed = Boolean(input.completed);
    if (input.priority !== undefined) payload.priority = input.priority;

    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.title,
      completed: data.completed ?? false,
      priority: data.priority ?? 'medium',
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as TodoRecord;
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
