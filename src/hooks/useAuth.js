// src/hooks/useAuth.js
// ----------------------------------------------------------------------------
// Tracks the current admin (Supabase Auth session + admin-table membership).
// Components that need it can call useAuth() and get { admin, loading }.
// ----------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { getCurrentAdmin, onAuthChange } from '../lib/authApi';

export function useAuth() {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    // Initial check on mount
    (async () => {
      try {
        const a = await getCurrentAdmin();
        if (mounted) setAdmin(a);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    // Re-check whenever Supabase Auth state changes (login, logout, refresh).
    const unsubscribe = onAuthChange(async () => {
      const a = await getCurrentAdmin();
      if (mounted) setAdmin(a);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return { admin, loading, isAdmin: Boolean(admin) };
}
