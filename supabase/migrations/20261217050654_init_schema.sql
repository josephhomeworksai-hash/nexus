-- NEXUS · initial schema
-- Tables: profiles, areas, contacts, contact_areas, interactions, ai_usage
-- Storage: private bucket "contact-photos" (one folder per user)
-- Every table has Row Level Security: each user only sees and changes their own rows.

-- Helper functions live in a schema the Data API does not expose.
create schema if not exists private;

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles: one row per NEXUS user, created automatically on first Google sign-in
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  avatar_url text not null default '',
  plan text not null default 'free' check (plan in ('free', 'premium')),
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  plan_renews_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

alter table public.profiles enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Users may only change their name. Plan and Stripe columns are set by the
-- server (Stripe webhook, secret key), so nobody can make themselves Premium.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;

-- Create the profile when a user signs up (runs as owner, not callable from the API).
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', '')
  );
  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------------------
-- areas: predefined list (user_id is null) + each user's own areas ("Other")
-- ---------------------------------------------------------------------------
create table public.areas (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 60),
  group_name text,
  sort_order integer not null default 0,
  user_id uuid references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create unique index areas_predefined_name_key on public.areas (lower(name)) where user_id is null;
create unique index areas_user_name_key on public.areas (user_id, lower(name)) where user_id is not null;

alter table public.areas enable row level security;

create policy "Everyone signed in sees predefined areas and their own"
  on public.areas for select to authenticated
  using (user_id is null or (select auth.uid()) = user_id);

create policy "Users add their own areas"
  on public.areas for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users rename their own areas"
  on public.areas for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete their own areas"
  on public.areas for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.areas from anon, authenticated;
grant select, insert, update, delete on public.areas to authenticated;

-- ---------------------------------------------------------------------------
-- contacts: the people in each user's portfolio
-- ---------------------------------------------------------------------------
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  first_name text not null check (length(trim(first_name)) > 0),
  last_name text not null default '',
  company text not null default '',
  role text not null default '',
  city text not null default '',
  relationship text not null default '',
  how_we_met text not null default '',
  key_points text not null default '',
  email text not null default '',
  linkedin text not null default '',
  phone text not null default '',
  photo_path text not null default '',
  next_follow_up text not null default '',
  follow_up_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index contacts_user_id_idx on public.contacts (user_id);

create trigger contacts_set_updated_at
  before update on public.contacts
  for each row execute function private.set_updated_at();

alter table public.contacts enable row level security;

create policy "Users read their own contacts"
  on public.contacts for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users add their own contacts"
  on public.contacts for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users edit their own contacts"
  on public.contacts for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete their own contacts"
  on public.contacts for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.contacts from anon, authenticated;
grant select, insert, update, delete on public.contacts to authenticated;

-- ---------------------------------------------------------------------------
-- contact_areas: which areas each contact belongs to (many-to-many)
-- ---------------------------------------------------------------------------
create table public.contact_areas (
  contact_id uuid not null references public.contacts (id) on delete cascade,
  area_id uuid not null references public.areas (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  primary key (contact_id, area_id)
);

create index contact_areas_area_id_idx on public.contact_areas (area_id);
create index contact_areas_user_id_idx on public.contact_areas (user_id);

alter table public.contact_areas enable row level security;

create policy "Users read their own contact areas"
  on public.contact_areas for select to authenticated
  using ((select auth.uid()) = user_id);

-- Only link your own contact to an area you can see (predefined or yours).
create policy "Users tag their own contacts"
  on public.contact_areas for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.contacts c
      where c.id = contact_id and c.user_id = (select auth.uid())
    )
    and exists (
      select 1 from public.areas a
      where a.id = area_id and (a.user_id is null or a.user_id = (select auth.uid()))
    )
  );

create policy "Users untag their own contacts"
  on public.contact_areas for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.contact_areas from anon, authenticated;
grant select, insert, delete on public.contact_areas to authenticated;

-- ---------------------------------------------------------------------------
-- interactions: the timeline (coffees, calls, meetings…)
-- ---------------------------------------------------------------------------
create table public.interactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  date date not null default current_date,
  type text not null default 'Other' check (type in (
    'Coffee', 'Lunch', 'Dinner', 'Phone call', 'Video call', 'Meeting',
    'Event / Conference', 'Interview', 'Message / Email', 'Ran into them', 'Other'
  )),
  place text not null default '',
  notes text not null default '',
  source text not null default 'manual' check (source in ('manual', 'voice')),
  created_at timestamptz not null default now()
);

create index interactions_contact_date_idx on public.interactions (contact_id, date desc);
create index interactions_user_id_idx on public.interactions (user_id);

alter table public.interactions enable row level security;

create policy "Users read their own interactions"
  on public.interactions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users add interactions to their own contacts"
  on public.interactions for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.contacts c
      where c.id = contact_id and c.user_id = (select auth.uid())
    )
  );

create policy "Users edit their own interactions"
  on public.interactions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.contacts c
      where c.id = contact_id and c.user_id = (select auth.uid())
    )
  );

create policy "Users delete their own interactions"
  on public.interactions for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.interactions from anon, authenticated;
grant select, insert, update, delete on public.interactions to authenticated;

-- ---------------------------------------------------------------------------
-- ai_usage: one row each time the AI is used (voice limit 100/month, admin totals)
-- Users can read and add their own rows, never edit or delete them,
-- so the monthly voice-note limit cannot be reset.
-- ---------------------------------------------------------------------------
create table public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('voice_contact', 'voice_interaction', 'briefing', 'email_draft')),
  created_at timestamptz not null default now()
);

create index ai_usage_user_created_idx on public.ai_usage (user_id, created_at desc);

alter table public.ai_usage enable row level security;

create policy "Users read their own AI usage"
  on public.ai_usage for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users log their own AI usage"
  on public.ai_usage for insert to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on public.ai_usage from anon, authenticated;
grant select, insert on public.ai_usage to authenticated;

-- ---------------------------------------------------------------------------
-- Storage: contact photos, private, one folder per user: <user_id>/<file>
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('contact-photos', 'contact-photos', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/heic'])
on conflict (id) do nothing;

create policy "Users read their own contact photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'contact-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users upload their own contact photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'contact-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users replace their own contact photos"
  on storage.objects for update to authenticated
  using (bucket_id = 'contact-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'contact-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users delete their own contact photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'contact-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------------------------------------------------------------------------
-- Seed: the predefined areas, grouped as the area picker shows them
-- ---------------------------------------------------------------------------
insert into public.areas (name, group_name, sort_order) values
  ('Finance', 'Finance', 1),
  ('Investment Banking', 'Finance', 2),
  ('Private Equity', 'Finance', 3),
  ('Private Credit', 'Finance', 4),
  ('Venture Capital', 'Finance', 5),
  ('Hedge Funds', 'Finance', 6),
  ('Asset Management', 'Finance', 7),
  ('Family Office', 'Finance', 8),
  ('Equities', 'Finance', 9),
  ('Fixed Income', 'Finance', 10),
  ('Trading', 'Finance', 11),
  ('Commercial Banking', 'Finance', 12),
  ('Private Banking / Wealth Management', 'Finance', 13),
  ('Insurance', 'Finance', 14),
  ('Fintech', 'Finance', 15),
  ('Crypto / Blockchain', 'Finance', 16),
  ('Corporate Development', 'Finance', 17),
  ('Investor Relations', 'Finance', 18),
  ('Accounting', 'Finance', 19),
  ('Audit', 'Finance', 20),
  ('Tax', 'Finance', 21),
  ('Consulting', 'Consulting & Strategy', 22),
  ('Strategy Consulting', 'Consulting & Strategy', 23),
  ('Technology', 'Tech', 24),
  ('Software', 'Tech', 25),
  ('Artificial Intelligence', 'Tech', 26),
  ('Cybersecurity', 'Tech', 27),
  ('Data / Analytics', 'Tech', 28),
  ('Product Management', 'Tech', 29),
  ('Design', 'Tech', 30),
  ('Startups / Entrepreneurship', 'Tech', 31),
  ('Gaming', 'Tech', 32),
  ('E-commerce', 'Tech', 33),
  ('Telecommunications', 'Tech', 34),
  ('Real Estate', 'Real Estate & Build', 35),
  ('Construction', 'Real Estate & Build', 36),
  ('Architecture', 'Real Estate & Build', 37),
  ('Engineering', 'Real Estate & Build', 38),
  ('Infrastructure', 'Real Estate & Build', 39),
  ('Marketing', 'Media & Creative', 40),
  ('Advertising', 'Media & Creative', 41),
  ('Communications / PR', 'Media & Creative', 42),
  ('Media & Journalism', 'Media & Creative', 43),
  ('Entertainment', 'Media & Creative', 44),
  ('Film & TV', 'Media & Creative', 45),
  ('Music', 'Media & Creative', 46),
  ('Art & Culture', 'Media & Creative', 47),
  ('Sports', 'Media & Creative', 48),
  ('Retail', 'Consumer', 49),
  ('Consumer Goods', 'Consumer', 50),
  ('Fashion', 'Consumer', 51),
  ('Luxury', 'Consumer', 52),
  ('Beauty & Cosmetics', 'Consumer', 53),
  ('Wellness & Fitness', 'Consumer', 54),
  ('Hospitality & Tourism', 'Consumer', 55),
  ('Restaurants / Food & Beverage', 'Consumer', 56),
  ('Manufacturing', 'Industry & Energy', 57),
  ('Automotive', 'Industry & Energy', 58),
  ('Aerospace & Defense', 'Industry & Energy', 59),
  ('Airlines / Transportation', 'Industry & Energy', 60),
  ('Logistics', 'Industry & Energy', 61),
  ('Supply Chain', 'Industry & Energy', 62),
  ('Shipping / Maritime', 'Industry & Energy', 63),
  ('Energy', 'Industry & Energy', 64),
  ('Oil & Gas', 'Industry & Energy', 65),
  ('Mining', 'Industry & Energy', 66),
  ('Agriculture', 'Industry & Energy', 67),
  ('Environment / Sustainability', 'Industry & Energy', 68),
  ('Healthcare / Medicine', 'Health & Science', 69),
  ('Public Health', 'Health & Science', 70),
  ('Pharmaceuticals', 'Health & Science', 71),
  ('Biotech', 'Health & Science', 72),
  ('Psychology', 'Health & Science', 73),
  ('Law / Legal', 'Public & Social', 74),
  ('Government / Public Sector', 'Public & Social', 75),
  ('Politics', 'Public & Social', 76),
  ('Diplomacy / International Relations', 'Public & Social', 77),
  ('Military / Veterans', 'Public & Social', 78),
  ('Nonprofit / NGO', 'Public & Social', 79),
  ('Education', 'Public & Social', 80),
  ('Academia / Research', 'Public & Social', 81),
  ('Student Organizations', 'Public & Social', 82),
  ('Community / Religious Organizations', 'Public & Social', 83),
  ('Sales', 'People & Ops', 84),
  ('Human Resources', 'People & Ops', 85),
  ('Recruiting / Staffing', 'People & Ops', 86),
  ('Operations', 'People & Ops', 87);
