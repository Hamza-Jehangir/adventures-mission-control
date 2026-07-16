create extension if not exists pgcrypto;

do $$ begin
  create type public.app_role as enum (
    'super_admin',
    'admin',
    'team_member',
    'management_trainee'
  );
exception
  when duplicate_object then null;
end $$;

do $$ begin alter type public.app_role add value 'admin'; exception when duplicate_object then null; end $$;
do $$ begin alter type public.app_role add value 'team_member'; exception when duplicate_object then null; end $$;
do $$ begin alter type public.app_role add value 'management_trainee'; exception when duplicate_object then null; end $$;

do $$ begin
  create type public.profile_status as enum (
    'pending',
    'approved',
    'rejected'
  );
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.task_status as enum (
    'not_started',
    'in_progress',
    'submitted',
    'needs_revision',
    'approved'
  );
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.task_priority as enum (
    'low',
    'medium',
    'high'
  );
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.meeting_status as enum (
    'scheduled',
    'completed',
    'cancelled'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  avatar_url text,
  status public.profile_status not null default 'pending',
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.cohorts (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  starts_on date,
  ends_on date,
  created_at timestamptz not null default now()
);

create table if not exists public.pods (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  track_id uuid references public.tracks(id) on delete set null,
  lead_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.interns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.profiles(id) on delete set null,
  full_name text not null,
  initials text,
  email text,
  phone text,
  status text not null default 'active',
  cohort_id uuid references public.cohorts(id) on delete set null,
  track_id uuid references public.tracks(id) on delete set null,
  pod_id uuid references public.pods(id) on delete set null,
  lead_id uuid references public.profiles(id) on delete set null,
  performance_score numeric(5,2) not null default 0,
  attendance_pct numeric(5,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists interns_full_name_unique_when_unlinked
on public.interns (full_name)
where user_id is null;

create unique index if not exists interns_email_unique_when_present
on public.interns (lower(email))
where email is not null;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  color text,
  text_on_color text,
  departments text[] not null default '{}',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  description text,
  status public.task_status not null default 'not_started',
  priority public.task_priority not null default 'medium',
  due_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists tasks_project_title_unique
on public.tasks (project_id, title);

create table if not exists public.task_assignments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  intern_id uuid not null references public.interns(id) on delete cascade,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  unique (task_id, intern_id)
);

create table if not exists public.task_submissions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  intern_id uuid not null references public.interns(id) on delete cascade,
  body text,
  comment text,
  files jsonb not null default '[]'::jsonb,
  submitted_at timestamptz not null default now()
);

create table if not exists public.task_reviews (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  submission_id uuid references public.task_submissions(id) on delete set null,
  reviewer_id uuid references public.profiles(id) on delete set null,
  status public.task_status not null,
  comment text,
  reviewed_at timestamptz not null default now()
);

create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.task_attachments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  uploader_id uuid references public.profiles(id) on delete set null,
  file_name text not null,
  file_size integer not null,
  file_url text,
  uploaded_at timestamptz not null default now()
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  intern_id uuid not null references public.interns(id) on delete cascade,
  date_key date not null,
  check_in_time text,
  checked_in_at timestamptz not null default now(),
  marked_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (intern_id, date_key)
);

create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  starts_at timestamptz,
  meet_link text,
  recipient_label text,
  status public.meeting_status not null default 'scheduled',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.meeting_attendees (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid not null references public.meetings(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  intern_id uuid references public.interns(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.meeting_email_deliveries (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid not null references public.meetings(id) on delete cascade,
  recipient_email text not null,
  recipient_name text,
  provider text not null default 'resend',
  provider_message_id text,
  status text not null default 'queued',
  error_message text,
  created_at timestamptz not null default now()
);

create table if not exists public.training_modules (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  field text,
  content text,
  published_by uuid references public.profiles(id) on delete set null,
  published_at timestamptz not null default now()
);

create table if not exists public.training_attendance (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.training_modules(id) on delete cascade,
  intern_id uuid not null references public.interns(id) on delete cascade,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (module_id, intern_id)
);

create table if not exists public.kb_articles (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  link_type text,
  title text not null,
  url text,
  body text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists kb_articles_category_title_unique
on public.kb_articles (category, title);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  intern_id uuid not null references public.interns(id) on delete cascade,
  description text not null,
  certificate_code text not null unique,
  issued_by uuid references public.profiles(id) on delete set null,
  issued_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  track text,
  status text not null default 'pending',
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.risk_flags (
  id uuid primary key default gen_random_uuid(),
  intern_id uuid not null references public.interns(id) on delete cascade,
  severity text not null default 'medium',
  reason text not null,
  resolved_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  body text,
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_ledger (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_label text,
  action text not null,
  category text not null,
  detail text,
  created_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();

drop trigger if exists interns_touch_updated_at on public.interns;
create trigger interns_touch_updated_at
before update on public.interns
for each row execute function public.touch_updated_at();

drop trigger if exists projects_touch_updated_at on public.projects;
create trigger projects_touch_updated_at
before update on public.projects
for each row execute function public.touch_updated_at();

drop trigger if exists tasks_touch_updated_at on public.tasks;
create trigger tasks_touch_updated_at
before update on public.tasks
for each row execute function public.touch_updated_at();

drop trigger if exists meetings_touch_updated_at on public.meetings;
create trigger meetings_touch_updated_at
before update on public.meetings
for each row execute function public.touch_updated_at();

drop trigger if exists kb_articles_touch_updated_at on public.kb_articles;
create trigger kb_articles_touch_updated_at
before update on public.kb_articles
for each row execute function public.touch_updated_at();

drop trigger if exists applications_touch_updated_at on public.applications;
create trigger applications_touch_updated_at
before update on public.applications
for each row execute function public.touch_updated_at();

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
  values (new.id, 'management_trainee')
  on conflict (user_id, role) do nothing;

  select exists (
    select 1
    from public.user_roles
    where user_id = new.id
      and role in ('super_admin', 'admin', 'team_member')
  )
  into has_staff_role;

  if has_staff_role then
    return new;
  end if;

  select id
  into existing_intern_id
  from public.interns
  where lower(email) = lower(new.email)
     or (email is null and lower(full_name) = lower(display_name))
  order by email nulls last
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

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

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
    coalesce(p.full_name, split_part(p.email, '@', 1)),
    upper(
      left(split_part(coalesce(p.full_name, split_part(p.email, '@', 1)), ' ', 1), 1)
      || left(split_part(coalesce(p.full_name, split_part(p.email, '@', 1)), ' ', 2), 1)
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

create or replace function public.has_role(role_name public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid()
      and role = role_name
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid()
      and role in ('super_admin', 'admin', 'team_member')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid()
      and role in ('super_admin', 'admin')
  );
$$;

create or replace function public.current_intern_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.interns where user_id = auth.uid() limit 1;
$$;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.tracks enable row level security;
alter table public.cohorts enable row level security;
alter table public.pods enable row level security;
alter table public.interns enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.task_assignments enable row level security;
alter table public.task_submissions enable row level security;
alter table public.task_reviews enable row level security;
alter table public.attendance enable row level security;
alter table public.meetings enable row level security;
alter table public.meeting_attendees enable row level security;
alter table public.meeting_email_deliveries enable row level security;
alter table public.training_modules enable row level security;
alter table public.training_attendance enable row level security;
alter table public.kb_articles enable row level security;
alter table public.certificates enable row level security;
alter table public.applications enable row level security;
alter table public.risk_flags enable row level security;
alter table public.notifications enable row level security;
alter table public.activity_ledger enable row level security;

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

alter default privileges in schema public
grant select, insert, update, delete on tables to authenticated;

alter default privileges in schema public
grant usage, select on sequences to authenticated;

drop policy if exists "Profiles are visible to signed-in users" on public.profiles;
create policy "Profiles are visible to signed-in users"
on public.profiles for select
to authenticated
using (true);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
on public.profiles for update
to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

drop policy if exists "Roles are visible to signed-in users" on public.user_roles;
create policy "Roles are visible to signed-in users"
on public.user_roles for select
to authenticated
using (true);

drop policy if exists "Admins manage user roles" on public.user_roles;
create policy "Admins manage user roles"
on public.user_roles for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Reference tables readable by signed-in users" on public.tracks;
create policy "Reference tables readable by signed-in users"
on public.tracks for select
to authenticated
using (true);

drop policy if exists "Admins manage tracks" on public.tracks;
create policy "Admins manage tracks"
on public.tracks for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Cohorts readable by signed-in users" on public.cohorts;
create policy "Cohorts readable by signed-in users"
on public.cohorts for select
to authenticated
using (true);

drop policy if exists "Admins manage cohorts" on public.cohorts;
create policy "Admins manage cohorts"
on public.cohorts for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Pods readable by signed-in users" on public.pods;
create policy "Pods readable by signed-in users"
on public.pods for select
to authenticated
using (true);

drop policy if exists "Admins manage pods" on public.pods;
create policy "Admins manage pods"
on public.pods for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Interns visible by role" on public.interns;
create policy "Interns visible by role"
on public.interns for select
to authenticated
using (public.is_staff() or user_id = auth.uid());

drop policy if exists "Staff manage interns" on public.interns;
create policy "Staff manage interns"
on public.interns for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Projects readable by signed-in users" on public.projects;
create policy "Projects readable by signed-in users"
on public.projects for select
to authenticated
using (true);

drop policy if exists "Leads manage projects" on public.projects;
create policy "Leads manage projects"
on public.projects for all
to authenticated
using (public.is_admin() or public.has_role('team_member'))
with check (public.is_admin() or public.has_role('team_member'));

drop policy if exists "Tasks readable by assignment or staff" on public.tasks;
create policy "Tasks readable by assignment or staff"
on public.tasks for select
to authenticated
using (
  public.is_staff()
  or exists (
    select 1 from public.task_assignments ta
    where ta.task_id = tasks.id
      and ta.intern_id = public.current_intern_id()
  )
);

drop policy if exists "Staff manage tasks" on public.tasks;
create policy "Staff manage tasks"
on public.tasks for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Interns update assigned task status" on public.tasks;
create policy "Interns update assigned task status"
on public.tasks for update
to authenticated
using (
  exists (
    select 1 from public.task_assignments ta
    where ta.task_id = tasks.id
      and ta.intern_id = public.current_intern_id()
  )
)
with check (
  exists (
    select 1 from public.task_assignments ta
    where ta.task_id = tasks.id
      and ta.intern_id = public.current_intern_id()
  )
);

drop policy if exists "Assignments readable by owner or staff" on public.task_assignments;
create policy "Assignments readable by owner or staff"
on public.task_assignments for select
to authenticated
using (public.is_staff() or intern_id = public.current_intern_id());

drop policy if exists "Staff manage assignments" on public.task_assignments;
create policy "Staff manage assignments"
on public.task_assignments for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Interns mark assigned tasks read" on public.task_assignments;
create policy "Interns mark assigned tasks read"
on public.task_assignments for update
to authenticated
using (intern_id = public.current_intern_id())
with check (intern_id = public.current_intern_id());

drop policy if exists "Submissions readable by owner or staff" on public.task_submissions;
create policy "Submissions readable by owner or staff"
on public.task_submissions for select
to authenticated
using (public.is_staff() or intern_id = public.current_intern_id());

drop policy if exists "Interns submit own tasks" on public.task_submissions;
create policy "Interns submit own tasks"
on public.task_submissions for insert
to authenticated
with check (intern_id = public.current_intern_id());

drop policy if exists "Staff manage submissions" on public.task_submissions;
create policy "Staff manage submissions"
on public.task_submissions for update
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Reviews readable by owner or staff" on public.task_reviews;
create policy "Reviews readable by owner or staff"
on public.task_reviews for select
to authenticated
using (
  public.is_staff()
  or exists (
    select 1 from public.task_assignments ta
    where ta.task_id = task_reviews.task_id
      and ta.intern_id = public.current_intern_id()
  )
);

drop policy if exists "Staff manage reviews" on public.task_reviews;
create policy "Staff manage reviews"
on public.task_reviews for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Attendance readable by owner or staff" on public.attendance;
create policy "Attendance readable by owner or staff"
on public.attendance for select
to authenticated
using (public.is_staff() or intern_id = public.current_intern_id());

drop policy if exists "Interns check in themselves" on public.attendance;
create policy "Interns check in themselves"
on public.attendance for insert
to authenticated
with check (intern_id = public.current_intern_id() or public.is_staff());

drop policy if exists "Staff manage attendance" on public.attendance;
create policy "Staff manage attendance"
on public.attendance for update
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Meetings readable by signed-in users" on public.meetings;
create policy "Meetings readable by signed-in users"
on public.meetings for select
to authenticated
using (true);

drop policy if exists "Staff manage meetings" on public.meetings;
create policy "Staff manage meetings"
on public.meetings for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Meeting attendees readable by signed-in users" on public.meeting_attendees;
create policy "Meeting attendees readable by signed-in users"
on public.meeting_attendees for select
to authenticated
using (true);

drop policy if exists "Staff manage meeting attendees" on public.meeting_attendees;
create policy "Staff manage meeting attendees"
on public.meeting_attendees for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Staff read meeting email deliveries" on public.meeting_email_deliveries;
create policy "Staff read meeting email deliveries"
on public.meeting_email_deliveries for select
to authenticated
using (public.is_staff());

drop policy if exists "Staff manage meeting email deliveries" on public.meeting_email_deliveries;
create policy "Staff manage meeting email deliveries"
on public.meeting_email_deliveries for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Training readable by signed-in users" on public.training_modules;
create policy "Training readable by signed-in users"
on public.training_modules for select
to authenticated
using (true);

drop policy if exists "Staff manage training modules" on public.training_modules;
create policy "Staff manage training modules"
on public.training_modules for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Training attendance readable by owner or staff" on public.training_attendance;
create policy "Training attendance readable by owner or staff"
on public.training_attendance for select
to authenticated
using (public.is_staff() or intern_id = public.current_intern_id());

drop policy if exists "Staff manage training attendance" on public.training_attendance;
create policy "Staff manage training attendance"
on public.training_attendance for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Knowledge readable by signed-in users" on public.kb_articles;
create policy "Knowledge readable by signed-in users"
on public.kb_articles for select
to authenticated
using (true);

drop policy if exists "Staff manage knowledge" on public.kb_articles;
create policy "Staff manage knowledge"
on public.kb_articles for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Certificates readable by owner or staff" on public.certificates;
create policy "Certificates readable by owner or staff"
on public.certificates for select
to authenticated
using (public.is_staff() or intern_id = public.current_intern_id());

drop policy if exists "Staff issue certificates" on public.certificates;
create policy "Staff issue certificates"
on public.certificates for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Admins read applications" on public.applications;
create policy "Admins read applications"
on public.applications for select
to authenticated
using (public.is_admin());

drop policy if exists "Public application intake" on public.applications;
create policy "Public application intake"
on public.applications for insert
to anon, authenticated
with check (status = 'pending');

drop policy if exists "Admins manage applications" on public.applications;
create policy "Admins manage applications"
on public.applications for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Risk flags readable by staff" on public.risk_flags;
create policy "Risk flags readable by staff"
on public.risk_flags for select
to authenticated
using (public.is_staff());

drop policy if exists "Staff manage risk flags" on public.risk_flags;
create policy "Staff manage risk flags"
on public.risk_flags for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications"
on public.notifications for select
to authenticated
using (user_id = auth.uid() or user_id is null or public.is_staff());

drop policy if exists "Users update own notifications" on public.notifications;
create policy "Users update own notifications"
on public.notifications for update
to authenticated
using (user_id = auth.uid() or user_id is null or public.is_staff())
with check (user_id = auth.uid() or user_id is null or public.is_staff());

drop policy if exists "Staff create notifications" on public.notifications;
create policy "Staff create notifications"
on public.notifications for insert
to authenticated
with check (public.is_staff());

drop policy if exists "Ledger readable by staff" on public.activity_ledger;
create policy "Ledger readable by staff"
on public.activity_ledger for select
to authenticated
using (public.is_staff());

drop policy if exists "Staff write ledger" on public.activity_ledger;
create policy "Staff write ledger"
on public.activity_ledger for insert
to authenticated
with check (public.is_staff());

-- Daily progress (cross-device gamification sync)
create table if not exists public.daily_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  date_key text not null,
  checked_in boolean not null default false,
  task_submitted boolean not null default false,
  confetti_shown boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, date_key)
);

drop trigger if exists daily_progress_touch_updated_at on public.daily_progress;
create trigger daily_progress_touch_updated_at
  before update on public.daily_progress
  for each row execute function public.touch_updated_at();

alter table public.daily_progress enable row level security;

drop policy if exists "Users manage own daily progress" on public.daily_progress;
create policy "Users manage own daily progress"
  on public.daily_progress for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Trainee manages own training attendance" on public.training_attendance;
create policy "Trainee manages own training attendance"
  on public.training_attendance for all
  to authenticated
  using (intern_id = public.current_intern_id())
  with check (intern_id = public.current_intern_id());

create or replace function public.verify_certificate(p_code text)
returns table (
  certificate_code text,
  description text,
  intern_name text,
  issued_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select c.certificate_code, c.description, i.full_name, c.issued_at
  from public.certificates c
  join public.interns i on i.id = c.intern_id
  where c.certificate_code = trim(p_code)
  limit 1;
$$;

grant execute on function public.verify_certificate(text) to anon, authenticated;
