-- Patch 004: Enable Supabase Realtime for core tables
-- Run in Supabase SQL Editor after schema.sql

-- By default, Supabase creates a publication called 'supabase_realtime'.
-- We need to add our tables to it so changes are broadcast over WebSockets.

begin;
  alter publication supabase_realtime add table 
    public.profiles,
    public.user_roles,
    public.kb_articles,
    public.training_modules,
    public.certificates,
    public.projects,
    public.tasks,
    public.task_submissions,
    public.activity_ledger,
    public.notifications,
    public.daily_progress,
    public.training_attendance,
    public.ventures,
    public.venture_milestones;
commit;
