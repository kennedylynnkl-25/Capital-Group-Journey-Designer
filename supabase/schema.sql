-- MAP Journey Designer · shared answers
-- Run once in the Supabase SQL editor (Database > SQL editor > New query).
-- Every change a table makes is stored as one event: which answer (path) and its new value.
-- The app replays the events in order, so the latest change to an answer wins.

create table if not exists public.mapjd_events (
  id         bigint generated always as identity primary key,
  room       text        not null check (char_length(room) between 1 and 64),
  path       text        not null check (char_length(path) between 1 and 300),
  value      jsonb,                       -- null means the answer was removed
  by_table   text,                        -- Advisor, Institutional or SRG
  client     text,                        -- random id of the browser that made the change
  created_at timestamptz not null default now()
);

create index if not exists mapjd_events_room_id on public.mapjd_events (room, id);

alter table public.mapjd_events enable row level security;

-- Anyone with the app link can read and add events. Nobody can edit or delete history from the app.
drop policy if exists "mapjd read"  on public.mapjd_events;
drop policy if exists "mapjd write" on public.mapjd_events;
create policy "mapjd read"  on public.mapjd_events for select to anon, authenticated using (true);
create policy "mapjd write" on public.mapjd_events for insert to anon, authenticated
  with check (pg_column_size(value) < 200000);

grant select, insert on public.mapjd_events to anon, authenticated;

-- Optional: start a room over (run by hand, replace the code).
-- delete from public.mapjd_events where room = 'map-day1';
