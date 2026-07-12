# Deployment Guide

This project can be deployed to Vercel or any static hosting provider that supports Vite single-page applications.

## Pre-Deployment Checklist

- Supabase schema and patches have been applied.
- First admin user has been bootstrapped.
- `task-attachments` Storage bucket exists.
- Production environment variables are configured.
- `npm run build` passes locally.
- Google OAuth is either fully configured or disabled with `VITE_ENABLE_GOOGLE_AUTH=false`.

## Required Environment Variables

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_ENABLE_GOOGLE_AUTH=false
```

Only enable Google OAuth after configuring the provider in Supabase Auth.

## Supabase Edge Functions

Meeting emails use the `send-meeting-email` Edge Function.

Required secrets:

```bash
supabase secrets set RESEND_API_KEY=your_resend_api_key
supabase secrets set RESEND_FROM_EMAIL="AdVentures Mission Control <noreply@yourdomain.com>"
```

Deploy:

```bash
supabase functions deploy send-meeting-email
```

## Vercel

1. Import the GitHub repository.
2. Set the environment variables above.
3. Use default Vite settings:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Deploy.

The included `vercel.json` handles SPA route fallback.

## Moving To The Official Domain

The frontend can be moved later without changing the database, as long as:

- The new host uses the same Supabase project variables.
- Supabase Auth URL configuration includes the new domain.
- OAuth redirect URLs are updated for the new domain.
- Edge Function secrets remain configured in the Supabase project.
