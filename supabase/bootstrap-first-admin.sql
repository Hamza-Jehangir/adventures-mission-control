-- Run this after creating the first admin user in Supabase Auth.
-- Change the email if your first super admin should be someone else.

update public.profiles
set status = 'approved'
where email = 'kashif@adventures.studio';

delete from public.user_roles
where user_id in (
  select id from public.profiles where email = 'kashif@adventures.studio'
)
and role = 'intern';

insert into public.user_roles (user_id, role)
select id, 'super_admin'
from public.profiles
where email = 'kashif@adventures.studio'
on conflict (user_id, role) do nothing;

delete from public.interns
where lower(email) = 'kashif@adventures.studio'
   or user_id in (
    select id from public.profiles where email = 'kashif@adventures.studio'
   );
