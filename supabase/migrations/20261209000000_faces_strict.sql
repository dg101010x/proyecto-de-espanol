-- Face photos are shown on the teacher's screen, so only accept plain base64 JPEG data URLs
-- (no quotes, angle brackets or spaces that could break out of an HTML attribute).

alter table public.faces drop constraint if exists faces_data_check;
alter table public.faces add constraint faces_data_safe
  check (char_length(data) <= 20000 and data ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$');

create or replace function public.set_face(p_player uuid, p_token uuid, p_data text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare pp public.player_private; v_game text;
begin
  select * into pp from public.player_private where player_id = p_player;
  if pp is null or pp.token <> p_token then raise exception 'not_player'; end if;
  if p_data is null then
    delete from public.faces where player_id = p_player;
    return true;
  end if;
  if char_length(p_data) > 20000 or p_data !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' then
    raise exception 'bad_face';
  end if;
  select game_code into v_game from public.players where id = p_player;
  insert into public.faces (player_id, game_code, data) values (p_player, v_game, p_data)
  on conflict (player_id) do update set data = excluded.data, created_at = now();
  return true;
end $$;
