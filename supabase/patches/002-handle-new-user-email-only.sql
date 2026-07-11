-- Patch 002: Safer handle_new_user() — email-only intern matching
-- The original function matches by full_name when email is null,
-- which risks linking two different people with the same name.
-- This patch replaces the trigger function with email-only matching.
-- Run in Supabase SQL Editor after schema.sql.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  display_name text;
  existing_intern_id uuid;
  has_staff_role boolean;
begin
  display_name := coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1));

  insert into public.profiles (id, email, full_name, status)
  values (
    new.id,
    lower(new.email),
    display_name,
    'pending'
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'intern')
  on conflict (user_id, role) do nothing;

  select exists (
    select 1
    from public.user_roles
    where user_id = new.id
      and role in ('super_admin', 'coordinator', 'track_lead', 'trainer', 'viewer')
  )
  into has_staff_role;

  if has_staff_role then
    return new;
  end if;

  -- Match ONLY by email — name-matching removed to avoid accidental linking
  select id
  into existing_intern_id
  from public.interns
  where lower(email) = lower(new.email)
  limit 1;

  if existing_intern_id is not null then
    update public.interns
    set
      user_id = new.id,
      email = lower(new.email),
      full_name = coalesce(nullif(full_name, ''), display_name),
      initials = coalesce(
        initials,
        upper(left(split_part(display_name, ' ', 1), 1) || left(split_part(display_name, ' ', 2), 1))
      )
    where id = existing_intern_id;
  else
    insert into public.interns (user_id, full_name, initials, email, status)
    values (
      new.id,
      display_name,
      upper(left(split_part(display_name, ' ', 1), 1) || left(split_part(display_name, ' ', 2), 1)),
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
