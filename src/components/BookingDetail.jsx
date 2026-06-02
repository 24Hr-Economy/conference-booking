// src/components/BookingDetail.jsx
// ----------------------------------------------------------------------------
// Detail view for an existing booking. Shows a QR code when confirmed.
// Admins can cancel; the booker gets an email notification.
// ----------------------------------------------------------------------------
import { Calendar, Clock, Mail, Building2, FileText, X, QrCode, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { updateBookingStatus } from '../lib/bookingsApi';
import { sendStatusEmail } from '../lib/emailService';
import {
  formatDate,
  formatTimeRange,
  formatDateTime,
  statusBadgeClass,
} from '../utils/format';
import { ROOM_NAME } from '../lib/supabaseClient';
import BookingQrCode, { buildCheckinUrl } from './BookingQrCode.jsx';

export default function BookingDetail({ booking, onClose, onChanged, isAdmin = false }) {
  const [working, setWorking] = useState(false);
  const [showQr, setShowQr] = useState(false);
  if (!booking) return null;

  async function cancel() {
    if (!window.confirm('Cancel this booking? An email will be sent to the booker.')) return;
    setWorking(true);
    try {
      await updateBookingStatus(booking.id, 'cancelled');

      // Best-effort email — don't block the UI if it fails.
      try {
        await sendStatusEmail({
          booking,
          status: 'cancelled',
          formattedDate: formatDate(booking.booking_date),
          formattedTimeRange: formatTimeRange(booking.start_time, booking.end_time),
        });
        toast.success('Booking cancelled and email sent');
      } catch (emailErr) {
        toast.success('Booking cancelled');
        toast.error('Could not send email notification');
        // eslint-disable-next-line no-console
        console.error('[Email]', emailErr);
      }

      onChanged?.();
      onClose();
    } catch (err) {
      toast.error(err?.message ?? 'Could not cancel booking');
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-xl font-semibold text-ink-900 dark:text-cream-50">
            {booking.purpose}
          </h3>
          <p className="text-sm text-ink-500 dark:text-ink-400 mt-1">
            Booked by {booking.full_name}
          </p>
        </div>
        <span className={statusBadgeClass(booking.status)}>{booking.status}</span>
      </div>

      {booking.checked_in_at && (
        <div className="flex items-center gap-2 px-3 py-2 bg-sage-500/10 border border-sage-500/20 rounded-lg text-sage-600 text-sm">
          <CheckCheck size={15} />
          <span>
            Checked in at {formatDateTime(booking.checked_in_at)}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <DetailRow label="Room" value={ROOM_NAME} />
        <DetailRow icon={Calendar} label="Date" value={formatDate(booking.booking_date)} />
        <DetailRow
          icon={Clock}
          label="Time"
          value={formatTimeRange(booking.start_time, booking.end_time)}
        />
        <DetailRow icon={Building2} label="Department" value={booking.department} />
        <DetailRow icon={Mail} label="Email" value={booking.email} className="sm:col-span-2" />
        <DetailRow
          icon={FileText}
          label="Purpose"
          value={booking.purpose}
          className="sm:col-span-2"
        />
      </div>

      {/* QR code (only for confirmed bookings) */}
      {booking.status === 'confirmed' && (
        <div>
          {showQr ? (
            <div className="space-y-3">
              <BookingQrCode booking={booking} />
              <button
                onClick={() => setShowQr(false)}
                className="text-xs text-ink-500 dark:text-ink-400 hover:underline w-full text-center"
              >
                Hide QR code
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowQr(true)}
              className="btn-secondary w-full"
            >
              <QrCode size={15} /> Show check-in QR code
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-3 border-t border-ink-100 dark:border-ink-700">
        <button onClick={onClose} className="btn-secondary">Close</button>
        {booking.status !== 'cancelled' && (
          <button
            onClick={cancel}
            disabled={working}
            className="btn-danger"
          >
            <X size={16} /> {isAdmin ? 'Cancel booking' : 'Cancel my booking'}
          </button>
        )}
      </div>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value, className = '' }) {
  return (
    <div className={`flex gap-3 ${className}`}>
      <div className="w-8 h-8 shrink-0 rounded-lg bg-ink-50 dark:bg-ink-700 flex items-center justify-center">
        {Icon ? (
          <Icon size={14} className="text-ink-500 dark:text-ink-300" />
        ) : (
          <span className="w-1.5 h-1.5 rounded-full bg-brass-500" />
        )}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wider text-ink-400 dark:text-ink-500 mb-0.5">
          {label}
        </p>
        <p className="text-ink-800 dark:text-cream-100 break-words">{value}</p>
      </div>
    </div>
  );
}
