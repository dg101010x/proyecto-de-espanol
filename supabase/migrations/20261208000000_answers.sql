-- Teacher dashboard: remember every answer (which question, right or wrong, how fast) so the
-- projector can show the most-missed questions and the fastest players.
-- Rows are deleted with the game (the 24 h cleanup in create_game cascades here).

create table public.answers (
  id         bigint generated always as identity primary key,
  game_code  text not null references public.games (code) on delete cascade,
  player_id  uuid not null references public.players (id) on delete cascade,
  stop       int  not null,
  ok         boolean not null,   -- healthy choice made in time (it earned points)
  elapsed_ms int  not null,
  created_at timestamptz not null default now()
);
create index answers_game on public.answers (game_code);

-- Nobody reads the table directly; the browser only gets totals through game_stats().
alter table public.answers enable row level security;
revoke all on public.answers from anon, authenticated;

-- submit_answer, unchanged except for the insert into answers.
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

  insert into public.answers (game_code, player_id, stop, ok, elapsed_ms)
  values (p.game_code, p_player, p_stop, v_points > 0, v_elapsed);

  return json_build_object(
    'points', v_points, 'score', p.score, 'effects', p.effects,
    'half', v_half and v_points > 0, 'double', v_double and v_points > 0,
    'chest', v_chest is not null, 'finished', p.finished);
end $$;

-- Class totals for the teacher's screen: per question (answers and misses) and per player
-- (right answers and the average time of those). Only counts, no choices or text.
create or replace function public.game_stats(p_code text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'stops', coalesce((
      select json_agg(json_build_object('stop', stop, 'n', n, 'missed', missed) order by stop)
        from (select stop, count(*) as n, count(*) filter (where not ok) as missed
                from public.answers where game_code = p_code group by stop) q), '[]'::json),
    'players', coalesce((
      select json_agg(json_build_object('id', player_id, 'ok', n_ok, 'avg_ms', avg_ms))
        from (select player_id, count(*) filter (where ok) as n_ok,
                     round(avg(elapsed_ms) filter (where ok))::int as avg_ms
                from public.answers where game_code = p_code group by player_id) w), '[]'::json)
  );
$$;

revoke execute on function public.game_stats(text) from public;
grant execute on function public.game_stats(text) to anon, authenticated;
