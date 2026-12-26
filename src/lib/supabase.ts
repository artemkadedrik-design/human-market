/**
 * Supabase is NOT used in the demo build. This file only prepares the ground.
 *
 * To connect it later:
 *   1. npm install @supabase/supabase-js
 *   2. Create a project at supabase.com and run supabase/schema.sql in the SQL editor.
 *   3. Put VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY into .env (locally) and into
 *      Netlify -> Site configuration -> Environment variables.
 *   4. Create a client with createClient(supabaseConfig.url, supabaseConfig.anonKey)
 *      and implement the DataAdapter interface from ./storage against it.
 */
export const supabaseConfig = {
  url: import.meta.env.VITE_SUPABASE_URL as string | undefined,
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
}

export const isSupabaseConfigured = Boolean(supabaseConfig.url && supabaseConfig.anonKey)
