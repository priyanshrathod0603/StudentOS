import { BaseService } from '../../../services/shared/base.service';
import { TimetableRepository } from '../repository/timetable.repository';
import type { CreateDto, UpdateDto } from '../dto/timetable.dto';

export class TimetableService extends BaseService {
  constructor(private readonly repository = new TimetableRepository()) {
    super();
  }

  async list(profileId: string) {
    return this.repository.findAll(profileId);
  }

  async get(id: string, profileId: string) {
    return this.repository.findById(id, profileId);
  }

  async create(input: CreateDto, profileId: string) {
    return this.repository.create(input as any, profileId);
  }

  async update(id: string, profileId: string, input: UpdateDto) {
    return this.repository.update(id, profileId, input as any);
  }

  async remove(id: string, profileId: string) {
    await this.repository.remove(id, profileId);
  }
}
