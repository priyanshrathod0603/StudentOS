import type { PublicProfile } from '../repository/auth.repository';

export interface AuthRepositoryInterface {
  register(input: { email: string; fullName: string; firebaseUid: string; recoveryQuestion: string; recoveryAnswer: string; password: string }): Promise<{ profile: PublicProfile }>;
  login(input: { email: string; password: string }): Promise<{ profile: PublicProfile }>;
  forgotPassword(input: { email: string }): Promise<{ email: string; sent: boolean }>;
  verifyRecoveryAnswer(input: { answer: string }, profileId: string): Promise<{ valid: boolean }>;
  updatePassword(profileId: string, password: string): Promise<{ profile: PublicProfile }>;
}
