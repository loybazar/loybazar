-- Legt automatisch eine profiles-Zeile an, sobald sich ein User bei Supabase Auth
-- registriert (auch bei noch unbestätigter E-Mail). So existiert immer ein Profil,
-- unabhängig davon, über welchen Weg (E-Mail, später ggf. OAuth) sich jemand anmeldet.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
