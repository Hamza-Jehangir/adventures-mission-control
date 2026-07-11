-- Phase 1: Robust RLS Baseline
begin;

-- Create helper functions for admin and staff checks
create or replace function public.is_staff()
returns boolean as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid()
      and role in ('super_admin', 'coordinator', 'track_lead', 'trainer')
  );
$$ language sql security definer;

create or replace function public.is_coordinator()
returns boolean as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid()
      and role in ('super_admin', 'coordinator')
  );
$$ language sql security definer;

-- Enable RLS on all primary tables
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.interns enable row level security;
alter table public.attendance enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.task_submissions enable row level security;
alter table public.meetings enable row level security;
alter table public.training_modules enable row level security;
alter table public.kb_articles enable row level security;
alter table public.certificates enable row level security;
alter table public.activity_ledger enable row level security;
alter table public.notifications enable row level security;

-- 1. Read Policies: Authenticated users can read most standard data
drop policy if exists "Auth read profiles" on public.profiles;
create policy "Auth read profiles" on public.profiles for select using (auth.role() = 'authenticated');
drop policy if exists "Auth read roles" on public.user_roles;
create policy "Auth read roles" on public.user_roles for select using (auth.role() = 'authenticated');
drop policy if exists "Auth read interns" on public.interns;
create policy "Auth read interns" on public.interns for select using (auth.role() = 'authenticated');
drop policy if exists "Auth read attendance" on public.attendance;
create policy "Auth read attendance" on public.attendance for select using (auth.role() = 'authenticated');
drop policy if exists "Auth read projects" on public.projects;
create policy "Auth read projects" on public.projects for select using (auth.role() = 'authenticated');
drop policy if exists "Auth read tasks" on public.tasks;
create policy "Auth read tasks" on public.tasks for select using (auth.role() = 'authenticated');
drop policy if exists "Auth read submissions" on public.task_submissions;
create policy "Auth read submissions" on public.task_submissions for select using (auth.role() = 'authenticated');
drop policy if exists "Auth read meetings" on public.meetings;
create policy "Auth read meetings" on public.meetings for select using (auth.role() = 'authenticated');
drop policy if exists "Auth read training" on public.training_modules;
create policy "Auth read training" on public.training_modules for select using (auth.role() = 'authenticated');
drop policy if exists "Auth read KB" on public.kb_articles;
create policy "Auth read KB" on public.kb_articles for select using (auth.role() = 'authenticated');
drop policy if exists "Auth read certificates" on public.certificates;
create policy "Auth read certificates" on public.certificates for select using (auth.role() = 'authenticated');
drop policy if exists "Auth read ledger" on public.activity_ledger;
create policy "Auth read ledger" on public.activity_ledger for select using (auth.role() = 'authenticated');
drop policy if exists "Auth read notifications" on public.notifications;
create policy "Auth read notifications" on public.notifications for select using (auth.role() = 'authenticated');

-- 2. Self-Write Policies for Interns (bypassing strict staff checks)
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update using (id = auth.uid());
drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles for insert with check (id = auth.uid());
drop policy if exists "Interns insert own attendance" on public.attendance;
create policy "Interns insert own attendance" on public.attendance for insert with check (
  intern_id in (select id from public.interns where user_id = auth.uid())
);
drop policy if exists "Interns update own attendance" on public.attendance;
create policy "Interns update own attendance" on public.attendance for update using (
  intern_id in (select id from public.interns where user_id = auth.uid())
);
drop policy if exists "Interns delete own attendance" on public.attendance;
create policy "Interns delete own attendance" on public.attendance for delete using (
  intern_id in (select id from public.interns where user_id = auth.uid())
);
drop policy if exists "Interns insert own submissions" on public.task_submissions;
create policy "Interns insert own submissions" on public.task_submissions for insert with check (
  intern_id in (select id from public.interns where user_id = auth.uid())
);
drop policy if exists "Interns update own submissions" on public.task_submissions;
create policy "Interns update own submissions" on public.task_submissions for update using (
  intern_id in (select id from public.interns where user_id = auth.uid())
);

-- 3. High-Privilege Write Policies (Staff & Coordinators)
drop policy if exists "Staff manage profiles" on public.profiles;
create policy "Staff manage profiles" on public.profiles for all using (public.is_staff());
drop policy if exists "Coordinator manage roles" on public.user_roles;
create policy "Coordinator manage roles" on public.user_roles for all using (public.is_coordinator());
drop policy if exists "Staff manage interns" on public.interns;
create policy "Staff manage interns" on public.interns for all using (public.is_staff());
drop policy if exists "Staff manage attendance" on public.attendance;
create policy "Staff manage attendance" on public.attendance for all using (public.is_staff());
drop policy if exists "Staff manage projects" on public.projects;
create policy "Staff manage projects" on public.projects for all using (public.is_staff());
drop policy if exists "Staff manage tasks" on public.tasks;
create policy "Staff manage tasks" on public.tasks for all using (public.is_staff());
drop policy if exists "Staff manage submissions" on public.task_submissions;
create policy "Staff manage submissions" on public.task_submissions for all using (public.is_staff());
drop policy if exists "Staff manage meetings" on public.meetings;
create policy "Staff manage meetings" on public.meetings for all using (public.is_staff());
drop policy if exists "Staff manage training" on public.training_modules;
create policy "Staff manage training" on public.training_modules for all using (public.is_staff());
drop policy if exists "Staff manage KB" on public.kb_articles;
create policy "Staff manage KB" on public.kb_articles for all using (public.is_staff());
drop policy if exists "Staff manage certificates" on public.certificates;
create policy "Staff manage certificates" on public.certificates for all using (public.is_staff());
drop policy if exists "Staff insert ledger" on public.activity_ledger;
create policy "Staff insert ledger" on public.activity_ledger for insert with check (public.is_staff());
drop policy if exists "Staff manage notifications" on public.notifications;
create policy "Staff manage notifications" on public.notifications for all using (public.is_staff());

commit;
