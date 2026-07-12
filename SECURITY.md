# Security Notes

## Secrets

Do not commit:

- `.env.local`
- Supabase service-role keys
- OAuth client secrets
- Resend API keys
- production database passwords

Only the Supabase anon key belongs in frontend environment variables.

## Authentication

The app expects Supabase Auth in connected environments. Local developer bypass accounts are for development/testing only and must not be treated as production authentication.

## Roles

The supported role hierarchy is:

- `super_admin`
- `admin`
- `team_member`
- `management_trainee`

All privileged database operations must remain protected by Supabase RLS policies and role checks.

## OAuth

Keep `VITE_ENABLE_GOOGLE_AUTH=false` unless the Google provider is configured in Supabase. If enabled without provider setup, Supabase can reject the OAuth request.

## Storage

Task attachments use the `task-attachments` Supabase Storage bucket. Confirm upload policies before production use.
