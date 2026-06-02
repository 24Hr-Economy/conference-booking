// src/pages/AdminPage.jsx
// ----------------------------------------------------------------------------
// Admin dashboard. Search & filter, approve/cancel/delete with email
// notifications, CSV export, stats charts. Protected by ProtectedRoute.
// ----------------------------------------------------------------------------
import { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Trash2,
  Check,
  X,
  Eye,
  ChevronDown,
  Mail,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

import PageHeader from '../components/PageHeader.jsx';
import Modal from '../components/Modal.jsx';
import BookingDetail from '../components/BookingDetail.jsx';
import Loader from '../components/Loader.jsx';
import StatsChart from '../components/StatsChart.jsx';
import { useBookings } from '../hooks/useBookings.js';
import { deleteBooking, updateBookingStatus } from '../lib/bookingsApi.js';
import { sendStatusEmail, isEmailConfigured } from '../lib/emailService.js';
import { buildCheckinUrl } from '../components/BookingQrCode.jsx';
import {
  formatDate,
  formatTimeRange,
  statusBadgeClass,
} from '../utils/format.js';
import { exportBookingsCsv } from '../utils/csv.js';

const STATUSES = [
  { value: 'all',       label: 'All statuses' },
  { value: 'pending',   label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function AdminPage() {
  const { bookings, loading, error, stats, refresh } = useBookings();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [activeBooking, setActiveBooking] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.full_name.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.purpose.toLowerCase().includes(q) ||
        b.department.toLowerCase().includes(q)
      );
    });
  }, [bookings, search, statusFilter]);

  /**
   * Wraps status changes with email notification. Falls back gracefully
   * if email isn't configured or fails — the booking still updates.
   */
  async function changeStatus(booking, nextStatus, successMsg) {
    setBusyId(booking.id);
    try {
      const updated = await updateBookingStatus(booking.id, nextStatus);

      // Try to send email; non-blocking on failure.
      try {
        await sendStatusEmail({
          booking: updated,
          status: nextStatus,
          formattedDate: formatDate(updated.booking_date),
          formattedTimeRange: formatTimeRange(updated.start_time, updated.end_time),
          checkinUrl:
            nextStatus === 'confirmed'
              ? buildCheckinUrl(updated.checkin_token)
              : undefined,
        });
        toast.success(`${successMsg} · email sent`);
      } catch (emailErr) {
        toast.success(successMsg);
        toast.error('Could not send email notification');
        // eslint-disable-next-line no-console
        console.error('[Email]', emailErr);
      }

      refresh();
    } catch (err) {
      toast.error(err?.message ?? 'Action failed');
    } finally {
      setBusyId(null);
    }
  }

  async function approve(b) { return changeStatus(b, 'confirmed', 'Booking approved'); }
  async function cancel(b)  { return changeStatus(b, 'cancelled', 'Booking cancelled'); }

  async function remove(b) {
    if (!window.confirm('Permanently delete this booking? This cannot be undone.')) {
      return;
    }
    setBusyId(b.id);
    try {
      await deleteBooking(b.id);
      toast.success('Booking deleted');
      refresh();
    } catch (err) {
      toast.error(err?.message ?? 'Could not delete');
    } finally {
      setBusyId(null);
    }
  }

  function handleExport() {
    if (filtered.length === 0) {
      toast.error('Nothing to export with current filters');
      return;
    }
    const stamp = new Date().toISOString().slice(0, 10);
    exportBookingsCsv(filtered, `bookings-${stamp}.csv`);
    toast.success(`Exported ${filtered.length} booking${filtered.length > 1 ? 's' : ''}`);
  }

  return (
    <div className="px-5 md:px-10 py-8 md:py-12 max-w-7xl mx-auto">
      <PageHeader
        eyebrow="Administration"
        title="Manage bookings"
        description="Approve, cancel, or remove room reservations. Booker is emailed on approve/cancel."
      >
        <button onClick={handleExport} className="btn-secondary">
          <Download size={15} /> Export CSV
        </button>
      </PageHeader>

      {/* Warn if email isn't configured */}
      {!isEmailConfigured && (
        <div className="mb-5 px-4 py-3 rounded-lg bg-brass-500/10 border border-brass-400/30 text-brass-700 text-sm flex items-start gap-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <div>
            <strong>Email notifications are off.</strong> Approve/cancel actions
            will still work, but bookers won&rsquo;t get emails. Add EmailJS
            credentials to <code>.env.local</code> — see UPGRADE.md.
          </div>
        </div>
      )}

      {/* Charts */}
      <StatsChart bookings={bookings} />

      {/* Stats strip */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <MiniStat label="Total" value={stats.total} />
        <MiniStat label="Pending" value={stats.pending} tone="brass" />
        <MiniStat label="Confirmed" value={stats.confirmed} tone="sage" />
        <MiniStat label="Cancelled" value={stats.cancelled} tone="rust" />
      </section>

      {/* Filters */}
      <div className="card p-4 mb-5 dark:bg-ink-800 dark:border-ink-700">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3">
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, purpose, department…"
              className="input pl-9"
            />
          </div>
          <SelectShell
            value={STATUSES.find((s) => s.value === statusFilter)?.label}
          >
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="absolute inset-0 opacity-0 cursor-pointer"
              aria-label="Filter by status"
            >
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </SelectShell>
        </div>
      </div>

      {error && (
        <div className="mb-5 px-4 py-3 rounded-lg bg-rust-500/10 border border-rust-400/30 text-rust-600 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <Loader fullPage />
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center dark:bg-ink-800 dark:border-ink-700">
          <p className="font-display text-lg text-ink-700 dark:text-cream-100">
            No bookings match
          </p>
          <p className="text-sm text-ink-500 dark:text-ink-400 mt-1">
            Try clearing the filters or search query.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="card overflow-hidden hidden md:block dark:bg-ink-800 dark:border-ink-700">
            <table className="w-full text-sm">
              <thead className="bg-cream-100 dark:bg-ink-700 text-ink-500 dark:text-ink-300">
                <tr className="text-left">
                  <Th>Status</Th>
                  <Th>Date / Time</Th>
                  <Th>Booked by</Th>
                  <Th>Purpose</Th>
                  <Th>Checked in</Th>
                  <Th className="text-right pr-5">Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100 dark:divide-ink-700">
                {filtered.map((b) => (
                  <tr
                    key={b.id}
                    className="hover:bg-cream-100/50 dark:hover:bg-ink-700/50"
                  >
                    <Td><span className={statusBadgeClass(b.status)}>{b.status}</span></Td>
                    <Td>
                      <div className="text-ink-900 dark:text-cream-50 font-medium">
                        {formatDate(b.booking_date)}
                      </div>
                      <div className="text-xs text-ink-500 dark:text-ink-400 font-mono">
                        {formatTimeRange(b.start_time, b.end_time)}
                      </div>
                    </Td>
                    <Td>
                      <div className="text-ink-900 dark:text-cream-50 font-medium">
                        {b.full_name}
                      </div>
                      <div className="text-xs text-ink-500 dark:text-ink-400">
                        {b.department} · {b.email}
                      </div>
                    </Td>
                    <Td className="max-w-xs">
                      <div className="truncate text-ink-700 dark:text-cream-100">
                        {b.purpose}
                      </div>
                    </Td>
                    <Td>
                      {b.checked_in_at ? (
                        <span className="inline-flex items-center gap-1 text-xs text-sage-600">
                          <Check size={12} /> Yes
                        </span>
                      ) : (
                        <span className="text-xs text-ink-400">—</span>
                      )}
                    </Td>
                    <Td className="text-right pr-5">
                      <RowActions
                        booking={b}
                        busy={busyId === b.id}
                        onView={() => setActiveBooking(b)}
                        onApprove={() => approve(b)}
                        onCancel={() => cancel(b)}
                        onDelete={() => remove(b)}
                      />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((b) => (
              <div
                key={b.id}
                className="card p-4 dark:bg-ink-800 dark:border-ink-700"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <p className="font-medium text-ink-900 dark:text-cream-50 truncate">
                      {b.purpose}
                    </p>
                    <p className="text-xs text-ink-500 dark:text-ink-400 inline-flex items-center gap-1">
                      <Mail size={11} /> {b.email}
                    </p>
                  </div>
                  <span className={statusBadgeClass(b.status)}>{b.status}</span>
                </div>
                <div className="text-xs text-ink-600 dark:text-ink-300 mb-3 space-y-0.5">
                  <p>
                    {formatDate(b.booking_date)} ·{' '}
                    <span className="font-mono">
                      {formatTimeRange(b.start_time, b.end_time)}
                    </span>
                  </p>
                  <p>
                    {b.full_name} · {b.department}
                  </p>
                  {b.checked_in_at && (
                    <p className="text-sage-600 inline-flex items-center gap-1">
                      <Check size={11} /> Checked in
                    </p>
                  )}
                </div>
                <RowActions
                  booking={b}
                  busy={busyId === b.id}
                  onView={() => setActiveBooking(b)}
                  onApprove={() => approve(b)}
                  onCancel={() => cancel(b)}
                  onDelete={() => remove(b)}
                  compact
                />
              </div>
            ))}
          </div>
        </>
      )}

      <Modal
        open={Boolean(activeBooking)}
        onClose={() => setActiveBooking(null)}
        title="Booking details"
      >
        <BookingDetail
          booking={activeBooking}
          onClose={() => setActiveBooking(null)}
          onChanged={refresh}
          isAdmin
        />
      </Modal>
    </div>
  );
}

// ---- helpers --------------------------------------------------------------

function Th({ children, className = '' }) {
  return (
    <th className={`px-5 py-3 text-[11px] font-semibold uppercase tracking-wider ${className}`}>
      {children}
    </th>
  );
}

function Td({ children, className = '' }) {
  return <td className={`px-5 py-3 align-top ${className}`}>{children}</td>;
}

function MiniStat({ label, value, tone }) {
  const toneClasses =
    tone === 'sage'
      ? 'text-sage-600'
      : tone === 'brass'
      ? 'text-brass-600 dark:text-brass-400'
      : tone === 'rust'
      ? 'text-rust-600'
      : 'text-ink-900 dark:text-cream-50';
  return (
    <div className="card p-4 dark:bg-ink-800 dark:border-ink-700">
      <p className="text-[11px] uppercase tracking-wider text-ink-500 dark:text-ink-400 font-medium">
        {label}
      </p>
      <p className={`font-display text-3xl font-semibold mt-1 ${toneClasses}`}>
        {value}
      </p>
    </div>
  );
}

function SelectShell({ value, children }) {
  return (
    <div className="relative input flex items-center justify-between cursor-pointer min-w-[160px]">
      <span className="truncate">{value}</span>
      <ChevronDown size={14} className="text-ink-400 ml-2 shrink-0" />
      {children}
    </div>
  );
}

function RowActions({
  booking, busy, onView, onApprove, onCancel, onDelete, compact = false,
}) {
  const buttonClass = compact
    ? 'flex-1 text-xs px-2 py-1.5 rounded-md font-medium border'
    : 'p-1.5 rounded-md hover:bg-ink-100 dark:hover:bg-ink-700 disabled:opacity-50';

  return (
    <div className={`flex items-center gap-1.5 ${compact ? 'justify-stretch' : 'justify-end'}`}>
      <button
        onClick={onView}
        disabled={busy}
        title="View details"
        className={
          compact
            ? `${buttonClass} bg-cream-100 dark:bg-ink-700 text-ink-700 dark:text-cream-100 border-ink-100 dark:border-ink-700`
            : `${buttonClass} text-ink-500 dark:text-ink-300`
        }
      >
        <Eye size={14} className={compact ? 'inline mr-1' : ''} />
        {compact && 'View'}
      </button>
      {booking.status === 'pending' && (
        <button
          onClick={onApprove}
          disabled={busy}
          title="Approve & email"
          className={
            compact
              ? `${buttonClass} bg-sage-500/15 text-sage-600 border-sage-500/20`
              : `${buttonClass} text-sage-600`
          }
        >
          <Check size={14} className={compact ? 'inline mr-1' : ''} />
          {compact && 'Approve'}
        </button>
      )}
      {booking.status !== 'cancelled' && (
        <button
          onClick={onCancel}
          disabled={busy}
          title="Cancel & email"
          className={
            compact
              ? `${buttonClass} bg-brass-500/15 text-brass-700 border-brass-500/20`
              : `${buttonClass} text-brass-600`
          }
        >
          <X size={14} className={compact ? 'inline mr-1' : ''} />
          {compact && 'Cancel'}
        </button>
      )}
      <button
        onClick={onDelete}
        disabled={busy}
        title="Delete"
        className={
          compact
            ? `${buttonClass} bg-rust-500/15 text-rust-600 border-rust-500/20`
            : `${buttonClass} text-rust-600`
        }
      >
        <Trash2 size={14} className={compact ? 'inline mr-1' : ''} />
        {compact && 'Delete'}
      </button>
    </div>
  );
}
