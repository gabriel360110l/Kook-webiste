-- Eigen mappen en "Gemaakt".
-- Iedereen ziet en wijzigt alleen zijn eigen mappen (Row Level Security).

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  created_at timestamptz not null default now()
);
create index collections_user_idx on public.collections (user_id, created_at);
-- Geen twee mappen met dezelfde naam (hoofdletters tellen niet mee).
create unique index collections_user_name_key on public.collections (user_id, lower(btrim(name)));

alter table public.collections enable row level security;
create policy "eigen mappen" on public.collections for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Welk recept zit in welke map. Een recept kan in meerdere mappen.
create table public.collection_recipes (
  collection_id uuid not null references public.collections (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (collection_id, recipe_id)
);
create index collection_recipes_recipe_idx on public.collection_recipes (recipe_id);
create index collection_recipes_user_idx on public.collection_recipes (user_id);

alter table public.collection_recipes enable row level security;
create policy "eigen mapinhoud" on public.collection_recipes for all to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.collections c where c.id = collection_id and c.user_id = (select auth.uid()))
    and exists (select 1 from public.recipes r where r.id = recipe_id and r.user_id = (select auth.uid()))
  );

-- "Gemaakt": hoe vaak en wanneer je een recept voor het laatst hebt gemaakt.
-- Wordt alleen gezet als je het zelf aanvinkt, nooit automatisch.
alter table public.recipes
  add column cooked_count integer not null default 0 check (cooked_count between 0 and 100000),
  add column last_cooked_at timestamptz;
