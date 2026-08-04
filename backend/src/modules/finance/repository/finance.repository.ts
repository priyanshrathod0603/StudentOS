import { supabase } from '../../../config/supabase';
import type { FinanceAccountRecord } from '../types/finance.types';

export class FinanceRepository {
  private readonly table = 'finance_transactions';

  async findAll(profileId: string): Promise<Record<string, unknown>[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId);
    if (error) throw error;
    return (data ?? []).map(row => ({
      id: row.id,
      profileId: row.profile_id,
      title: row.description || 'Transaction',
      amount: Number(row.amount) || 0,
      type: row.type || 'expense',
      category: row.description || 'General',
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async findById(id: string, profileId: string): Promise<Record<string, unknown> | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.description || 'Transaction',
      amount: Number(data.amount) || 0,
      type: data.type || 'expense',
      category: data.description || 'General',
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async create(input: Record<string, unknown>, profileId: string): Promise<Record<string, unknown>> {
    const payload = {
      profile_id: profileId,
      type: input.type === 'income' ? 'income' : 'expense',
      amount: Number(input.amount) || 0,
      description: (input.title || input.category || 'Transaction') as string,
      occurred_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.description || 'Transaction',
      amount: Number(data.amount) || 0,
      type: data.type || 'expense',
      category: data.description || 'General',
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async update(id: string, profileId: string, input: Record<string, unknown>): Promise<Record<string, unknown> | null> {
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.type) payload.type = input.type === 'income' ? 'income' : 'expense';
    if (input.amount !== undefined) payload.amount = Number(input.amount) || 0;
    if (input.title || input.category) payload.description = input.title || input.category;

    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      title: data.description || 'Transaction',
      amount: Number(data.amount) || 0,
      type: data.type || 'expense',
      category: data.description || 'General',
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
