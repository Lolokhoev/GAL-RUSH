-- Enable server-verified Yandex Games lifetime purchases for GAL RUSH.
-- The Yandex secret stays in Supabase Edge Function Secrets; never commit it here.

alter table public.player_entitlements
  drop constraint if exists player_entitlements_provider_check;

alter table public.player_entitlements
  add constraint player_entitlements_provider_check
  check (provider in ('stripe', 'google_play', 'yandex_games'));

create or replace function public.apply_yandex_entitlement(
  p_user_id uuid,
  p_product_key text,
  p_purchase_token text
)
returns text
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_existing public.player_entitlements%rowtype;
begin
  if p_user_id is null
    or p_product_key not in ('no_ads', 'season_pass')
    or p_purchase_token is null
    or length(p_purchase_token) < 8
    or length(p_purchase_token) > 512 then
    raise exception 'Invalid Yandex entitlement payload';
  end if;

  select *
    into v_existing
    from public.player_entitlements
    where user_id = p_user_id
      and product_key = p_product_key
    for update;

  if found and v_existing.status = 'active' then
    if v_existing.provider = 'yandex_games'
      and v_existing.provider_purchase_id = p_purchase_token then
      return 'already_active';
    end if;
    return 'already_owned';
  end if;

  insert into public.player_entitlements(
    user_id, product_key, status, provider, provider_purchase_id, granted_at, updated_at
  ) values (
    p_user_id, p_product_key, 'active', 'yandex_games', p_purchase_token, now(), now()
  )
  on conflict (user_id, product_key) do update
    set status = 'active',
        provider = 'yandex_games',
        provider_purchase_id = excluded.provider_purchase_id,
        granted_at = now(),
        updated_at = now();

  return 'applied';
exception
  when unique_violation then
    -- A Yandex purchase token cannot be attached to a second account/product.
    return 'token_already_used';
end;
$function$;

revoke all on function public.apply_yandex_entitlement(uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.apply_yandex_entitlement(uuid, text, text)
  to service_role;
