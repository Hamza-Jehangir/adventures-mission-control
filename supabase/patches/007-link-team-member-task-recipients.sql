-- Patch 007: Link team_member users into the task-recipient pipeline.
--
-- Why this exists:
-- task_assignments, submissions, attendance, certificates, and meeting recipients
-- currently reference public.interns.id. Management trainees already get a linked
-- interns row. Team members also need one if they can receive or submit tasks.
--
-- Safe to run more than once.

begin;

create or replace function public.link_existing_intern_profiles()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.interns i
  set user_id = p.id
  from public.profiles p
  where i.user_id is null
    and i.email is not null
    and lower(i.email) = lower(p.email);

  insert into public.interns (user_id, full_name, initials, email, status)
  select
    p.id,
    coalesce(nullif(p.full_name, ''), split_part(p.email, '@', 1)),
    upper(
      left(split_part(coalesce(nullif(p.full_name, ''), split_part(p.email, '@', 1)), ' ', 1), 1)
      || left(split_part(coalesce(nullif(p.full_name, ''), split_part(p.email, '@', 1)), ' ', 2), 1)
    ),
    lower(p.email),
    'active'
  from public.profiles p
  where exists (
    select 1
    from public.user_roles ur
    where ur.user_id = p.id
      and ur.role in ('management_trainee', 'team_member')
  )
  and not exists (
    select 1
    from public.interns i
    where i.user_id = p.id
       or lower(i.email) = lower(p.email)
  );
end;
$$;

select public.link_existing_intern_profiles();

insert into public.interns (user_id, full_name, initials, email, status)
select
  p.id as user_id,
  coalesce(nullif(p.full_name, ''), split_part(p.email, '@', 1)) as full_name,
  upper(
    left(split_part(coalesce(nullif(p.full_name, ''), split_part(p.email, '@', 1)), ' ', 1), 1) ||
    left(split_part(coalesce(nullif(p.full_name, ''), split_part(p.email, '@', 1)), ' ', 2), 1)
  ) as initials,
  lower(p.email),
  'active' as status
from public.profiles p
join public.user_roles ur
  on ur.user_id = p.id
 and ur.role in ('management_trainee', 'team_member')
where not exists (
  select 1
  from public.interns i
  where i.user_id = p.id
     or lower(i.email) = lower(p.email)
)
on conflict (user_id) do nothing;

commit;
