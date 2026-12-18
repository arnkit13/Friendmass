# FRIENDSMASS — Interactive Christmas Party Invitation

A playful, festive, and modern Christmas party invitation website built with React, Vite, Framer Motion, Lucide React, React Router, and Supabase.

## Features

- **Interactive Invitation Experience**: Animated snowfall, twinkling Christmas lights, festive decorations, and an interactive envelope that opens to reveal party details.
- **Background Christmas Music**: Toggleable audio player (`public/music/christmas.mp3`) that never autoplays before user interaction and handles missing audio files gracefully.
- **Persistent RSVP System**: Guests submit their name and response (`accepted` or `declined`) directly to Supabase with validation, duplicate-submission prevention, and personalized confirmation messages.
- **Private Admin Login & Dashboard**: Protected `/admin/login` and `/admin/dashboard` routes powered by Supabase Auth, featuring live stats, search, status filtering, sorting, refresh, and CSV export.

## Tech Stack

- React + Vite (JavaScript)
- Custom CSS
- Framer Motion
- Lucide React
- React Router
- Supabase (PostgreSQL + Row Level Security + Auth)

---

## 1. Local Setup

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your Supabase credentials:
   ```bash
   cp .env.example .env
   ```
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
   ```
   > **Security Note:** Never expose your Supabase `service_role` key in frontend code or `.env` variables prefixed with `VITE_`.

3. Start the development server:
   ```bash
   npm run dev
   ```

---

## 2. Supabase Database & Security Setup

Run the following SQL in your **Supabase Dashboard -> SQL Editor** to create the `rsvps` table and configure Row Level Security (RLS):

```sql
-- 1. Create the rsvps table
CREATE TABLE IF NOT EXISTS public.rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_name TEXT NOT NULL CHECK (char_length(trim(guest_name)) > 0),
  status TEXT NOT NULL CHECK (status IN ('accepted', 'declined')),
  decline_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Enable Row Level Security
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;

-- 3. Allow anonymous guests to INSERT valid RSVP records only
CREATE POLICY "Allow anonymous RSVP insert"
ON public.rsvps
FOR INSERT
TO anon
WITH CHECK (
  char_length(trim(guest_name)) > 0
  AND status IN ('accepted', 'declined')
);

-- 4. Allow authenticated administrators to SELECT RSVP records
CREATE POLICY "Allow authenticated admins to read RSVPs"
ON public.rsvps
FOR SELECT
TO authenticated
USING (true);

-- Note: No SELECT, UPDATE, or DELETE policies are granted to `anon`,
-- so public visitors cannot read, modify, or delete any guest responses.
```

### Creating an Admin Account

1. Go to **Supabase Dashboard -> Authentication -> Users**.
2. Click **Add user -> Create new user**.
3. Enter the administrator's email and a strong password.
4. Optionally disable public sign-ups under **Authentication -> Providers -> Email** (or **User Signups**) so only admins you create can sign in.
5. Visit `/admin/login` on the website to sign in and access `/admin/dashboard`.

---

## 3. Adding Background Music

Place an MP3 file at:
```text
public/music/christmas.mp3
```

Because copyrighted music is not bundled, you can download royalty-free / properly licensed Christmas tracks from:
- [Pixabay Music](https://pixabay.com/music/search/christmas/)
- [Mixkit Free Stock Music](https://mixkit.co/free-stock-music/tag/christmas/)
- [Free Music Archive](https://freemusicarchive.org/)
- [YouTube Audio Library](https://studio.youtube.com/)

If `christmas.mp3` is not present yet, the music toggle gracefully shows a helpful notice without affecting the invitation or RSVP flow.

---

## 4. Deploying to Vercel

1. Push your code to GitHub, GitLab, or Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/).
3. Framework Preset: **Vite** (Build Command: `npm run build`, Output Directory: `dist`).
4. Add the Environment Variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy! The included `vercel.json` ensures `/admin/login` and `/admin/dashboard` routes work seamlessly on refresh.
