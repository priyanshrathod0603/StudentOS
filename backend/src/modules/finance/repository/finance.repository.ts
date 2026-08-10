import { supabase } from '../../../config/supabase';

const VALID_TRANSACTION_TYPES = ['income', 'expense', 'transfer', 'investment', 'savings', 'borrow', 'lend'] as const;
type TransactionType = typeof VALID_TRANSACTION_TYPES[number];

function normalizeType(type: string): TransactionType {
  return VALID_TRANSACTION_TYPES.includes(type as TransactionType) ? type as TransactionType : 'expense';
}

export class FinanceRepository {
  private readonly table = 'finance_transactions';
  private readonly accountsTable = 'finance_accounts';

  private async accountNames(profileId: string): Promise<Map<string, string>> {
    const { data, error } = await supabase
      .from(this.accountsTable)
      .select('id, name')
      .eq('profile_id', profileId);
    if (error) throw error;
    return new Map((data ?? []).map(account => [account.id, account.name]));
  }

  private toTransaction(row: any, accounts: Map<string, string>): Record<string, unknown> {
    let metadata: Record<string, unknown> = {};
    try {
      metadata = row.description ? JSON.parse(row.description) : {};
    } catch {
      metadata = { title: row.description };
    }
    return {
      id: row.id,
      profileId: row.profile_id,
      title: metadata.title || row.title || 'Transaction',
      amount: Number(row.amount) || 0,
      type: row.type || 'expense',
      category: metadata.category || 'General',
      accountId: row.account_id || undefined,
      account: row.account_id ? accounts.get(row.account_id) : undefined,
      date: row.occurred_at,
      notes: metadata.notes || undefined,
      recurring: metadata.recurring === true,
      recurringPeriod: metadata.recurringPeriod || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private async ensureAccount(accountId: string, profileId: string): Promise<void> {
    const { data, error } = await supabase
      .from(this.accountsTable)
      .select('id')
      .eq('id', accountId)
      .eq('profile_id', profileId)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('Selected account was not found');
  }

  async findAll(profileId: string): Promise<Record<string, unknown>[]> {
    const { data, error } = await supabase.from(this.table).select('*').eq('profile_id', profileId).order('occurred_at', { ascending: false });
    if (error) throw error;
    const accounts = await this.accountNames(profileId);
    return (data ?? []).map(row => this.toTransaction(row, accounts));
  }

  async findById(id: string, profileId: string): Promise<Record<string, unknown> | null> {
    const { data, error } = await supabase.from(this.table).select('*').eq('id', id).eq('profile_id', profileId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return this.toTransaction(data, await this.accountNames(profileId));
  }

  async create(input: Record<string, unknown>, profileId: string): Promise<Record<string, unknown>> {
    const accountId = input.accountId as string;
    await this.ensureAccount(accountId, profileId);

    const payload = {
      profile_id: profileId,
      account_id: accountId,
      type: normalizeType(input.type as string),
      amount: Number(input.amount) || 0,
      description: JSON.stringify({
        title: input.title,
        category: input.category,
        notes: input.notes || undefined,
        recurring: input.recurring === true,
        recurringPeriod: input.recurringPeriod || undefined,
      }),
      occurred_at: input.date ? new Date(input.date as string).toISOString() : new Date().toISOString(),
    };

    const { data, error } = await supabase.from(this.table).insert(payload).select('*').single();
    if (error) throw error;
    return this.toTransaction(data, await this.accountNames(profileId));
  }

  async update(id: string, profileId: string, input: Record<string, unknown>): Promise<Record<string, unknown> | null> {
    const existing = await this.findById(id, profileId);
    if (!existing) return null;
    const payload: Record<string, unknown> = {};

    if (input.type) payload.type = normalizeType(input.type as string);
    if (input.amount !== undefined) payload.amount = Number(input.amount) || 0;
    const metadata = {
      title: input.title ?? existing.title,
      category: input.category ?? existing.category,
      notes: input.notes ?? existing.notes,
      recurring: input.recurring ?? existing.recurring,
      recurringPeriod: input.recurringPeriod ?? existing.recurringPeriod,
    };
    payload.description = JSON.stringify(metadata);
    if (input.date) payload.occurred_at = new Date(input.date as string).toISOString();

    if (input.accountId !== undefined) {
      await this.ensureAccount(input.accountId as string, profileId);
      payload.account_id = input.accountId;
    }

    const { data, error } = await supabase.from(this.table).update(payload).eq('id', id).eq('profile_id', profileId).select('*').single();
    if (error) throw error;
    if (!data) return null;
    return this.toTransaction(data, await this.accountNames(profileId));
  }

  async remove(id: string, profileId: string): Promise<void> {
    const { error } = await supabase.from(this.table).delete().eq('id', id).eq('profile_id', profileId);
    if (error) throw error;
  }
}
