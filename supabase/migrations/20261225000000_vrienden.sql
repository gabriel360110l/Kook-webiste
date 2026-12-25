-- Vrienden, en recepten delen met je vrienden (voor de app Bietje).
-- Alles staat standaard uit: een recept is alleen voor vrienden te zien als de maker dat per recept aanzet.
-- Net als bij openbare recepten gaat lezen alleen via functies, zodat notities en e-mail nooit meekomen.

-- Sinds wanneer vrienden dit recept mogen zien. Leeg = alleen voor jezelf.
alter table public.recipes add column friends_at timestamptz;
create index recipes_friends_idx on public.recipes (user_id, friends_at desc) where friends_at is not null;

create table public.friendships (
  requester_id uuid not null references auth.users (id) on delete cascade,
  addressee_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  -- Leeg = nog niet beantwoord.
  accepted_at timestamptz,
  primary key (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);
-- Tussen twee mensen is er hoogstens één regel, wie het ook vroeg.
create unique index friendships_pair_idx on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
create index friendships_addressee_idx on public.friendships (addressee_id);

create table public.user_blocks (
  blocker_id uuid not null references auth.users (id) on delete cascade,
  blocked_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index user_blocks_blocked_idx on public.user_blocks (blocked_id);

-- Geen regels voor RLS: niemand kan er rechtstreeks bij, alleen via de functies hieronder.
alter table public.friendships enable row level security;
alter table public.user_blocks enable row level security;
revoke all on public.friendships, public.user_blocks from public, anon, authenticated;

create function public.are_friends(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.friendships f
    where f.accepted_at is not null
      and ((f.requester_id = a and f.addressee_id = b) or (f.requester_id = b and f.addressee_id = a))
  )
$$;
revoke all on function public.are_friends(uuid, uuid) from public, anon, authenticated;

-- ── Alles voor het scherm Vrienden, in één keer ──────────────────────────
create function public.friends_overview() returns json
language sql stable security definer set search_path = '' as $$
  with ik as (select (select auth.uid()) as id),
  band as (
    select case when f.requester_id = ik.id then f.addressee_id else f.requester_id end as ander,
           f.requester_id = ik.id as van_mij, f.accepted_at, f.created_at
    from public.friendships f, ik
    where ik.id in (f.requester_id, f.addressee_id)
  ),
  mensen as (
    select b.*, p.username
    from band b join public.profiles p on p.id = b.ander
    where p.username is not null and p.blocked_at is null
  ),
  gedeeld as (
    select r.*, m.username
    from mensen m join public.recipes r on r.user_id = m.ander
    where m.accepted_at is not null and r.friends_at is not null and r.hidden_at is null
  )
  select json_build_object(
    'username', (select p.username from public.profiles p, ik where p.id = ik.id),
    'friends', coalesce((select json_agg(json_build_object('id', m.ander, 'username', m.username,
        'recipes', (select count(*) from gedeeld g where g.user_id = m.ander)) order by m.username)
      from mensen m where m.accepted_at is not null), '[]'::json),
    'incoming', coalesce((select json_agg(json_build_object('id', m.ander, 'username', m.username) order by m.created_at)
      from mensen m where m.accepted_at is null and not m.van_mij), '[]'::json),
    'outgoing', coalesce((select json_agg(json_build_object('id', m.ander, 'username', m.username) order by m.created_at)
      from mensen m where m.accepted_at is null and m.van_mij), '[]'::json),
    'blocked', coalesce((select json_agg(json_build_object('id', b.blocked_id, 'username', coalesce(p.username, '')) order by p.username)
      from public.user_blocks b join public.profiles p on p.id = b.blocked_id, ik where b.blocker_id = ik.id), '[]'::json),
    'shared', coalesce((select json_agg(r.id) from public.recipes r, ik where r.user_id = ik.id and r.friends_at is not null), '[]'::json),
    'recipes', coalesce((
      select json_agg(json_build_object(
        'id', g.id, 'user_id', g.user_id, 'username', g.username, 'friends_at', g.friends_at,
        'title', g.title, 'description', g.description, 'category', g.category, 'servings', g.servings,
        'prep_minutes', g.prep_minutes, 'cook_minutes', g.cook_minutes, 'image_url', g.image_url, 'source_url', g.source_url,
        'ingredients', coalesce((select json_agg(json_build_object('position', i.position, 'quantity', i.quantity, 'unit', i.unit, 'name', i.name) order by i.position) from public.ingredients i where i.recipe_id = g.id), '[]'::json),
        'steps', coalesce((select json_agg(json_build_object('position', s.position, 'text', s.text) order by s.position) from public.steps s where s.recipe_id = g.id), '[]'::json)
      ) order by g.friends_at desc)
      from (select * from gedeeld order by friends_at desc limit 100) g
    ), '[]'::json)
  )
  from ik where ik.id is not null
$$;

-- ── Vriend worden ────────────────────────────────────────────────────────
-- Geeft 'gevraagd' terug, of 'vrienden' als de ander jou ook al had gevraagd.
create function public.ask_friend(uname text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  mij uuid := (select auth.uid());
  ander uuid;
  band public.friendships;
begin
  if mij is null then raise exception 'Niet ingelogd' using errcode = '42501'; end if;
  if not exists (select 1 from public.profiles where id = mij and username is not null) then
    raise exception 'Kies eerst een naam.' using errcode = 'P0001', hint = 'profiel_nodig';
  end if;
  if exists (select 1 from public.profiles where id = mij and blocked_at is not null) then
    raise exception 'Je account is geblokkeerd.' using errcode = 'P0001', hint = 'geblokkeerd';
  end if;

  select p.id into ander from public.profiles p
    where p.username = lower(trim(leading '@' from trim(uname))) and p.blocked_at is null
      -- Heeft de ander jou geblokkeerd, dan lijkt het alsof die naam niet bestaat.
      and not exists (select 1 from public.user_blocks b where b.blocker_id = p.id and b.blocked_id = mij);
  if ander is null then raise exception 'Ik ken niemand met deze naam.' using errcode = 'P0001', hint = 'onbekend'; end if;
  if ander = mij then raise exception 'Dat ben je zelf.' using errcode = 'P0001', hint = 'jezelf'; end if;
  if exists (select 1 from public.user_blocks where blocker_id = mij and blocked_id = ander) then
    raise exception 'Je hebt deze persoon geblokkeerd.' using errcode = 'P0001', hint = 'zelf_geblokkeerd';
  end if;

  select * into band from public.friendships
    where least(requester_id, addressee_id) = least(mij, ander) and greatest(requester_id, addressee_id) = greatest(mij, ander);
  if found then
    if band.accepted_at is not null then return 'vrienden'; end if;
    if band.requester_id = mij then return 'gevraagd'; end if;
    update public.friendships set accepted_at = now() where requester_id = ander and addressee_id = mij;
    return 'vrienden';
  end if;

  if (select count(*) from public.friendships where requester_id = mij and created_at > now() - interval '1 day') >= 20 then
    raise exception 'Je hebt vandaag al veel mensen gevraagd. Probeer het morgen weer.' using errcode = 'P0001', hint = 'te_veel';
  end if;
  insert into public.friendships (requester_id, addressee_id) values (mij, ander) on conflict do nothing;
  return 'gevraagd';
end;
$$;

-- Alleen wie gevraagd is, kan ja zeggen. Nee zeggen, intrekken en ontvrienden is remove_friend.
create function public.accept_friend(uid uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.friendships set accepted_at = now()
    where requester_id = uid and addressee_id = (select auth.uid()) and accepted_at is null;
  return found;
end;
$$;

create function public.remove_friend(uid uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.friendships
  where (requester_id = uid and addressee_id = (select auth.uid()))
     or (requester_id = (select auth.uid()) and addressee_id = uid)
$$;

create function public.set_user_block(uid uuid, block boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  mij uuid := (select auth.uid());
begin
  if mij is null then raise exception 'Niet ingelogd' using errcode = '42501'; end if;
  if block then
    insert into public.user_blocks (blocker_id, blocked_id) values (mij, uid) on conflict do nothing;
    perform public.remove_friend(uid);
  else
    delete from public.user_blocks where blocker_id = mij and blocked_id = uid;
  end if;
end;
$$;

-- ── Eén eigen recept delen met je vrienden, of niet meer ─────────────────
create function public.share_with_friends(rid uuid, share boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  mij uuid := (select auth.uid());
begin
  if share and not exists (select 1 from public.profiles where id = mij and username is not null) then
    raise exception 'Kies eerst een naam.' using errcode = 'P0001', hint = 'profiel_nodig';
  end if;
  if share and exists (select 1 from public.profiles where id = mij and blocked_at is not null) then
    raise exception 'Je account is geblokkeerd.' using errcode = 'P0001', hint = 'geblokkeerd';
  end if;
  update public.recipes set friends_at = case when share then coalesce(friends_at, now()) end
    where id = rid and user_id = mij;
  if not found then raise exception 'Dit recept bestaat niet (meer).' using errcode = 'P0001', hint = 'weg'; end if;
end;
$$;

revoke all on function public.friends_overview(), public.ask_friend(text), public.accept_friend(uuid), public.remove_friend(uuid), public.set_user_block(uuid, boolean), public.share_with_friends(uuid, boolean) from public, anon;
grant execute on function public.friends_overview(), public.ask_friend(text), public.accept_friend(uuid), public.remove_friend(uuid), public.set_user_block(uuid, boolean), public.share_with_friends(uuid, boolean) to authenticated;

-- ── Melden: ook een recept dat een vriend met jou deelt ──────────────────
-- Verder gelijk aan de versie uit 20261125200000_reviews.sql.
create or replace function public.check_report() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  recent integer;
begin
  if new.target_type = 'recept' and not exists (
    select 1 from public.recipes r where r.id = new.target_id
      and (r.is_public or (r.friends_at is not null and public.are_friends(r.user_id, new.reporter_id)))
  ) then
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
