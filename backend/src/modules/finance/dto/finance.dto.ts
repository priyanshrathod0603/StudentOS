export interface CreateDto {
  title: string;
  amount: number;
  type: string;
  category: string;
  accountId: string;
  date: string;
  notes?: string;
  recurring?: boolean;
  recurringPeriod?: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

export interface UpdateDto extends Partial<CreateDto> {}
