-- Run this ONLY if you already ran the old schema.sql before photos existed.
alter table public.letters add column if not exists bg_image text;
alter table public.letters add column if not exists photos text[] not null default '{}';
insert into storage.buckets (id, name, public)
values ('letter-photos', 'letter-photos', true)
on conflict (id) do nothing;
