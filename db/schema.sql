-- Real estate agent platform schema (Vercel Postgres / Neon).
-- Run this against your database once it's provisioned.
--
-- No Row Level Security here: this is a single-tenant app (one agent, one
-- deployment). Access control happens at the application layer — the
-- dashboard is gated by a signed session cookie (see src/lib/session.ts),
-- and public routes only ever read/write what they're supposed to.

create extension if not exists "pgcrypto";

-- Singleton row (id is always 1) holding the agent's public profile.
create table if not exists agent_profile (
  id integer primary key default 1 check (id = 1),
  display_name text not null default 'นายหน้าอสังหาริมทรัพย์',
  phone text,
  line_id text,
  bio text,
  avatar_url text,
  updated_at timestamptz not null default now()
);
insert into agent_profile (id) values (1) on conflict (id) do nothing;

create table if not exists properties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  listing_type text not null default 'sale' check (listing_type in ('sale', 'rent')),
  property_type text not null default 'house'
    check (property_type in ('house', 'condo', 'townhouse', 'land', 'apartment', 'commercial')),
  price numeric not null,
  province text not null,
  district text,
  address text,
  lat double precision,
  lng double precision,
  bedrooms smallint,
  bathrooms smallint,
  area_sqm numeric,
  video_url text,
  tour_360_url text,
  status text not null default 'available' check (status in ('available', 'reserved', 'sold')),
  created_at timestamptz not null default now()
);

create table if not exists property_photos (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  url text not null,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references properties(id) on delete set null,
  name text not null,
  phone text not null,
  email text,
  message text,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

create table if not exists viewing_bookings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  name text not null,
  phone text not null,
  email text,
  requested_at timestamptz not null,
  note text,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'done')),
  created_at timestamptz not null default now()
);

-- One row per public lead/booking form submission attempt, used to
-- rate-limit by IP. Written by the public API routes only.
create table if not exists submission_attempts (
  id uuid primary key default gen_random_uuid(),
  ip text,
  created_at timestamptz not null default now()
);

create index if not exists properties_status_idx on properties (status, created_at desc);
create index if not exists property_photos_property_idx on property_photos (property_id, display_order);
create index if not exists leads_created_idx on leads (created_at desc);
create index if not exists viewing_bookings_requested_idx on viewing_bookings (requested_at);
create index if not exists submission_attempts_ip_idx on submission_attempts (ip, created_at);
