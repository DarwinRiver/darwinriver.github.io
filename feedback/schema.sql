-- Darwin River feedback and gameplay stats: run once in the Supabase SQL editor
-- (or through the Management API). Safe to run again.
--
-- Visitors (the "anon" role, using the public key) may only INSERT, and only
-- rows that pass the checks below. Nobody but the project owner (service role)
-- can read, change or delete rows.

-- Games that may send data. Add a game here before adding the script to it.
create or replace function public.dr_known_game(g text) returns boolean
language sql immutable as $$
  select g in ('advolition', 'battlelines', 'descent', 'frontiers', 'site')
$$;

-- Player feedback: a quick reaction (1 = unhappy, 2 = neutral, 3 = happy)
-- and/or a comment, with an optional email for a reply.
create table if not exists public.feedback (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  game         text not null check (public.dr_known_game(game)),
  reaction     smallint check (reaction between 1 and 3),
  comment      text check (char_length(comment) <= 2000),
  email        text check (char_length(email) <= 200),
  context      text check (char_length(context) <= 40),
  game_version text check (char_length(game_version) <= 40),
  session_id   uuid,
  visit_id     uuid,
  check (reaction is not null or nullif(btrim(comment), '') is not null)
);

-- Gameplay events: one row per moment worth counting (battle started, lesson
-- loaded...). props holds a few small numbers or names, never personal data.
create table if not exists public.events (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  game         text not null check (public.dr_known_game(game)),
  event        text not null check (event ~ '^[a-z][a-z0-9_]{0,39}$'),
  props        jsonb not null default '{}' check (jsonb_typeof(props) = 'object' and pg_column_size(props) <= 2000),
  game_version text check (char_length(game_version) <= 40),
  session_id   uuid,
  visit_id     uuid
);

create index if not exists events_game_time on public.events (game, created_at);
create index if not exists events_session_time on public.events (session_id, created_at);
create index if not exists feedback_game_time on public.feedback (game, created_at);
create index if not exists feedback_session_time on public.feedback (session_id, created_at);

-- A simple brake on runaway or abusive clients: at most 500 events and
-- 10 feedback rows per browser per hour.
create or replace function public.dr_rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare recent int;
begin
  if new.session_id is null then return new; end if;
  if tg_table_name = 'events' then
    select count(*) into recent from public.events
      where session_id = new.session_id and created_at > now() - interval '1 hour';
    if recent >= 500 then raise exception 'rate limit'; end if;
  else
    select count(*) into recent from public.feedback
      where session_id = new.session_id and created_at > now() - interval '1 hour';
    if recent >= 10 then raise exception 'rate limit'; end if;
  end if;
  return new;
end $$;

drop trigger if exists events_rate_limit on public.events;
create trigger events_rate_limit before insert on public.events
  for each row execute function public.dr_rate_limit();
drop trigger if exists feedback_rate_limit on public.feedback;
create trigger feedback_rate_limit before insert on public.feedback
  for each row execute function public.dr_rate_limit();

-- Row-level security: visitors may insert, nothing else.
alter table public.feedback enable row level security;
alter table public.events   enable row level security;

drop policy if exists "visitors can add feedback" on public.feedback;
create policy "visitors can add feedback" on public.feedback
  for insert to anon with check (true);
drop policy if exists "visitors can add events" on public.events;
create policy "visitors can add events" on public.events
  for insert to anon with check (true);

revoke all on public.feedback, public.events from anon, authenticated;
grant insert (game, reaction, comment, email, context, game_version, session_id, visit_id)
  on public.feedback to anon;
grant insert (game, event, props, game_version, session_id, visit_id)
  on public.events to anon;

-- The project owner's secret (service_role) key reads the tables for the weekly
-- summary, and may delete test or unwanted rows. Newer projects don't grant this
-- to tables made in SQL.
grant select, delete on public.feedback, public.events to service_role;

-- Daily totals, kept after raw events are deleted.
create table if not exists public.events_daily (
  day    date not null,
  game   text not null,
  event  text not null,
  events bigint not null,
  browsers bigint not null,
  primary key (day, game, event)
);
alter table public.events_daily enable row level security;
revoke all on public.events_daily from anon, authenticated;
grant select on public.events_daily to service_role;

-- Roll the last 7 finished days into events_daily (so a missed night catches up),
-- then drop raw events older than 90 days.
create or replace function public.dr_roll_up() returns void
language sql security definer set search_path = public as $$
  insert into public.events_daily (day, game, event, events, browsers)
    select created_at::date, game, event, count(*), count(distinct session_id)
    from public.events
    where created_at >= current_date - 7 and created_at < current_date
    group by 1, 2, 3
  on conflict (day, game, event) do update
    set events = excluded.events, browsers = excluded.browsers;
  delete from public.events where created_at < now() - interval '90 days';
$$;
revoke all on function public.dr_roll_up() from public, anon, authenticated;

-- Run the roll-up every night at 03:17 UTC, if pg_cron is available
-- (Database > Extensions > pg_cron in the dashboard).
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.unschedule(jobid) from cron.job where jobname = 'dr-roll-up';
    perform cron.schedule('dr-roll-up', '17 3 * * *', 'select public.dr_roll_up()');
  end if;
end $$;
