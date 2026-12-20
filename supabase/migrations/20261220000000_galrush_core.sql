-- GAL RUSH account and wallet foundation.
-- Browser localStorage is a prototype. Real balances must be server-owned.
create extension if not exists pgcrypto;
create schema if not exists private;

create table if not exists public.player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null default 'Игрок' check (char_length(nickname) between 1 and 16),
  avatar text not null default '♟',
  xp bigint not null default 0 check (xp >= 0),
  rating integer not null default 500 check (rating between 100 and 4000),
  matches integer not null default 0 check (matches >= 0),
  wins integer not null default 0 check (wins >= 0),
  losses integer not null default 0 check (losses >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists private.wallet_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance bigint not null default 0 check (balance >= 0),
  total_earned bigint not null default 0 check (total_earned >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists private.wallet_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null check (amount <> 0),
  reason text not null check (reason in ('daily_bonus','match_reward','quest_reward','achievement_reward','rewarded_ad','cosmetic_purchase','welcome_bonus')),
  external_id text,
  created_at timestamptz not null default now(),
  unique (user_id, external_id)
);

create table if not exists public.match_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('bot','online')),
  result text not null check (result in ('win','loss')),
  opponent_rating integer,
  rating_delta integer not null default 0,
  moves integer not null default 0 check (moves >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, id)
);

create table if not exists public.player_leaderboard (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null,
  avatar text not null default '♟',
  rating integer not null default 500 check (rating between 100 and 4000),
  matches integer not null default 0 check (matches >= 0),
  wins integer not null default 0 check (wins >= 0),
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.player_achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id text not null,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create table if not exists public.player_quests (
  user_id uuid not null references auth.users(id) on delete cascade,
  period text not null check (period in ('daily','weekly')),
  period_key text not null,
  quest_id text not null,
  progress integer not null default 0 check (progress >= 0),
  claimed_at timestamptz,
  primary key (user_id, period, period_key, quest_id)
);

alter table public.player_profiles enable row level security;
alter table public.match_results enable row level security;
alter table public.player_achievements enable row level security;
alter table public.player_quests enable row level security;
alter table public.player_leaderboard enable row level security;
alter table private.wallet_accounts enable row level security;
alter table private.wallet_ledger enable row level security;

create policy "Players can read their own profile" on public.player_profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy "Players can create their own profile" on public.player_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Players can update their visible profile fields" on public.player_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Players can read their own match history" on public.match_results for select to authenticated using ((select auth.uid()) = user_id);
create policy "Players can read their own achievements" on public.player_achievements for select to authenticated using ((select auth.uid()) = user_id);
create policy "Players can read their own quests" on public.player_quests for select to authenticated using ((select auth.uid()) = user_id);
create policy "Anyone can read the public leaderboard" on public.player_leaderboard for select to anon, authenticated using (is_public = true);

revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;
revoke all on all tables in schema private from public, anon, authenticated;
grant all on all tables in schema private to service_role;
revoke insert, update, delete on public.match_results from anon, authenticated;
revoke insert, update, delete on public.player_achievements from anon, authenticated;
revoke insert, update, delete on public.player_quests from anon, authenticated;
revoke all on public.player_profiles, public.match_results, public.player_achievements, public.player_quests, public.player_leaderboard from anon, authenticated;
grant select, insert (user_id, nickname, avatar) on public.player_profiles to authenticated;
grant update (nickname, avatar) on public.player_profiles to authenticated;
grant select on public.player_profiles, public.match_results, public.player_achievements, public.player_quests to authenticated;
grant select on public.player_leaderboard to anon, authenticated;
grant select, insert, update, delete on public.player_profiles, public.match_results, public.player_achievements, public.player_quests, public.player_leaderboard to service_role;

create or replace function private.apply_wallet_event(p_user_id uuid, p_amount integer, p_reason text, p_external_id text)
returns table(applied boolean, new_balance bigint)
language plpgsql security invoker set search_path = ''
as $function$
declare v_balance bigint;
begin
  if p_user_id is null or p_amount = 0 or p_external_id is null or length(p_external_id) < 6 then raise exception 'Invalid wallet event'; end if;
  if p_reason not in ('daily_bonus','match_reward','quest_reward','achievement_reward','rewarded_ad','cosmetic_purchase','welcome_bonus') then raise exception 'Unsupported wallet event reason'; end if;
  if (p_reason = 'cosmetic_purchase' and p_amount >= 0) or (p_reason <> 'cosmetic_purchase' and p_amount <= 0) then raise exception 'Wallet event direction does not match reason'; end if;
  insert into private.wallet_accounts(user_id) values (p_user_id) on conflict (user_id) do nothing;
  insert into private.wallet_ledger(user_id, amount, reason, external_id) values (p_user_id, p_amount, p_reason, p_external_id) on conflict (user_id, external_id) do nothing;
  if not found then return query select false, wa.balance from private.wallet_accounts wa where wa.user_id = p_user_id; return; end if;
  update private.wallet_accounts wa set balance = wa.balance + p_amount, total_earned = wa.total_earned + greatest(p_amount, 0), updated_at = now()
   where wa.user_id = p_user_id and wa.balance + p_amount >= 0 returning wa.balance into v_balance;
  if not found then raise exception 'Insufficient balance or wallet missing'; end if;
  return query select true, v_balance;
end;
$function$;
revoke all on function private.apply_wallet_event(uuid, integer, text, text) from public, anon, authenticated;
grant execute on function private.apply_wallet_event(uuid, integer, text, text) to service_role;
-- A trusted Edge Function must verify every AdMob SSV callback before applying a rewarded_ad entry.
-- Never trust a client-supplied amount, result, rating delta or ad-earned flag.
