// src/pages/CheckInPage.jsx
// ----------------------------------------------------------------------------
// Public page reached by scanning a booking's QR code. Reads ?token=...
// from the URL, calls the public check-in RPC, and shows a confirmation.
// ----------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2, MapPin, ArrowLeft } from 'lucide-react';
import { checkInByToken } from '../lib/bookingsApi.js';
import { ROOM_NAME } from '../lib/supabaseClient.js';
import { formatDate, formatTimeRange } from '../utils/format.js';

export default function CheckInPage() {
  const [params] = useSearchParams();
  const token = params.get('token');

  const [state, setState] = useState({ loading: true, booking: null, error: null });

  useEffect(() => {
    if (!token) {
      setState({ loading: false, booking: null, error: 'No check-in code provided.' });
      return;
    }
    (async () => {
      try {
        const booking = await checkInByToken(token);
        if (!booking) {
          setState({
            loading: false,
            booking: null,
            error:
              'This check-in code is invalid or the booking is not confirmed yet.',
          });
          return;
        }
        setState({ loading: false, booking, error: null });
      } catch (err) {
        setState({
          loading: false,
          booking: null,
          error: err?.message ?? 'Could not check in. Please try again.',
        });
      }
    })();
  }, [token]);

  return (
    <div className="grain min-h-screen flex items-center justify-center px-5 py-10 bg-cream-50 dark:bg-ink-900">
      <div className="relative z-[2] w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-ink-500 dark:text-ink-400 hover:text-ink-800 dark:hover:text-cream-50 mb-6"
        >
          <ArrowLeft size={14} /> Home
        </Link>

        <div className="card p-8 dark:bg-ink-800 dark:border-ink-700">
          {state.loading && (
            <div className="text-center py-8">
              <Loader2 className="animate-spin mx-auto text-brass-500 mb-3" size={32} />
              <p className="text-ink-500 dark:text-ink-300">Checking you in…</p>
            </div>
          )}

          {!state.loading && state.error && (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-full bg-rust-500/15 mx-auto flex items-center justify-center mb-4">
                <XCircle className="text-rust-600" size={28} />
              </div>
              <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-cream-50 mb-2">
                Check-in failed
              </h2>
              <p className="text-sm text-ink-500 dark:text-ink-300 mb-6">
                {state.error}
              </p>
              <Link to="/" className="btn-primary">Back to home</Link>
            </div>
          )}

          {!state.loading && state.booking && (
            <div className="text-center py-2">
              <div className="w-14 h-14 rounded-full bg-sage-500/15 mx-auto flex items-center justify-center mb-4">
                <CheckCircle2 className="text-sage-600" size={28} />
              </div>
              <h2 className="font-display text-2xl font-semibold text-ink-900 dark:text-cream-50 mb-1">
                You&rsquo;re checked in
              </h2>
              <p className="text-sm text-ink-500 dark:text-ink-300 mb-6">
                Welcome, {state.booking.full_name.split(' ')[0]}. Enjoy your meeting.
              </p>

              <div className="bg-cream-100 dark:bg-ink-700 rounded-lg p-4 text-left text-sm space-y-2">
                <Row icon={MapPin} label="Room" value={ROOM_NAME} />
                <Row
                  label="Date"
                  value={formatDate(state.booking.booking_date)}
                />
                <Row
                  label="Time"
                  value={formatTimeRange(
                    state.booking.start_time,
                    state.booking.end_time
                  )}
                />
                <Row label="Purpose" value={state.booking.purpose} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-ink-500 dark:text-ink-400 flex items-center gap-1.5">
        {Icon && <Icon size={13} />}
        {label}
      </span>
      <span className="text-ink-800 dark:text-cream-100 font-medium text-right">
        {value}
      </span>
    </div>
  );
}
