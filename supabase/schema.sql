-- Вставить целиком в Supabase: SQL Editor -> New query -> Run.
-- Анкеты видны всем, изменять каждый может только свою.
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  headline text not null default '' check (char_length(headline) <= 200),
  bio text not null default '' check (char_length(bio) <= 3000),
  location text not null default '' check (char_length(location) <= 120),
  category text not null default 'development',
  contact text not null default '' check (char_length(contact) <= 200),
  skills text[] not null default '{}',
  portfolio jsonb not null default '[]',
  services jsonb not null default '[]',
  hue integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles are public" on public.profiles
  for select using (true);
create policy "insert own profile" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "update own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
