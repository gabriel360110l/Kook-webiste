-- Kookboek: basis-database
-- Iedereen ziet en wijzigt alleen zijn eigen gegevens (Row Level Security).

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  created_at timestamptz not null default now()
);

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 2000),
  category text not null default 'koken' check (category in ('koken', 'bakken')),
  servings integer check (servings between 1 and 100),
  prep_minutes integer check (prep_minutes between 0 and 10000),
  cook_minutes integer check (cook_minutes between 0 and 10000),
  image_url text not null default '',
  source_type text not null default 'zelf' check (source_type in ('zelf', 'link', 'tiktok')),
  source_url text not null default '',
  tiktok_author text not null default '',
  notes text not null default '' check (char_length(notes) <= 10000),
  favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index recipes_user_created_idx on public.recipes (user_id, created_at desc);

create table public.ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  position integer not null,
  quantity numeric,
  unit text not null default '',
  name text not null default ''
);
create index ingredients_recipe_idx on public.ingredients (recipe_id, position);

create table public.steps (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  position integer not null,
  text text not null check (char_length(text) <= 5000)
);
create index steps_recipe_idx on public.steps (recipe_id, position);

alter table public.profiles enable row level security;
alter table public.recipes enable row level security;
alter table public.ingredients enable row level security;
alter table public.steps enable row level security;

create policy "eigen profiel lezen" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "eigen profiel wijzigen" on public.profiles for update to authenticated using ((select auth.uid()) = id);

create policy "eigen recepten" on public.recipes for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "eigen ingredienten" on public.ingredients for all to authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and r.user_id = (select auth.uid())))
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and r.user_id = (select auth.uid())));

create policy "eigen stappen" on public.steps for all to authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and r.user_id = (select auth.uid())))
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and r.user_id = (select auth.uid())));

-- Profiel automatisch aanmaken bij registreren
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- updated_at bijhouden
create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger recipes_touch before update on public.recipes
  for each row execute function public.touch_updated_at();

-- Recht op verwijdering (AVG art. 17): gebruiker verwijdert zijn eigen account en alle gegevens.
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Niet ingelogd';
  end if;
  -- Foto's worden vooraf via de Storage API verwijderd (directe delete op storage.objects is niet toegestaan).
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Opslag voor receptfoto's: elke gebruiker in een eigen map (<user_id>/bestand.jpg)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recipe-images', 'recipe-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "eigen foto's uploaden" on storage.objects for insert to authenticated
  with check (bucket_id = 'recipe-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "eigen foto's wijzigen" on storage.objects for update to authenticated
  using (bucket_id = 'recipe-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "eigen foto's verwijderen" on storage.objects for delete to authenticated
  using (bucket_id = 'recipe-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "eigen foto's bekijken" on storage.objects for select to authenticated
  using (bucket_id = 'recipe-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
