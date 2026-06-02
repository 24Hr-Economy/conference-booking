// src/components/BookingForm.jsx
// ----------------------------------------------------------------------------
// Modal booking form for the single 2nd Floor Conference Room. Validates
// client-side, performs a conflict check, and inserts via the bookings API.
// The DB also enforces non-overlap — this is just for fast UX feedback.
// ----------------------------------------------------------------------------
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2, CheckCircle2, MapPin } from 'lucide-react';
import { createBooking, hasConflict } from '../lib/bookingsApi';
import { ROOM_NAME } from '../lib/supabaseClient';
import { validateBooking } from '../utils/validation';
import { todayIso, formatDate, formatTimeRange } from '../utils/format';

const EMPTY = {
  full_name: '',
  department: '',
  email: '',
  purpose: '',
  booking_date: '',
  start_time: '',
  end_time: '',
};

export default function BookingForm({ initial = {}, onSuccess, onCancel }) {
  const [values, setValues] = useState({ ...EMPTY, ...initial });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  function update(field, value) {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validateBooking(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const conflict = await hasConflict({
        date: values.booking_date,
        startTime: values.start_time,
        endTime: values.end_time,
      });
      if (conflict) {
        setErrors({
          end_time:
            'The room is already booked for part of that time. Please pick another slot.',
        });
        setSubmitting(false);
        return;
      }

      const created = await createBooking({
        full_name: values.full_name.trim(),
        department: values.department.trim(),
        email: values.email.trim().toLowerCase(),
        purpose: values.purpose.trim(),
        booking_date: values.booking_date,
        start_time: values.start_time,
        end_time: values.end_time,
        status: 'pending',
      });

      toast.success('Booking submitted!');
      setConfirmation(created);
    } catch (err) {
      const msg =
        err?.code === '23P01'
          ? 'That time slot was just taken. Please choose another.'
          : err?.message ?? 'Could not create booking. Please try again.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  // Success state
  if (confirmation) {
    return (
      <div className="text-center py-4">
        <div className="w-14 h-14 rounded-full bg-sage-500/15 mx-auto flex items-center justify-center mb-4">
          <CheckCircle2 className="text-sage-600" size={28} />
        </div>
        <h3 className="font-display text-xl font-semibold text-ink-900 dark:text-cream-50 mb-2">
          Booking submitted
        </h3>
        <p className="text-sm text-ink-500 dark:text-ink-300 mb-6 max-w-sm mx-auto">
          A confirmation will be sent to{' '}
          <span className="font-medium text-ink-700 dark:text-cream-100">
            {confirmation.email}
          </span>{' '}
          once the admin reviews it.
        </p>
        <div className="bg-cream-100 dark:bg-ink-700 rounded-lg p-4 text-left text-sm space-y-1.5 mb-6">
          <Row label="Room" value={ROOM_NAME} />
          <Row label="Date" value={formatDate(confirmation.booking_date)} />
          <Row
            label="Time"
            value={formatTimeRange(confirmation.start_time, confirmation.end_time)}
          />
          <Row label="Purpose" value={confirmation.purpose} />
          <Row label="Status" value="Pending approval" />
        </div>
        <button onClick={onSuccess} className="btn-primary">
          Done
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Room banner — informational, since there's only one room. */}
      <div className="flex items-center gap-3 px-4 py-3 bg-cream-100 dark:bg-ink-700/60 rounded-lg border border-ink-100 dark:border-ink-700">
        <div className="w-9 h-9 rounded-lg bg-ink-900 dark:bg-cream-50 flex items-center justify-center shrink-0">
          <MapPin size={16} className="text-brass-400" />
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-ink-500 dark:text-ink-400 font-medium">
            Room
          </p>
          <p className="text-sm font-medium text-ink-900 dark:text-cream-50">
            {ROOM_NAME}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Full name" error={errors.full_name}>
          <input
            type="text"
            className={`input ${errors.full_name ? 'input-error' : ''}`}
            value={values.full_name}
            onChange={(e) => update('full_name', e.target.value)}
            placeholder="Jane Doe"
            autoComplete="name"
          />
        </Field>

        <Field label="Department" error={errors.department}>
          <input
            type="text"
            className={`input ${errors.department ? 'input-error' : ''}`}
            value={values.department}
            onChange={(e) => update('department', e.target.value)}
            placeholder="Marketing"
          />
        </Field>
      </div>

      <Field label="Email" error={errors.email}>
        <input
          type="email"
          className={`input ${errors.email ? 'input-error' : ''}`}
          value={values.email}
          onChange={(e) => update('email', e.target.value)}
          placeholder="jane@company.com"
          autoComplete="email"
        />
      </Field>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Date" error={errors.booking_date}>
          <input
            type="date"
            className={`input ${errors.booking_date ? 'input-error' : ''}`}
            value={values.booking_date}
            min={todayIso()}
            onChange={(e) => update('booking_date', e.target.value)}
          />
        </Field>
        <Field label="Start time" error={errors.start_time}>
          <input
            type="time"
            className={`input ${errors.start_time ? 'input-error' : ''}`}
            value={values.start_time}
            onChange={(e) => update('start_time', e.target.value)}
          />
        </Field>
        <Field label="End time" error={errors.end_time}>
          <input
            type="time"
            className={`input ${errors.end_time ? 'input-error' : ''}`}
            value={values.end_time}
            onChange={(e) => update('end_time', e.target.value)}
          />
        </Field>
      </div>

      <Field label="Purpose" error={errors.purpose}>
        <textarea
          className={`input min-h-[80px] resize-y ${errors.purpose ? 'input-error' : ''}`}
          value={values.purpose}
          onChange={(e) => update('purpose', e.target.value)}
          placeholder="Quarterly planning meeting…"
          rows={3}
        />
      </Field>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? (
            <>
              <Loader2 className="animate-spin" size={16} /> Submitting…
            </>
          ) : (
            'Submit booking'
          )}
        </button>
      </div>
    </form>
  );
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {error && <p className="text-xs text-rust-600 mt-1.5">{error}</p>}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-ink-500 dark:text-ink-400">{label}</span>
      <span className="text-ink-800 dark:text-cream-100 font-medium text-right">
        {value}
      </span>
    </div>
  );
}
