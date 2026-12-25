-- "Laat het me weten": e-mailadressen van mensen die één mail willen zodra de app in Google Play staat.
-- Staat los van accounts en verandert niets aan bestaande tabellen (de app merkt hier niets van).
-- De lijst lezen kan alleen de eigenaar, in Supabase bij Table Editor > app_signups.

create table public.app_signups (
  email text primary key check (email = lower(email) and char_length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  locale text not null default 'nl' check (locale in ('nl', 'en')),
  created_at timestamptz not null default now()
);
create index app_signups_created_idx on public.app_signups (created_at);

-- Geen regels voor RLS: bezoekers kunnen er niet rechtstreeks bij, alleen via de functie hieronder.
alter table public.app_signups enable row level security;
revoke all on public.app_signups from public, anon, authenticated;

-- Hiermee ziet de site of het formulier getoond kan worden.
create function public.app_signup_open() returns boolean
language sql stable set search_path = '' as $$ select true $$;

-- Aanmelden. Zegt nooit of een adres er al in stond, zodat niemand adressen kan uitproberen.
create function public.app_signup(p_email text, p_locale text default 'nl') returns void
language plpgsql security definer set search_path = '' as $$
begin
  -- Langer dan een jaar bewaren we niets (staat in de privacyverklaring).
  delete from public.app_signups where created_at < now() - interval '1 year';
  -- Rem tegen misbruik: niet meer dan 300 nieuwe adressen per uur.
  if (select count(*) from public.app_signups where created_at > now() - interval '1 hour') >= 300 then
    raise exception 'te_druk';
  end if;
  insert into public.app_signups (email, locale)
  values (lower(btrim(p_email)), case when p_locale = 'en' then 'en' else 'nl' end)
  on conflict (email) do nothing;
end $$;

revoke all on function public.app_signup_open(), public.app_signup(text, text) from public;
grant execute on function public.app_signup_open(), public.app_signup(text, text) to anon, authenticated;
