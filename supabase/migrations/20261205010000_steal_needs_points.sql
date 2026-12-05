-- ¡Robar! only targets a player who has points (no more "robaste 0 puntos").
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

  if v_card = 'steal' then
    select id into v_target from public.players
     where game_code = me.game_code and id <> me.id and score > 0 order by random() limit 1;
  elsif v_card = 'swap' then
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