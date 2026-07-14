-- Initiales Schema für loybazar
-- Tabellen: profiles, categories, listings, listing_images, favorites, messages
-- inkl. Indizes, Trigger (updated_at, listings_count) und Row Level Security.

-- ---------------------------------------------------------------------------
-- Erweiterungen
-- ---------------------------------------------------------------------------
create extension if not exists pg_trgm;

-- ---------------------------------------------------------------------------
-- Hilfsfunktionen (Trigger)
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.update_listings_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.profiles set listings_count = listings_count + 1 where id = new.user_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.profiles set listings_count = listings_count - 1 where id = old.user_id;
    return old;
  elsif tg_op = 'UPDATE' then
    if old.deleted_at is null and new.deleted_at is not null then
      update public.profiles set listings_count = listings_count - 1 where id = new.user_id;
    elsif old.deleted_at is not null and new.deleted_at is null then
      update public.profiles set listings_count = listings_count + 1 where id = new.user_id;
    end if;
    return new;
  end if;
  return null;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  full_name text,
  avatar_url text,
  phone text,
  location text,
  bio text,
  listings_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index profiles_username_idx on public.profiles (username);

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "Profile sind öffentlich lesbar"
  on public.profiles for select
  using (deleted_at is null or auth.uid() = id);

create policy "User legt eigenes Profil an"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "User bearbeitet eigenes Profil"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  parent_id uuid references public.categories(id) on delete set null,
  icon text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index categories_parent_id_idx on public.categories (parent_id);
create index categories_slug_idx on public.categories (slug);

alter table public.categories enable row level security;

create policy "Kategorien sind öffentlich lesbar"
  on public.categories for select
  using (true);

-- ---------------------------------------------------------------------------
-- listings
-- ---------------------------------------------------------------------------
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid not null references public.categories(id),
  title text not null,
  description text not null,
  price numeric(10, 2) not null check (price >= 0),
  condition text not null check (condition in ('neu', 'wie_neu', 'gut', 'gebraucht', 'defekt')),
  location text not null,
  status text not null default 'aktiv' check (status in ('aktiv', 'verkauft', 'deaktiviert')),
  view_count integer not null default 0,
  search_vector tsvector generated always as (
    setweight(to_tsvector('german', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('german', coalesce(description, '')), 'B')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index listings_user_id_idx on public.listings (user_id);
create index listings_category_id_idx on public.listings (category_id);
create index listings_status_idx on public.listings (status);
create index listings_price_idx on public.listings (price);
create index listings_location_idx on public.listings (location);
create index listings_created_at_idx on public.listings (created_at desc);
create index listings_search_vector_idx on public.listings using gin (search_vector);
create index listings_title_trgm_idx on public.listings using gin (title gin_trgm_ops);

create trigger set_listings_updated_at
  before update on public.listings
  for each row execute function public.set_updated_at();

create trigger update_profiles_listings_count
  after insert or delete or update of deleted_at on public.listings
  for each row execute function public.update_listings_count();

alter table public.listings enable row level security;

create policy "Aktive Anzeigen sind öffentlich lesbar, eigene immer"
  on public.listings for select
  using ((status <> 'deaktiviert' and deleted_at is null) or auth.uid() = user_id);

create policy "User erstellt eigene Anzeige"
  on public.listings for insert
  with check (auth.uid() = user_id);

create policy "User bearbeitet eigene Anzeige"
  on public.listings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- listing_images
-- ---------------------------------------------------------------------------
create table public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  storage_path text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index listing_images_listing_id_idx on public.listing_images (listing_id);

alter table public.listing_images enable row level security;

create policy "Bilder sichtbar wenn Anzeige sichtbar"
  on public.listing_images for select
  using (
    exists (
      select 1 from public.listings l
      where l.id = listing_id
        and ((l.status <> 'deaktiviert' and l.deleted_at is null) or l.user_id = auth.uid())
    )
  );

create policy "Besitzer verwaltet eigene Anzeigenbilder (insert)"
  on public.listing_images for insert
  with check (
    exists (select 1 from public.listings l where l.id = listing_id and l.user_id = auth.uid())
  );

create policy "Besitzer verwaltet eigene Anzeigenbilder (update)"
  on public.listing_images for update
  using (
    exists (select 1 from public.listings l where l.id = listing_id and l.user_id = auth.uid())
  )
  with check (
    exists (select 1 from public.listings l where l.id = listing_id and l.user_id = auth.uid())
  );

create policy "Besitzer verwaltet eigene Anzeigenbilder (delete)"
  on public.listing_images for delete
  using (
    exists (select 1 from public.listings l where l.id = listing_id and l.user_id = auth.uid())
  );

-- ---------------------------------------------------------------------------
-- favorites
-- ---------------------------------------------------------------------------
create table public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, listing_id)
);

create index favorites_user_id_idx on public.favorites (user_id);
create index favorites_listing_id_idx on public.favorites (listing_id);

alter table public.favorites enable row level security;

create policy "User sieht eigene Favoriten"
  on public.favorites for select
  using (auth.uid() = user_id);

create policy "User fügt eigenen Favoriten hinzu"
  on public.favorites for insert
  with check (auth.uid() = user_id);

create policy "User entfernt eigenen Favoriten"
  on public.favorites for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- messages
-- ---------------------------------------------------------------------------
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  check (sender_id <> receiver_id)
);

create index messages_listing_id_idx on public.messages (listing_id);
create index messages_sender_id_idx on public.messages (sender_id);
create index messages_receiver_id_idx on public.messages (receiver_id);
create index messages_receiver_unread_idx on public.messages (receiver_id, read_at);

alter table public.messages enable row level security;

create policy "Beteiligte sehen ihre Nachrichten"
  on public.messages for select
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "User sendet Nachricht als Absender"
  on public.messages for insert
  with check (auth.uid() = sender_id);

create policy "Empfänger markiert Nachricht als gelesen"
  on public.messages for update
  using (auth.uid() = receiver_id)
  with check (auth.uid() = receiver_id);
