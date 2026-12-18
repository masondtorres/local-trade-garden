begin;
create schema if not exists ltg_private;
revoke all on schema ltg_private from public, anon, authenticated;
create table if not exists ltg_private.market_state (
  singleton boolean primary key default true check (singleton),
  revision bigint not null default 0,
  state jsonb not null check (jsonb_typeof(state) = 'object')
);
alter table ltg_private.market_state enable row level security;
revoke all on ltg_private.market_state from public, anon, authenticated;
insert into ltg_private.market_state(singleton,state)
values (true,'{"users":[],"listings":[],"favorites":{},"messages":[],"reports":[],"events":[]}'::jsonb)
on conflict (singleton) do nothing;

create or replace function public.ltg_market_read() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select pg_catalog.jsonb_build_object('revision',revision::text,'state',state)
  from ltg_private.market_state where singleton;
$$;
create or replace function public.ltg_market_compare_and_set(expected_revision text,next_state jsonb) returns boolean
language sql volatile security definer set search_path = ''
as $$
  with saved as (
    update ltg_private.market_state
    set state = next_state, revision = revision + 1
    where singleton and revision = expected_revision::bigint
    returning 1
  ) select exists(select 1 from saved);
$$;
revoke all on function public.ltg_market_read(), public.ltg_market_compare_and_set(text,jsonb)
from public, anon, authenticated;
grant execute on function public.ltg_market_read(), public.ltg_market_compare_and_set(text,jsonb)
to service_role;
commit;
