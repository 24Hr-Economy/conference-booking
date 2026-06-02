DROP TABLE IF EXISTS public.bookings CASCADE;
DROP TABLE IF EXISTS public.admins CASCADE;
DROP TABLE IF EXISTS public.rooms CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP FUNCTION IF EXISTS public.check_in_booking(text) CASCADE;

CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE public.admins (
  id           uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email        text NOT NULL UNIQUE,
  display_name text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.bookings (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name     text NOT NULL,
  department    text NOT NULL,
  email         text NOT NULL,
  purpose       text NOT NULL,
  booking_date  date NOT NULL,
  start_time    time NOT NULL,
  end_time      time NOT NULL,
  status        text NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  checkin_token text NOT NULL DEFAULT replace(gen_random_uuid()::text, '-', ''),
  checked_in_at timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT bookings_time_order CHECK (end_time > start_time),
  CONSTRAINT bookings_not_in_past CHECK (booking_date >= CURRENT_DATE - INTERVAL '1 day'),
  CONSTRAINT bookings_checkin_token_unique UNIQUE (checkin_token)
);

ALTER TABLE public.bookings
  ADD CONSTRAINT no_overlapping_bookings
  EXCLUDE USING gist (
    booking_date WITH =,
    tsrange(
      (booking_date + start_time)::timestamp,
      (booking_date + end_time)::timestamp,
      '[)'
    ) WITH &&
  )
  WHERE (status <> 'cancelled');

CREATE INDEX idx_bookings_date    ON public.bookings (booking_date);
CREATE INDEX idx_bookings_status  ON public.bookings (status);
CREATE INDEX idx_bookings_chrono  ON public.bookings (booking_date, start_time);
CREATE INDEX idx_bookings_token   ON public.bookings (checkin_token);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins   ENABLE ROW LEVEL SECURITY;

CREATE POLICY "bookings_select_public" ON public.bookings FOR SELECT USING (true);
CREATE POLICY "bookings_insert_public" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "bookings_update_admin"  ON public.bookings FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));
CREATE POLICY "bookings_delete_admin"  ON public.bookings FOR DELETE
  USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));
CREATE POLICY "admins_select_self"     ON public.admins FOR SELECT USING (id = auth.uid());

CREATE OR REPLACE FUNCTION public.check_in_booking(p_token text)
RETURNS TABLE (
  id uuid, full_name text, purpose text, booking_date date,
  start_time time, end_time time, status text, checked_in_at timestamptz
)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RETURN QUERY
  UPDATE public.bookings
  SET checked_in_at = COALESCE(checked_in_at, now())
  WHERE bookings.checkin_token = p_token AND bookings.status = 'confirmed'
  RETURNING bookings.id, bookings.full_name, bookings.purpose,
            bookings.booking_date, bookings.start_time, bookings.end_time,
            bookings.status, bookings.checked_in_at;
END;
$$;

GRANT EXECUTE ON FUNCTION public.check_in_booking(text) TO anon, authenticated;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'bookings'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings';
  END IF;
END $$;

INSERT INTO public.bookings
  (full_name, department, email, purpose, booking_date, start_time, end_time, status)
VALUES
  ('Maya Okonkwo', 'Product', 'maya@example.com', 'Quarterly roadmap review',
   CURRENT_DATE + 1, '10:00', '11:30', 'confirmed'),
  ('Daniel Park', 'Engineering', 'daniel@example.com', 'Architecture sync',
   CURRENT_DATE + 2, '14:00', '15:00', 'pending'),
  ('Sara Lindqvist', 'Design', 'sara@example.com', 'Design critique',
   CURRENT_DATE + 3, '13:00', '14:00', 'confirmed');