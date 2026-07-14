-- Beispiel-Kategorien für die lokale Entwicklung.
-- Wird von "supabase db reset" automatisch nach den Migrationen ausgeführt.

insert into public.categories (name, slug, icon, sort_order) values
  ('Elektronik', 'elektronik', 'smartphone', 1),
  ('Mode', 'mode', 'shirt', 2),
  ('Möbel & Wohnen', 'moebel-wohnen', 'sofa', 3),
  ('Fahrzeuge', 'fahrzeuge', 'car', 4),
  ('Immobilien', 'immobilien', 'home', 5),
  ('Freizeit & Hobby', 'freizeit-hobby', 'bike', 6),
  ('Sonstiges', 'sonstiges', 'package', 7)
on conflict (slug) do nothing;
