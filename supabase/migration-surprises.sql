begin;
alter table public.letters add column if not exists surprise_type text not null default 'gift', add column if not exists surprise_title text not null default '', add column if not exists surprise_question text not null default '', add column if not exists surprise_answer text not null default '', add column if not exists surprise_gate boolean not null default false, add column if not exists surprise_confetti boolean not null default true, add column if not exists surprise_hearts boolean not null default true;
commit;
