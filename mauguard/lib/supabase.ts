import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

console.log("🔧 Supabase module loading...");

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

console.log("🔧 Supabase URL:", SUPABASE_URL ? "SET" : "MISSING");
console.log("🔧 Supabase KEY:", SUPABASE_KEY ? "SET" : "MISSING");

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error("❌ Missing Supabase environment variables!");
  throw new Error('Missing Supabase environment variables. Check .env file.');
}

console.log("🔧 Creating Supabase client...");
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

console.log("✅ Supabase client created successfully");
