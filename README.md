# AdVentures Mission Control

React + TypeScript + Vite dashboard for AdVentures internship operations.

## Local Setup

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` when connecting to Supabase:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

If these variables are missing, the app still runs with local browser storage for development.

## Supabase Setup

1. Create a Supabase project.
2. Open the Supabase SQL editor.
3. Run `supabase/schema.sql`.
4. In Supabase Auth, create users for the admins/interns who need access.
5. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to Vercel project environment variables.
6. Redeploy the site.

The app uses Supabase Auth for sign-in when configured. Dashboard data is stored in the `app_state` table and falls back to localStorage when Supabase env vars are not present.

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run preview
```
