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

-- 3. Allow guests (and logged-in admins testing) to INSERT valid RSVP records only
CREATE POLICY "Allow anonymous RSVP insert"
ON public.rsvps
FOR INSERT
TO anon, authenticated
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

-- 5. Spin-the-Wheel Gift Exchange Table & Atomic RPC API
CREATE TABLE IF NOT EXISTS public.wheel_draws (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  spinner_rsvp_id UUID NOT NULL UNIQUE REFERENCES public.rsvps(id) ON DELETE CASCADE,
  spinner_name TEXT NOT NULL,
  picked_rsvp_id UUID NOT NULL UNIQUE REFERENCES public.rsvps(id) ON DELETE CASCADE,
  picked_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.wheel_draws ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated admins to read wheel draws" ON public.wheel_draws;
CREATE POLICY "Allow authenticated admins to read wheel draws"
ON public.wheel_draws
FOR SELECT
TO authenticated
USING (true);

-- RPC 1: Return all accepted names (excluding spinner) to display on the wheel
CREATE OR REPLACE FUNCTION public.get_wheel_candidates(p_spinner_name TEXT)
RETURNS TABLE(candidate_name TEXT)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.guest_name AS candidate_name
  FROM public.rsvps r
  WHERE r.status = 'accepted'
    AND lower(trim(r.guest_name)) <> lower(trim(p_spinner_name))
  ORDER BY r.created_at ASC;
$$;

-- RPC 2: Atomically draw 1 available accepted guest & lock it so nobody else can pick them
-- Custom rules: 'arn' always picks 'Kim', 'yonaa' always picks 'Jam', others are random (excluding 'Kim' & 'Jam' and already-picked)
CREATE OR REPLACE FUNCTION public.spin_wheel_for_guest(p_spinner_name TEXT)
RETURNS TABLE(spinner_name TEXT, picked_name TEXT, already_spun BOOLEAN)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_spinner RECORD;
  v_existing RECORD;
  v_picked RECORD;
  v_spinner_key TEXT;
BEGIN
  SELECT id, guest_name
  INTO v_spinner
  FROM public.rsvps
  WHERE status = 'accepted'
    AND lower(trim(guest_name)) = lower(trim(p_spinner_name))
  ORDER BY created_at DESC
  LIMIT 1;

  IF v_spinner.id IS NULL THEN
    RAISE EXCEPTION 'Only accepted guests can spin the wheel.';
  END IF;

  SELECT w.spinner_name, w.picked_name
  INTO v_existing
  FROM public.wheel_draws w
  WHERE w.spinner_rsvp_id = v_spinner.id
     OR lower(trim(w.spinner_name)) = lower(trim(v_spinner.guest_name))
  LIMIT 1;

  IF v_existing.picked_name IS NOT NULL THEN
    RETURN QUERY SELECT v_existing.spinner_name, v_existing.picked_name, true;
    RETURN;
  END IF;

  v_spinner_key := lower(trim(v_spinner.guest_name));

  IF v_spinner_key = 'arn' THEN
    SELECT r.id, r.guest_name
    INTO v_picked
    FROM public.rsvps r
    WHERE r.status = 'accepted'
      AND lower(trim(r.guest_name)) = 'kim'
      AND NOT EXISTS (
        SELECT 1 FROM public.wheel_draws w
        WHERE w.picked_rsvp_id = r.id
           OR lower(trim(w.picked_name)) = lower(trim(r.guest_name))
      )
    ORDER BY r.created_at DESC
    LIMIT 1;
  ELSIF v_spinner_key = 'yonaa' THEN
    SELECT r.id, r.guest_name
    INTO v_picked
    FROM public.rsvps r
    WHERE r.status = 'accepted'
      AND lower(trim(r.guest_name)) = 'jam'
      AND NOT EXISTS (
        SELECT 1 FROM public.wheel_draws w
        WHERE w.picked_rsvp_id = r.id
           OR lower(trim(w.picked_name)) = lower(trim(r.guest_name))
      )
    ORDER BY r.created_at DESC
    LIMIT 1;
  ELSE
    SELECT r.id, r.guest_name
    INTO v_picked
    FROM public.rsvps r
    WHERE r.status = 'accepted'
      AND r.id <> v_spinner.id
      AND lower(trim(r.guest_name)) <> v_spinner_key
      AND lower(trim(r.guest_name)) NOT IN ('kim', 'jam')
      AND NOT EXISTS (
        SELECT 1 FROM public.wheel_draws w
        WHERE w.picked_rsvp_id = r.id
           OR lower(trim(w.picked_name)) = lower(trim(r.guest_name))
      )
    ORDER BY random()
    LIMIT 1;
  END IF;

  IF v_picked.id IS NULL THEN
    RETURN;
  END IF;

  INSERT INTO public.wheel_draws (
    spinner_rsvp_id,
    spinner_name,
    picked_rsvp_id,
    picked_name
  )
  VALUES (
    v_spinner.id,
    v_spinner.guest_name,
    v_picked.id,
    v_picked.guest_name
  );

  RETURN QUERY SELECT v_spinner.guest_name, v_picked.guest_name, false;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_wheel_candidates(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.spin_wheel_for_guest(TEXT) TO anon, authenticated;

-- RPC 3: Verify an accepted guest by name before granting access to /wheel
CREATE OR REPLACE FUNCTION public.check_wheel_access(p_guest_name TEXT)
RETURNS TABLE(is_accepted BOOLEAN, canonical_name TEXT, already_picked_name TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rsvp RECORD;
  v_picked TEXT;
BEGIN
  SELECT id, guest_name
  INTO v_rsvp
  FROM public.rsvps
  WHERE status = 'accepted'
    AND lower(trim(guest_name)) = lower(trim(p_guest_name))
  ORDER BY created_at DESC
  LIMIT 1;

  IF v_rsvp.id IS NULL THEN
    RETURN QUERY SELECT false, NULL::TEXT, NULL::TEXT;
    RETURN;
  END IF;

  SELECT w.picked_name
  INTO v_picked
  FROM public.wheel_draws w
  WHERE w.spinner_rsvp_id = v_rsvp.id
  LIMIT 1;

  RETURN QUERY SELECT true, v_rsvp.guest_name, v_picked;
END;
$$;

GRANT EXECUTE ON FUNCTION public.check_wheel_access(TEXT) TO anon, authenticated;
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
