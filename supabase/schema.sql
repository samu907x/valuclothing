-- ============================================================
-- VALUCLOTHING · esquema de base de datos para Supabase
-- Pegar este archivo entero en Supabase Dashboard > SQL Editor > Run
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- PROFILES ----------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- CLOTHING ITEMS ----------
create table if not exists clothing_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null,
  image_url text not null,
  status text not null default 'limpia' check (status in ('limpia','sucia')),
  worn_count int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists clothing_items_user_idx on clothing_items(user_id);

-- ---------- OUTFITS ----------
create table if not exists outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);
create index if not exists outfits_user_idx on outfits(user_id);

-- ---------- OUTFIT LAYERS (posición de cada prenda dentro del outfit) ----------
create table if not exists outfit_layers (
  id uuid primary key default gen_random_uuid(),
  outfit_id uuid not null references outfits(id) on delete cascade,
  item_id uuid not null references clothing_items(id) on delete cascade,
  x numeric not null default 50,
  y numeric not null default 50,
  scale numeric not null default 1,
  rot numeric not null default 0,
  z int not null default 1
);
create index if not exists outfit_layers_outfit_idx on outfit_layers(outfit_id);

-- ---------- CALENDAR ----------
create table if not exists calendar_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null,
  outfit_id uuid not null references outfits(id) on delete cascade,
  unique (user_id, entry_date)
);
create index if not exists calendar_user_idx on calendar_entries(user_id);

-- ============================================================
-- ROW LEVEL SECURITY: cada usuario solo ve y edita sus propios datos
-- ============================================================
alter table profiles enable row level security;
alter table clothing_items enable row level security;
alter table outfits enable row level security;
alter table outfit_layers enable row level security;
alter table calendar_entries enable row level security;

create policy "profiles_own" on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "clothing_items_own" on clothing_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "outfits_own" on outfits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "outfit_layers_own" on outfit_layers
  for all using (
    exists (select 1 from outfits o where o.id = outfit_id and o.user_id = auth.uid())
  ) with check (
    exists (select 1 from outfits o where o.id = outfit_id and o.user_id = auth.uid())
  );

create policy "calendar_entries_own" on calendar_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- STORAGE: buckets para fotos de prendas y de perfil
-- Ejecutar también esto (o crear los buckets desde el Dashboard > Storage)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('clothing-images', 'clothing-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('profile-photos', 'profile-photos', true)
on conflict (id) do nothing;

-- Solo el dueño del archivo (carpeta = user_id) puede subir/editar/borrar
create policy "clothing_images_owner_write"
  on storage.objects for all
  using (bucket_id = 'clothing-images' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'clothing-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "profile_photos_owner_write"
  on storage.objects for all
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- Lectura pública de las imágenes (para poder mostrarlas con <img src>)
create policy "clothing_images_public_read"
  on storage.objects for select
  using (bucket_id = 'clothing-images');

create policy "profile_photos_public_read"
  on storage.objects for select
  using (bucket_id = 'profile-photos');
