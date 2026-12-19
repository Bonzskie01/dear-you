create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  to_name text not null,
  from_name text not null,
  title text not null default '',
  body text not null,
  theme text not null default 'rose',
  font text not null default 'hand',
  accent text,
  seal text not null default '♥',
  hearts boolean not null default true,
  bg_image text,
  photos text[] not null default '{}',
  created_at timestamptz not null default now()
);
-- Only the server (service role key) reads/writes. No public policies on purpose.
alter table public.letters enable row level security;

-- Public bucket for letter photos (uploads happen through the server only)
insert into storage.buckets (id, name, public)
values ('letter-photos', 'letter-photos', true)
on conflict (id) do nothing;
