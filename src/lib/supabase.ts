import { createClient } from "@supabase/supabase-js";

// Read from .env.local (never committed). Both values are safe in the browser:
// the publishable key only allows what the RLS policies allow.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    throw new Error("Missing Supabase settings: copy .env.example to env.local and fill in your project's values.");
}

// The One Supabase client the whole app shares
export const supabase = createClient(supabaseUrl, supabaseKey);
