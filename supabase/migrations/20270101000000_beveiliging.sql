-- Extra sloten op de database. Verandert niets aan tabellen of aan wat er al in staat,
-- en je mag dit gerust twee keer uitvoeren.

-- Profiel: niemand kan zelf zijn aanmaakdatum aanpassen. Anders kan een nepaccount
-- meteen reviews schrijven (dat mag pas na een dag). Namen blijven kort.
create or replace function public.guard_profile() returns trigger
language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated', 'anon') then
    new.is_admin := old.is_admin;
    new.blocked_at := old.blocked_at;
    new.blocked_reason := old.blocked_reason;
    new.created_at := old.created_at;
    new.display_name := left(new.display_name, 80);
  end if;
  return new;
end;
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 80));
  return new;
end;
$$;

-- Recept: alleen echte weblinks (geen "javascript:"), en niemand kan zelf de datum van
-- openbaar maken kiezen. Anders staat een recept voor altijd bovenaan.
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
      new.published_at := null;
    else
      new.hidden_at := old.hidden_at;
      new.hidden_reason := old.hidden_reason;
      new.published_at := old.published_at;
    end if;
    if new.source_url !~* '^https?://' then new.source_url := ''; end if;
    if new.image_url !~* '^https?://' then new.image_url := ''; end if;
    new.source_url := left(new.source_url, 2000);
    new.image_url := left(new.image_url, 2000);
    new.tiktok_author := left(new.tiktok_author, 200);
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
