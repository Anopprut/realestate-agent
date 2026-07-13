-- Real estate agent platform schema.
-- Run this in the Supabase SQL editor for your project.

create extension if not exists "pgcrypto";

create table if not exists agents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  phone text,
  line_id text,
  bio text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists properties (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references agents(id) on delete cascade,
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
  agent_id uuid not null references agents(id) on delete cascade,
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
  agent_id uuid not null references agents(id) on delete cascade,
  property_id uuid not null references properties(id) on delete cascade,
  name text not null,
  phone text not null,
  email text,
  requested_at timestamptz not null,
  note text,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'done')),
  created_at timestamptz not null default now()
);

create index if not exists properties_agent_status_idx on properties (agent_id, status);
create index if not exists property_photos_property_idx on property_photos (property_id, display_order);
create index if not exists leads_agent_idx on leads (agent_id, created_at);
create index if not exists viewing_bookings_agent_idx on viewing_bookings (agent_id, requested_at);

-- Row Level Security
-- Public reads (the listing site) and public writes (lead/booking forms) go
-- through server-side routes using the service role key, which bypasses
-- RLS. These policies only cover access via the browser using the anon
-- key, i.e. the agent's own dashboard, scoped to whoever owns the agent
-- profile.

alter table agents enable row level security;
alter table properties enable row level security;
alter table property_photos enable row level security;
alter table leads enable row level security;
alter table viewing_bookings enable row level security;

create policy "owners manage their agent profile" on agents
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "owners manage their properties" on properties
  for all using (
    agent_id in (select id from agents where owner_id = auth.uid())
  ) with check (
    agent_id in (select id from agents where owner_id = auth.uid())
  );

create policy "owners manage their property photos" on property_photos
  for all using (
    property_id in (
      select id from properties
      where agent_id in (select id from agents where owner_id = auth.uid())
    )
  ) with check (
    property_id in (
      select id from properties
      where agent_id in (select id from agents where owner_id = auth.uid())
    )
  );

create policy "owners manage their leads" on leads
  for all using (
    agent_id in (select id from agents where owner_id = auth.uid())
  ) with check (
    agent_id in (select id from agents where owner_id = auth.uid())
  );

create policy "owners manage their viewing bookings" on viewing_bookings
  for all using (
    agent_id in (select id from agents where owner_id = auth.uid())
  ) with check (
    agent_id in (select id from agents where owner_id = auth.uid())
  );

-- Storage bucket for property photos (public read, writes via service role only)
insert into storage.buckets (id, name, public)
values ('property-photos', 'property-photos', true)
on conflict (id) do nothing;
