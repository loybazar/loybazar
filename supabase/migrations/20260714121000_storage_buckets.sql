-- Storage-Buckets für Profilbilder (avatars) und Anzeigenbilder (listings).
-- Beide Buckets sind öffentlich lesbar (Bilder müssen ohne Login angezeigt werden
-- können), Schreibzugriff nur für den jeweiligen Besitzer über den Ordnernamen
-- <user_id>/... innerhalb des Buckets.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('listings', 'listings', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Avatar-Bilder sind öffentlich lesbar"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "User lädt eigenen Avatar hoch"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "User ersetzt eigenen Avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "User löscht eigenen Avatar"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Anzeigenbilder sind öffentlich lesbar"
  on storage.objects for select
  using (bucket_id = 'listings');

create policy "User lädt eigene Anzeigenbilder hoch"
  on storage.objects for insert
  with check (
    bucket_id = 'listings'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "User ersetzt eigene Anzeigenbilder"
  on storage.objects for update
  using (
    bucket_id = 'listings'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'listings'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "User löscht eigene Anzeigenbilder"
  on storage.objects for delete
  using (
    bucket_id = 'listings'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
