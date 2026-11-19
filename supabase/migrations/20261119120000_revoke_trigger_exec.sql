-- handle_new_user is alleen bedoeld als trigger, niet om via de API aan te roepen.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
-- delete_my_account mag alleen door ingelogde gebruikers worden aangeroepen.
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
