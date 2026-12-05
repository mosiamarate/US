create extension if not exists pgcrypto;

create table if not exists public.relationship_responses (
  id uuid primary key default gen_random_uuid(),
  recipient_name text not null default '',
  connection_preferences jsonb not null,
  distance_preferences jsonb not null,
  selected_answer text not null,
  personal_message text not null,
  otp_hash text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  redeemed_at timestamptz
);

alter table public.relationship_responses
  add column if not exists recipient_name text not null default '';

alter table public.relationship_responses enable row level security;

revoke all on public.relationship_responses from anon, authenticated;
grant all on public.relationship_responses to service_role;

create table if not exists public.unlock_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  otp_hash text,
  attempted_at timestamptz not null default now()
);

create index if not exists unlock_attempts_ip_attempted_idx
  on public.unlock_attempts (ip_hash, attempted_at desc);

alter table public.unlock_attempts enable row level security;
revoke all on public.unlock_attempts from anon, authenticated;
grant all on public.unlock_attempts to service_role;

grant usage, select on sequence public.unlock_attempts_id_seq to service_role;

create or replace function public.check_unlock_attempt(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  attempt_count integer;
begin
  delete from public.unlock_attempts
  where attempted_at < now() - interval '24 hours';

  select count(*) into attempt_count
  from public.unlock_attempts
  where ip_hash = p_ip_hash
    and attempted_at >= now() - interval '15 minutes';

  if attempt_count >= 10 then
    return false;
  end if;

  insert into public.unlock_attempts (ip_hash)
  values (p_ip_hash);

  return true;
end;
$$;

revoke all on function public.check_unlock_attempt(text) from public, anon, authenticated;
grant execute on function public.check_unlock_attempt(text) to service_role;

drop function if exists public.redeem_response(text);

create function public.redeem_response(p_otp_hash text)
returns table (
  id uuid,
  recipient_name text,
  connection_preferences jsonb,
  distance_preferences jsonb,
  selected_answer text,
  personal_message text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.relationship_responses r
  set redeemed_at = now()
  where r.otp_hash = p_otp_hash
    and r.redeemed_at is null
    and r.expires_at > now();

  if not found then
    return;
  end if;

  return query
  select r.id, r.recipient_name, r.connection_preferences, r.distance_preferences,
         r.selected_answer, r.personal_message, r.created_at
  from public.relationship_responses r
  where r.otp_hash = p_otp_hash
    and r.redeemed_at is not null;
end;
$$;

revoke all on function public.redeem_response(text) from public, anon, authenticated;
grant execute on function public.redeem_response(text) to service_role;

create or replace function public.delete_expired_responses(p_retention interval default interval '30 days')
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  deleted_count integer;
begin
  delete from public.relationship_responses
  where (redeemed_at is not null and redeemed_at < now() - p_retention)
     or (redeemed_at is null and expires_at < now() - p_retention);
  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

revoke all on function public.delete_expired_responses(interval) from public, anon, authenticated;
grant execute on function public.delete_expired_responses(interval) to service_role;
