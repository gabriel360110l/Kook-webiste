-- Aanvallen op de database, met een gewoon account buiten de site om. Alles wordt teruggedraaid.
-- Draaien op een lokale database met alle migraties (nooit op de echte): psql -v ON_ERROR_STOP=1 -f supabase/tests/beveiliging.sql
begin;
create function pg_temp.moet_falen(q text, wat text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then return; end;
  raise exception 'LEK: %', wat;
end; $$;
create function pg_temp.klopt(b boolean, wat text) returns void language plpgsql as $$
begin if b is not true then raise exception 'LEK: %', wat; end if; end; $$;

insert into auth.users (id, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', jsonb_build_object('display_name', repeat('x', 5000), 'is_admin', true)),
  ('00000000-0000-0000-0000-00000000000b', '{}'), ('00000000-0000-0000-0000-00000000000c', '{}'), ('00000000-0000-0000-0000-00000000000d', '{}');
insert into public.recipes (id, user_id, title, notes) values ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'Van B', 'geheim');

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';

-- Jezelf beheerder maken, bij het aanmelden of daarna
select pg_temp.klopt((select not is_admin and char_length(display_name) = 100 from public.profiles), 'beheerder bij aanmelden');
update public.profiles set is_admin = true, created_at = '2020-01-01', username = 'aanval', public_terms_at = now();
select pg_temp.klopt((select not is_admin from public.profiles), 'jezelf beheerder maken');
select pg_temp.klopt((select created_at > now() - interval '1 minute' from public.profiles), 'account ouder maken');
select pg_temp.moet_falen('select public.admin_reports()', 'beheer zonder rechten');
select pg_temp.moet_falen($q$update public.profiles set username = 'bietje'$q$, 'je voordoen als Bietje');

-- Het nummer van iemand anders gebruiken
select pg_temp.klopt((select count(*) = 0 from public.recipes where id = '10000000-0000-0000-0000-00000000000b'), 'recept van een ander lezen');
update public.recipes set title = 'gehackt' where id = '10000000-0000-0000-0000-00000000000b';
delete from public.recipes where id = '10000000-0000-0000-0000-00000000000b';
select pg_temp.klopt(public.get_public_recipe('10000000-0000-0000-0000-00000000000b') is null, 'privé recept via de openbare functie');
select pg_temp.moet_falen($q$insert into public.recipes (user_id, title) values ('00000000-0000-0000-0000-00000000000b', 'x')$q$, 'recept op naam van een ander');
select pg_temp.moet_falen($q$insert into public.ingredients (recipe_id, position, name) values ('10000000-0000-0000-0000-00000000000b', 0, 'x')$q$, 'ingrediënt bij een ander');

-- Scripts en SQL in tekst
select pg_temp.moet_falen($q$insert into public.recipes (title, source_url) values ('x', 'javascript:alert(1)')$q$, 'script als bron');
select pg_temp.moet_falen($q$insert into public.recipes (title, image_url) values ('x', 'data:text/html,x')$q$, 'script als foto');
select pg_temp.klopt(public.get_public_profile($q$x' or '1'='1$q$) is null, 'SQL in een naam');

-- Negatieve en eindeloze hoeveelheden
insert into public.recipes (id, title, created_at) values ('10000000-0000-0000-0000-00000000000a', 'Van A', '2020-01-01');
select pg_temp.klopt((select created_at = now() from public.recipes), 'oude datum bij een recept');
insert into public.ingredients (recipe_id, position, name, quantity) values ('10000000-0000-0000-0000-00000000000a', 0, 'ei', -1);
select pg_temp.klopt((select bool_and(quantity is null) from public.ingredients), 'hoeveelheid onder nul');
insert into public.ingredients (recipe_id, position, name) select '10000000-0000-0000-0000-00000000000a', g, 'x' from generate_series(1, 399) g;
select pg_temp.moet_falen($q$insert into public.ingredients (recipe_id, position, name) values ('10000000-0000-0000-0000-00000000000a', 1, 'x')$q$, 'te veel ingrediënten');
select pg_temp.moet_falen($q$insert into public.recipes (title) select 'x' from generate_series(1, 3000)$q$, 'te veel recepten');
select pg_temp.moet_falen($q$insert into public.ingredients (recipe_id, position, name) values ('10000000-0000-0000-0000-00000000000a', 1, repeat('x', 301))$q$, 'te lange naam');

-- De daggrens voor openbaar maken omzeilen
insert into public.recipes (title, is_public) select 'Openbaar ' || g, true from generate_series(1, 5) g;
update public.recipes set published_at = '2020-01-01' where is_public;
select pg_temp.klopt((select count(*) = 5 from public.recipes where published_at = now()), 'datum van openbaar maken wijzigen');
select pg_temp.moet_falen($q$insert into public.recipes (title, is_public) values ('zes', true)$q$, 'meer dan 5 per dag');

-- Foto's
insert into storage.objects (bucket_id, name) values ('recipe-images', '00000000-0000-0000-0000-00000000000a/foto-1.jpg');
select pg_temp.moet_falen($q$insert into storage.objects (bucket_id, name) values ('recipe-images', '00000000-0000-0000-0000-00000000000a/virus.html')$q$, 'geen foto');
select pg_temp.moet_falen($q$insert into storage.objects (bucket_id, name) values ('recipe-images', '00000000-0000-0000-0000-00000000000b/foto.jpg')$q$, 'foto in de map van een ander');
select pg_temp.moet_falen($q$update storage.objects set name = '00000000-0000-0000-0000-00000000000a/virus.html'$q$, 'foto hernoemen');

-- Eindeloos vertalen
select pg_temp.klopt((select bool_and(public.use_turn('translate')) from generate_series(1, 50)), 'eerste 50 keer moet mogen');
select pg_temp.klopt(not public.use_turn('translate'), 'meer dan 50 keer vertalen');
select pg_temp.klopt(public.use_turn('import'), 'andere teller moet los staan');
select pg_temp.klopt(not public.use_turn('onzin'), 'onbekende teller');
select pg_temp.moet_falen('select * from public.daily_turns', 'teller lezen');
select pg_temp.moet_falen('truncate public.recipes cascade', 'alles leegmaken');
select pg_temp.moet_falen('select * from public.friendships', 'vriendschappen lezen');

-- Drie nieuwe accounts kunnen een recept niet laten verdwijnen, drie oudere wel
reset role;
create temp table doel as select id from public.recipes where is_public limit 1;
grant select on doel to authenticated;
insert into public.reports (reporter_id, target_type, target_id, reason) select u.id, 'recept', d.id, 'spam' from auth.users u, doel d where u.id::text ~ '[bcd]$';
select pg_temp.klopt((select hidden_at is null from public.recipes r join doel using (id)), 'wegmelden met nieuwe accounts');
update public.profiles set created_at = now() - interval '2 days';
delete from public.reports;
insert into public.reports (reporter_id, target_type, target_id, reason) select u.id, 'recept', d.id, 'spam' from auth.users u, doel d where u.id::text ~ '[bcd]$';
select pg_temp.klopt((select hidden_at is not null from public.recipes r join doel using (id)), 'melden moet blijven werken');

-- Zonder account
set local role anon;
set local request.jwt.claim.sub = '';
select pg_temp.klopt((select count(*) = 0 from public.recipes) and (select count(*) = 0 from public.profiles), 'lezen zonder account');
select pg_temp.moet_falen($q$insert into public.recipes (title) values ('x')$q$, 'schrijven zonder account');
select pg_temp.moet_falen($q$select public.use_turn('import')$q$, 'teller zonder account');
select pg_temp.moet_falen('select public.friends_overview()', 'vrienden zonder account');
reset role;
select pg_temp.klopt((select title = 'Van B' from public.recipes where id = '10000000-0000-0000-0000-00000000000b'), 'recept van een ander gewijzigd');
-- Na dit alles werkt account verwijderen nog
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select public.delete_my_account();
reset role;
select pg_temp.klopt((select count(*) = 0 from public.daily_turns), 'teller blijft achter');
rollback;
\echo Alle aanvallen zijn tegengehouden.
