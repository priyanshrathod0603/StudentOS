import { BaseService } from '../../../services/shared/base.service';
import { AuthRepository } from '../repository/auth.repository';

export class AuthService extends BaseService {
  constructor(private readonly repository = new AuthRepository()) { super(); }

  async register(input: { email: string; fullName: string; firebaseUid: string; recoveryQuestion: string; recoveryAnswer: string; password: string }) {
    return this.repository.register(input);
  }

  async login(input: { email: string; password: string }) {
    return this.repository.login(input);
  }

  async forgotPassword(input: { email: string }) {
    return this.repository.forgotPassword(input);
  }

  async verifyRecoveryAnswer(input: { answer: string }, profileId: string) {
    return this.repository.verifyRecoveryAnswer(input, profileId);
  }

  async updatePassword(profileId: string, password: string) {
    return this.repository.updatePassword(profileId, password);
  }
}
