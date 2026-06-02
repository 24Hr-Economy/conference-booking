# 2nd Floor Conference Room — Booking App (v2)

A modern, mobile-responsive booking system for the **2nd Floor Conference Room**, built with **React + Vite + Tailwind + FullCalendar + Supabase + EmailJS**, deployable for free on **GitHub Pages**.

> **Upgrading from v1?** Read [`UPGRADE.md`](UPGRADE.md) — it lists only the steps that changed.

### Features

- 🗓️ Month/Week/Day calendar with color-coded statuses
- ⚡ Realtime sync via Supabase
- 🛡️ Database-level conflict prevention (no double-bookings, ever)
- 🔒 **Admin login** required to approve/cancel/delete
- 📧 **Email notifications** to booker on approve/cancel (via EmailJS)
- 📊 **Booking statistics charts** on admin dashboard
- 📱 **QR-code check-in** — each confirmed booking gets a unique QR code
- 🌗 Light & dark mode, mobile responsive

---

## 1 · Quick start

```bash
# 1. Install dependencies
npm install

# 2. Copy the env template and fill in your credentials
cp .env.example .env.local
# Edit .env.local with your Supabase + EmailJS keys

# 3. Run the dev server
npm run dev
```

The app opens at **http://localhost:5173**. If env vars are missing, you'll see a setup screen.

---

## 2 · Full setup

If this is your first time, follow the step-by-step guide in [`UPGRADE.md`](UPGRADE.md) (which doubles as a fresh setup guide if you start with `supabase/schema.sql` instead of the migration).

Short version:

1. **Supabase project** → SQL Editor → run `supabase/schema.sql`
2. **Create admin user** → Supabase Auth → Users → "Add user" → then `INSERT INTO public.admins`
3. **EmailJS account** → connect Gmail/Outlook → create template → copy 3 keys
4. **Fill `.env.local`** with Supabase URL/key + EmailJS Service/Template/Public keys
5. **Run** `npm run dev`

Detailed walkthrough with screenshots-worth-of-detail is in **UPGRADE.md**.

---

## 3 · Deploy to GitHub Pages

### Option A — automatic via Actions (recommended)

1. Push the repo to GitHub.
2. **Settings → Pages → Source = GitHub Actions**.
3. **Settings → Secrets and variables → Actions** → add all 6 secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_EMAILJS_SERVICE_ID`
   - `VITE_EMAILJS_TEMPLATE_ID`
   - `VITE_EMAILJS_PUBLIC_KEY`
   - `VITE_ROOM_NAME` (optional)
4. Push to `main`. Live at `https://<user>.github.io/conference-booking/`.

### Option B — manual `gh-pages`

```bash
npm run deploy
```

Then **Settings → Pages → Deploy from branch → `gh-pages`**.

> If your repo isn't named `conference-booking`, edit `REPO_NAME` in `vite.config.js`.

---

## 4 · Project structure

```
conference-booking/
├── public/
│   ├── favicon.svg
│   └── 404.html                    # SPA fallback for GitHub Pages
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx             # nav + login/logout state
│   │   ├── Modal.jsx
│   │   ├── BookingForm.jsx         # no room selector (single room)
│   │   ├── BookingDetail.jsx       # shows QR for confirmed bookings
│   │   ├── BookingQrCode.jsx       # QR + check-in URL helper
│   │   ├── ProtectedRoute.jsx      # guards /admin
│   │   ├── StatsChart.jsx          # Recharts dashboard
│   │   ├── SetupScreen.jsx
│   │   ├── PageHeader.jsx
│   │   └── Loader.jsx
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── CalendarPage.jsx
│   │   ├── AdminPage.jsx           # protected
│   │   ├── LoginPage.jsx           # admin sign-in
│   │   └── CheckInPage.jsx         # public, reached by QR scan
│   ├── hooks/
│   │   ├── useBookings.js          # realtime data
│   │   ├── useAuth.js              # admin session state
│   │   └── useDarkMode.js
│   ├── lib/
│   │   ├── supabaseClient.js       # client + ROOM_NAME constant
│   │   ├── bookingsApi.js          # CRUD + checkInByToken RPC
│   │   ├── authApi.js              # signIn/signOut/getCurrentAdmin
│   │   └── emailService.js         # EmailJS wrapper
│   ├── utils/
│   │   ├── validation.js
│   │   ├── format.js
│   │   └── csv.js
│   ├── styles/index.css
│   ├── App.jsx
│   └── main.jsx
├── supabase/
│   ├── schema.sql                  # fresh install
│   ├── migration_v1_to_v2.sql      # if upgrading from v1
│   └── sample_data.sql
├── .github/workflows/deploy.yml
├── .env.example
├── vite.config.js
├── tailwind.config.js
├── package.json
├── README.md
└── UPGRADE.md                      ⭐ READ THIS for setup steps
```

---

## 5 · NPM scripts

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server with hot reload |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | ESLint |
| `npm run deploy` | Build + publish to `gh-pages` branch |

---

## 6 · How it works (briefly)

- **Conflict prevention** — a Postgres `EXCLUDE USING gist` constraint guarantees no two non-cancelled bookings can overlap, even with concurrent inserts. Client also checks first for friendly UX.
- **Admin auth** — Supabase Auth handles login; an `admins` table whitelists who counts as an admin. RLS on `bookings` restricts UPDATE/DELETE to those admins.
- **Realtime** — `subscribeToBookings` listens to Postgres changes; UI auto-refreshes.
- **Email** — EmailJS sends from your own Gmail/Outlook account; 200/month free. No backend needed.
- **Check-in** — each booking has a unique `checkin_token`. The QR code encodes a URL that hits a `SECURITY DEFINER` Postgres function, allowing unauthenticated check-in without exposing the table.

---

## 7 · Troubleshooting

See [`UPGRADE.md` § Troubleshooting](UPGRADE.md#troubleshooting) for common issues (login loops, missing emails, blank charts, etc.).

Most common gotchas:
- **Stop the dev server and restart it** after editing `.env.local` (Vite only reads env on boot).
- **Repo name must match** `REPO_NAME` in `vite.config.js` or you get blank deploy.
- **Admin user must be in BOTH `auth.users` AND `public.admins`** to log in.

---

## License

MIT — do whatever you like.
