// src/lib/emailService.js
// ----------------------------------------------------------------------------
// EmailJS integration. Sends approval / cancellation notifications to the
// person who made the booking. EmailJS lets us send email entirely from the
// browser without a backend, using a Gmail/Outlook account you connect.
//
// Setup: see UPGRADE.md "EmailJS Setup". You'll create a Service, a Template,
// and copy 3 values into .env.local.
// ----------------------------------------------------------------------------
import emailjs from '@emailjs/browser';
import { ROOM_NAME } from './supabaseClient';

const SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

export const isEmailConfigured = Boolean(
  SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY
);

// Initialize EmailJS once at module load (safe to call multiple times).
if (isEmailConfigured) {
  emailjs.init({ publicKey: PUBLIC_KEY });
}

/**
 * Send a status-change notification to the booker.
 *
 * Variables passed to the EmailJS template (use these names exactly in
 * your template editor):
 *
 *   {{to_name}}        — booker's full name
 *   {{to_email}}       — booker's email (also the "To" address)
 *   {{room_name}}      — "2nd Floor Conference Room"
 *   {{status}}         — "confirmed" | "cancelled"
 *   {{status_title}}   — "Approved" | "Cancelled" (for subject line)
 *   {{booking_date}}   — formatted date e.g. "May 21, 2026"
 *   {{time_range}}     — "10:00 AM – 11:30 AM"
 *   {{purpose}}        — booking purpose
 *   {{checkin_url}}    — check-in URL (for confirmed bookings)
 *   {{message}}        — friendly body message
 */
export async function sendStatusEmail({
  booking,
  status,         // 'confirmed' | 'cancelled'
  formattedDate,
  formattedTimeRange,
  checkinUrl,
}) {
  if (!isEmailConfigured) {
    // eslint-disable-next-line no-console
    console.warn('[Email] EmailJS not configured — skipping notification.');
    return { skipped: true };
  }

  const statusTitle =
    status === 'confirmed' ? 'Approved' : status === 'cancelled' ? 'Cancelled' : status;

  const message =
    status === 'confirmed'
      ? `Great news — your booking for the ${ROOM_NAME} has been approved. ` +
        `Please arrive on time and use the check-in link below when you arrive.`
      : status === 'cancelled'
      ? `Your booking for the ${ROOM_NAME} has been cancelled. ` +
        `If this was unexpected, please reach out to the admin.`
      : `Your booking status has been updated to ${status}.`;

  const templateParams = {
    to_name: booking.full_name,
    to_email: booking.email,
    room_name: ROOM_NAME,
    status,
    status_title: statusTitle,
    booking_date: formattedDate,
    time_range: formattedTimeRange,
    purpose: booking.purpose,
    checkin_url: checkinUrl || '',
    message,
  };

  return emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams);
}
