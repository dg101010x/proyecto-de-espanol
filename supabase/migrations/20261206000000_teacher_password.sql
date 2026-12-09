-- Only the teacher can start a live game: create_game now needs the teacher password.
-- The password is stored only as a bcrypt hash in teacher_settings (one row).
-- It is NOT set by this migration. Set or reset it from the Supabase SQL editor:
--   insert into public.teacher_settings (id, password_hash)
--   values (1, extensions.crypt('your-password', extensions.gen_salt('bf')))
--   on conflict (id) do update set password_hash = excluded.password_hash, updated_at = now();

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.teacher_settings (
  id            int primary key check (id = 1),
  password_hash text not null,
  updated_at    timestamptz not null default now()
);
alter table public.teacher_settings enable row level security;
revoke all on public.teacher_settings from anon, authenticated;

-- true when p_password matches; a wrong guess waits 1 s to slow down guessing.
create or replace function public._teacher_ok(p_password text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_hash text;
begin
  select password_hash into v_hash from public.teacher_settings where id = 1;
  if v_hash is not null and p_password is not null
     and extensions.crypt(p_password, v_hash) = v_hash then
    return true;
  end if;
  perform pg_sleep(1);
  return false;
end $$;

create or replace function public.check_teacher(p_password text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  return public._teacher_ok(p_password);
end $$;

create or replace function public.set_teacher_password(p_old text, p_new text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public._teacher_ok(p_old) then raise exception 'bad_password'; end if;
  if p_new is null or length(p_new) < 6 then raise exception 'weak_password'; end if;
  update public.teacher_settings
     set password_hash = extensions.crypt(p_new, extensions.gen_salt('bf')), updated_at = now()
   where id = 1;
  return true;
end $$;

drop function if exists public.create_game(int);
create or replace function public.create_game(p_duration_s int, p_password text) returns json
language plpgsql security definer set search_path = '' as $$
declare v_code text; v_token uuid;
begin
  if not public._teacher_ok(p_password) then raise exception 'bad_password'; end if;
  delete from public.games where created_at < now() - interval '24 hours';
  loop
    v_code := (100000 + floor(random() * 900000))::int::text;
    exit when not exists (select 1 from public.games where code = v_code);
  end loop;
  insert into public.games (code, duration_s) values (v_code, greatest(60, least(1800, p_duration_s)));
  insert into public.host_private (game_code) values (v_code) returning token into v_token;
  return json_build_object('code', v_code, 'token', v_token, 'now', now());
end $$;

revoke execute on function public._teacher_ok(text) from public, anon, authenticated;
revoke execute on function public.create_game(int, text) from public;
revoke execute on function public.check_teacher(text) from public;
revoke execute on function public.set_teacher_password(text, text) from public;
grant execute on function
  public.create_game(int, text),
  public.check_teacher(text),
  public.set_teacher_password(text, text)
to anon, authenticated;
