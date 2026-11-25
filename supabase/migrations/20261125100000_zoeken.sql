-- Zoeken in alle recepten, met varianten per gerecht.
-- Bewaarde links en TikToks komen er als anoniem "linkkaartje" in: alleen naam, bron
-- en een link naar het origineel. Geen ingrediënten, stappen, foto's of wie het bewaarde.
-- Wie dat niet wil, zet het uit bij Account en privacy (share_links).

alter table public.profiles
  add column share_links boolean not null default true;

-- Links die de beheerder heeft verborgen (bijv. spam).
create table public.hidden_links (
  url text primary key check (char_length(url) <= 2000),
  reason text not null default '' check (char_length(reason) <= 500),
  created_at timestamptz not null default now()
);
alter table public.hidden_links enable row level security;
-- Geen policies: alleen via de functies hieronder.

-- Zelfde link = zelfde kaartje: zonder www, zonder trackers (utm_ e.d.), zonder # en / aan het eind.
-- Bij TikTok telt alleen het pad (de rest is tracking).
create function public.normalize_link(u text) returns text
language sql immutable set search_path = '' as $$
  -- Alleen de websitenaam in kleine letters: paden en ?v=AbC zijn soms hoofdlettergevoelig.
  select lower(substring(c from '^https://[^/?]*')) || coalesce(substring(c from '^https://[^/?]*(.*)$'), '')
  from (
    select regexp_replace(                                            -- 5. geen / aan het eind van het pad
      regexp_replace(                                                 -- 4. altijd https://, zonder www.
        regexp_replace(regexp_replace(regexp_replace(                 -- 3. losse ? en & opruimen
          regexp_replace(                                             -- 2. trackers weg
            case when u ~* '^https?://([a-z0-9-]+\.)*tiktok\.com/' then regexp_replace(u, '[?#].*$', '')
                 else regexp_replace(u, '#.*$', '') end,              -- 1. zonder #; TikTok zonder ?
            '([?&])(utm_[a-z_]+|fbclid|gclid|igsh|si|ref)=[^&]*&?', '\1', 'gi'),
          '\?&+', '?', 'g'), '&&+', '&', 'g'), '[?&]+$', ''),
        '^https?://(www\.)?', 'https://', 'i'),
      '/+(\?|$)', '\1') as c
  ) x
$$;
revoke execute on function public.normalize_link(text) from public, anon, authenticated;

-- Alles wat in Zoeken mag: openbare eigen recepten en anonieme linkkaartjes.
create function public.list_public_index() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'recipes', coalesce((
      select json_agg(x order by x.published_at desc)
      from (
        select r.id, r.title, r.category, r.servings, r.prep_minutes, r.cook_minutes, r.image_url, r.published_at,
               p.username as author,
               coalesce((select json_agg(i.name order by i.position) from public.ingredients i where i.recipe_id = r.id), '[]'::json) as ingredients
        from public.recipes r
        join public.profiles p on p.id = r.user_id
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
            -- Alleen accounts van minstens een dag oud: maakt spam lastiger.
            and p.created_at < now() - interval '1 day'
        ) u
        -- Kopieën van recepten op Kookboek zelf tellen niet als link.
        where u.url !~ '/recept/[0-9a-f-]{36}$' and u.url !~ '/r/[a-z0-9_-]{16,64}$'
          and not exists (select 1 from public.hidden_links h where h.url = u.url)
        group by u.url
        order by count(distinct u.user_id) desc
        limit 5000
      ) l
    ), '[]'::json)
  )
$$;
revoke all on function public.list_public_index() from public;
grant execute on function public.list_public_index() to anon, authenticated;

-- Beheer: een link verbergen of weer tonen.
create function public.admin_set_link_hidden(link text, hide boolean, why text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Geen toegang' using errcode = '42501'; end if;
  if hide then
    insert into public.hidden_links (url, reason) values (public.normalize_link(link), left(coalesce(why, ''), 500))
    on conflict (url) do update set reason = excluded.reason;
  else
    delete from public.hidden_links where url = public.normalize_link(link);
  end if;
end;
$$;
revoke all on function public.admin_set_link_hidden(text, boolean, text) from public, anon;
grant execute on function public.admin_set_link_hidden(text, boolean, text) to authenticated;
