import { createClient } from '@supabase/supabase-js';
import { env } from '../env.js';

export interface Interview {
  id: string;
  title: string;
  job_position?: string;
  company_name?: string;
  job_description?: string;
  transcript_file?: string;
  report_data?: any;
  emotion_data?: any;
  avatar_id?: string;
  voice_id?: string;
  duration?: number;
  status: string;
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface Database {
  public: {
    Tables: {
      interviews: {
        Row: Interview;
        Insert: Omit<Interview, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Interview, 'id' | 'created_at' | 'updated_at'>>;
      };
    };
  };
}

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient<Database>(supabaseUrl, supabaseKey);

// Server-side client with service role for admin operations
export const createServerSupabaseClient = () => {
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!serviceRoleKey) {
    throw new Error('Missing Supabase service role key');
  }
  
  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
};