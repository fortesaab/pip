-- =====================================================================
-- Pip · initial schema (guide §10) with fixes from docs/status/OPEN_QUESTIONS.md
--   Q2  close_day() is one atomic, idempotent transaction
--   Q3  no UTC default for goal_contributions.day (the app always sends the local day)
--   Q4  at most 3 rewarded manual goal contributions per local day
-- Auth: Clerk is a Supabase third-party auth provider. User id = auth.jwt()->>'sub' (text, 'user_…').
-- Rules: docs/architecture/DATABASE.md
-- =====================================================================

create extension if not exists pgcrypto;

-- Current Clerk user id
create or replace function public.uid() returns text
language sql stable as $$ select auth.jwt()->>'sub' $$;

create type public.persona as enum ('worker', 'student', 'family', 'freelance');

-- ---------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------
create table public.profiles (
  id             text primary key default public.uid(),
  display_name   text,
  persona        public.persona not null default 'worker',
  currency       text not null default 'EUR',
  language       text not null default 'en' check (language in ('en', 'sq')),
  timezone       text not null default 'Europe/Belgrade',
  daily_budget   numeric(10,2) not null default 35 check (daily_budget > 0),
  budget_source  text not null default 'me' check (budget_source in ('me', 'company')),
  xp             integer not null default 0,
  coins          integer not null default 0,
  streak         integer not null default 0,
  last_closed_on date,
  onboarded_at   timestamptz,
  hints          jsonb not null default '{}'::jsonb,   -- {"swipe_delete":true,"deck":true}
  created_at     timestamptz not null default now()
);

create table public.category_library (
  id             text primary key,                     -- 'coffee', 'cigarettes' …
  label          text not null,
  icon           text not null,                        -- icon file name
  default_amount numeric(10,2) not null,
  keywords       text not null default '',             -- English + Albanian search words
  sort           integer not null default 0
);

create table public.user_categories (
  id             uuid primary key default gen_random_uuid(),
  user_id        text not null default public.uid() references public.profiles(id) on delete cascade,
  library_id     text references public.category_library(id),   -- null = custom
  label          text not null check (char_length(label) between 1 and 40),
  icon           text not null default 'tag',
  default_amount numeric(10,2) not null default 5 check (default_amount > 0),
  sort           integer not null default 0,
  active         boolean not null default true,
  created_at     timestamptz not null default now(),
  unique (user_id, library_id)
);
create index user_categories_user on public.user_categories (user_id) where active;

create table public.expenses (
  id           uuid primary key default gen_random_uuid(),
  user_id      text not null default public.uid() references public.profiles(id) on delete cascade,
  category_id  uuid not null references public.user_categories(id) on delete cascade,
  amount       numeric(10,2) not null check (amount > 0),
  note         text check (char_length(note) <= 60),
  spent_at     timestamptz not null default now(),
  day          date not null,                          -- user's local day, sent by the app
  deleted_at   timestamptz,                            -- soft delete → Undo = set back to null
  client_id    text,                                   -- offline de-duplication (idempotency key)
  created_at   timestamptz not null default now(),
  unique (user_id, client_id)
);
create index expenses_user_day on public.expenses (user_id, day) where deleted_at is null;

create table public.goals (
  id          uuid primary key default gen_random_uuid(),
  user_id     text not null default public.uid() references public.profiles(id) on delete cascade,
  label       text not null check (char_length(label) between 1 and 40),
  icon        text not null default 'shield',
  target      numeric(12,2) not null check (target > 0),
  saved       numeric(12,2) not null default 0,
  status      text not null default 'active' check (status in ('active', 'done', 'archived')),
  created_at  timestamptz not null default now()
);
create unique index goals_one_active on public.goals (user_id) where status = 'active';

create table public.goal_contributions (
  id         uuid primary key default gen_random_uuid(),
  user_id    text not null default public.uid() references public.profiles(id) on delete cascade,
  goal_id    uuid not null references public.goals(id) on delete cascade,
  amount     numeric(12,2) not null check (amount > 0),
  source     text not null default 'manual' check (source in ('manual', 'leftover')),
  day        date not null,                            -- user's local day (no UTC default on purpose)
  created_at timestamptz not null default now()
);
create index goal_contributions_goal on public.goal_contributions (goal_id);

create table public.daily_reviews (
  id          uuid primary key default gen_random_uuid(),
  user_id     text not null references public.profiles(id) on delete cascade,
  day         date not null,
  facts       jsonb not null,
  cards       jsonb not null,
  decisions   jsonb,
  source      text not null default 'rules' check (source in ('ai', 'rules')),
  closed_at   timestamptz,
  created_at  timestamptz not null default now(),
  unique (user_id, day)
);

create table public.xp_events (
  id         bigserial primary key,
  user_id    text not null references public.profiles(id) on delete cascade,
  source     text not null,   -- onboarding | log | delete | undo | category | goal | close
  xp         integer not null,
  coins      integer not null default 0,
  ref_id     text,
  created_at timestamptz not null default now()
);
create index xp_events_user on public.xp_events (user_id, created_at desc);

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.profiles           enable row level security;
alter table public.category_library   enable row level security;
alter table public.user_categories    enable row level security;
alter table public.expenses           enable row level security;
alter table public.goals              enable row level security;
alter table public.goal_contributions enable row level security;
alter table public.daily_reviews      enable row level security;
alter table public.xp_events          enable row level security;

-- profiles: read/insert/update own row; score columns are NOT writable by users
create policy profiles_select on public.profiles for select to authenticated using (id = (select public.uid()));
create policy profiles_insert on public.profiles for insert to authenticated with check (id = (select public.uid()));
create policy profiles_update on public.profiles for update to authenticated using (id = (select public.uid()));
revoke insert, update on public.profiles from authenticated;
grant insert (id, display_name, persona, currency, language, timezone, daily_budget, budget_source)
  on public.profiles to authenticated;
grant update (display_name, persona, currency, language, timezone, daily_budget, budget_source, hints)
  on public.profiles to authenticated;

-- library: everyone signed in can read
create policy library_select on public.category_library for select to authenticated using (true);

-- own-rows tables (full CRUD)
create policy uc_all on public.user_categories for all to authenticated
  using (user_id = (select public.uid())) with check (user_id = (select public.uid()));
create policy exp_all on public.expenses for all to authenticated
  using (user_id = (select public.uid())) with check (user_id = (select public.uid()));
create policy goals_all on public.goals for all to authenticated
  using (user_id = (select public.uid())) with check (user_id = (select public.uid()));
create policy gc_all on public.goal_contributions for all to authenticated
  using (user_id = (select public.uid())) with check (user_id = (select public.uid()));

-- goals.saved is maintained by a trigger only
revoke insert, update on public.goals from authenticated;
grant insert (user_id, label, icon, target) on public.goals to authenticated;
grant update (label, icon, target, status) on public.goals to authenticated;

-- read-only for users (written by the Next.js API with the service role)
create policy reviews_select on public.daily_reviews for select to authenticated using (user_id = (select public.uid()));
create policy xp_select      on public.xp_events     for select to authenticated using (user_id = (select public.uid()));

-- ---------------------------------------------------------------------
-- Rewards (server-side only)
-- ---------------------------------------------------------------------
create or replace function public.local_today(p_user text) returns date
language sql stable security definer set search_path = public as $$
  select (now() at time zone coalesce((select timezone from profiles where id = p_user), 'UTC'))::date
$$;

create or replace function public.award(p_user text, p_source text, p_xp int, p_coins int, p_ref text)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into xp_events (user_id, source, xp, coins, ref_id) values (p_user, p_source, p_xp, p_coins, p_ref);
  update profiles set xp = greatest(0, xp + p_xp), coins = greatest(0, coins + p_coins) where id = p_user;
end $$;
revoke execute on function public.award(text, text, int, int, text) from public, anon, authenticated;
grant execute on function public.award(text, text, int, int, text) to service_role;

-- +10 XP / +1 coin per log (max 20 rewarded logs per rolling 24h); delete / undo on the same day reverse it
create or replace function public.on_expense_change() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_today date := public.local_today(new.user_id);
begin
  if tg_op = 'INSERT' then
    if new.deleted_at is null and (select count(*) from xp_events
        where user_id = new.user_id and source = 'log' and created_at > now() - interval '24 hours') < 20 then
      perform award(new.user_id, 'log', 10, 1, new.id::text);
    end if;
  elsif tg_op = 'UPDATE' and new.day = v_today then
    if old.deleted_at is null and new.deleted_at is not null then
      perform award(new.user_id, 'delete', -10, -1, new.id::text);
    elsif old.deleted_at is not null and new.deleted_at is null then
      perform award(new.user_id, 'undo', 10, 1, new.id::text);
    end if;
  end if;
  return new;
end $$;
create trigger expenses_xp after insert or update of deleted_at on public.expenses
  for each row execute function public.on_expense_change();

-- +5 XP the first time a library category is switched on (after onboarding)
create or replace function public.on_category_added() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.library_id is not null and (select onboarded_at from profiles where id = new.user_id) is not null then
    perform award(new.user_id, 'category', 5, 0, new.library_id);
  end if;
  return new;
end $$;
create trigger user_categories_xp after insert on public.user_categories
  for each row execute function public.on_category_added();

-- keep goals.saved in sync; +5 XP for manual contributions (max 3 rewarded per rolling 24h — Q4)
create or replace function public.on_contribution() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update goals set saved = saved + new.amount where id = new.goal_id;
    if new.source = 'manual' and (select count(*) from xp_events
        where user_id = new.user_id and source = 'goal' and created_at > now() - interval '24 hours') < 3 then
      perform award(new.user_id, 'goal', 5, 0, new.id::text);
    end if;
    return new;
  else
    update goals set saved = greatest(0, saved - old.amount) where id = old.goal_id;
    return old;
  end if;
end $$;
create trigger goal_contributions_sync after insert or delete on public.goal_contributions
  for each row execute function public.on_contribution();

-- ---------------------------------------------------------------------
-- Close the day — atomic and idempotent (Q2, guardrail 19)
-- Called only by the API (service role): rpc('close_day', { p_user, p_day, p_decisions })
-- p_decisions: [{ "id": "<card id>", "decision": "do" | "skip" }]
-- Returns { error } or { streak, xp, coins, moved, level }
-- ---------------------------------------------------------------------
create or replace function public.close_day(p_user text, p_day date, p_decisions jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_review  daily_reviews%rowtype;
  v_profile profiles%rowtype;
  v_yes     text[];
  v_save    jsonb;
  v_goal    uuid;
  v_moved   numeric(12,2) := 0;
  v_streak  int;
  v_xp      int;
  v_coins   int;
begin
  -- Claim the review. The row lock + "closed_at is null" makes a second concurrent call a no-op.
  update daily_reviews set closed_at = now(), decisions = p_decisions
   where user_id = p_user and day = p_day and closed_at is null
  returning * into v_review;

  if not found then
    if exists (select 1 from daily_reviews where user_id = p_user and day = p_day) then
      return jsonb_build_object('error', 'already_closed');
    end if;
    return jsonb_build_object('error', 'no_review');
  end if;

  -- Only decisions for cards that exist in this review count
  select coalesce(array_agg(d->>'id'), '{}') into v_yes
    from jsonb_array_elements(coalesce(p_decisions, '[]'::jsonb)) d
   where d->>'decision' = 'do'
     and exists (select 1 from jsonb_array_elements(v_review.cards) c where c->>'id' = d->>'id');

  -- "Do it" on the SAVE card moves today's leftover into the active goal
  select c into v_save from jsonb_array_elements(v_review.cards) c where c->>'slot' = 'save' limit 1;
  if v_save is not null and (v_save->>'id') = any(v_yes) and coalesce((v_save->>'amount')::numeric, 0) > 0 then
    select id into v_goal from goals where user_id = p_user and status = 'active';
    if v_goal is not null then
      insert into goal_contributions (user_id, goal_id, amount, source, day)
      values (p_user, v_goal, (v_save->>'amount')::numeric, 'leftover', p_day);
      v_moved := (v_save->>'amount')::numeric;
    end if;
  end if;

  -- Streak: yesterday closed → +1; same day → unchanged; otherwise restart at 1. Over budget never breaks it.
  select * into v_profile from profiles where id = p_user for update;
  v_streak := case
    when v_profile.last_closed_on = p_day - 1 then v_profile.streak + 1
    when v_profile.last_closed_on >= p_day    then v_profile.streak   -- same day, or a late close of an older day
    else 1 end;

  v_xp    := 30 + 20 * coalesce(array_length(v_yes, 1), 0);
  v_coins := 5  + 2  * coalesce(array_length(v_yes, 1), 0);
  perform award(p_user, 'close', v_xp, v_coins, p_day::text);

  update profiles set streak = v_streak, last_closed_on = greatest(coalesce(last_closed_on, p_day), p_day)
   where id = p_user;

  return jsonb_build_object(
    'streak', v_streak, 'xp', v_xp, 'coins', v_coins, 'moved', v_moved,
    'level', floor((v_profile.xp + v_xp) / 100) + 1);
end $$;
revoke execute on function public.close_day(text, date, jsonb) from public, anon, authenticated;
grant execute on function public.close_day(text, date, jsonb) to service_role;
