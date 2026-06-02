// src/utils/csv.js
// ----------------------------------------------------------------------------
// Tiny client-side CSV export — no dependencies.
// Used by the admin dashboard "Export" action.
// ----------------------------------------------------------------------------

function escapeCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  // Quote if contains delimiter, quote, or newline. Escape quotes by doubling.
  if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

export function exportBookingsCsv(bookings, filename = 'bookings.csv') {
  const headers = [
    'id',
    'full_name',
    'department',
    'email',
    'room_name',
    'booking_date',
    'start_time',
    'end_time',
    'purpose',
    'status',
    'created_at',
  ];

  const rows = [
    headers.join(','),
    ...bookings.map((b) => headers.map((h) => escapeCell(b[h])).join(',')),
  ];

  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
