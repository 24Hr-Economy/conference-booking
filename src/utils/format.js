// src/utils/format.js
// ----------------------------------------------------------------------------
// Date/time formatting helpers.
// ----------------------------------------------------------------------------
import { format, parseISO } from 'date-fns';

/** "2026-05-08" -> "May 8, 2026" */
export function formatDate(isoDate) {
  if (!isoDate) return '';
  return format(parseISO(isoDate), 'MMM d, yyyy');
}

/** ISO timestamp -> "May 8, 2026 at 2:30 PM" */
export function formatDateTime(iso) {
  if (!iso) return '';
  return format(new Date(iso), "MMM d, yyyy 'at' h:mm a");
}

/** "14:30:00" or "14:30" -> "2:30 PM" */
export function formatTime(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  const date = new Date();
  date.setHours(Number(h), Number(m), 0, 0);
  return format(date, 'h:mm a');
}

/** "08:00" + "09:30" -> "8:00 AM – 9:30 AM" */
export function formatTimeRange(start, end) {
  return `${formatTime(start)} – ${formatTime(end)}`;
}

/** Today's date as ISO yyyy-MM-dd in local timezone. */
export function todayIso() {
  return format(new Date(), 'yyyy-MM-dd');
}

/** Map a status string to Tailwind badge classes. */
export function statusBadgeClass(status) {
  switch (status) {
    case 'confirmed': return 'badge-confirmed';
    case 'cancelled': return 'badge-cancelled';
    case 'pending':
    default:          return 'badge-pending';
  }
}
