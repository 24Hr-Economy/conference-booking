// src/lib/authApi.js
// ----------------------------------------------------------------------------
// Thin wrapper over Supabase Auth + a check against the `admins` table so
// only whitelisted admin accounts can log into the dashboard.
// ----------------------------------------------------------------------------
import { supabase } from './supabaseClient';

/** Sign in with email + password. Throws on invalid credentials. */
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) throw error;
  return data;
}

/** Sign the current admin out. */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/**
 * Return the current session, or null if not signed in.
 * Also verifies the user exists in the `admins` table — non-admins
 * (random Supabase Auth users) are treated as logged out for this app.
 */
export async function getCurrentAdmin() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) return null;

  // RLS allows the user to read only their own admin row.
  const { data, error } = await supabase
    .from('admins')
    .select('id, email, display_name')
    .eq('id', session.user.id)
    .maybeSingle();

  if (error || !data) {
    // Signed in but not an admin — sign them out silently.
    await supabase.auth.signOut();
    return null;
  }
  return data;
}

/** Subscribe to auth state changes. Returns an unsubscribe function. */
export function onAuthChange(callback) {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (_event, session) => callback(session)
  );
  return () => subscription.unsubscribe();
}
