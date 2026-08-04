import { hashValue } from '../../../utils/crypto';
import { supabase } from '../../../config/supabase';

export interface Profile {
  id: string;
  firebase_uid: string;
  email: string;
  full_name: string;
  recovery_question: string | null;
  recovery_answer_hash: string | null;
  password_hash: string | null;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface PublicProfile {
  id: string;
  firebase_uid: string;
  email: string;
  full_name: string;
  recovery_question: string | null;
  role: string;
  created_at: string;
  updated_at: string;
}

function toPublicProfile(profile: {
  id: string;
  firebase_uid: string;
  email: string;
  full_name: string;
  recovery_question: string | null;
  role: string;
  created_at: string;
  updated_at: string;
  password_hash?: string | null;
  recovery_answer_hash?: string | null;
}): PublicProfile {
  return {
    id: profile.id,
    firebase_uid: profile.firebase_uid,
    email: profile.email,
    full_name: profile.full_name,
    recovery_question: profile.recovery_question,
    role: profile.role,
    created_at: profile.created_at,
    updated_at: profile.updated_at,
  };
}

export class AuthRepository {
  async register(input: { email: string; fullName: string; firebaseUid: string; recoveryQuestion: string; recoveryAnswer: string; password: string }): Promise<{ profile: PublicProfile }> {
    const { data: existing, error: findError } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', input.email)
      .single();

    if (findError && findError.code !== 'PGRST116') {
      throw new Error('Database error');
    }

    if (existing) {
      throw new Error('User already exists');
    }

    const insertData = {
      email: input.email,
      full_name: input.fullName,
      firebase_uid: input.firebaseUid,
      recovery_question: input.recoveryQuestion,
      recovery_answer_hash: hashValue(input.recoveryAnswer),
      password_hash: hashValue(input.password),
    };

    const { data: profile, error: insertError } = await supabase
      .from('profiles')
      .insert(insertData)
      .select()
      .single();

    if (insertError) {
      throw new Error('Failed to create profile');
    }

    return { profile: toPublicProfile(profile) };
  }

  async login(input: { email: string; password: string }): Promise<{ profile: PublicProfile }> {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('id, firebase_uid, email, full_name, recovery_question, password_hash, role, created_at, updated_at')
      .eq('email', input.email)
      .single();

    if (error || !profile) {
      throw new Error('Invalid credentials');
    }

    if (!profile.password_hash) {
      throw new Error('Password not configured for this account');
    }

    const valid = profile.password_hash === hashValue(input.password);
    if (!valid) {
      throw new Error('Invalid credentials');
    }

    return { profile: toPublicProfile(profile) };
  }

  async forgotPassword(input: { email: string }): Promise<{ email: string; sent: boolean }> {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', input.email)
      .single();

    if (error || !profile) {
      return { email: input.email, sent: true };
    }

    return { email: input.email, sent: true };
  }

  async verifyRecoveryAnswer(input: { answer: string }, profileId: string): Promise<{ valid: boolean }> {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('recovery_answer_hash')
      .eq('firebase_uid', profileId)
      .single();

    if (error || !profile || !profile.recovery_answer_hash) {
      return { valid: false };
    }

    const valid = profile.recovery_answer_hash === hashValue(input.answer);
    return { valid };
  }

  async updatePassword(profileId: string, password: string): Promise<{ profile: PublicProfile }> {
    const { data: profile, error } = await supabase
      .from('profiles')
      .update({ password_hash: hashValue(password), updated_at: new Date().toISOString() })
      .eq('firebase_uid', profileId)
      .select('id, firebase_uid, email, full_name, recovery_question, role, created_at, updated_at')
      .single();

    if (error || !profile) {
      throw new Error('Failed to update password');
    }

    return { profile: toPublicProfile(profile) };
  }
}
