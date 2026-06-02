// src/utils/validation.js
// ----------------------------------------------------------------------------
// Pure validation helpers for the booking form.
// ----------------------------------------------------------------------------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function combineDateTime(dateStr, timeStr) {
  return new Date(`${dateStr}T${timeStr}:00`);
}

export function isInPast(dateStr, timeStr) {
  if (!dateStr || !timeStr) return false;
  return combineDateTime(dateStr, timeStr).getTime() < Date.now();
}

/**
 * Validate a booking payload. Returns an object of field -> message pairs.
 * An empty object means the form is valid.
 */
export function validateBooking(values) {
  const errors = {};

  if (!values.full_name?.trim()) errors.full_name = 'Full name is required.';
  else if (values.full_name.trim().length < 2)
    errors.full_name = 'Please enter your full name.';

  if (!values.department?.trim()) errors.department = 'Department is required.';

  if (!values.email?.trim()) errors.email = 'Email is required.';
  else if (!EMAIL_RE.test(values.email.trim()))
    errors.email = 'Please enter a valid email address.';

  if (!values.purpose?.trim()) errors.purpose = 'Purpose is required.';
  else if (values.purpose.trim().length < 5)
    errors.purpose = 'Please describe the purpose (5+ characters).';

  if (!values.booking_date) errors.booking_date = 'Date is required.';

  if (!values.start_time) errors.start_time = 'Start time is required.';
  else if (!TIME_RE.test(values.start_time))
    errors.start_time = 'Use HH:MM format.';

  if (!values.end_time) errors.end_time = 'End time is required.';
  else if (!TIME_RE.test(values.end_time))
    errors.end_time = 'Use HH:MM format.';

  if (
    !errors.start_time &&
    !errors.end_time &&
    values.start_time >= values.end_time
  ) {
    errors.end_time = 'End time must be after start time.';
  }

  if (
    !errors.booking_date &&
    !errors.start_time &&
    isInPast(values.booking_date, values.start_time)
  ) {
    errors.start_time = 'Cannot book a time in the past.';
  }

  return errors;
}
