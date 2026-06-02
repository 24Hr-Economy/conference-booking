// src/hooks/useBookings.js
// ----------------------------------------------------------------------------
// Single source of truth for bookings in the UI. Loads initial data,
// subscribes to Supabase realtime, and exposes derived stats.
// ----------------------------------------------------------------------------
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchBookings, subscribeToBookings } from '../lib/bookingsApi';
import { isSupabaseConfigured } from '../lib/supabaseClient';

export function useBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      setError(null);
      const b = await fetchBookings();
      if (!mounted.current) return;
      setBookings(b);
    } catch (err) {
      if (!mounted.current) return;
      setError(err.message ?? 'Failed to load bookings');
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Realtime subscription — re-fetch on any change.
  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    const unsubscribe = subscribeToBookings(() => refresh());
    return unsubscribe;
  }, [refresh]);

  // Derived stats for the dashboard cards.
  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return {
      total: bookings.length,
      confirmed: bookings.filter((b) => b.status === 'confirmed').length,
      pending: bookings.filter((b) => b.status === 'pending').length,
      cancelled: bookings.filter((b) => b.status === 'cancelled').length,
      checkedIn: bookings.filter((b) => b.checked_in_at).length,
      today: bookings.filter(
        (b) => b.booking_date === today && b.status !== 'cancelled'
      ).length,
      upcoming: bookings.filter(
        (b) => b.booking_date >= today && b.status !== 'cancelled'
      ).length,
    };
  }, [bookings]);

  return { bookings, loading, error, refresh, stats };
}
