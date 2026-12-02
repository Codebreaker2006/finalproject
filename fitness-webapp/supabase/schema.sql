-- Run this once in your Supabase project's SQL Editor (or via `supabase db push`
-- if you're using the Supabase CLI) before using the app.
--
-- Supabase gives you `auth.users` automatically (that's the whole "backend
-- as a service" part — sign-up, login, password reset, sessions are all
-- handled by Supabase Auth with no custom code). Everything below is the
-- app-specific data that hangs off a user's id.

-- ── profiles ──────────────────────────────────────────────────────────────
-- One row per user. Mirrors the data fields on the C++ `User` class in
-- fitness.h/.cpp: sex, activity level, meal type, exercise category, unit
-- system, height unit, weight unit, weight and height. This is the row
-- that User::serialize() / User::deserialize() in native/fitness.cpp
-- describes. Weight/height are stored in metric base units (kg, meters)
-- regardless of the user's preferred display unit — same convention
-- fitness.cpp's main() used before converting for display.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  sex text not null check (sex in ('male', 'female')),
  activity_level text not null check (activity_level in ('Sedentary','light','moderate','active','veryactive')),
  meal_type text not null check (meal_type in ('breakfast','lunch','dinner','snack')),
  exercise_category text not null check (exercise_category in ('cardio','strength','flexibility','sports')),
  unit_system text not null check (unit_system in ('Metric','Imperial')),
  height_unit text not null check (height_unit in ('meter','ftin')),
  weight_unit text not null check (weight_unit in ('kg','lbs')),
  weight_kg double precision not null check (weight_kg > 0),
  height_m double precision not null check (height_m > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- ── recipes ───────────────────────────────────────────────────────────────
-- A recipe the user built themselves from searched ingredients. Spoonacular
-- recipes a user finds via search are NOT stored here — those are looked
-- up live from Spoonacular's database each time. This table is only for
-- recipes the user built in the app's own recipe builder.
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  servings integer not null default 1 check (servings > 0),
  created_at timestamptz not null default now()
);

alter table public.recipes enable row level security;

create policy "Users can view their own recipes"
  on public.recipes for select
  using (auth.uid() = user_id);

create policy "Users can insert their own recipes"
  on public.recipes for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own recipes"
  on public.recipes for delete
  using (auth.uid() = user_id);

-- ── recipe_ingredients ────────────────────────────────────────────────────
-- Each ingredient in a built recipe, with its nutrition cached at the
-- amount used (so the recipe's totals don't silently change if an external
-- database's entry is edited later).
create table if not exists public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  source text not null check (source in ('usda', 'openfoodfacts', 'manual')),
  source_id text,
  description text not null,
  grams double precision not null check (grams > 0),
  calories double precision not null default 0,
  protein_g double precision not null default 0,
  carbs_g double precision not null default 0,
  fat_g double precision not null default 0,
  fiber_g double precision not null default 0,
  sugar_g double precision not null default 0,
  sodium_mg double precision not null default 0,
  nutrients jsonb not null default '[]'::jsonb
);

alter table public.recipe_ingredients enable row level security;

create policy "Users can view ingredients of their own recipes"
  on public.recipe_ingredients for select
  using (exists (select 1 from public.recipes r where r.id = recipe_id and r.user_id = auth.uid()));

create policy "Users can insert ingredients into their own recipes"
  on public.recipe_ingredients for insert
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and r.user_id = auth.uid()));

create policy "Users can delete ingredients from their own recipes"
  on public.recipe_ingredients for delete
  using (exists (select 1 from public.recipes r where r.id = recipe_id and r.user_id = auth.uid()));

-- ── meal_log_entries ──────────────────────────────────────────────────────
-- Every logged item: a weighed ingredient, a scanned barcode product, a
-- recipe serving, or an AI photo-scan result. One row per logged item.
-- Totals are snapshotted at log time, same reasoning as recipe_ingredients.
create table if not exists public.meal_log_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  logged_at timestamptz not null default now(),
  source text not null check (source in ('search', 'barcode', 'recipe', 'photo_scan')),
  description text not null,
  grams double precision,
  calories double precision not null default 0,
  protein_g double precision not null default 0,
  carbs_g double precision not null default 0,
  fat_g double precision not null default 0,
  fiber_g double precision not null default 0,
  sugar_g double precision not null default 0,
  sodium_mg double precision not null default 0,
  nutrients jsonb not null default '[]'::jsonb
);

alter table public.meal_log_entries enable row level security;

create policy "Users can view their own log entries"
  on public.meal_log_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert their own log entries"
  on public.meal_log_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own log entries"
  on public.meal_log_entries for delete
  using (auth.uid() = user_id);

create index if not exists meal_log_entries_user_logged_at_idx
  on public.meal_log_entries (user_id, logged_at desc);
