import { supabase } from '../../../config/supabase';
import type { FinanceAccountRecord } from '../types/finance-accounts.types';

const VALID_ACCOUNT_TYPES = ['wallet', 'bank', 'upi', 'card', 'cash', 'investment', 'savings'] as const;
type AccountType = typeof VALID_ACCOUNT_TYPES[number];

function normalizeAccountType(type: string): AccountType {
  return VALID_ACCOUNT_TYPES.includes(type as AccountType) ? type as AccountType : 'wallet';
}

export class FinanceAccountRepository {
  private readonly table = 'finance_accounts';
  private readonly transactionsTable = 'finance_transactions';

  private async balances(profileId: string): Promise<Map<string, number>> {
    const { data, error } = await supabase
      .from(this.transactionsTable)
      .select('account_id, type, amount')
      .eq('profile_id', profileId);
    if (error) throw error;

    const changes = new Map<string, number>();
    for (const transaction of data ?? []) {
      if (!transaction.account_id) continue;
      const amount = Number(transaction.amount) || 0;
      const direction = transaction.type === 'income' || transaction.type === 'borrow' ? 1 : -1;
      changes.set(transaction.account_id, (changes.get(transaction.account_id) || 0) + amount * direction);
    }
    return changes;
  }

  async findAll(profileId: string): Promise<Record<string, unknown>[]> {
    const { data, error } = await supabase
      .from(this.table)
      .select('*')
      .eq('profile_id', profileId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    const transactionBalances = await this.balances(profileId);
    return (data ?? []).map(row => ({
      id: row.id,
      profileId: row.profile_id,
      name: row.name,
      type: row.type,
      balance: (Number(row.balance) || 0) + (transactionBalances.get(row.id) || 0),
      currency: 'INR',
      isDefault: row.is_default || false,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async findById(id: string, profileId: string): Promise<Record<string, unknown> | null> {
    const { data, error } = await supabase
      .from(this.table)
      .select('*')
      .eq('id', id)
      .eq('profile_id', profileId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      name: data.name,
      type: data.type,
      balance: Number(data.balance) || 0,
      currency: 'INR',
      isDefault: data.is_default || false,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async create(input: Record<string, unknown>, profileId: string): Promise<Record<string, unknown>> {
    const payload = {
      profile_id: profileId,
      name: (input.name || 'Account') as string,
      type: normalizeAccountType(input.type as string),
      balance: Number(input.balance) || 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return {
      id: data.id,
      profileId: data.profile_id,
      name: data.name,
      type: data.type,
      balance: Number(data.balance) || 0,
      currency: 'INR',
      isDefault: data.is_default || false,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async update(id: string, profileId: string, input: Record<string, unknown>): Promise<Record<string, unknown> | null> {
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.name) payload.name = input.name;
    if (input.type) payload.type = normalizeAccountType(input.type as string);
    if (input.balance !== undefined) payload.balance = Number(input.balance) || 0;

    const { data, error } = await supabase
      .from(this.table)
      .update(payload)
      .eq('id', id)
      .eq('profile_id', profileId)
      .select('*')
      .single();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      profileId: data.profile_id,
      name: data.name,
      type: data.type,
      balance: Number(data.balance) || 0,
      currency: 'INR',
      isDefault: data.is_default || false,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
