import { supabase } from '../../../config/supabase';
import type { NoteRecord } from '../types/notes.types';

export class NotesRepository {
  private readonly table = 'notes';

  async findAll(profileId: string): Promise<NoteRecord[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []).map(row => ({
      id: row.id,
      profileId: row.profile_id,
      title: row.title,
      content: row.content || '',
      pinned: row.pinned ?? false,
      tags: row.tags ?? [],
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })) as NoteRecord[];
  }

  async findById(id: string, profileId: string): Promise<NoteRecord | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.title,
      content: data.content || '',
      pinned: data.pinned ?? false,
      tags: data.tags ?? [],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as NoteRecord;
  }

  async create(input: Record<string, unknown>, profileId: string): Promise<NoteRecord> {
    const payload = {
      profile_id: profileId,
      title: (input.title || 'Untitled Note') as string,
      content: (input.content || '') as string,
      pinned: Boolean(input.pinned),
      tags: Array.isArray(input.tags) ? input.tags : [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.title,
      content: data.content || '',
      pinned: data.pinned ?? false,
      tags: data.tags ?? [],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as NoteRecord;
  }

  async update(id: string, profileId: string, input: Record<string, unknown>): Promise<NoteRecord | null> {
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.title !== undefined) payload.title = input.title;
    if (input.content !== undefined) payload.content = input.content;
    if (input.pinned !== undefined) payload.pinned = Boolean(input.pinned);
    if (input.tags !== undefined) payload.tags = input.tags;

    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.title,
      content: data.content || '',
      pinned: data.pinned ?? false,
      tags: data.tags ?? [],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    } as NoteRecord;
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
