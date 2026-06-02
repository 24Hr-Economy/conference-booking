// src/lib/supabaseClient.js
// ----------------------------------------------------------------------------
// Centralized Supabase client. Reads credentials from Vite environment vars.
// In dev/local: configure them in `.env.local` (see .env.example).
// In GitHub Actions: configure them as repository secrets and inject at build.
// ----------------------------------------------------------------------------
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Boolean flag the rest of the app uses to render a friendly setup screen
// instead of crashing when env vars are missing (e.g., first-time clone).
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Public room name — used in UI and email templates.
export const ROOM_NAME =
  import.meta.env.VITE_ROOM_NAME || '2nd Floor Conference Room';

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    '[App] Supabase env vars missing. Set VITE_SUPABASE_URL and ' +
      'VITE_SUPABASE_ANON_KEY in .env.local (see README).'
  );
}

// Create a real client when configured; otherwise export `null` so callers
// can branch on `isSupabaseConfigured`.
//
// `persistSession: true` is REQUIRED for admin auth so login survives
// page refreshes. The session lives in localStorage.
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      realtime: { params: { eventsPerSecond: 5 } },
    })
  : null;
