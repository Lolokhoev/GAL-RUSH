-- GAL RUSH 3.3.0 social accounts, friends, private room matchmaking and reactions.
-- Writes are exposed only through authenticated RPCs. The client never gets direct table write access.
alter table public.player_profiles add column if not exists username text;
update public.player_profiles
set username = 'player_' || lower(substr(replace(user_id::text,'-',''),1,8))
where username is null or btrim(username) = '';
alter table public.player_profiles alter column username set not null;
create unique index if not exists player_profiles_username_lower_uidx on public.player_profiles (lower(username));
do $$
begin
  if not exists (select 1 from pg_constraint where conname='player_profiles_username_format') then
    alter table public.player_profiles add constraint player_profiles_username_format
      check (username ~ '^[a-z0-9_]{3,16}$');
  end if;
end $$;

create table if not exists public.player_social_friendships (
  requester_id uuid not null references auth.users(id) on delete cascade,
  addressee_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (requester_id,addressee_id),
  check (requester_id <> addressee_id)
);
alter table public.player_social_friendships enable row level security;
revoke all on public.player_social_friendships from public,anon,authenticated;

create table if not exists public.online_room_reactions (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.online_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  emoji text not null check (emoji in ('😂','🥲','🤝','👍','🔥','🤭','🫣','💔','🫂','⏳','🤔','🤫','😡')),
  created_at timestamptz not null default now()
);
create index if not exists online_room_reactions_room_created_idx on public.online_room_reactions(room_id,created_at desc);
alter table public.online_room_reactions enable row level security;
create policy "Online room participants can read reactions"
  on public.online_room_reactions for select to authenticated
  using (exists(select 1 from public.online_rooms r where r.id=room_id and (r.host_user_id=(select auth.uid()) or r.guest_user_id=(select auth.uid()))));
revoke all on public.online_room_reactions from public,anon,authenticated;
grant select on public.online_room_reactions to authenticated;

create or replace function private.ensure_social_profile(p_username text default null)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_uid uuid := auth.uid(); v_username text; v_row public.player_profiles%rowtype;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  if p_username is not null then
    v_username := lower(trim(p_username));
    if v_username !~ '^[a-z0-9_]{3,16}$' then raise exception 'Username: 3–16 латинских букв, цифр или _'; end if;
  else
    v_username := 'player_' || lower(substr(replace(v_uid::text,'-',''),1,8));
  end if;
  insert into public.player_profiles(user_id,username,nickname,avatar)
  values(v_uid,v_username,'Игрок','♟')
  on conflict(user_id) do update
    set username=case when p_username is null then public.player_profiles.username else excluded.username end,
        updated_at=now();
  select * into v_row from public.player_profiles where user_id=v_uid;
  return jsonb_build_object('user_id',v_row.user_id,'username',v_row.username,'nickname',v_row.nickname,
    'avatar',v_row.avatar,'xp',v_row.xp,'rating',v_row.rating,'matches',v_row.matches,'wins',v_row.wins,'losses',v_row.losses);
end $$;

create or replace function private.list_social_friends()
returns table(user_id uuid,username text,nickname text,avatar text,rating integer,relationship text,direction text)
language sql security definer set search_path=''
as $$
  select p.user_id,p.username,p.nickname,p.avatar,p.rating,f.status,
    case when f.status='accepted' then 'friend' when f.addressee_id=auth.uid() then 'incoming' else 'outgoing' end
  from public.player_social_friendships f
  join public.player_profiles p on p.user_id=case when f.requester_id=auth.uid() then f.addressee_id else f.requester_id end
  where f.requester_id=auth.uid() or f.addressee_id=auth.uid()
  order by case when f.status='accepted' then 0 when f.addressee_id=auth.uid() then 1 else 2 end,p.username;
$$;

create or replace function private.send_friend_request(p_username text)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_uid uuid:=auth.uid(); v_target uuid; v_status text;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  select user_id into v_target from public.player_profiles where lower(username)=lower(trim(p_username));
  if v_target is null then raise exception 'Игрок с таким username не найден'; end if;
  if v_target=v_uid then raise exception 'Нельзя добавить самого себя'; end if;
  select status into v_status from public.player_social_friendships
    where requester_id=v_target and addressee_id=v_uid for update;
  if v_status='pending' then
    update public.player_social_friendships set status='accepted',updated_at=now()
      where requester_id=v_target and addressee_id=v_uid;
    return true;
  end if;
  if exists(select 1 from public.player_social_friendships where
       ((requester_id=v_uid and addressee_id=v_target) or (requester_id=v_target and addressee_id=v_uid))
       and status='accepted') then return true; end if;
  insert into public.player_social_friendships(requester_id,addressee_id,status)
    values(v_uid,v_target,'pending') on conflict(requester_id,addressee_id) do nothing;
  return true;
end $$;

create or replace function private.answer_friend_request(p_requester_username text,p_accept boolean)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_uid uuid:=auth.uid(); v_requester uuid;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  select user_id into v_requester from public.player_profiles where lower(username)=lower(trim(p_requester_username));
  if v_requester is null then raise exception 'Игрок не найден'; end if;
  if p_accept then
    update public.player_social_friendships set status='accepted',updated_at=now()
      where requester_id=v_requester and addressee_id=v_uid and status='pending';
  else
    delete from public.player_social_friendships where requester_id=v_requester and addressee_id=v_uid and status='pending';
  end if;
  if not found then raise exception 'Входящая заявка не найдена'; end if;
  return true;
end $$;

create or replace function private.remove_social_friend(p_username text)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_uid uuid:=auth.uid(); v_target uuid;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  select user_id into v_target from public.player_profiles where lower(username)=lower(trim(p_username));
  if v_target is null then raise exception 'Игрок не найден'; end if;
  delete from public.player_social_friendships where
    (requester_id=v_uid and addressee_id=v_target) or (requester_id=v_target and addressee_id=v_uid);
  return true;
end $$;

create or replace function private.create_online_room(p_invited_username text default null)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_uid uuid:=auth.uid(); v_guest uuid; v_code text; v_room public.online_rooms%rowtype;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  if p_invited_username is not null and btrim(p_invited_username)<>'' then
    select user_id into v_guest from public.player_profiles where lower(username)=lower(trim(p_invited_username));
    if v_guest is null then raise exception 'Игрок не найден'; end if;
    if not exists(select 1 from public.player_social_friendships where status='accepted'
       and ((requester_id=v_uid and addressee_id=v_guest) or (requester_id=v_guest and addressee_id=v_uid))) then
      raise exception 'Сначала добавь игрока в друзья';
    end if;
  end if;
  for i in 1..5 loop
    v_code:=upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
    begin
      insert into public.online_rooms(invite_code,host_user_id,guest_user_id,status,game_state,turn_user_id,expires_at)
      values(v_code,v_uid,v_guest,'waiting','{"actions":[]}'::jsonb,null,now()+interval '2 hours')
      returning * into v_room;
      exit;
    exception when unique_violation then
      if i=5 then raise exception 'Не удалось создать код комнаты. Повтори попытку'; end if;
    end;
  end loop;
  return jsonb_build_object('id',v_room.id,'room_id',v_room.id,'invite_code',v_room.invite_code,
    'host_user_id',v_room.host_user_id,'guest_user_id',v_room.guest_user_id,'status',v_room.status,
    'game_state',v_room.game_state,'turn_user_id',v_room.turn_user_id,'version',v_room.version);
end $$;

create or replace function private.join_online_room(p_code text)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_uid uuid:=auth.uid(); v_room public.online_rooms%rowtype;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  select * into v_room from public.online_rooms where invite_code=upper(trim(p_code)) for update;
  if not found then raise exception 'Комната с таким кодом не найдена'; end if;
  if v_room.expires_at<now() or v_room.status<>'waiting' then raise exception 'Комната уже закрыта или заполнена'; end if;
  if v_room.host_user_id=v_uid then raise exception 'Нельзя войти в собственную комнату как соперник'; end if;
  if v_room.guest_user_id is not null and v_room.guest_user_id<>v_uid then raise exception 'Это персональное приглашение другому игроку'; end if;
  update public.online_rooms set guest_user_id=v_uid,status='playing',turn_user_id=host_user_id,version=version+1,updated_at=now()
    where id=v_room.id returning * into v_room;
  return to_jsonb(v_room);
end $$;

create or replace function private.list_my_room_invites()
returns table(id uuid,invite_code text,host_user_id uuid,created_at timestamptz)
language sql security definer set search_path=''
as $$
  select r.id,r.invite_code,r.host_user_id,r.created_at
  from public.online_rooms r where r.guest_user_id=auth.uid() and r.status='waiting' and r.expires_at>now()
  order by r.created_at desc limit 20;
$$;

create or replace function private.submit_online_action(p_room_id uuid,p_expected_version bigint,p_action jsonb)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_uid uuid:=auth.uid(); v_room public.online_rooms%rowtype; v_opponent uuid; v_action jsonb; v_actions jsonb; v_type text; v_x integer; v_y integer;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  select * into v_room from public.online_rooms where id=p_room_id for update;
  if not found or v_room.status<>'playing' then raise exception 'Партия не активна'; end if;
  if v_uid not in (v_room.host_user_id,v_room.guest_user_id) then raise exception 'Нет доступа к комнате'; end if;
  if v_room.turn_user_id<>v_uid then raise exception 'Сейчас ход соперника'; end if;
  if v_room.version<>p_expected_version then raise exception 'Состояние комнаты обновилось. Переподключись и повтори ход'; end if;
  v_type:=p_action->>'type';
  if v_type='move' then
    v_x:=nullif(p_action->'to'->>'x','')::integer;v_y:=nullif(p_action->'to'->>'y','')::integer;
    if v_x is null or v_y is null or v_x<0 or v_x>8 or v_y<0 or v_y>11 then raise exception 'Некорректная клетка хода'; end if;
  elsif v_type='wall' then
    v_x:=nullif(p_action->'center'->>'x','')::integer;v_y:=nullif(p_action->'center'->>'y','')::integer;
    if v_x is null or v_y is null or v_x<0 or v_x>8 or v_y<0 or v_y>11
      or coalesce(p_action->>'orientation','') not in ('h','v','horizontal','vertical') then raise exception 'Некорректный барьер'; end if;
  else raise exception 'Неизвестный тип хода'; end if;
  v_action:=jsonb_build_object('id',gen_random_uuid(),'player_id',v_uid,'type',v_type,
    'to',p_action->'to','center',p_action->'center','orientation',p_action->>'orientation','created_at',now());
  v_actions:=coalesce(v_room.game_state->'actions','[]'::jsonb)||jsonb_build_array(v_action);
  v_opponent:=case when v_uid=v_room.host_user_id then v_room.guest_user_id else v_room.host_user_id end;
  update public.online_rooms set game_state=jsonb_set(coalesce(game_state,'{}'::jsonb),'{actions}',v_actions,true),
    turn_user_id=v_opponent,version=version+1,updated_at=now()
    where id=p_room_id returning * into v_room;
  return jsonb_build_object('id',v_room.id,'version',v_room.version,'turn_user_id',v_room.turn_user_id,'game_state',v_room.game_state);
end $$;

create or replace function private.finish_online_room(p_room_id uuid,p_winner_user_id uuid)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_uid uuid:=auth.uid(); v_room public.online_rooms%rowtype;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  select * into v_room from public.online_rooms where id=p_room_id for update;
  if not found or v_room.status<>'playing' then raise exception 'Партия не активна'; end if;
  if v_uid is null or p_winner_user_id is null
     or (v_uid <> v_room.host_user_id and (v_room.guest_user_id is null or v_uid <> v_room.guest_user_id))
     or p_winner_user_id <> v_uid then
    raise exception 'Недопустимый результат партии';
  end if;
  update public.online_rooms set status='completed',winner_user_id=p_winner_user_id,version=version+1,updated_at=now()
    where id=p_room_id returning * into v_room;
  return to_jsonb(v_room);
end $$;

create or replace function private.leave_online_room(p_room_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_uid uuid:=auth.uid();
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  update public.online_rooms set status='expired',version=version+1,updated_at=now()
    where id=p_room_id and (host_user_id=v_uid or guest_user_id=v_uid) and status in ('waiting','playing');
  return found;
end $$;

create or replace function private.send_online_reaction(p_room_id uuid,p_emoji text)
returns bigint language plpgsql security definer set search_path=''
as $$
declare v_uid uuid:=auth.uid();v_id bigint;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  if p_emoji not in ('😂','🥲','🤝','👍','🔥','🤭','🫣','💔','🫂','⏳','🤔','🤫','😡') then raise exception 'Недопустимая реакция'; end if;
  if not exists(select 1 from public.online_rooms where id=p_room_id and status='playing' and (host_user_id=v_uid or guest_user_id=v_uid)) then raise exception 'Нет доступа к комнате'; end if;
  insert into public.online_room_reactions(room_id,user_id,emoji) values(p_room_id,v_uid,p_emoji) returning id into v_id;
  return v_id;
end $$;

grant usage on schema private to authenticated;
grant execute on function private.ensure_social_profile(text),private.list_social_friends(),private.send_friend_request(text),
 private.answer_friend_request(text,boolean),private.remove_social_friend(text),private.create_online_room(text),
 private.join_online_room(text),private.list_my_room_invites(),private.submit_online_action(uuid,bigint,jsonb),
 private.finish_online_room(uuid,uuid),private.leave_online_room(uuid),private.send_online_reaction(uuid,text) to authenticated;

create or replace function public.ensure_social_profile(p_username text default null)
returns jsonb language sql security invoker set search_path='' as $$ select private.ensure_social_profile(p_username); $$;
create or replace function public.list_social_friends()
returns table(user_id uuid,username text,nickname text,avatar text,rating integer,relationship text,direction text)
language sql security invoker set search_path='' as $$ select * from private.list_social_friends(); $$;
create or replace function public.send_friend_request(p_username text)
returns boolean language sql security invoker set search_path='' as $$ select private.send_friend_request(p_username); $$;
create or replace function public.answer_friend_request(p_requester_username text,p_accept boolean)
returns boolean language sql security invoker set search_path='' as $$ select private.answer_friend_request(p_requester_username,p_accept); $$;
create or replace function public.remove_social_friend(p_username text)
returns boolean language sql security invoker set search_path='' as $$ select private.remove_social_friend(p_username); $$;
create or replace function public.create_online_room(p_invited_username text default null)
returns jsonb language sql security invoker set search_path='' as $$ select private.create_online_room(p_invited_username); $$;
create or replace function public.join_online_room(p_code text)
returns jsonb language sql security invoker set search_path='' as $$ select private.join_online_room(p_code); $$;
create or replace function public.list_my_room_invites()
returns table(id uuid,invite_code text,host_user_id uuid,created_at timestamptz)
language sql security invoker set search_path='' as $$ select * from private.list_my_room_invites(); $$;
create or replace function public.submit_online_action(p_room_id uuid,p_expected_version bigint,p_action jsonb)
returns jsonb language sql security invoker set search_path='' as $$ select private.submit_online_action(p_room_id,p_expected_version,p_action); $$;
create or replace function public.finish_online_room(p_room_id uuid,p_winner_user_id uuid)
returns jsonb language sql security invoker set search_path='' as $$ select private.finish_online_room(p_room_id,p_winner_user_id); $$;
create or replace function public.leave_online_room(p_room_id uuid)
returns boolean language sql security invoker set search_path='' as $$ select private.leave_online_room(p_room_id); $$;
create or replace function public.send_online_reaction(p_room_id uuid,p_emoji text)
returns bigint language sql security invoker set search_path='' as $$ select private.send_online_reaction(p_room_id,p_emoji); $$;

revoke execute on function public.ensure_social_profile(text),public.list_social_friends(),public.send_friend_request(text),
 public.answer_friend_request(text,boolean),public.remove_social_friend(text),public.create_online_room(text),
 public.join_online_room(text),public.list_my_room_invites(),public.submit_online_action(uuid,bigint,jsonb),
 public.finish_online_room(uuid,uuid),public.leave_online_room(uuid),public.send_online_reaction(uuid,text) from public,anon;
grant execute on function public.ensure_social_profile(text),public.list_social_friends(),public.send_friend_request(text),
 public.answer_friend_request(text,boolean),public.remove_social_friend(text),public.create_online_room(text),
 public.join_online_room(text),public.list_my_room_invites(),public.submit_online_action(uuid,bigint,jsonb),
 public.finish_online_room(uuid,uuid),public.leave_online_room(uuid),public.send_online_reaction(uuid,text) to authenticated;

do $$
begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='online_rooms') then
    alter publication supabase_realtime add table public.online_rooms;
  end if;
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='online_room_reactions') then
    alter publication supabase_realtime add table public.online_room_reactions;
  end if;
end $$;
