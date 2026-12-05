-- Modo en vivo: games, players and events, written only through the RPCs below.
-- Anon (the browser) may read the public tables; every write is a security definer
-- function that checks a per-game or per-player token, so a student can't edit scores.

create table public.games (
  code        text primary key check (code ~ '^[0-9]{6}$'),
  status      text not null default 'lobby' check (status in ('lobby', 'playing', 'ended')),
  duration_s  int  not null check (duration_s between 60 and 1800),
  starts_at   timestamptz,
  ends_at     timestamptz,
  created_at  timestamptz not null default now()
);

create table public.players (
  id          uuid primary key default gen_random_uuid(),
  game_code   text not null references public.games (code) on delete cascade,
  nickname    text not null check (char_length(nickname) between 1 and 16),
  score       int  not null default 0,
  answered    int  not null default 0,
  healthy     int  not null default 0,
  finished    boolean not null default false,
  shield      boolean not null default false,
  -- pending effects: { "<kind>": <first stop index it applies to> }
  effects     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create unique index players_nick_unique on public.players (game_code, lower(nickname));
create index players_game on public.players (game_code);

create table public.events (
  id          bigint generated always as identity primary key,
  game_code   text not null references public.games (code) on delete cascade,
  kind        text not null,
  actor_id    uuid,
  target_id   uuid,
  amount      int,
  created_at  timestamptz not null default now()
);
create index events_game on public.events (game_code);

-- Private: tokens, power stops and the chest a player is about to open.
create table public.host_private (
  game_code   text primary key references public.games (code) on delete cascade,
  token       uuid not null default gen_random_uuid()
);
create table public.player_private (
  player_id     uuid primary key references public.players (id) on delete cascade,
  token         uuid not null default gen_random_uuid(),
  total         int  not null,
  power_stops   int[] not null,
  pending_chest jsonb
);

alter table public.games enable row level security;
alter table public.players enable row level security;
alter table public.events enable row level security;
alter table public.host_private enable row level security;
alter table public.player_private enable row level security;

revoke all on public.games, public.players, public.events, public.host_private, public.player_private from anon, authenticated;
grant select on public.games, public.players, public.events to anon, authenticated;

create policy "read games" on public.games for select to anon, authenticated using (true);
create policy "read players" on public.players for select to anon, authenticated using (true);
create policy "read events" on public.events for select to anon, authenticated using (true);
-- host_private and player_private: no policies, so no access outside the functions.

alter publication supabase_realtime add table public.games, public.players, public.events;

-- ───────────── helpers ─────────────

create or replace function public.server_now() returns timestamptz
language sql stable set search_path = '' as $$ select now() $$;

-- One chest card, weighted ~60% sabotage / 40% bonus.
create or replace function public._pick_card() returns text
language plpgsql volatile set search_path = '' as $$
declare r int := floor(random() * 100)::int;
begin
  return case
    when r < 14 then 'steal'
    when r < 22 then 'swap'
    when r < 34 then 'sleepy'
    when r < 46 then 'half'
    when r < 60 then 'fast'
    when r < 76 then 'bonus500'
    when r < 88 then 'double'
    else 'shield'
  end;
end $$;

-- ───────────── host ─────────────

create or replace function public.create_game(p_duration_s int) returns json
language plpgsql security definer set search_path = '' as $$
declare v_code text; v_token uuid;
begin
  delete from public.games where created_at < now() - interval '24 hours';
  loop
    v_code := (100000 + floor(random() * 900000))::int::text;
    exit when not exists (select 1 from public.games where code = v_code);
  end loop;
  insert into public.games (code, duration_s) values (v_code, greatest(60, least(1800, p_duration_s)));
  insert into public.host_private (game_code) values (v_code) returning token into v_token;
  return json_build_object('code', v_code, 'token', v_token, 'now', now());
end $$;

create or replace function public._check_host(p_code text, p_token uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.host_private where game_code = p_code and token = p_token) then
    raise exception 'not_host';
  end if;
end $$;

create or replace function public.set_duration(p_code text, p_token uuid, p_duration_s int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._check_host(p_code, p_token);
  update public.games set duration_s = greatest(60, least(1800, p_duration_s))
   where code = p_code and status = 'lobby';
end $$;

create or replace function public.start_game(p_code text, p_token uuid) returns json
language plpgsql security definer set search_path = '' as $$
declare g public.games;
begin
  perform public._check_host(p_code, p_token);
  update public.games
     set status = 'playing', starts_at = now(), ends_at = now() + make_interval(secs => duration_s)
   where code = p_code and status = 'lobby'
  returning * into g;
  if g is null then select * into g from public.games where code = p_code; end if;
  return json_build_object('ends_at', g.ends_at, 'now', now());
end $$;

create or replace function public.end_game(p_code text, p_token uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._check_host(p_code, p_token);
  update public.games set status = 'ended', ends_at = least(coalesce(ends_at, now()), now())
   where code = p_code and status <> 'ended';
end $$;

-- ───────────── players ─────────────

create or replace function public.join_game(p_code text, p_nickname text, p_total int default 15) returns json
language plpgsql security definer set search_path = '' as $$
declare
  g public.games;
  v_nick text := btrim(regexp_replace(coalesce(p_nickname, ''), '\s+', ' ', 'g'));
  v_total int := greatest(3, least(50, p_total));
  v_id uuid; v_token uuid;
begin
  select * into g from public.games where code = p_code;
  if g is null then raise exception 'no_game'; end if;
  if g.status = 'ended' or (g.ends_at is not null and now() > g.ends_at) then raise exception 'game_over'; end if;
  if char_length(v_nick) < 1 or char_length(v_nick) > 16 then raise exception 'bad_nickname'; end if;
  begin
    insert into public.players (game_code, nickname) values (p_code, v_nick) returning id into v_id;
  exception when unique_violation then
    raise exception 'nick_taken';
  end;
  insert into public.player_private (player_id, total, power_stops)
  values (v_id, v_total,
          array(select s from generate_series(1, v_total - 1) s order by random() limit 3))
  returning token into v_token;
  return json_build_object('id', v_id, 'token', v_token, 'nickname', v_nick, 'now', now());
end $$;

create or replace function public.submit_answer(
  p_player uuid, p_token uuid, p_stop int, p_healthy boolean, p_elapsed_ms int
) returns json
language plpgsql security definer set search_path = '' as $$
declare
  p public.players; pp public.player_private; g public.games;
  v_fast boolean; v_half boolean; v_double boolean;
  v_limit int; v_elapsed int; v_points int := 0;
  v_effects jsonb; v_chest jsonb := null;
begin
  select * into p from public.players where id = p_player for update;
  select * into pp from public.player_private where player_id = p_player;
  if p is null or pp.token is distinct from p_token then raise exception 'not_player'; end if;
  select * into g from public.games where code = p.game_code;
  if g.status <> 'playing' or now() > g.ends_at + interval '2 seconds' then
    if g.status = 'playing' then update public.games set status = 'ended' where code = g.code; end if;
    raise exception 'game_over';
  end if;
  if p.finished or p_stop <> p.answered then raise exception 'out_of_order'; end if;

  v_effects := p.effects;
  v_fast   := coalesce((v_effects ->> 'fast')::int <= p_stop, false);
  v_half   := coalesce((v_effects ->> 'half')::int <= p_stop, false);
  v_double := coalesce((v_effects ->> 'double')::int <= p_stop, false);
  v_limit := case when v_fast then 10000 else 20000 end;
  v_elapsed := greatest(0, least(coalesce(p_elapsed_ms, v_limit), v_limit));

  if p_healthy and v_elapsed < v_limit then
    v_points := round(1000 * (1 - v_elapsed::numeric / v_limit / 2));
    if v_half then v_points := v_points / 2; v_effects := v_effects - 'half'; end if;
    if v_double then v_points := v_points * 2; v_effects := v_effects - 'double'; end if;
  end if;
  if v_fast then v_effects := v_effects - 'fast'; end if;
  if coalesce((v_effects ->> 'sleepy')::int <= p_stop, false) then v_effects := v_effects - 'sleepy'; end if;

  if v_points > 0 and p_stop = any (pp.power_stops) then
    v_chest := json_build_array(public._pick_card(), public._pick_card(), public._pick_card())::jsonb;
  end if;
  update public.player_private set pending_chest = v_chest where player_id = p_player;

  update public.players
     set score = score + v_points,
         answered = answered + 1,
         healthy = healthy + (case when v_points > 0 then 1 else 0 end),
         finished = (answered + 1 >= pp.total),
         effects = v_effects
   where id = p_player
  returning * into p;

  return json_build_object(
    'points', v_points, 'score', p.score, 'effects', p.effects,
    'half', v_half and v_points > 0, 'double', v_double and v_points > 0,
    'chest', v_chest is not null, 'finished', p.finished);
end $$;

create or replace function public.open_chest(p_player uuid, p_token uuid, p_card int) returns json
language plpgsql security definer set search_path = '' as $$
declare
  me public.players; pp public.player_private; t public.players;
  v_cards jsonb; v_card text; v_target uuid; v_amount int := 0; v_blocked boolean := false;
  v_tmp int;
begin
  select * into pp from public.player_private where player_id = p_player;
  if pp is null or pp.token <> p_token then raise exception 'not_player'; end if;
  if pp.pending_chest is null then raise exception 'no_chest'; end if;
  v_cards := pp.pending_chest;
  v_card := v_cards ->> greatest(0, least(2, p_card));
  update public.player_private set pending_chest = null where player_id = p_player;
  select * into me from public.players where id = p_player;

  if v_card in ('steal', 'swap') then
    select id into v_target from public.players
     where game_code = me.game_code and id <> me.id order by random() limit 1;
  elsif v_card in ('sleepy', 'half', 'fast') then
    select id into v_target from public.players
     where game_code = me.game_code and id <> me.id and not finished order by random() limit 1;
  end if;
  if v_card in ('steal', 'swap', 'sleepy', 'half', 'fast') and v_target is null then
    v_card := 'bonus300';
  end if;

  -- Lock both rows in a fixed order so two simultaneous steals can't deadlock.
  perform 1 from public.players where id in (p_player, v_target) order by id for update;
  select * into me from public.players where id = p_player;
  if v_target is not null then select * into t from public.players where id = v_target; end if;

  if v_target is not null and t.shield then
    update public.players set shield = false where id = v_target;
    v_blocked := true;
  elsif v_card = 'steal' then
    v_amount := floor(t.score * 0.2);
    update public.players set score = score - v_amount where id = v_target;
    update public.players set score = score + v_amount where id = p_player;
  elsif v_card = 'swap' then
    v_tmp := me.score;
    update public.players set score = t.score where id = p_player;
    update public.players set score = v_tmp where id = v_target;
    v_amount := t.score - me.score;
  elsif v_card in ('sleepy', 'half', 'fast') then
    update public.players set effects = effects || jsonb_build_object(v_card, t.answered + 1) where id = v_target;
  elsif v_card = 'bonus500' then
    v_amount := 500; update public.players set score = score + 500 where id = p_player;
  elsif v_card = 'bonus300' then
    v_amount := 300; update public.players set score = score + 300 where id = p_player;
  elsif v_card = 'double' then
    update public.players set effects = effects || jsonb_build_object('double', me.answered) where id = p_player;
  elsif v_card = 'shield' then
    update public.players set shield = true where id = p_player;
  end if;

  insert into public.events (game_code, kind, actor_id, target_id, amount)
  values (me.game_code, case when v_blocked then 'blocked' else v_card end, p_player, v_target, v_amount);

  select * into me from public.players where id = p_player;
  return json_build_object(
    'card', v_card, 'cards', v_cards, 'blocked', v_blocked, 'amount', v_amount,
    'target', case when v_target is null then null else t.nickname end,
    'score', me.score);
end $$;

-- Only the RPCs are callable from the browser.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.server_now(),
  public.create_game(int),
  public.set_duration(text, uuid, int),
  public.start_game(text, uuid),
  public.end_game(text, uuid),
  public.join_game(text, text, int),
  public.submit_answer(uuid, uuid, int, boolean, int),
  public.open_chest(uuid, uuid, int)
to anon, authenticated;
