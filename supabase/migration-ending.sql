begin;
alter table public.letters add column if not exists surprise text not null default '';
alter table public.letters add column if not exists heart_count integer not null default 0;
create or replace function public.add_letter_heart(letter_slug text) returns integer
language sql security invoker set search_path = '' as $$
  update public.letters set heart_count = heart_count + 1 where slug = letter_slug returning heart_count;
$$;
revoke all on function public.add_letter_heart(text) from public, anon, authenticated;
grant execute on function public.add_letter_heart(text) to service_role;
grant update (heart_count) on public.letters to service_role;
commit;
