-- Small face photos for the live podium (opt-out on the student's confirm screen).
-- One 96x96 JPEG data URL per player; deleted with the game (create_game removes
-- games older than 24 hours, and the foreign keys cascade).

create table public.faces (
  player_id  uuid primary key references public.players (id) on delete cascade,
  game_code  text not null references public.games (code) on delete cascade,
  data       text not null check (char_length(data) <= 20000 and data like 'data:image/jpeg;base64,%'),
  created_at timestamptz not null default now()
);
create index faces_game on public.faces (game_code);

alter table public.faces enable row level security;
create policy "faces are readable" on public.faces for select to anon, authenticated using (true);
revoke all on public.faces from anon, authenticated;
grant select on public.faces to anon, authenticated;

-- Store (or, with null, delete) the caller's own face.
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
  if char_length(p_data) > 20000 or p_data not like 'data:image/jpeg;base64,%' then
    raise exception 'bad_face';
  end if;
  select game_code into v_game from public.players where id = p_player;
  insert into public.faces (player_id, game_code, data) values (p_player, v_game, p_data)
  on conflict (player_id) do update set data = excluded.data, created_at = now();
  return true;
end $$;

revoke execute on function public.set_face(uuid, uuid, text) from public;
grant execute on function public.set_face(uuid, uuid, text) to anon, authenticated;
