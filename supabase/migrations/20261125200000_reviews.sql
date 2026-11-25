-- Fase 2: sterren en reviews op openbare recepten, en de beste recepten bovenaan.
-- Een review is openbaar met je gebruikersnaam. Eén review per persoon per recept,
-- niet op je eigen recept. "Ik heb dit gemaakt" telt zwaarder mee in de ranking.
-- Schrijven gaat alleen via de functies hieronder, zodat alle regels altijd gelden.

-- ── Tabellen ─────────────────────────────────────────────────────────────
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  stars smallint not null check (stars between 1 and 5),
  body text not null default '' check (char_length(body) <= 1000),
  made_it boolean not null default false,
  -- Eén antwoord van de maker van het recept.
  reply text not null default '' check (char_length(reply) <= 500),
  reply_at timestamptz,
  hidden_at timestamptz,
  hidden_reason text not null default '' check (char_length(hidden_reason) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (recipe_id, user_id)
);
create index reviews_user_idx on public.reviews (user_id, created_at desc);

alter table public.reviews enable row level security;
-- Je eigen reviews kun je lezen (bijv. voor de export). Lezen van anderen en schrijven: via functies.
create policy "eigen reviews lezen" on public.reviews for select to authenticated
  using ((select auth.uid()) = user_id);

-- Tussenstand per recept, bijgewerkt bij elke review. Zo is sorteren snel.
create table public.recipe_ratings (
  recipe_id uuid primary key references public.recipes (id) on delete cascade,
  reviews integer not null default 0,
  made integer not null default 0,
  weight numeric not null default 0,     -- gemaakt telt 1, anders 0,5
  star_sum numeric not null default 0,   -- sterren keer gewicht, opgeteld
  avg numeric(3, 2)                      -- gewoon gemiddelde, voor op de kaart
);
alter table public.recipe_ratings enable row level security;
-- Geen policies: alleen via de functies hieronder.

create function public.refresh_recipe_rating(rid uuid) returns void
language sql security definer set search_path = '' as $$
  insert into public.recipe_ratings as rr (recipe_id, reviews, made, weight, star_sum, avg)
  select rid,
         count(v.id)::int,
         count(v.id) filter (where v.made_it)::int,
         coalesce(sum(case when v.made_it then 1 else 0.5 end), 0),
         coalesce(sum(v.stars * case when v.made_it then 1 else 0.5 end), 0),
         round(avg(v.stars), 2)
  from (select 1) one
  left join (public.reviews v join public.profiles p on p.id = v.user_id and p.blocked_at is null)
    on v.recipe_id = rid and v.hidden_at is null
  where exists (select 1 from public.recipes r where r.id = rid)
  on conflict (recipe_id) do update
    set reviews = excluded.reviews, made = excluded.made, weight = excluded.weight,
        star_sum = excluded.star_sum, avg = excluded.avg
$$;
revoke execute on function public.refresh_recipe_rating(uuid) from public, anon, authenticated;

create function public.reviews_changed() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    perform public.refresh_recipe_rating(old.recipe_id);
    delete from public.reports where target_type = 'review' and target_id = old.id;
  else
    perform public.refresh_recipe_rating(new.recipe_id);
  end if;
  return null;
end;
$$;
create trigger reviews_changed after insert or update or delete on public.reviews
  for each row execute function public.reviews_changed();
revoke execute on function public.reviews_changed() from public, anon, authenticated;

-- Recept weg: eerst de reviews, zodat de tussenstand niet naar een verdwenen recept wijst.
create function public.recipe_delete_reviews() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.reviews where recipe_id = old.id;
  return old;
end;
$$;
create trigger recipes_delete_reviews before delete on public.recipes
  for each row execute function public.recipe_delete_reviews();
revoke execute on function public.recipe_delete_reviews() from public, anon, authenticated;

-- Account geblokkeerd of weer vrij: zijn reviews tellen niet of weer wel mee.
create function public.profile_block_changed() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  rid uuid;
begin
  for rid in select recipe_id from public.reviews where user_id = new.id loop
    perform public.refresh_recipe_rating(rid);
  end loop;
  return null;
end;
$$;
create trigger profiles_block_ratings after update of blocked_at on public.profiles
  for each row when (old.blocked_at is distinct from new.blocked_at)
  execute function public.profile_block_changed();
revoke execute on function public.profile_block_changed() from public, anon, authenticated;

-- ── Score ────────────────────────────────────────────────────────────────
-- Bayesiaans gemiddelde: elk recept begint met 5 "denkbeeldige" reviews op het gemiddelde
-- van de hele site. Eén keer 5 sterren wint dus niet van twintig keer 4,8.
create function public.site_star_mean() returns numeric
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(star_sum) / nullif(sum(weight), 0), 4) from public.recipe_ratings
$$;
revoke execute on function public.site_star_mean() from public, anon, authenticated;

create function public.recipe_score(star_sum numeric, weight numeric, site numeric) returns numeric
language sql immutable set search_path = '' as $$
  select round((5 * site + coalesce(star_sum, 0)) / (5 + coalesce(weight, 0)), 4)
$$;
revoke execute on function public.recipe_score(numeric, numeric, numeric) from public, anon, authenticated;

-- ── Openbaar lezen: sterren erbij ────────────────────────────────────────
create or replace function public.public_recipe_json(r public.recipes, p public.profiles) returns json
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
    'author_noindex', p.hide_from_search,
    'rating', rr.avg,
    'reviews', coalesce(rr.reviews, 0),
    'made', coalesce(rr.made, 0)
  )
  from (select 1) one
  left join public.recipe_ratings rr on rr.recipe_id = r.id and rr.reviews > 0
$$;

-- Beste recepten (voor Ontdek). Nieuwste blijft list_public_recipes.
create function public.list_top_recipes(lim integer default 24) returns json
language sql stable security definer set search_path = '' as $$
  with site as (select public.site_star_mean() as m)
  select coalesce(json_agg(x.j order by x.score desc, x.n desc, x.published_at desc), '[]'::json)
  from (
    select public.public_recipe_json(r, p) as j, r.published_at,
           public.recipe_score(rr.star_sum, rr.weight, (select m from site)) as score,
           coalesce(rr.reviews, 0) as n
    from public.recipes r
    join public.profiles p on p.id = r.user_id
    left join public.recipe_ratings rr on rr.recipe_id = r.id
    where r.is_public and r.hidden_at is null and p.username is not null and p.blocked_at is null
    order by score desc, n desc, r.published_at desc
    limit least(greatest(lim, 1), 60)
  ) x
$$;
revoke all on function public.list_top_recipes(integer) from public;
grant execute on function public.list_top_recipes(integer) to anon, authenticated;

-- Zoeken: zelfde als eerst, met sterren en score per recept.
create or replace function public.list_public_index() returns json
language sql stable security definer set search_path = '' as $$
  with site as (select public.site_star_mean() as m)
  select json_build_object(
    'recipes', coalesce((
      select json_agg(x order by x.published_at desc)
      from (
        select r.id, r.title, r.category, r.servings, r.prep_minutes, r.cook_minutes, r.image_url, r.published_at,
               p.username as author,
               coalesce((select json_agg(i.name order by i.position) from public.ingredients i where i.recipe_id = r.id), '[]'::json) as ingredients,
               case when rr.reviews > 0 then rr.avg end as rating,
               coalesce(rr.reviews, 0) as reviews,
               public.recipe_score(rr.star_sum, rr.weight, (select m from site)) as score
        from public.recipes r
        join public.profiles p on p.id = r.user_id
        left join public.recipe_ratings rr on rr.recipe_id = r.id
        where r.is_public and r.hidden_at is null and p.username is not null and p.blocked_at is null
        order by r.published_at desc
        limit 2000
      ) x
    ), '[]'::json),
    'links', coalesce((
      select json_agg(l order by l.saves desc, l.title)
      from (
        select u.url,
               mode() within group (order by u.title) as title,
               mode() within group (order by u.source_type) as source_type,
               max(u.tiktok_author) as tiktok_author,
               count(distinct u.user_id)::int as saves
        from (
          select r.user_id, r.title, r.source_type, r.tiktok_author, public.normalize_link(r.source_url) as url
          from public.recipes r
          join public.profiles p on p.id = r.user_id
          where r.source_type in ('link', 'tiktok')
            and r.source_url ~* '^https?://'
            and p.share_links and p.blocked_at is null
            and p.created_at < now() - interval '1 day'
        ) u
        where u.url !~ '/recept/[0-9a-f-]{36}$' and u.url !~ '/r/[a-z0-9_-]{16,64}$'
          and not exists (select 1 from public.hidden_links h where h.url = u.url)
        group by u.url
        order by count(distinct u.user_id) desc
        limit 5000
      ) l
    ), '[]'::json)
  )
$$;

-- ── Mag deze persoon een review schrijven? Null = ja, anders de reden. ──
create function public.review_block_reason(rid uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  owner uuid;
  prof public.profiles;
begin
  if uid is null then return 'login'; end if;
  select r.user_id into owner
    from public.recipes r join public.profiles op on op.id = r.user_id
    where r.id = rid and r.is_public and r.hidden_at is null and op.blocked_at is null;
  if owner is null then return 'onbekend'; end if;
  if owner = uid then return 'eigen'; end if;
  select * into prof from public.profiles where id = uid;
  if prof.blocked_at is not null then return 'geblokkeerd'; end if;
  if prof.username is null or prof.public_terms_at is null then return 'profiel_nodig'; end if;
  if not exists (select 1 from auth.users u where u.id = uid and u.email_confirmed_at is not null) then return 'email'; end if;
  -- Tegen nepaccounts: pas een dag na het aanmaken.
  if prof.created_at > now() - interval '1 day' then return 'te_nieuw'; end if;
  return null;
end;
$$;
revoke execute on function public.review_block_reason(uuid) from public, anon, authenticated;

-- Reviews bij een recept, met jouw eigen review en of je mag antwoorden.
create function public.get_recipe_reviews(rid uuid) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'reviews', coalesce((
      select json_agg(x order by x.is_mine desc, x.created_at desc)
      from (
        select v.id, p.username as author, v.stars, v.body, v.made_it, v.created_at, v.updated_at, v.reply, v.reply_at,
               v.user_id = (select auth.uid()) as is_mine
        from public.reviews v
        join public.profiles p on p.id = v.user_id
        where v.recipe_id = r.id and v.hidden_at is null and p.blocked_at is null and p.username is not null
        order by v.created_at desc
        limit 300
      ) x
    ), '[]'::json),
    'mine', (
      select json_build_object('stars', v.stars, 'body', v.body, 'made_it', v.made_it, 'hidden', v.hidden_at is not null, 'hidden_reason', v.hidden_reason)
      from public.reviews v where v.recipe_id = r.id and v.user_id = (select auth.uid())
    ),
    'can_reply', r.user_id = (select auth.uid()),
    'blocked', public.review_block_reason(r.id)
  )
  from public.recipes r
  join public.profiles op on op.id = r.user_id
  where r.id = rid and r.is_public and r.hidden_at is null and op.blocked_at is null and op.username is not null
$$;
revoke all on function public.get_recipe_reviews(uuid) from public;
grant execute on function public.get_recipe_reviews(uuid) to anon, authenticated;

-- ── Schrijven ────────────────────────────────────────────────────────────
create function public.save_review(rid uuid, stars integer, body text, made_it boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  why text := public.review_block_reason(rid);
  recent integer;
  txt text := btrim(coalesce(body, ''));
begin
  if why is not null then
    raise exception 'Reviewen kan nu niet.' using errcode = 'P0001', hint = why;
  end if;
  if stars is null or stars not between 1 and 5 then
    raise exception 'Kies 1 tot 5 sterren.' using errcode = 'P0001', hint = 'sterren';
  end if;
  if char_length(txt) > 1000 then
    raise exception 'Je review is te lang.' using errcode = 'P0001', hint = 'te_lang';
  end if;
  if not exists (select 1 from public.reviews where recipe_id = rid and user_id = uid) then
    select count(*) into recent from public.reviews where user_id = uid and created_at > now() - interval '1 day';
    if recent >= 20 then
      raise exception 'Je hebt vandaag al veel reviews geschreven.' using errcode = 'P0001', hint = 'te_veel';
    end if;
  end if;
  insert into public.reviews (recipe_id, user_id, stars, body, made_it)
    values (rid, uid, stars, txt, coalesce(made_it, false))
  on conflict (recipe_id, user_id) do update
    set stars = excluded.stars, body = excluded.body, made_it = excluded.made_it, updated_at = now();
end;
$$;
revoke all on function public.save_review(uuid, integer, text, boolean) from public, anon;
grant execute on function public.save_review(uuid, integer, text, boolean) to authenticated;

create function public.delete_my_review(rid uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.reviews where recipe_id = rid and user_id = (select auth.uid())
$$;
revoke all on function public.delete_my_review(uuid) from public, anon;
grant execute on function public.delete_my_review(uuid) to authenticated;

-- De maker van het recept mag één keer antwoorden (aanpassen of leegmaken mag).
create function public.reply_review(review uuid, txt text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  t text := left(btrim(coalesce(txt, '')), 500);
begin
  if not exists (
    select 1 from public.reviews v
    join public.recipes r on r.id = v.recipe_id
    join public.profiles p on p.id = r.user_id
    where v.id = review and r.user_id = (select auth.uid()) and p.blocked_at is null
  ) then
    raise exception 'Alleen de maker van het recept kan antwoorden.' using errcode = '42501';
  end if;
  update public.reviews
    set reply = t, reply_at = case when t = '' then null else now() end
    where id = review;
end;
$$;
revoke all on function public.reply_review(uuid, text) from public, anon;
grant execute on function public.reply_review(uuid, text) to authenticated;

-- ── Melden en beheer ─────────────────────────────────────────────────────
alter table public.reports drop constraint reports_target_type_check;
alter table public.reports add constraint reports_target_type_check check (target_type in ('recept', 'profiel', 'review'));

create or replace function public.check_report() returns trigger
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
  if new.target_type = 'review' and not exists (select 1 from public.reviews where id = new.target_id and hidden_at is null) then
    raise exception 'Deze review bestaat niet (meer).' using errcode = 'P0001';
  end if;
  select count(*) into recent from public.reports where reporter_id = new.reporter_id and created_at > now() - interval '1 day';
  if recent >= 20 then
    raise exception 'Je hebt vandaag al veel gemeld. Probeer het morgen weer.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

-- Na 3 meldingen van verschillende mensen: verborgen tot de beheerder kijkt.
create or replace function public.auto_hide_reported() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.reports where target_type = new.target_type and target_id = new.target_id and status = 'open') >= 3 then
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

create or replace function public.admin_reports() returns json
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
           from public.profiles p where rp.target_type = 'profiel' and p.id = rp.target_id) as profile,
        (select json_build_object('stars', v.stars, 'body', v.body, 'hidden_at', v.hidden_at, 'author', p.username, 'author_id', v.user_id,
                                  'recipe_id', v.recipe_id, 'recipe_title', r.title)
           from public.reviews v join public.profiles p on p.id = v.user_id join public.recipes r on r.id = v.recipe_id
           where rp.target_type = 'review' and v.id = rp.target_id) as review
      from public.reports rp
      where rp.status = 'open'
      group by rp.target_type, rp.target_id
    ) t
  ), '[]'::json);
end;
$$;

create function public.admin_set_review_hidden(review uuid, hide boolean, why text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Geen toegang' using errcode = '42501'; end if;
  update public.reviews
    set hidden_at = case when hide then now() else null end,
        hidden_reason = case when hide then left(coalesce(why, ''), 500) else '' end
    where id = review;
  perform public.admin_close_reports('review', review, case when hide then 'Verborgen: ' || coalesce(why, '') else 'Laten staan' end);
end;
$$;
revoke all on function public.admin_set_review_hidden(uuid, boolean, text) from public, anon;
grant execute on function public.admin_set_review_hidden(uuid, boolean, text) to authenticated;

-- Blokkeren sluit nu ook de meldingen over iemands reviews.
create or replace function public.admin_set_blocked(uid uuid, block boolean, why text) returns void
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
      where status = 'open'
        and ((target_type = 'recept' and target_id in (select id from public.recipes where user_id = uid))
          or (target_type = 'review' and target_id in (select id from public.reviews where user_id = uid)));
  end if;
end;
$$;

-- Bestaande openbare recepten krijgen een (lege) tussenstand.
insert into public.recipe_ratings (recipe_id)
  select id from public.recipes where is_public
  on conflict do nothing;
