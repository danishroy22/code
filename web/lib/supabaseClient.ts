import { createClient } from '@supabase/supabase-js';

// Client-side (browser) should use anon key; server scripts should use service role key via env.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  // For safety, we export a null client if env is missing. Always set env vars in your local .env.local
  console.warn('Supabase client not initialized. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local');
}

export const supabase = createClient(SUPABASE_URL || '', SUPABASE_ANON_KEY || '');
