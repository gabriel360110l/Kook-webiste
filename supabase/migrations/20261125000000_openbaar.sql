-- Fase 1: recepten openbaar maken, openbare profielen, melden en beheer.
-- Standaard blijft alles privé. Openbare gegevens worden alleen via de functies
-- hieronder gelezen, zodat notities, e-mail en andere privévelden nooit meekomen.

-- ── Profiel ──────────────────────────────────────────────────────────────
alter table public.profiles
  add column username text unique
    check (username ~ '^[a-z0-9_]{3,24}$')
    check (username not in ('admin', 'beheer', 'beheerder', 'kookboek', 'moderator', 'support', 'help', 'info', 'recept', 'recepten')),
  add column bio text not null default '' check (char_length(bio) <= 300),
  add column hide_from_search boolean not null default false,
  add column public_terms_at timestamptz,
  add column is_admin boolean not null default false,
  add column blocked_at timestamptz,
  add column blocked_reason text not null default '' check (char_length(blocked_reason) <= 500);

-- Is de ingelogde gebruiker beheerder?
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = (select auth.uid())), false)
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Gebruikers mogen zichzelf geen beheerder maken of hun blokkade opheffen.
-- Beheerfuncties (security definer) draaien als eigenaar en mogen dit wel.
create function public.guard_profile() returns trigger
language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated', 'anon') then
    new.is_admin := old.is_admin;
    new.blocked_at := old.blocked_at;
    new.blocked_reason := old.blocked_reason;
  end if;
  return new;
end;
$$;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile();
revoke execute on function public.guard_profile() from public, anon, authenticated;

-- ── Recepten ─────────────────────────────────────────────────────────────
alter table public.recipes
  add column is_public boolean not null default false,
  add column published_at timestamptz,
  add column hidden_at timestamptz,
  add column hidden_reason text not null default '' check (char_length(hidden_reason) <= 500),
  -- Alleen zelf geschreven recepten mogen openbaar (auteursrecht).
  add constraint recipes_public_only_own check (not is_public or source_type = 'zelf');

create index recipes_public_idx on public.recipes (published_at desc) where is_public and hidden_at is null;
create index recipes_user_public_idx on public.recipes (user_id, published_at desc) where is_public;

create function public.guard_recipe() returns trigger
language plpgsql set search_path = '' as $$
declare
  prof public.profiles;
  recent integer;
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.hidden_at := null;
      new.hidden_reason := '';
    else
      new.hidden_at := old.hidden_at;
      new.hidden_reason := old.hidden_reason;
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
  end if;
  return new;
end;
$$;
create trigger recipes_guard before insert or update on public.recipes
  for each row execute function public.guard_recipe();
revoke execute on function public.guard_recipe() from public, anon, authenticated;

-- ── Openbaar lezen (ook zonder account) ──────────────────────────────────
create function public.public_recipe_json(r public.recipes, p public.profiles) returns json
language sql stable set search_path = '' as $$
  select json_build_object(
    'id', r.id,
    'title', r.title,
    'description', r.description,
    'category', r.category,
    'servings', r.servings,
    'prep_minutes', r.prep_minutes,
    'cook_minutes', r.cook_minutes,
    'image_url', r.image_url,
    'published_at', r.published_at,
    'author', p.username,
    'author_noindex', p.hide_from_search
  )
$$;
revoke execute on function public.public_recipe_json(public.recipes, public.profiles) from public, anon, authenticated;

create function public.get_public_recipe(rid uuid) returns json
language sql stable security definer set search_path = '' as $$
  select (public.public_recipe_json(r, p)::jsonb || jsonb_build_object(
    'source_type', 'zelf',
    'source_url', '',
    'tiktok_author', '',
    'notes', '',
    'favorite', false,
    'is_owner', r.user_id = (select auth.uid()),
    'ingredients', coalesce((select json_agg(json_build_object('quantity', i.quantity, 'unit', i.unit, 'name', i.name) order by i.position) from public.ingredients i where i.recipe_id = r.id), '[]'::json),
    'steps', coalesce((select json_agg(s.text order by s.position) from public.steps s where s.recipe_id = r.id), '[]'::json)
  ))::json
  from public.recipes r
  join public.profiles p on p.id = r.user_id
  where r.id = rid and r.is_public and r.hidden_at is null
    and p.username is not null and p.blocked_at is null
$$;
revoke all on function public.get_public_recipe(uuid) from public;
grant execute on function public.get_public_recipe(uuid) to anon, authenticated;

create function public.get_public_profile(uname text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'id', p.id,
    'username', p.username,
    'bio', p.bio,
    'since', p.created_at,
    'noindex', p.hide_from_search,
    'is_me', p.id = (select auth.uid()),
    'recipes', coalesce((
      select json_agg(public.public_recipe_json(r, p) order by r.published_at desc)
      from public.recipes r
      where r.user_id = p.id and r.is_public and r.hidden_at is null
    ), '[]'::json)
  )
  from public.profiles p
  where p.username = lower(uname) and p.blocked_at is null
$$;
revoke all on function public.get_public_profile(text) from public;
grant execute on function public.get_public_profile(text) to anon, authenticated;

-- Nieuwste openbare recepten (voor Ontdek).
create function public.list_public_recipes(lim integer default 24) returns json
language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(x.j order by x.published_at desc), '[]'::json)
  from (
    select public.public_recipe_json(r, p) as j, r.published_at
    from public.recipes r
    join public.profiles p on p.id = r.user_id
    where r.is_public and r.hidden_at is null and p.username is not null and p.blocked_at is null
    order by r.published_at desc
    limit least(greatest(lim, 1), 60)
  ) x
$$;
revoke all on function public.list_public_recipes(integer) from public;
grant execute on function public.list_public_recipes(integer) to anon, authenticated;

-- ── Melden ───────────────────────────────────────────────────────────────
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  target_type text not null check (target_type in ('recept', 'profiel')),
  target_id uuid not null,
  reason text not null check (reason in ('ongepast', 'spam', 'auteursrecht', 'privacy', 'gevaarlijk', 'anders')),
  details text not null default '' check (char_length(details) <= 500),
  status text not null default 'open' check (status in ('open', 'afgehandeld')),
  decision text not null default '' check (char_length(decision) <= 500),
  created_at timestamptz not null default now(),
  handled_at timestamptz,
  unique (reporter_id, target_type, target_id)
);
create index reports_open_idx on public.reports (created_at) where status = 'open';
create index reports_target_idx on public.reports (target_type, target_id);

alter table public.reports enable row level security;
create policy "melding doen" on public.reports for insert to authenticated
  with check ((select auth.uid()) = reporter_id and status = 'open' and decision = '' and handled_at is null);
create policy "eigen meldingen of beheer" on public.reports for select to authenticated
  using ((select auth.uid()) = reporter_id or (select public.is_admin()));

-- Controle bij een nieuwe melding: bestaat het, en niet te veel meldingen per dag.
create function public.check_report() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  recent integer;
begin
  if new.target_type = 'recept' and not exists (select 1 from public.recipes where id = new.target_id and is_public) then
    raise exception 'Dit recept bestaat niet (meer).' using errcode = 'P0001';
  end if;
  if new.target_type = 'profiel' and not exists (select 1 from public.profiles where id = new.target_id and username is not null) then
    raise exception 'Dit profiel bestaat niet (meer).' using errcode = 'P0001';
  end if;
  select count(*) into recent from public.reports where reporter_id = new.reporter_id and created_at > now() - interval '1 day';
  if recent >= 20 then
    raise exception 'Je hebt vandaag al veel gemeld. Probeer het morgen weer.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger reports_check before insert on public.reports
  for each row execute function public.check_report();
revoke execute on function public.check_report() from public, anon, authenticated;

-- Na 3 meldingen van verschillende mensen wordt een recept verborgen tot de beheerder kijkt.
create function public.auto_hide_reported() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.target_type = 'recept'
     and (select count(*) from public.reports where target_type = 'recept' and target_id = new.target_id and status = 'open') >= 3 then
    update public.recipes
      set hidden_at = now(), hidden_reason = 'Tijdelijk verborgen na meerdere meldingen. De beheerder bekijkt het.'
      where id = new.target_id and hidden_at is null;
  end if;
  return null;
end;
$$;
create trigger reports_auto_hide after insert on public.reports
  for each row execute function public.auto_hide_reported();
revoke execute on function public.auto_hide_reported() from public, anon, authenticated;

-- Recept weg? Dan ook de meldingen erover.
create function public.cleanup_recipe_reports() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.reports where target_type = 'recept' and target_id = old.id;
  return null;
end;
$$;
create trigger recipes_cleanup_reports after delete on public.recipes
  for each row execute function public.cleanup_recipe_reports();
revoke execute on function public.cleanup_recipe_reports() from public, anon, authenticated;

-- ── Beheer (alleen voor beheerders) ──────────────────────────────────────
create function public.admin_reports() returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Geen toegang' using errcode = '42501'; end if;
  return coalesce((
    select json_agg(t order by t.first_at)
    from (
      select
        rp.target_type,
        rp.target_id,
        min(rp.created_at) as first_at,
        count(*) as count,
        json_agg(json_build_object('reason', rp.reason, 'details', rp.details, 'at', rp.created_at) order by rp.created_at) as reports,
        (select json_build_object('title', r.title, 'hidden_at', r.hidden_at, 'author', p.username, 'author_id', r.user_id)
           from public.recipes r join public.profiles p on p.id = r.user_id where rp.target_type = 'recept' and r.id = rp.target_id) as recipe,
        (select json_build_object('username', p.username, 'bio', p.bio, 'blocked_at', p.blocked_at)
           from public.profiles p where rp.target_type = 'profiel' and p.id = rp.target_id) as profile
      from public.reports rp
      where rp.status = 'open'
      group by rp.target_type, rp.target_id
    ) t
  ), '[]'::json);
end;
$$;

create function public.admin_close_reports(ttype text, tid uuid, why text) returns void
language sql security definer set search_path = '' as $$
  update public.reports set status = 'afgehandeld', decision = left(why, 500), handled_at = now()
  where target_type = ttype and target_id = tid and status = 'open'
$$;
revoke execute on function public.admin_close_reports(text, uuid, text) from public, anon, authenticated;

-- Recept verbergen (met reden die de maker ziet) of weer tonen.
create function public.admin_set_recipe_hidden(rid uuid, hide boolean, why text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Geen toegang' using errcode = '42501'; end if;
  update public.recipes
    set hidden_at = case when hide then now() else null end,
        hidden_reason = case when hide then left(coalesce(why, ''), 500) else '' end
    where id = rid;
  perform public.admin_close_reports('recept', rid, case when hide then 'Verborgen: ' || coalesce(why, '') else 'Laten staan' end);
end;
$$;

-- Melding over een profiel afhandelen zonder iets te doen.
create function public.admin_dismiss(ttype text, tid uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Geen toegang' using errcode = '42501'; end if;
  perform public.admin_close_reports(ttype, tid, 'Laten staan');
end;
$$;

-- Account blokkeren: profiel en alle openbare recepten worden onzichtbaar.
create function public.admin_set_blocked(uid uuid, block boolean, why text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Geen toegang' using errcode = '42501'; end if;
  if uid = (select auth.uid()) then raise exception 'Je kunt jezelf niet blokkeren.' using errcode = 'P0001'; end if;
  update public.profiles
    set blocked_at = case when block then now() else null end,
        blocked_reason = case when block then left(coalesce(why, ''), 500) else '' end
    where id = uid;
  if block then
    perform public.admin_close_reports('profiel', uid, 'Account geblokkeerd: ' || coalesce(why, ''));
    update public.reports set status = 'afgehandeld', decision = 'Account geblokkeerd', handled_at = now()
      where target_type = 'recept' and status = 'open'
        and target_id in (select id from public.recipes where user_id = uid);
  end if;
end;
$$;

revoke all on function public.admin_reports() from public, anon;
revoke all on function public.admin_set_recipe_hidden(uuid, boolean, text) from public, anon;
revoke all on function public.admin_dismiss(text, uuid) from public, anon;
revoke all on function public.admin_set_blocked(uuid, boolean, text) from public, anon;
grant execute on function public.admin_reports() to authenticated;
grant execute on function public.admin_set_recipe_hidden(uuid, boolean, text) to authenticated;
grant execute on function public.admin_dismiss(text, uuid) to authenticated;
grant execute on function public.admin_set_blocked(uuid, boolean, text) to authenticated;

-- ── Account verwijderen: ook meldingen over jou en je recepten ───────────
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Niet ingelogd';
  end if;
  delete from public.reports
    where (target_type = 'profiel' and target_id = uid)
       or (target_type = 'recept' and target_id in (select id from public.recipes where user_id = uid));
  -- Foto's worden vooraf via de Storage API verwijderd (directe delete op storage.objects is niet toegestaan).
  delete from auth.users where id = uid;
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
