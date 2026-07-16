-- Patch 009: Daily progress sync, trainee training attendance, public certificate verification

begin;

-- ─── Daily progress (cross-device gamification) ───────────────────────────────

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

-- ─── Trainee self-service training completion ─────────────────────────────────

drop policy if exists "Trainee manages own training attendance" on public.training_attendance;
create policy "Trainee manages own training attendance"
  on public.training_attendance for all
  to authenticated
  using (intern_id = public.current_intern_id())
  with check (intern_id = public.current_intern_id());

-- ─── Public certificate verification by code ──────────────────────────────────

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

commit;
