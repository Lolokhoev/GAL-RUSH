-- GAL RUSH 3.2.0 competitive foundation and verified purchase entitlements.
-- Client-side progression stays device-local; only verified server writes become cloud entitlements.

create table if not exists public.player_entitlements (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_key text not null check (product_key in ('no_ads','season_pass')),
  status text not null default 'active' check (status in ('active','revoked')),
  provider text not null check (provider in ('stripe','google_play')),
  provider_purchase_id text not null,
  granted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_key),
  unique (provider, provider_purchase_id)
);

create table if not exists private.stripe_webhook_events (
  event_id text primary key,
  event_type text not null,
  processed_at timestamptz not null default now()
);

create table if not exists private.stripe_purchase_records (
  checkout_session_id text primary key,
  payment_intent_id text unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  product_key text not null check (product_key in ('no_ads','season_pass')),
  status text not null default 'paid' check (status in ('paid','refunded','disputed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_match_replays (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('bot','local','online')),
  difficulty text,
  result text not null check (result in ('win','loss','draw')),
  moves integer not null default 0 check (moves >= 0),
  actions jsonb not null default '[]'::jsonb,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.player_daily_challenge_completions (
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_date date not null,
  challenge_id text not null,
  completed_at timestamptz not null default now(),
  score integer not null default 0 check (score >= 0),
  primary key (user_id, challenge_date, challenge_id)
);

create table if not exists public.online_rooms (
  id uuid primary key default gen_random_uuid(),
  invite_code text not null unique,
  host_user_id uuid not null references auth.users(id) on delete cascade,
  guest_user_id uuid references auth.users(id) on delete set null,
  status text not null default 'waiting' check (status in ('waiting','playing','completed','expired')),
  game_state jsonb not null default '{}'::jsonb,
  turn_user_id uuid references auth.users(id) on delete set null,
  winner_user_id uuid references auth.users(id) on delete set null,
  version bigint not null default 0 check (version >= 0),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (guest_user_id is null or guest_user_id <> host_user_id)
);

create table if not exists public.tournament_events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled','live','completed','cancelled')),
  rules jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.tournament_entries (
  tournament_id uuid not null references public.tournament_events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  registered_at timestamptz not null default now(),
  final_score integer not null default 0 check (final_score >= 0),
  placement integer check (placement is null or placement > 0),
  primary key (tournament_id, user_id)
);

alter table public.player_entitlements enable row level security;
alter table public.player_match_replays enable row level security;
alter table public.player_daily_challenge_completions enable row level security;
alter table public.online_rooms enable row level security;
alter table public.tournament_events enable row level security;
alter table public.tournament_entries enable row level security;

create policy "Players can read their own entitlements"
  on public.player_entitlements for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Players can read their own match replays"
  on public.player_match_replays for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Players can read their own daily challenge completions"
  on public.player_daily_challenge_completions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Room participants can read their room"
  on public.online_rooms for select to authenticated
  using ((select auth.uid()) = host_user_id or (select auth.uid()) = guest_user_id);

create policy "Anyone can read tournament events"
  on public.tournament_events for select to anon, authenticated
  using (true);

create policy "Players can read their own tournament entries"
  on public.tournament_entries for select to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.player_entitlements, public.player_match_replays,
  public.player_daily_challenge_completions, public.online_rooms,
  public.tournament_events, public.tournament_entries from anon, authenticated;

grant select on public.player_entitlements, public.player_match_replays,
  public.player_daily_challenge_completions, public.online_rooms,
  public.tournament_events, public.tournament_entries to authenticated;
grant select on public.tournament_events to anon;

revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;
revoke all on all tables in schema private from public, anon, authenticated;
grant all on all tables in schema private to service_role;

grant all on public.player_entitlements, public.player_match_replays,
  public.player_daily_challenge_completions, public.online_rooms,
  public.tournament_events, public.tournament_entries to service_role;

create or replace function public.apply_stripe_entitlement(
  p_event_id text,
  p_event_type text,
  p_user_id uuid,
  p_product_key text,
  p_checkout_session_id text,
  p_payment_intent_id text
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  if p_event_id is null or length(p_event_id) < 8
    or p_user_id is null
    or p_product_key not in ('no_ads','season_pass')
    or p_checkout_session_id is null or length(p_checkout_session_id) < 8
    or p_payment_intent_id is null or length(p_payment_intent_id) < 8 then
    raise exception 'Invalid Stripe entitlement payload';
  end if;

  insert into private.stripe_webhook_events(event_id, event_type)
  values (p_event_id, p_event_type)
  on conflict (event_id) do nothing;

  if not found then
    return false;
  end if;

  insert into private.stripe_purchase_records(
    checkout_session_id, payment_intent_id, user_id, product_key, status
  ) values (
    p_checkout_session_id, p_payment_intent_id, p_user_id, p_product_key, 'paid'
  )
  on conflict (checkout_session_id) do update
    set payment_intent_id = excluded.payment_intent_id,
        status = 'paid',
        updated_at = now();

  insert into public.player_entitlements(
    user_id, product_key, status, provider, provider_purchase_id, granted_at, updated_at
  ) values (
    p_user_id, p_product_key, 'active', 'stripe', p_checkout_session_id, now(), now()
  )
  on conflict (user_id, product_key) do update
    set status = 'active',
        provider = 'stripe',
        provider_purchase_id = excluded.provider_purchase_id,
        granted_at = now(),
        updated_at = now();

  return true;
end;
$function$;

create or replace function public.revoke_stripe_entitlement(
  p_event_id text,
  p_event_type text,
  p_payment_intent_id text,
  p_new_status text default 'refunded'
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_user_id uuid;
  v_product_key text;
  v_checkout_session_id text;
begin
  if p_event_id is null or p_payment_intent_id is null
    or p_new_status not in ('refunded','disputed') then
    raise exception 'Invalid Stripe revocation payload';
  end if;

  insert into private.stripe_webhook_events(event_id, event_type)
  values (p_event_id, p_event_type)
  on conflict (event_id) do nothing;

  if not found then
    return false;
  end if;

  select r.user_id, r.product_key, r.checkout_session_id
    into v_user_id, v_product_key, v_checkout_session_id
  from private.stripe_purchase_records r
  where r.payment_intent_id = p_payment_intent_id
  limit 1;

  if v_user_id is null then
    return false;
  end if;

  update private.stripe_purchase_records
    set status = p_new_status, updated_at = now()
    where checkout_session_id = v_checkout_session_id;

  update public.player_entitlements
    set status = 'revoked', updated_at = now()
    where user_id = v_user_id
      and product_key = v_product_key
      and provider = 'stripe'
      and provider_purchase_id = v_checkout_session_id;

  return true;
end;
$function$;

revoke all on function public.apply_stripe_entitlement(text,text,uuid,text,text,text) from public, anon, authenticated;
revoke all on function public.revoke_stripe_entitlement(text,text,text,text) from public, anon, authenticated;
grant execute on function public.apply_stripe_entitlement(text,text,uuid,text,text,text) to service_role;
grant execute on function public.revoke_stripe_entitlement(text,text,text,text) to service_role;

