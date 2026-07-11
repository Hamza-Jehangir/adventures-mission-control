-- Patch 003: Seed default knowledge base articles
-- Run in Supabase SQL Editor after schema.sql
-- Safe to run multiple times (ON CONFLICT DO NOTHING)

insert into public.kb_articles (category, link_type, title, url) values
  ('Finance', 'youtube', 'Startup Finance Basics',        'https://www.youtube.com/watch?v=En5cXXwF8RU'),
  ('Finance', 'ted',     'How to Speak Money',            'https://www.ted.com/talks'),
  ('Finance', 'article', 'Unit Economics for Startups',   'https://www.ycombinator.com/library'),

  ('Business Development', 'youtube', 'B2B Sales for Startups', 'https://www.youtube.com/watch?v=4qVSrXA0d30'),
  ('Business Development', 'ted',     'The Art of Pitching',    'https://www.ted.com/talks'),
  ('Business Development', 'article', 'Partnership Playbook',   'https://www.firstround.com'),

  ('Tech', 'youtube', 'System Design for Startups', 'https://www.youtube.com/watch?v=UzLMhqA3Tco'),
  ('Tech', 'ted',     'The Future of AI',           'https://www.ted.com/talks'),
  ('Tech', 'article', 'Building MVP Fast',           'https://www.ycombinator.com/library'),

  ('Operations', 'youtube', 'Operations at Scale',   'https://www.youtube.com/watch?v=4qVSrXA0d30'),
  ('Operations', 'ted',     'Efficiency in Chaos',   'https://www.ted.com/talks'),
  ('Operations', 'article', 'Ops Metrics That Matter','https://www.reforge.com'),

  ('Economics', 'youtube', 'Economics for Entrepreneurs', 'https://www.youtube.com/watch?v=3ez10ADR_gM'),
  ('Economics', 'ted',     'Behavioral Economics',        'https://www.ted.com/talks'),
  ('Economics', 'article', 'Market Sizing 101',           'https://www.mckinsey.com'),

  ('Entrepreneurship & Startups', 'youtube', 'How to Start a Startup', 'https://www.youtube.com/watch?v=CBYhVcO4WgI'),
  ('Entrepreneurship & Startups', 'ted',     'Start with Why',         'https://www.ted.com/talks/simon_sinek_how_great_leaders_inspire_action'),
  ('Entrepreneurship & Startups', 'article', 'The Lean Startup Method','https://www.leanstartup.co')
on conflict (category, title) do nothing;
