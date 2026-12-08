-- Blog posts are read through the ALLFIX server. Public users only receive
-- rows marked `published`; admin writes use the server's service-role client.
create table if not exists public.blog_posts (
  id text primary key,
  slug text not null unique,
  title text not null,
  excerpt text not null,
  content text not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  author text not null default 'ALLFIX Services Xpress',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create index if not exists blog_posts_published_at_idx
  on public.blog_posts (published_at desc)
  where status = 'published';

alter table public.blog_posts enable row level security;
grant all on table public.blog_posts to service_role;
revoke all on table public.blog_posts from anon, authenticated;

notify pgrst, 'reload schema';
