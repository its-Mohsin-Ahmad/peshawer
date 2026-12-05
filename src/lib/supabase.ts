import { createClient } from '@supabase/supabase-js';

// Retrieve public environment variables, with public project fallback for Vercel/static hosts
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://eekptdqhggovpiuhwccy.supabase.co';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVla3B0ZHFoZ2dvdnBpdWh3Y2N5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0NTIxODgsImV4cCI6MjExMjAyODE4OH0.6LzpSV5tXE7GP6S2jYABp2OTNloh5d6Df0NIHznmrpg';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl !== 'https://your-project.supabase.co'
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

