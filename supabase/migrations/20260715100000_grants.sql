-- Setzt explizite Datenbank-Rechte (GRANTs) für die Rollen anon/authenticated auf
-- allen öffentlichen Tabellen. RLS-Policies bleiben die eigentliche Sicherheits-
-- schranke (welche ZEILEN sichtbar/änderbar sind) – diese GRANTs regeln nur, welche
-- Operationen grundsätzlich versucht werden dürfen. Supabase Cloud setzt das bisher
-- automatisch (auto_expose_new_tables), kündigt dieses Verhalten aber als veraltet
-- an, deshalb hier explizit und zukunftssicher.

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on
  public.profiles,
  public.categories,
  public.listings,
  public.listing_images,
  public.favorites,
  public.messages
to anon, authenticated;

alter default privileges in schema public
  grant select, insert, update, delete on tables to anon, authenticated;
