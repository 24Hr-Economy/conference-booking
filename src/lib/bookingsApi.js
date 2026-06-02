// src/lib/bookingsApi.js
// ----------------------------------------------------------------------------
// All Supabase reads/writes for bookings. Single-room version: no room
// concept at all. Includes a public RPC for QR-code check-ins.
// ----------------------------------------------------------------------------
import { supabase } from './supabaseClient';

// ---------- Bookings -------------------------------------------------------

/**
 * Fetch bookings, optionally filtered by status.
 * Sorted chronologically (earliest first).
 */
export async function fetchBookings({ status = null } = {}) {
  let query = supabase
    .from('bookings')
    .select('*')
    .order('booking_date', { ascending: true })
    .order('start_time', { ascending: true });

  if (status) query = query.eq('status', status);

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

/**
 * Check whether a proposed booking would overlap with an existing one.
 * Two intervals [a_start, a_end) and [b_start, b_end) overlap iff
 *   a_start < b_end  AND  b_start < a_end.
 *
 * Client-side guard for fast feedback. The DATABASE also enforces this
 * via an EXCLUDE constraint (see schema.sql).
 */
export async function hasConflict({ date, startTime, endTime, excludeId = null }) {
  let query = supabase
    .from('bookings')
    .select('id, start_time, end_time')
    .eq('booking_date', date)
    .neq('status', 'cancelled')
    .lt('start_time', endTime)
    .gt('end_time', startTime);

  if (excludeId) query = query.neq('id', excludeId);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).length > 0;
}

export async function createBooking(payload) {
  const { data, error } = await supabase
    .from('bookings')
    .insert([{ ...payload, status: payload.status ?? 'pending' }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateBookingStatus(id, status) {
  const { data, error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBooking(id) {
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) throw error;
  return true;
}

// ---------- Check-in (public, no auth) -------------------------------------

/**
 * Mark a booking as checked in by its token. Calls a SECURITY DEFINER
 * function so it works without login. Returns the updated booking, or
 * null if the token doesn't match a confirmed booking.
 */
export async function checkInByToken(token) {
  const { data, error } = await supabase.rpc('check_in_booking', {
    p_token: token,
  });
  if (error) throw error;
  return data?.[0] ?? null;
}

// ---------- Realtime -------------------------------------------------------

/**
 * Subscribe to realtime INSERT/UPDATE/DELETE on the bookings table.
 * Returns an unsubscribe function.
 */
export function subscribeToBookings(onChange) {
  const channel = supabase
    .channel('bookings-realtime')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'bookings' },
      (payload) => onChange(payload)
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
