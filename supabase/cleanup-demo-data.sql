delete from public.meeting_attendees
where intern_id in (
  select id from public.interns where user_id is null and email is null
);

delete from public.attendance
where intern_id in (
  select id from public.interns where user_id is null and email is null
);

delete from public.task_assignments
where intern_id in (
  select id from public.interns where user_id is null and email is null
);

delete from public.task_submissions
where intern_id in (
  select id from public.interns where user_id is null and email is null
);

delete from public.certificates
where intern_id in (
  select id from public.interns where user_id is null and email is null
);

delete from public.interns
where user_id is null
  and email is null;

delete from public.tasks
where title = 'AV mission control website improvement';

delete from public.kb_articles
where title in (
  'Startup Finance Basics',
  'Unit Economics for Startups',
  'B2B Sales for Startups',
  'Building MVP Fast',
  'Ops Metrics That Matter'
);

delete from public.notifications
where title = 'Welcome to Mission Control';

select public.link_existing_intern_profiles();
