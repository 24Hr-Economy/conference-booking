# Upgrade Guide — v1 → v2

You already have the app running. Here are **only** the new things you need to do to get the v2 changes working. Don't redo the whole setup.

> **TL;DR of what's new:**
> 1. App renamed to "2nd Floor Conference Room"
> 2. Room selector removed (one room only)
> 3. Email notifications via EmailJS (approve/cancel)
> 4. Admin login with username + password
> 5. Booking stats chart on admin page
> 6. QR code check-in (each confirmed booking gets a QR)

---

## Step 1 · Replace your project files

Replace your existing `conference-booking` folder contents with the new ones from the v2 zip, but **keep your `.env.local`** (we'll add to it, not replace it).

### How (Windows/Mac):

1. **Save your existing `.env.local`** — open it in VS Code, select all, copy to a temporary note. You'll need the Supabase values from it.
2. Unzip the new `conference-booking.zip` somewhere (Desktop is fine).
3. Drag everything from the new folder into your existing project folder, **overwriting** when asked.
4. Open the project in VS Code and reinstall dependencies:
   ```
   npm install
   ```

---

## Step 2 · Run the database migration

Your existing Supabase project has the old tables (with rooms). Run a small migration to convert it to the v2 schema.

1. Go to your Supabase dashboard → **SQL Editor** → **+ New query**
2. In VS Code, open `supabase/migration_v1_to_v2.sql`
3. Select all (**Ctrl+A**) → copy → paste into Supabase SQL Editor → click **Run**
4. You should see **"Success. No rows returned"** ✅

> **What this does:** drops the `rooms` and `users` tables, removes `room_id`/`room_name` from bookings, adds check-in fields, creates the `admins` table with proper Row-Level Security so only logged-in admins can approve/cancel/delete.

> **If you're starting fresh (no v1)**, run `supabase/schema.sql` instead of the migration.

---

## Step 3 · Create your admin account

You can't access the admin page anymore without logging in. So create your admin user:

### 3a. Create the auth user in Supabase

1. In Supabase dashboard → left sidebar → **Authentication** → **Users**
2. Click **"Add user"** (green button, top right) → **"Create new user"**
3. Fill in:
   - **Email:** your email (e.g. `you@yourcompany.com`)
   - **Password:** pick a strong password — **write this down**, you'll use it to log in
   - ✅ Check **"Auto Confirm User"** (so you don't need to verify by email)
4. Click **"Create user"**
5. The new user appears in the list. **Click the user's email** to open it.
6. Copy the **User UID** (long string like `a1b2c3d4-...`). Keep this tab open.

### 3b. Add yourself to the admins table

1. Go back to **SQL Editor** → **+ New query**
2. Paste this, replacing the two placeholder values:
   ```sql
   INSERT INTO public.admins (id, email, display_name)
   VALUES (
     'PASTE-USER-UID-HERE',
     'you@yourcompany.com',
     'Your Name'
   );
   ```
3. Click **Run**. You should see "Success." ✅

You can now sign into the app at `/admin` with that email + password.

---

## Step 4 · Set up EmailJS (for approve/cancel emails)

EmailJS lets your app send emails from your Gmail/Outlook account, free, no backend required. Setup takes about 10 minutes.

### 4a. Create a free account

1. Go to **https://www.emailjs.com** → click **"Sign up free"**
2. Verify your email
3. Log in

### 4b. Connect your email account (this is the "Service")

1. In EmailJS dashboard → **"Email Services"** (left menu)
2. Click **"Add New Service"**
3. Pick **"Gmail"** (easiest) or **"Outlook"** depending on what you use
4. Click **"Connect Account"**, sign in with your email account, allow access
5. Give the service a name like `My Gmail` (just for your reference)
6. Click **"Create Service"**
7. **Copy the Service ID** that appears (looks like `service_abc1234`). Save it.

### 4c. Create the email template

1. Click **"Email Templates"** (left menu) → **"Create New Template"**
2. **Settings tab:**
   - **Template Name:** `Booking Status Update`
   - **To Email:** `{{to_email}}`
   - **From Name:** `2nd Floor Conference Room`
   - **Subject:** `Your booking is {{status_title}} — {{booking_date}}`
   - Leave **Reply To**, **CC**, **BCC** blank (or add your admin email to Reply To)
3. **Content tab** — paste this into the body:

   ```
   Hi {{to_name}},

   {{message}}

   📍 Room:    {{room_name}}
   📅 Date:    {{booking_date}}
   🕐 Time:    {{time_range}}
   📝 Purpose: {{purpose}}

   Status: {{status_title}}

   {{checkin_url}}

   —
   {{room_name}} booking system
   ```

4. Click **"Save"** at the top right
5. **Copy the Template ID** (looks like `template_xyz5678`). Save it.

### 4d. Get your Public Key

1. In EmailJS dashboard → top right corner → click your account icon → **"Account"**
2. Find the **"General"** section
3. Copy the **"Public Key"** (looks like a string of random characters)

### 4e. Add the 3 keys to `.env.local`

1. Open `.env.local` in VS Code
2. Add these 3 lines (alongside your existing Supabase ones):
   ```
   VITE_EMAILJS_SERVICE_ID=service_abc1234
   VITE_EMAILJS_TEMPLATE_ID=template_xyz5678
   VITE_EMAILJS_PUBLIC_KEY=your-public-key-here
   ```
3. Replace each value with what you copied from EmailJS
4. Save the file (**Ctrl+S**)

Your final `.env.local` should look like:

```
VITE_SUPABASE_URL=https://abcdef.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbG...long...
VITE_EMAILJS_SERVICE_ID=service_abc1234
VITE_EMAILJS_TEMPLATE_ID=template_xyz5678
VITE_EMAILJS_PUBLIC_KEY=ABCdef123XYZ
VITE_ROOM_NAME=2nd Floor Conference Room
```

> **Free tier limits:** EmailJS gives you 200 emails/month free, which is plenty for one conference room.

---

## Step 5 · Test it locally

1. In VS Code terminal:
   ```
   npm run dev
   ```
2. Open **http://localhost:5173**
3. You should see:
   - "2nd Floor Conference Room" branding in the sidebar
   - Booking form has no room selector
   - "Admin login" link in the sidebar (no Admin button until logged in)
4. **Test the login:** click **"Admin login"** → enter your admin email + password → you should see the admin dashboard with charts.
5. **Test the email:** create a fake booking, then in the admin page click ✅ Approve. Within a few seconds you should get an email at that booking's email address.
   - Use your own email when creating the test booking so you can see it arrive.
6. **Test the QR code:** click on the confirmed booking → click **"Show check-in QR code"** → scan it with your phone (or click the URL underneath). You should see a "You're checked in" confirmation.

---

## Step 6 · Push to GitHub & update secrets

1. In VS Code terminal, push the changes:
   ```
   git add .
   git commit -m "Upgrade to v2: single room, admin auth, email, QR check-in"
   git push
   ```

2. Add the new secrets in GitHub:
   - Go to your repo → **Settings → Secrets and variables → Actions**
   - Click **"New repository secret"** for each:
     - `VITE_EMAILJS_SERVICE_ID` — your EmailJS service ID
     - `VITE_EMAILJS_TEMPLATE_ID` — your EmailJS template ID
     - `VITE_EMAILJS_PUBLIC_KEY` — your EmailJS public key
     - `VITE_ROOM_NAME` — `2nd Floor Conference Room` (optional, has default)
   - Your existing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are still fine — leave them.

3. The Action will auto-rebuild and redeploy. Wait 2-3 minutes, then refresh your live site.

---

## ✅ You're done

What's working now:
- ✅ App is branded as "2nd Floor Conference Room"
- ✅ Single-room booking form (no room dropdown)
- ✅ Admin login required to manage bookings
- ✅ Email goes out automatically when you approve or cancel a booking
- ✅ Approved bookings include a QR code the booker can scan to check in
- ✅ Admin dashboard shows weekly booking trends and status breakdown

---

## Troubleshooting

### "Wrong email or password" when I try to log in
- Double-check the admin email in `public.admins` matches the one in Supabase Auth → Users
- Make sure you ticked **"Auto Confirm User"** when creating the user
- Try resetting the password: Supabase → Authentication → Users → click your user → **"Send password recovery"** (or just delete and recreate them)

### Emails aren't being sent
- Open browser DevTools (F12) → Console — look for any red `[Email]` errors
- Verify all 3 EmailJS env vars are set: in the Console type `import.meta.env.VITE_EMAILJS_SERVICE_ID` while the app is running, it should print your ID
- Check EmailJS dashboard → **"Email History"** — failed sends appear here with an error
- Make sure the service is connected to a real email account (Gmail / Outlook), not in "test" mode
- Note: EmailJS free tier limits to 200/month; check your usage in **"Account → Usage"**

### Admin page redirects me to login over and over
- Your auth user exists but you're not in the `admins` table. Repeat Step 3b.
- Run this in SQL Editor to check:
  ```sql
  SELECT * FROM public.admins WHERE email = 'your@email.com';
  ```
  If it returns nothing, your INSERT didn't run.

### QR code shows "This check-in code is invalid"
- The booking must be `confirmed` (not pending). Approve it first.
- After running the migration, existing confirmed bookings already have tokens generated automatically.

### Migration SQL throws an error
- If you've heavily customized the v1 schema, the migration might not apply cleanly. The error message tells you which step failed. The migration is idempotent (safe to run twice), so fix the failing step manually and re-run.
- Worst case: drop and recreate by running `schema.sql` (you'll lose existing bookings).

### Charts on admin page are blank
- Make sure `recharts` installed — re-run `npm install`
- The chart needs at least one non-cancelled booking to show data

---

## Need to add another admin later?

Repeat Step 3 (3a + 3b) with the new person's email. There's no limit on how many admins you can have.

## Want to change the room name later?

Edit `VITE_ROOM_NAME` in `.env.local` and in your GitHub secrets, then restart the app.
