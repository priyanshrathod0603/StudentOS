export interface NotificationsRepository {
  findAll(profileId: string): Promise<unknown[]>;
  findById(id: string, profileId: string): Promise<unknown | null>;
  create(input: unknown, profileId: string): Promise<unknown>;
  update(id: string, profileId: string, input: unknown): Promise<unknown | null>;
  remove(id: string, profileId: string): Promise<void>;
}
