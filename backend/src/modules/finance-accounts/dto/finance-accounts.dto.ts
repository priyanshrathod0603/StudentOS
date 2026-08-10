export interface CreateAccountDto {
  name: string;
  type: string;
  balance?: number;
  currency?: string;
}

export interface UpdateAccountDto {
  name?: string;
  type?: string;
  balance?: number;
  currency?: string;
  isDefault?: boolean;
}