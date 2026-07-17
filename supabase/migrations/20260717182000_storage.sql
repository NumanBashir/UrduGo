insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values
  (
    'public-media',
    'public-media',
    true,
    10485760,
    array[
      'image/avif',
      'image/jpeg',
      'image/png',
      'image/webp',
      'audio/mpeg',
      'audio/ogg',
      'audio/wav'
    ]
  ),
  (
    'private-media',
    'private-media',
    false,
    10485760,
    array[
      'image/avif',
      'image/jpeg',
      'image/png',
      'image/webp',
      'audio/mpeg',
      'audio/ogg',
      'audio/wav',
      'application/json'
    ]
  )
on conflict (id) do update set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Public media can be read by anyone"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'public-media');

create policy "Admins can manage UrduGo media"
on storage.objects
for all
to authenticated
using (
  bucket_id in ('public-media', 'private-media')
  and (select private.is_admin())
)
with check (
  bucket_id in ('public-media', 'private-media')
  and (select private.is_admin())
);
