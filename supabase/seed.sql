insert into public.tracks (name)
values
  ('BD'),
  ('Ops'),
  ('Web Dev'),
  ('Automations'),
  ('Finance'),
  ('Social Media')
on conflict (name) do nothing;

insert into public.cohorts (name)
values ('Summer 2026')
on conflict (name) do nothing;

insert into public.projects (name, color, text_on_color)
values
  ('Abbasi.im', '#F97316', '#fff'),
  ('Ameen', '#9333EA', '#fff'),
  ('AVA', '#6366F1', '#fff'),
  ('BIC', '#22C55E', '#fff'),
  ('CLP', '#C084FC', '#1e293b'),
  ('Consulting on Procurement', '#DDD6FE', '#1e293b'),
  ('MAd', '#EF4444', '#fff'),
  ('Mad House', '#FF1493', '#fff'),
  ('MVNO', '#06B6D4', '#fff'),
  ('pakdesi', '#115740', '#fff'),
  ('Rawat Technology Park', '#92400E', '#fff'),
  ('Recruitify', '#7C3AED', '#fff')
on conflict do nothing;
