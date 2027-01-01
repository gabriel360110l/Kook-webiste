-- Beveiliging: grenzen die tot nu toe alleen in de site en de app zaten, gelden nu ook in de database.
-- Iedereen kan namelijk ook buiten de site om met zijn eigen account gegevens sturen.

-- ── Velden die je niet zelf mag zetten ───────────────────────────────────
-- created_at bepaalt of een account oud genoeg is voor reviews en linkkaartjes.
create or replace function public.guard_profile() returns trigger
language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated', 'anon') then
    new.is_admin := old.is_admin;
    new.blocked_at := old.blocked_at;
    new.blocked_reason := old.blocked_reason;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

-- Zelfde als in 20261125000000_openbaar.sql, met vaste datums: published_at telt mee voor
-- "maximaal 5 per dag" en voor de volgorde bij Nieuwste.
create or replace function public.guard_recipe() returns trigger
language plpgsql set search_path = '' as $$
declare
  prof public.profiles;
  recent integer;
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.hidden_at := null;
      new.hidden_reason := '';
      new.created_at := now();
    else
      new.hidden_at := old.hidden_at;
      new.hidden_reason := old.hidden_reason;
      new.created_at := old.created_at;
    end if;
  end if;

  if new.is_public and (tg_op = 'INSERT' or not old.is_public) then
    select * into prof from public.profiles where id = new.user_id;
    if prof.username is null or prof.public_terms_at is null then
      raise exception 'Kies eerst een gebruikersnaam.' using errcode = 'P0001', hint = 'profiel_nodig';
    end if;
    if prof.blocked_at is not null then
      raise exception 'Je account mag geen openbare recepten plaatsen.' using errcode = 'P0001', hint = 'geblokkeerd';
    end if;
    select count(*) into recent from public.recipes
      where user_id = new.user_id and published_at > now() - interval '1 day';
    if recent >= 5 then
      raise exception 'Je kunt maximaal 5 recepten per dag openbaar maken.' using errcode = 'P0001', hint = 'te_veel';
    end if;
    new.published_at := now();
  elsif not new.is_public then
    new.published_at := null;
  else
    new.published_at := old.published_at;
  end if;
  return new;
end;
$$;

-- ── Lengtes en adressen ──────────────────────────────────────────────────
-- Alleen gewone weblinks: nooit javascript: of data:. Lengtes gelijk aan de site en de app.
alter table public.recipes
  add constraint recipes_image_url_web check (image_url = '' or (image_url ~* '^https?://' and char_length(image_url) <= 2000)),
  add constraint recipes_source_url_web check (source_url = '' or (source_url ~* '^https?://' and char_length(source_url) <= 2000)),
  add constraint recipes_tiktok_author_len check (char_length(tiktok_author) <= 200);
alter table public.ingredients
  add constraint ingredients_name_len check (char_length(name) <= 300),
  add constraint ingredients_unit_len check (char_length(unit) <= 40);

-- Een hoeveelheid onder nul (of een onzinnig getal) wordt leeg, in plaats van een fout.
create function public.clean_ingredient() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.quantity < 0 or new.quantity > 1000000 then new.quantity := null; end if;
  return new;
end;
$$;
revoke execute on function public.clean_ingredient() from public, anon, authenticated;
create trigger ingredients_clean before insert or update on public.ingredients
  for each row execute function public.clean_ingredient();

-- De naam bij het aanmaken van een account komt van buiten: inkorten, zodat registreren nooit misgaat.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 100));
  return new;
end;
$$;
alter table public.profiles
  add constraint profiles_display_name_len check (char_length(display_name) <= 100),
  -- Niemand kan zich voordoen als Bietje zelf.
  add constraint profiles_username_bietje check (username not in ('bietje', 'bietje_app', 'bietjeapp', 'bietje_team', 'team_bietje', 'klantenservice', 'helpdesk', 'officieel'));

-- ── Niet eindeloos veel rijen ────────────────────────────────────────────
-- Ruim boven wat iemand echt gebruikt. Zo kan één account de database niet vol zetten.
-- Argumenten: de kolom waarop we tellen, en het maximum.
create function public.limit_rows() returns trigger
language plpgsql set search_path = '' as $$
declare
  te_veel boolean;
begin
  execute format(
    'select exists (select 1 from (select distinct %1$I as k from nieuw) n where (select count(*) from %2$I.%3$I t where t.%1$I = n.k) > %4$L::int)',
    tg_argv[0], tg_table_schema, tg_table_name, tg_argv[1]
  ) into te_veel;
  if te_veel then
    raise exception 'Je hebt het maximum bereikt.' using errcode = 'P0001', hint = 'vol';
  end if;
  return null;
end;
$$;
revoke execute on function public.limit_rows() from public, anon, authenticated;

create trigger recipes_limit after insert on public.recipes referencing new table as nieuw
  for each statement execute function public.limit_rows('user_id', '3000');
create trigger shopping_items_limit after insert on public.shopping_items referencing new table as nieuw
  for each statement execute function public.limit_rows('user_id', '3000');
create trigger meal_plan_limit after insert on public.meal_plan referencing new table as nieuw
  for each statement execute function public.limit_rows('user_id', '10000');
create trigger collections_limit after insert on public.collections referencing new table as nieuw
  for each statement execute function public.limit_rows('user_id', '500');
-- De app zet eerst de nieuwe regels erbij en haalt dan de oude weg: dus twee keer het maximum van 200 en 100.
create trigger ingredients_limit after insert on public.ingredients referencing new table as nieuw
  for each statement execute function public.limit_rows('recipe_id', '400');
create trigger steps_limit after insert on public.steps referencing new table as nieuw
  for each statement execute function public.limit_rows('recipe_id', '200');

-- ── Foto's ───────────────────────────────────────────────────────────────
-- Alleen gewone fotobestanden, direct in je eigen map, en hoogstens 1000.
-- Tellen gaat via een functie: een regel op storage.objects mag storage.objects niet zelf lezen.
create function public.photo_room() returns boolean
language sql stable security definer set search_path = '' as $$
  select count(*) < 1000 from storage.objects o
  where o.bucket_id = 'recipe-images' and o.name like (select auth.uid())::text || '/%'
$$;
revoke all on function public.photo_room() from public, anon;
grant execute on function public.photo_room() to authenticated;

alter policy "eigen foto's uploaden" on storage.objects
  with check (
    bucket_id = 'recipe-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and name ~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,150}\.(jpg|jpeg|png|webp)$'
    and (select public.photo_room())
  );
alter policy "eigen foto's wijzigen" on storage.objects
  using (bucket_id = 'recipe-images' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (
    bucket_id = 'recipe-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and name ~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,150}\.(jpg|jpeg|png|webp)$'
  );

-- ── Niet eindeloos ophalen en vertalen ───────────────────────────────────
-- Recepten ophalen en vertalen kost ons iets bij andere diensten. Per persoon een maximum per dag.
create table public.daily_turns (
  user_id uuid not null references auth.users (id) on delete cascade,
  what text not null,
  day date not null,
  n integer not null,
  primary key (user_id, what)
);
alter table public.daily_turns enable row level security;
-- Geen policies: alleen via de functie hieronder.
revoke all on public.daily_turns from public, anon, authenticated;

-- Telt één keer mee. Geeft false als het maximum van vandaag op is.
create function public.use_turn(what text) returns boolean
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  mij uuid := (select auth.uid());
  hoogstens integer := case use_turn.what when 'import' then 100 when 'video' then 50 when 'translate' then 50 end;
  stand integer;
begin
  if mij is null or hoogstens is null then return false; end if;
  insert into public.daily_turns as d (user_id, what, day, n) values (mij, use_turn.what, current_date, 1)
  on conflict (user_id, what) do update
    set n = case when d.day = current_date then least(d.n + 1, hoogstens + 1) else 1 end, day = current_date
  returning d.n into stand;
  return stand <= hoogstens;
end;
$$;
revoke all on function public.use_turn(text) from public, anon;
grant execute on function public.use_turn(text) to authenticated;

-- ── Melden ───────────────────────────────────────────────────────────────
-- Zelfde als in 20261125200000_reviews.sql, maar accounts van vandaag tellen niet mee voor automatisch
-- verbergen. Anders haal je met drie nieuwe accounts iemands recept weg. De beheerder ziet ze wel.
create or replace function public.auto_hide_reported() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.reports rp join public.profiles p on p.id = rp.reporter_id
      where rp.target_type = new.target_type and rp.target_id = new.target_id and rp.status = 'open'
        and p.created_at < now() - interval '1 day') >= 3 then
    if new.target_type = 'recept' then
      update public.recipes
        set hidden_at = now(), hidden_reason = 'Tijdelijk verborgen na meerdere meldingen. De beheerder bekijkt het.'
        where id = new.target_id and hidden_at is null;
    elsif new.target_type = 'review' then
      update public.reviews
        set hidden_at = now(), hidden_reason = 'Tijdelijk verborgen na meerdere meldingen. De beheerder bekijkt het.'
        where id = new.target_id and hidden_at is null;
    end if;
  end if;
  return null;
end;
$$;

-- ── Rechten die niemand nodig heeft ──────────────────────────────────────
-- De regels per rij (RLS) hielden dit al tegen; dit is een tweede slot op de deur.
revoke truncate, trigger, references on all tables in schema public from anon, authenticated;
revoke insert, update, delete on all tables in schema public from anon;
revoke insert, delete on public.profiles from authenticated;
revoke update, delete on public.reports from authenticated;
revoke insert, update, delete on public.reviews from authenticated;
revoke all on public.hidden_links, public.recipe_ratings from anon, authenticated;
