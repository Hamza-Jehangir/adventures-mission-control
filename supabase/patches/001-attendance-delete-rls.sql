-- Patch 001: Add missing attendance DELETE policy
-- The base schema only has INSERT + UPDATE policies for attendance.
-- toggleBackendAttendance(present=false) calls DELETE which was blocked by RLS.
-- Run this in Supabase SQL Editor after schema.sql.

drop policy if exists "Staff and interns delete attendance" on public.attendance;
create policy "Staff and interns delete attendance"
on public.attendance for delete
to authenticated
using (public.is_staff() or intern_id = public.current_intern_id());
