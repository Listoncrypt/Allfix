-- Blog posts are read through the ALLFIX server. Public users only receive
-- rows marked `published`; admin writes use the server's service-role client.
create table if not exists public.blog_posts (
  id text primary key,
  slug text not null unique,
  title text not null,
  excerpt text not null,
  content text not null,
  cover_image text not null default '',
  cover_image_path text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  author text not null default 'ALLFIX Services Xpress',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

alter table public.blog_posts add column if not exists cover_image text not null default '';
alter table public.blog_posts add column if not exists cover_image_path text not null default '';

create index if not exists blog_posts_published_at_idx
  on public.blog_posts (published_at desc)
  where status = 'published';

alter table public.blog_posts enable row level security;
grant all on table public.blog_posts to service_role;
revoke all on table public.blog_posts from anon, authenticated;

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
