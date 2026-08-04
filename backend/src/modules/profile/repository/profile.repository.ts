import { supabase } from '../../../config/supabase';

export class ProfileRepository {
  async findByFirebaseUid(firebaseUid: string) {
    const { data, error } = await supabase.from('profiles').select('*').eq('firebase_uid', firebaseUid).maybeSingle();
    if (error) throw error;
    return data;
  }

  async update(profileId: string, input: any) {
    const { data, error } = await supabase.from('profiles').update(input).eq('firebase_uid', profileId).select('*').single();
    if (error) throw error;
    return data;
  }
}
