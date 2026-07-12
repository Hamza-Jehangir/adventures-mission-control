-- Patch 006: Fix management_trainee task pipeline
-- 1. Fix handle_new_user trigger (was inserting invalid role 'intern')
-- 2. Backfill missing interns rows for approved management_trainee/team_member users
-- 3. Create task-attachments storage bucket
-- 4. Enable task_assignments RLS read for interns
-- Run in Supabase SQL Editor.

begin;

-- ============================================================
-- 1. Fix handle_new_user trigger
--    Old code inserted role='intern' which is NOT a valid enum value.
--    New code inserts role='management_trainee' (the correct role for
--    new sign-ups who go through the approval flow).
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  display_name text;
  existing_intern_id uuid;
begin
  display_name := coalesce(
    new.raw_user_meta_data->>'full_name',
    split_part(new.email, '@', 1)
  );

  -- Create profile row (pending approval by default)
  insert into public.profiles (id, email, full_name, status)
  values (new.id, lower(new.email), display_name, 'pending')
  on conflict (id) do nothing;

  -- Assign management_trainee role by default for new sign-ups
  insert into public.user_roles (user_id, role)
  values (new.id, 'management_trainee')
  on conflict (user_id, role) do nothing;

  -- Try to link to an existing interns row by email
  select id into existing_intern_id
  from public.interns
  where lower(email) = lower(new.email)
  limit 1;

  if existing_intern_id is not null then
    -- Link the existing intern row to this user
    update public.interns
    set
      user_id = new.id,
      email = lower(new.email),
      full_name = coalesce(nullif(full_name, ''), display_name),
      initials = coalesce(
        nullif(initials, ''),
        upper(
          left(split_part(display_name, ' ', 1), 1) ||
          left(split_part(display_name, ' ', 2), 1)
        )
      )
    where id = existing_intern_id;
  else
    -- Create a new interns row for this user
    insert into public.interns (user_id, full_name, initials, email, status)
    values (
      new.id,
      display_name,
      upper(
        left(split_part(display_name, ' ', 1), 1) ||
        left(split_part(display_name, ' ', 2), 1)
      ),
      lower(new.email),
      'active'
    )
    on conflict (user_id) do nothing;
  end if;

  return new;
end;
$$;

-- Re-create trigger (idempotent)
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- 2. Backfill: create interns rows for approved management_trainee/team_member
--    users who don't already have one.
--    This fixes existing users who signed up before the trigger was fixed.
-- ============================================================
insert into public.interns (user_id, full_name, initials, email, status)
select
  p.id as user_id,
  coalesce(nullif(p.full_name, ''), split_part(p.email, '@', 1)) as full_name,
  upper(
    left(split_part(coalesce(nullif(p.full_name, ''), split_part(p.email, '@', 1)), ' ', 1), 1) ||
    left(split_part(coalesce(nullif(p.full_name, ''), split_part(p.email, '@', 1)), ' ', 2), 1)
  ) as initials,
  p.email,
  'active' as status
from public.profiles p
join public.user_roles ur on ur.user_id = p.id and ur.role in ('management_trainee', 'team_member')
where not exists (
  select 1 from public.interns i where i.user_id = p.id
)
on conflict (user_id) do nothing;

-- ============================================================
-- 3. Add task_assignments read policy for interns
--    (they need to see their own assignments)
-- ============================================================
alter table public.task_assignments enable row level security;

drop policy if exists "Auth read task assignments" on public.task_assignments;
create policy "Auth read task assignments"
  on public.task_assignments for select
  using (auth.role() = 'authenticated');

drop policy if exists "Interns update own task assignment" on public.task_assignments;
create policy "Interns update own task assignment"
  on public.task_assignments for update
  using (
    intern_id in (select id from public.interns where user_id = auth.uid())
  );

drop policy if exists "Staff manage task assignments" on public.task_assignments;
create policy "Staff manage task assignments"
  on public.task_assignments for all
  using (public.is_staff());

-- ============================================================
-- 4. Create task-attachments Storage bucket + policies
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'task-attachments',
  'task-attachments',
  false,
  52428800, -- 50 MB
  null       -- allow all mime types
)
on conflict (id) do nothing;

drop policy if exists "Auth users upload task attachments" on storage.objects;
create policy "Auth users upload task attachments"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'task-attachments');

drop policy if exists "Auth users read task attachments" on storage.objects;
create policy "Auth users read task attachments"
  on storage.objects for select to authenticated
  using (bucket_id = 'task-attachments');

drop policy if exists "Auth users delete own task attachments" on storage.objects;
create policy "Auth users delete own task attachments"
  on storage.objects for delete to authenticated
  using (bucket_id = 'task-attachments' and owner = auth.uid());

commit;
