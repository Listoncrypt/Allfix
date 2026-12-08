-- Run after supabase-blog-posts-migration.sql on an existing project.
-- Adds cover image fields and a public-read bucket. Uploads and deletions are
-- performed only by the ALLFIX server using its server-side service-role key.

alter table if exists public.blog_posts
  add column if not exists cover_image text not null default '',
  add column if not exists cover_image_path text not null default '';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('blog-images', 'blog-images', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  name = excluded.name,
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Block blog image uploads for anonymous users" on storage.objects;
create policy "Block blog image uploads for anonymous users"
  on storage.objects as restrictive for insert to anon
  with check (bucket_id <> 'blog-images');

drop policy if exists "Block blog image uploads for authenticated users" on storage.objects;
create policy "Block blog image uploads for authenticated users"
  on storage.objects as restrictive for insert to authenticated
  with check (bucket_id <> 'blog-images');

drop policy if exists "Block blog image changes for anonymous users" on storage.objects;
create policy "Block blog image changes for anonymous users"
  on storage.objects as restrictive for update to anon
  using (bucket_id <> 'blog-images')
  with check (bucket_id <> 'blog-images');

drop policy if exists "Block blog image changes for authenticated users" on storage.objects;
create policy "Block blog image changes for authenticated users"
  on storage.objects as restrictive for update to authenticated
  using (bucket_id <> 'blog-images')
  with check (bucket_id <> 'blog-images');

drop policy if exists "Block blog image deletion for anonymous users" on storage.objects;
create policy "Block blog image deletion for anonymous users"
  on storage.objects as restrictive for delete to anon
  using (bucket_id <> 'blog-images');

drop policy if exists "Block blog image deletion for authenticated users" on storage.objects;
create policy "Block blog image deletion for authenticated users"
  on storage.objects as restrictive for delete to authenticated
  using (bucket_id <> 'blog-images');

notify pgrst, 'reload schema';
