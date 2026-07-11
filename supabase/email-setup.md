# Meeting Email Notifications

Meeting emails are sent by the Supabase Edge Function:

`supabase/functions/send-meeting-email/index.ts`

The frontend calls this function after an admin creates a meeting.

## Provider

This project is wired for Resend.

Resend currently has a free tier listed at 3,000 emails/month and 100 emails/day. Use a verified sender domain for production instead of the default test sender.

## Required Supabase secrets

Set these in Supabase before deploying the function:

```bash
supabase secrets set RESEND_API_KEY=your_resend_api_key
supabase secrets set RESEND_FROM_EMAIL="AdVentures Mission Control <noreply@yourdomain.com>"
```

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are available to Supabase Edge Functions automatically.

## Deploy

```bash
supabase functions deploy send-meeting-email
```

## Data Flow

1. Admin creates a meeting.
2. Meeting is inserted into `meetings`.
3. Selected recipients are inserted into `meeting_attendees`.
4. The app invokes `send-meeting-email`.
5. The function fetches attendee emails from `interns.email` or linked `profiles.email`.
6. Resend sends the email.
7. Delivery attempts are logged in `meeting_email_deliveries`.

## Important

Emails only send to interns that have an email stored in Supabase. Seeded demo interns may not have emails unless you add them.
