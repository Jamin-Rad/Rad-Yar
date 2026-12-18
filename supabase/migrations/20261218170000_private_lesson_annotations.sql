-- Clerk authenticates the server route. No direct Data API access for browser roles.
create table public.lesson_annotations (
  user_id text not null,
  lesson text not null,
  lang text not null check (lang in ('de','en','fa')),
  id uuid not null default gen_random_uuid(),
  chapter text not null,
  anchors jsonb not null check (jsonb_typeof(anchors) = 'array' and jsonb_array_length(anchors) between 1 and 24),
  color text not null check (color in ('amber','mint','sky','rose','violet')),
  style text not null check (style in ('highlight','solid','double','dotted','wavy')),
  note text not null default '' check (char_length(note) <= 1500),
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  primary key(user_id, lesson, lang, id)
);
alter table public.lesson_annotations enable row level security;
revoke all on public.lesson_annotations from public, anon, authenticated;
grant select,insert,update,delete on public.lesson_annotations to service_role;
