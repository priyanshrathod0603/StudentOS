export interface RegisterDto { email: string; fullName: string; firebaseUid: string; recoveryQuestion: string; recoveryAnswer: string; password: string; }
export interface LoginDto { email: string; password: string; }
export interface ForgotPasswordDto { email: string; }
