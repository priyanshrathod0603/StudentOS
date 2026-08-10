import { BaseService } from '../../../services/shared/base.service';
import { FinanceAccountRepository } from '../repository/finance-accounts.repository';
import type { CreateAccountDto, UpdateAccountDto } from '../dto/finance-accounts.dto';

export class FinanceAccountService extends BaseService {
  constructor(private readonly repository = new FinanceAccountRepository()) {
    super();
  }

  async list(profileId: string) {
    return this.repository.findAll(profileId);
  }

  async get(id: string, profileId: string) {
    return this.repository.findById(id, profileId);
  }

  async create(input: CreateAccountDto, profileId: string) {
    return this.repository.create(input as any, profileId);
  }

  async update(id: string, profileId: string, input: UpdateAccountDto) {
    return this.repository.update(id, profileId, input as any);
  }

  async remove(id: string, profileId: string) {
    await this.repository.remove(id, profileId);
  }
}