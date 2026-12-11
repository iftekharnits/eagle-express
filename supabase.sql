-- Eagle Express tracking database (run in Supabase SQL Editor)
create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  tracking_number text not null unique,
  status text not null default 'Shipment Received',
  origin text not null default '',
  destination text not null default '',
  current_location text not null default '',
  estimated_delivery date,
  events jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.shipments enable row level security;

-- Admin users signed in through Supabase Auth can manage shipment records.
drop policy if exists "Authenticated admins can read shipments" on public.shipments;
create policy "Authenticated admins can read shipments"
on public.shipments for select to authenticated using (true);
drop policy if exists "Authenticated admins can insert shipments" on public.shipments;
create policy "Authenticated admins can insert shipments"
on public.shipments for insert to authenticated with check (true);
drop policy if exists "Authenticated admins can update shipments" on public.shipments;
create policy "Authenticated admins can update shipments"
on public.shipments for update to authenticated using (true) with check (true);

-- Public tracking returns only customer-facing fields, not internal IDs or account data.
create or replace function public.public_track_shipment(tracking_code text)
returns table (
  tracking_number text, status text, origin text, destination text,
  current_location text, estimated_delivery date, events jsonb
)
language sql
security definer
set search_path = public
as $$
  select s.tracking_number, s.status, s.origin, s.destination,
         s.current_location, s.estimated_delivery, s.events
  from public.shipments s
  where upper(s.tracking_number) = upper(trim(tracking_code))
  limit 1;
$$;

revoke all on function public.public_track_shipment(text) from public;
grant execute on function public.public_track_shipment(text) to anon, authenticated;

-- Automatically refresh updated_at on edits.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists shipments_updated_at on public.shipments;
create trigger shipments_updated_at before update on public.shipments
for each row execute function public.set_updated_at();