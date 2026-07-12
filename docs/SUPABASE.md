# Supabase Operations

## Initial Setup

Run the SQL files in this order:

```text
supabase/schema.sql
supabase/seed.sql
supabase/patches/001-attendance-delete-rls.sql
supabase/patches/002-handle-new-user-email-only.sql
supabase/patches/003-seed-knowledge-base.sql
supabase/patches/004-enable-realtime.sql
supabase/patches/005-rls.sql
```

Create the first admin user in Supabase Auth, then run:

```text
supabase/bootstrap-first-admin.sql
```

## Storage

Create a public bucket:

```text
task-attachments
```

The frontend uploads files to this bucket and stores attachment metadata in `task_attachments`.

## Demo Cleanup

If demo records need to be removed before handoff, review and run:

```text
supabase/cleanup-demo-data.sql
```

Review the SQL before running it against production.
