-- Boodschappenlijst, weekmenu en recepten delen.

-- Boodschappenlijst
create table public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 300),
  quantity numeric check (quantity is null or (quantity >= 0 and quantity < 1000000)),
  unit text not null default '' check (char_length(unit) <= 40),
  aisle text not null default 'overig' check (char_length(aisle) <= 40),
  checked boolean not null default false,
  recipe_id uuid references public.recipes (id) on delete set null,
  recipe_title text not null default '' check (char_length(recipe_title) <= 200),
  created_at timestamptz not null default now()
);
create index shopping_items_user_idx on public.shopping_items (user_id, created_at);
create index shopping_items_recipe_idx on public.shopping_items (recipe_id);
alter table public.shopping_items enable row level security;
create policy "eigen boodschappen" on public.shopping_items for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Weekmenu
create table public.meal_plan (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  servings integer check (servings between 1 and 100),
  created_at timestamptz not null default now()
);
create index meal_plan_user_day_idx on public.meal_plan (user_id, day);
create index meal_plan_recipe_idx on public.meal_plan (recipe_id);
alter table public.meal_plan enable row level security;
create policy "eigen weekmenu" on public.meal_plan for all to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.recipes r where r.id = recipe_id and r.user_id = (select auth.uid()))
  );

-- Delen: een recept met een geheime link is leesbaar voor iedereen die de link heeft.
alter table public.recipes add column share_token text unique check (share_token is null or char_length(share_token) between 16 and 64);

create function public.get_shared_recipe(token text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'id', r.id,
    'title', r.title,
    'description', r.description,
    'category', r.category,
    'servings', r.servings,
    'prep_minutes', r.prep_minutes,
    'cook_minutes', r.cook_minutes,
    'image_url', r.image_url,
    'source_type', r.source_type,
    'source_url', r.source_url,
    'tiktok_author', r.tiktok_author,
    'notes', '',
    'favorite', false,
    'author', coalesce(nullif(split_part(trim(p.display_name), ' ', 1), ''), 'Iemand'),
    'ingredients', coalesce((select json_agg(json_build_object('quantity', i.quantity, 'unit', i.unit, 'name', i.name) order by i.position) from public.ingredients i where i.recipe_id = r.id), '[]'::json),
    'steps', coalesce((select json_agg(s.text order by s.position) from public.steps s where s.recipe_id = r.id), '[]'::json)
  )
  from public.recipes r
  left join public.profiles p on p.id = r.user_id
  where token is not null and char_length(token) >= 16 and r.share_token = token
$$;
revoke all on function public.get_shared_recipe(text) from public;
grant execute on function public.get_shared_recipe(text) to anon, authenticated;
