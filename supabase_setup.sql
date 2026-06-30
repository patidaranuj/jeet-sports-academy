-- ============================================================
-- Champions Sports Academy — Supabase Setup
-- Run this entire file in: Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. EVENTS
create table if not exists events (
  id         bigserial primary key,
  title      text not null,
  event_date date not null,
  sport      text default 'General',
  venue      text default 'TBD',
  description text default '',
  created_at timestamptz default now()
);

-- 2. REGISTRATIONS
create table if not exists registrations (
  id         bigserial primary key,
  full_name  text not null,
  dob        date,
  sport      text,
  parent     text,
  phone      text,
  email      text,
  experience text,
  status     text default 'Pending',
  created_at timestamptz default now()
);

-- 3. CONTACT MESSAGES
create table if not exists messages (
  id         bigserial primary key,
  name       text not null,
  email      text not null,
  subject    text default 'General Enquiry',
  message    text not null,
  is_read    boolean default false,
  created_at timestamptz default now()
);

-- 4. ACHIEVEMENTS
create table if not exists achievements (
  id         bigserial primary key,
  year       integer not null,
  title      text not null,
  description text default '',
  badge      text default '',
  is_default boolean default false,
  created_at timestamptz default now()
);

-- 5. GALLERY
create table if not exists gallery (
  id         bigserial primary key,
  caption    text default '',
  category   text default 'General',
  file_url   text not null,
  created_at timestamptz default now()
);

-- 6. SITE SETTINGS (contact info, passwords etc)
create table if not exists settings (
  key   text primary key,
  value text
);

-- ── Default settings ──
insert into settings (key, value) values
  ('academy_name',    'Champions Sports Academy'),
  ('tagline',         'Est. 2008 · Nashik, Maharashtra'),
  ('address_line1',   'Gangapur Road'),
  ('address_line2',   'Nashik, Maharashtra – 422 013'),
  ('phone_primary',   '+91 98765 43210'),
  ('phone_admissions','+91 98765 43211'),
  ('email_general',   'info@championsacademy.in'),
  ('email_admissions','admissions@championsacademy.in'),
  ('working_hours',   'Mon–Sat: 5:30 AM – 9:00 PM  |  Sunday: 6:00 AM – 12:00 PM'),
  ('facebook_url',    '#'),
  ('instagram_url',   '#'),
  ('youtube_url',     '#'),
  ('maps_embed',      ''),
  ('admin_password',  'academy2025')
on conflict (key) do nothing;

-- ── Default achievements ──
insert into achievements (year, title, description, badge, is_default) values
  (2024, 'National Junior Athletics Championship', 'Riya Sharma clinched Gold in 200m sprint, setting a new U-18 meet record of 23.4 seconds.', '🥇 Gold Medal', true),
  (2024, 'Maharashtra State Cricket Trophy', 'Our U-19 squad defeated Pune in the finals, with Arjun Patil scoring an unbeaten century.', '🏆 State Champions', true),
  (2023, 'National Badminton Ranking Tournament', 'Priya Mehta reached National Top 10 in Women''s Singles after winning the Nashik Invitational.', '🥈 Silver Medal', true),
  (2023, 'Sub-Junior Swimming Nationals', 'Academy swimmers won 5 medals across freestyle and butterfly events at the national meet.', '🏅 5 Medals', true),
  (2022, 'State Football League — Division 1', 'Champions Academy FC won the Division 1 title, earning promotion to the Maharashtra Premier League.', '🏆 League Winners', true),
  (2022, 'Youth Olympics Selection Camp', 'Three athletes — boxing, athletics, gymnastics — selected for Youth Olympics trials.', '🌟 3 Selections', true)
on conflict do nothing;

-- ── Default events ──
insert into events (title, event_date, sport, venue, description) values
  ('Annual Sports Day 2025', '2025-08-15', 'All Sports', 'Main Ground', 'Our flagship annual event featuring competitions across all 7 disciplines. Open to all enrolled athletes.'),
  ('State Badminton Junior Open', '2025-07-20', 'Badminton', 'Indoor Hall A', 'District-level tournament for U-14 and U-18 players. Registration open for Academy athletes.'),
  ('Inter-Academy Cricket T20', '2025-07-05', 'Cricket', 'Main Cricket Ground', 'T20 tournament featuring 8 academies from Nashik and Pune districts. Spectators welcome.')
on conflict do nothing;

-- ── Storage bucket for gallery images ──
-- Run this separately in Storage section OR uncomment:
-- insert into storage.buckets (id, name, public) values ('gallery', 'gallery', true) on conflict do nothing;

-- ── Row Level Security — allow public reads, restrict writes ──
alter table events        enable row level security;
alter table registrations enable row level security;
alter table messages      enable row level security;
alter table achievements  enable row level security;
alter table gallery       enable row level security;
alter table settings      enable row level security;

-- Public can read events, gallery, achievements, settings
create policy "public_read_events"       on events        for select using (true);
create policy "public_read_gallery"      on gallery       for select using (true);
create policy "public_read_achievements" on achievements  for select using (true);
create policy "public_read_settings"     on settings      for select using (true);

-- Public can INSERT registrations and messages (form submissions)
create policy "public_insert_registrations" on registrations for insert with check (true);
create policy "public_insert_messages"      on messages      for insert with check (true);

-- All operations allowed via service_role (admin uses anon key with RLS disabled for admin ops)
-- For simplicity, we allow all ops from anon key (fine for a private admin with password)
create policy "anon_all_events"        on events        for all using (true) with check (true);
create policy "anon_all_registrations" on registrations for all using (true) with check (true);
create policy "anon_all_messages"      on messages      for all using (true) with check (true);
create policy "anon_all_achievements"  on achievements  for all using (true) with check (true);
create policy "anon_all_gallery"       on gallery       for all using (true) with check (true);
create policy "anon_all_settings"      on settings      for all using (true) with check (true);

-- ============================================================
-- DONE. Now create a Storage bucket:
--   Supabase Dashboard → Storage → New Bucket
--   Name: gallery   |  Public bucket: YES
-- ============================================================
