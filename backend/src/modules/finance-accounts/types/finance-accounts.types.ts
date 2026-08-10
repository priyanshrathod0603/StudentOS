export interface FinanceAccountRecord {
  id: string;
  profileId: string;
  name: string;
  type: string;
  balance: number;
  currency: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}