-- Patch 008: Ventures table + RLS
-- Ventures are personal side-projects owned by trainees/team members.
-- They can be in progress, paused, or shipped.
-- Admins/staff can view all; owners manage their own.

begin;

create table if not exists public.ventures (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'active'
    check (status in ('active', 'paused', 'shipped')),
  kpi_target text,          -- e.g. "100 signups", "5 pilot users"
  kpi_current text,         -- e.g. "42 signups"
  tags text[] not null default '{}',
  shipped_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.venture_milestones (
  id uuid primary key default gen_random_uuid(),
  venture_id uuid not null references public.ventures(id) on delete cascade,
  title text not null,
  done boolean not null default false,
  due_at timestamptz,
  created_at timestamptz not null default now()
);

drop trigger if exists ventures_touch_updated_at on public.ventures;
create trigger ventures_touch_updated_at
  before update on public.ventures
  for each row execute function public.touch_updated_at();

-- RLS
alter table public.ventures enable row level security;
alter table public.venture_milestones enable row level security;

-- Ventures: owner or staff can see
drop policy if exists "Ventures readable by owner or staff" on public.ventures;
create policy "Ventures readable by owner or staff"
  on public.ventures for select to authenticated
  using (owner_id = auth.uid() or public.is_staff());

-- Ventures: owner creates their own
drop policy if exists "Owner creates venture" on public.ventures;
create policy "Owner creates venture"
  on public.ventures for insert to authenticated
  with check (owner_id = auth.uid());

-- Ventures: owner or admin can update/delete
drop policy if exists "Owner or admin manages venture" on public.ventures;
create policy "Owner or admin manages venture"
  on public.ventures for all to authenticated
  using (owner_id = auth.uid() or public.is_admin())
  with check (owner_id = auth.uid() or public.is_admin());

-- Milestones: readable if venture is readable
drop policy if exists "Milestones readable by owner or staff" on public.venture_milestones;
create policy "Milestones readable by owner or staff"
  on public.venture_milestones for select to authenticated
  using (
    public.is_staff()
    or exists (select 1 from public.ventures v where v.id = venture_id and v.owner_id = auth.uid())
  );

-- Milestones: owner manages milestones on own ventures
drop policy if exists "Owner manages milestones" on public.venture_milestones;
create policy "Owner manages milestones"
  on public.venture_milestones for all to authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.ventures v where v.id = venture_id and v.owner_id = auth.uid())
  )
  with check (
    public.is_admin()
    or exists (select 1 from public.ventures v where v.id = venture_id and v.owner_id = auth.uid())
  );

commit;
