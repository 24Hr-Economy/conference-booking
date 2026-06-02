// src/pages/HomePage.jsx
// ----------------------------------------------------------------------------
// Landing / overview page. Hero, today's schedule, room info, key stats.
// ----------------------------------------------------------------------------
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Sparkles,
  ArrowRight,
  MapPin,
  Clock3,
  CheckCircle2,
} from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Modal from '../components/Modal.jsx';
import BookingForm from '../components/BookingForm.jsx';
import Loader from '../components/Loader.jsx';
import { useBookings } from '../hooks/useBookings.js';
import { ROOM_NAME } from '../lib/supabaseClient.js';
import { formatTimeRange, todayIso, statusBadgeClass } from '../utils/format.js';

export default function HomePage() {
  const { bookings, loading, error, stats, refresh } = useBookings();
  const [showForm, setShowForm] = useState(false);

  const todayBookings = useMemo(() => {
    const today = todayIso();
    return bookings
      .filter((b) => b.booking_date === today && b.status !== 'cancelled')
      .slice(0, 5);
  }, [bookings]);

  if (loading) return <Loader fullPage />;

  return (
    <div className="px-5 md:px-10 py-8 md:py-12 max-w-6xl mx-auto">
      <PageHeader
        eyebrow="Welcome"
        title="Book the room. Run the meeting. That's it."
        description={`A quiet, accountable scheduling system for the ${ROOM_NAME}.`}
      >
        <button onClick={() => setShowForm(true)} className="btn-accent">
          <Sparkles size={16} /> Book the room
        </button>
      </PageHeader>

      {error && (
        <div className="mb-6 px-4 py-3 rounded-lg bg-rust-500/10 border border-rust-400/30 text-rust-600 text-sm">
          {error}
        </div>
      )}

      {/* Stats grid */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-10">
        <StatCard
          icon={CalendarDays}
          label="Today"
          value={stats.today}
          hint="bookings"
        />
        <StatCard
          icon={Clock3}
          label="Upcoming"
          value={stats.upcoming}
          hint="this week & beyond"
        />
        <StatCard
          icon={CheckCircle2}
          label="Confirmed"
          value={stats.confirmed}
          hint="approved"
          accent
        />
        <StatCard
          icon={CheckCircle2}
          label="Checked in"
          value={stats.checkedIn}
          hint="total arrivals"
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Today's schedule */}
        <section className="lg:col-span-2 card p-6 dark:bg-ink-800 dark:border-ink-700">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-cream-50">
              Today&rsquo;s schedule
            </h2>
            <Link
              to="/calendar"
              className="text-xs font-medium text-brass-600 dark:text-brass-400 hover:underline inline-flex items-center gap-1"
            >
              See full calendar <ArrowRight size={12} />
            </Link>
          </div>

          {todayBookings.length === 0 ? (
            <EmptyState
              title="The day is clear"
              description="No meetings scheduled today. The room is yours if you want it."
              action={
                <button
                  onClick={() => setShowForm(true)}
                  className="btn-secondary"
                >
                  Book the first one
                </button>
              }
            />
          ) : (
            <ul className="divide-y divide-ink-100 dark:divide-ink-700">
              {todayBookings.map((b) => (
                <li
                  key={b.id}
                  className="py-3 flex items-center gap-4 first:pt-0 last:pb-0"
                >
                  <div className="font-mono text-xs text-ink-500 dark:text-ink-400 w-28 shrink-0">
                    {formatTimeRange(b.start_time, b.end_time)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-ink-900 dark:text-cream-50 truncate">
                      {b.purpose}
                    </p>
                    <p className="text-xs text-ink-500 dark:text-ink-400 truncate">
                      {b.full_name} · {b.department}
                    </p>
                  </div>
                  <span className={`${statusBadgeClass(b.status)} hidden sm:inline-flex`}>
                    {b.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Room card */}
        <section className="card p-6 dark:bg-ink-800 dark:border-ink-700">
          <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-cream-50 mb-5">
            The Room
          </h2>
          <div className="flex items-start gap-3 p-4 rounded-lg bg-cream-100 dark:bg-ink-700/60">
            <div className="w-11 h-11 rounded-lg bg-ink-900 dark:bg-cream-50 flex items-center justify-center shrink-0">
              <MapPin size={18} className="text-brass-400" />
            </div>
            <div className="min-w-0">
              <p className="font-medium text-ink-900 dark:text-cream-50">
                {ROOM_NAME}
              </p>
              <p className="text-xs text-ink-500 dark:text-ink-400 mt-1 leading-relaxed">
                One room, one schedule. Each booking is reviewed and approved
                by the admin. You&rsquo;ll receive an email when it&rsquo;s
                confirmed.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="btn-primary w-full mt-4"
          >
            <Sparkles size={15} /> New booking
          </button>
        </section>
      </div>

      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title="New booking"
        size="lg"
      >
        <BookingForm
          onCancel={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            refresh();
          }}
        />
      </Modal>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, hint, accent = false }) {
  return (
    <div
      className={`card p-4 md:p-5 dark:bg-ink-800 dark:border-ink-700 ${
        accent
          ? 'bg-ink-900 text-cream-50 dark:bg-cream-50 dark:text-ink-900 border-ink-900 dark:border-cream-50'
          : ''
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <span
          className={`text-[11px] uppercase tracking-wider font-medium ${
            accent ? 'text-brass-400' : 'text-ink-500 dark:text-ink-400'
          }`}
        >
          {label}
        </span>
        <Icon
          size={16}
          className={accent ? 'text-brass-400' : 'text-ink-400'}
        />
      </div>
      <p className="font-display text-3xl md:text-4xl font-semibold leading-none">
        {value}
      </p>
      <p
        className={`text-xs mt-2 ${
          accent
            ? 'text-cream-100/70 dark:text-ink-700'
            : 'text-ink-400 dark:text-ink-400'
        }`}
      >
        {hint}
      </p>
    </div>
  );
}

function EmptyState({ title, description, action }) {
  return (
    <div className="text-center py-8">
      <p className="font-display text-lg text-ink-700 dark:text-cream-100">
        {title}
      </p>
      <p className="text-sm text-ink-500 dark:text-ink-400 mt-1 mb-5 max-w-xs mx-auto">
        {description}
      </p>
      {action}
    </div>
  );
}
