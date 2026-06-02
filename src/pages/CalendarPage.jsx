// src/pages/CalendarPage.jsx
// ----------------------------------------------------------------------------
// Calendar view. Month/week/day toggles, color-coded events by status,
// click empty slot to book, click event for details.
// ----------------------------------------------------------------------------
import { useMemo, useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Plus } from 'lucide-react';

import PageHeader from '../components/PageHeader.jsx';
import Modal from '../components/Modal.jsx';
import BookingForm from '../components/BookingForm.jsx';
import BookingDetail from '../components/BookingDetail.jsx';
import Loader from '../components/Loader.jsx';
import { useBookings } from '../hooks/useBookings.js';
import { todayIso } from '../utils/format.js';

export default function CalendarPage() {
  const { bookings, loading, error, refresh } = useBookings();
  const [showForm, setShowForm] = useState(false);
  const [formInitial, setFormInitial] = useState({});
  const [activeBooking, setActiveBooking] = useState(null);
  const calendarRef = useRef(null);

  const events = useMemo(() => {
    return bookings.map((b) => ({
      id: b.id,
      title: b.purpose,
      start: `${b.booking_date}T${b.start_time}`,
      end: `${b.booking_date}T${b.end_time}`,
      classNames: [`evt-${b.status}`],
      extendedProps: { booking: b },
    }));
  }, [bookings]);

  function handleDateSelect(info) {
    if (info.start < new Date(todayIso())) return;
    const startTime = info.start.toTimeString().slice(0, 5);
    const endTime = info.end.toTimeString().slice(0, 5);
    setFormInitial({
      booking_date: info.startStr.slice(0, 10),
      start_time: info.allDay ? '09:00' : startTime,
      end_time: info.allDay ? '10:00' : endTime,
    });
    setShowForm(true);
  }

  function handleEventClick(info) {
    setActiveBooking(info.event.extendedProps.booking);
  }

  return (
    <div className="px-5 md:px-10 py-8 md:py-12 max-w-7xl mx-auto">
      <PageHeader
        eyebrow="Schedule"
        title="Calendar"
        description="Browse upcoming bookings. Drag-select a slot to reserve the room."
      >
        <button
          onClick={() => {
            setFormInitial({});
            setShowForm(true);
          }}
          className="btn-primary"
        >
          <Plus size={16} /> New booking
        </button>
      </PageHeader>

      {/* Legend bar */}
      <div className="card mb-5 p-4 dark:bg-ink-800 dark:border-ink-700">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span className="text-ink-500 dark:text-ink-400 font-medium">
            Status:
          </span>
          <Legend color="bg-sage-500" label="Confirmed" />
          <Legend color="bg-brass-500" label="Pending" />
          <Legend color="bg-rust-500" label="Cancelled" dim />
        </div>
      </div>

      {error && (
        <div className="mb-5 px-4 py-3 rounded-lg bg-rust-500/10 border border-rust-400/30 text-rust-600 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <Loader fullPage />
      ) : (
        <div className="card p-3 md:p-5 dark:bg-ink-800 dark:border-ink-700">
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay',
            }}
            height="auto"
            events={events}
            selectable
            selectMirror
            select={handleDateSelect}
            eventClick={handleEventClick}
            dayMaxEvents={3}
            nowIndicator
            selectAllow={(info) =>
              info.start >= new Date(new Date().setHours(0, 0, 0, 0))
            }
            eventTimeFormat={{
              hour: 'numeric',
              minute: '2-digit',
              meridiem: 'short',
            }}
            slotLabelFormat={{ hour: 'numeric', meridiem: 'short' }}
          />
        </div>
      )}

      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title="New booking"
        size="lg"
      >
        <BookingForm
          initial={formInitial}
          onCancel={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            refresh();
          }}
        />
      </Modal>

      <Modal
        open={Boolean(activeBooking)}
        onClose={() => setActiveBooking(null)}
        title="Booking details"
      >
        <BookingDetail
          booking={activeBooking}
          onClose={() => setActiveBooking(null)}
          onChanged={refresh}
        />
      </Modal>
    </div>
  );
}

function Legend({ color, label, dim = false }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${dim ? 'opacity-70' : ''}`}>
      <span className={`w-3 h-3 rounded-sm ${color}`} />
      <span className="text-ink-500 dark:text-ink-300">{label}</span>
    </span>
  );
}
