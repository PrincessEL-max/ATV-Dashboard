import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

// If env vars are missing, `supabase` stays null and the app shows a
// setup screen instead of crashing — see App.jsx.
export const supabase = supabaseConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null
