# AdVentures Mission Control

AdVentures Mission Control is an internal internship operations dashboard built with React, TypeScript, Vite, and Supabase. It supports authenticated admin workflows, trainee task tracking, project-linked work, attendance, meetings, knowledge resources, applicants, notifications, and file attachments.

## Tech Stack

- React 19 + TypeScript
- Vite
- React Router
- Tailwind CSS via `@tailwindcss/vite`
- Supabase Auth, Postgres, Realtime, Storage, and Edge Functions

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open:

```text
http://127.0.0.1:5173/
```

## Environment Variables

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_ENABLE_GOOGLE_AUTH=false
```

Keep `.env.local` private. Never commit Supabase service-role keys or provider secrets.

## Supabase Setup

Run these SQL files in Supabase SQL Editor in order:

```text
supabase/schema.sql
supabase/seed.sql
supabase/patches/001-attendance-delete-rls.sql
supabase/patches/002-handle-new-user-email-only.sql
supabase/patches/003-seed-knowledge-base.sql
supabase/patches/004-enable-realtime.sql
supabase/patches/005-rls.sql
```

Then create the first admin user in Supabase Auth and run:

```text
supabase/bootstrap-first-admin.sql
```

For attachment uploads, create a public Supabase Storage bucket named:

```text
task-attachments
```

## Authentication And Roles

The app uses a 4-tier role model:

- `super_admin`
- `admin`
- `team_member`
- `management_trainee`

Google OAuth is intentionally controlled by `VITE_ENABLE_GOOGLE_AUTH`. Leave it `false` unless the Google provider is fully configured in Supabase.

## Backend Data Areas

The Supabase backend stores operational data in structured tables for:

- profiles and user roles
- interns and attendance
- projects and tasks
- task comments and attachments
- meetings and attendees
- knowledge base resources
- training notes and certificates
- applicants
- notifications, inbox, and activity ledger

## Email And External Intake

- Meeting email setup: `supabase/email-setup.md`
- Google Form applicant intake: `supabase/google-form-setup.md`
- Edge Function: `supabase/functions/send-meeting-email/index.ts`

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Deployment

See `docs/DEPLOYMENT.md`.

## Contributing

See `CONTRIBUTING.md`.
