// src/components/BookingQrCode.jsx
// ----------------------------------------------------------------------------
// Renders a QR code that encodes the check-in URL for a booking. Visiting
// (or scanning) that URL marks the booking as checked in.
// ----------------------------------------------------------------------------
import { QRCodeCanvas } from 'qrcode.react';
import { Download } from 'lucide-react';

export function buildCheckinUrl(token) {
  // Use window.location.origin + the configured base path so the URL works
  // both in dev (http://localhost:5173) and in production
  // (https://user.github.io/conference-booking).
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${window.location.origin}${base}/checkin?token=${token}`;
}

export default function BookingQrCode({ booking, size = 180 }) {
  if (!booking?.checkin_token) return null;
  const url = buildCheckinUrl(booking.checkin_token);

  function download() {
    const canvas = document.getElementById(`qr-${booking.id}`);
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `checkin-${booking.full_name.replace(/\s+/g, '-')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  return (
    <div className="flex flex-col items-center gap-3 p-4 bg-cream-100 dark:bg-ink-700 rounded-lg">
      <div className="p-3 bg-white rounded-lg">
        <QRCodeCanvas
          id={`qr-${booking.id}`}
          value={url}
          size={size}
          level="M"
          includeMargin={false}
          fgColor="#0e0e0c"
        />
      </div>
      <div className="text-center max-w-xs">
        <p className="text-xs text-ink-500 dark:text-ink-400 mb-1">
          Scan to check in on arrival
        </p>
        <p className="font-mono text-[10px] text-ink-400 dark:text-ink-500 break-all">
          {url}
        </p>
      </div>
      <button
        onClick={download}
        className="btn-secondary text-xs px-3 py-1.5"
      >
        <Download size={13} /> Download QR
      </button>
    </div>
  );
}
