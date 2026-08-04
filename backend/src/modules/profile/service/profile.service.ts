import { BaseService } from '../../../services/shared/base.service';
import { ProfileRepository } from '../repository/profile.repository';

export class ProfileService extends BaseService {
  constructor(private readonly repository = new ProfileRepository()) { super(); }

  async me(profileId: string) { return this.repository.findByFirebaseUid(profileId); }

  async update(profileId: string, input: any) { return this.repository.update(profileId, input); }
}
