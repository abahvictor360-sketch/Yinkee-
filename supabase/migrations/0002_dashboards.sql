-- YIN dashboards: profiles and roles, events, payout accounts, RSVPs and contributions.
-- Every table has Row Level Security. Hosts see only their own events' data; admins see everything.

-- ─── Profiles ────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text check (full_name is null or char_length(full_name) <= 120),
  phone text check (phone is null or char_length(phone) <= 30),
  role text not null default 'host' check (role in ('host', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Create a profile for every new sign-up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    new.email,
    nullif(left(new.raw_user_meta_data ->> 'full_name', 120), ''),
    nullif(left(new.raw_user_meta_data ->> 'phone', 30), '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Role check used by policies. SECURITY DEFINER so it does not recurse through profiles' own RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'
  );
$$;

create policy "Users read their own profile; admins read all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Nobody may change their own role through the API: only name and phone are updatable.
revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

-- Admins change roles through this function.
create or replace function public.set_user_role(target uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can change roles' using errcode = '42501';
  end if;
  if new_role not in ('host', 'admin') then
    raise exception 'Unknown role %', new_role using errcode = '22023';
  end if;
  if target = auth.uid() and new_role <> 'admin' then
    raise exception 'Admins cannot remove their own admin role' using errcode = '42501';
  end if;
  update public.profiles set role = new_role where id = target;
end;
$$;

revoke execute on function public.set_user_role(uuid, text) from public, anon;
grant execute on function public.set_user_role(uuid, text) to authenticated;

-- ─── Events ──────────────────────────────────────────────────────────────────
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  type text not null check (type in ('Wedding', 'Child naming', 'Burial', 'Birthday', 'Other')),
  title text not null check (char_length(title) between 2 and 120),
  event_date date not null,
  start_time time,
  venue text check (venue is null or char_length(venue) <= 160),
  city text check (city is null or char_length(city) <= 80),
  intro text check (intro is null or char_length(intro) <= 2000),
  sections_off text[] not null default '{}',
  listing text not null default 'Public' check (listing in ('Public', 'Unlisted')),
  wall_mode text not null default 'Names and amounts' check (wall_mode in ('Names and amounts', 'Names only', 'Hidden')),
  allow_anonymous boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists events_host_id_idx on public.events (host_id);
create index if not exists events_listing_date_idx on public.events (listing, event_date);

alter table public.events enable row level security;

-- Event pages are reachable by anyone with the link; "Unlisted" only keeps them off public lists.
create policy "Anyone can read events"
  on public.events for select to anon, authenticated
  using (true);

create policy "Signed-in users create their own events"
  on public.events for insert to authenticated
  with check (host_id = (select auth.uid()));

create policy "Hosts and admins update events"
  on public.events for update to authenticated
  using (host_id = (select auth.uid()) or (select public.is_admin()))
  with check (host_id = (select auth.uid()) or (select public.is_admin()));

create policy "Hosts and admins delete events"
  on public.events for delete to authenticated
  using (host_id = (select auth.uid()) or (select public.is_admin()));

-- Host check used by child tables.
create or replace function public.can_manage_event(eid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.events e
    where e.id = eid
      and (e.host_id = (select auth.uid()) or public.is_admin())
  );
$$;

-- ─── Payout accounts ─────────────────────────────────────────────────────────
create table if not exists public.event_accounts (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  position smallint not null default 1 check (position between 1 and 2),
  bank text not null check (char_length(bank) between 2 and 80),
  account_name text not null check (char_length(account_name) between 2 and 120),
  account_number text not null check (account_number ~ '^[0-9]{10}$'),
  unique (event_id, position)
);

alter table public.event_accounts enable row level security;

-- Guests need the account numbers to send contributions.
create policy "Anyone can read payout accounts"
  on public.event_accounts for select to anon, authenticated
  using (true);

create policy "Hosts and admins manage payout accounts"
  on public.event_accounts for all to authenticated
  using ((select public.can_manage_event(event_id)))
  with check ((select public.can_manage_event(event_id)));

-- ─── RSVPs ───────────────────────────────────────────────────────────────────
create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text check (phone is null or char_length(phone) <= 30),
  attending text not null check (attending in ('Yes', 'No', 'Maybe')),
  party_size smallint not null default 1 check (party_size between 1 and 20),
  guest_of text check (guest_of is null or char_length(guest_of) <= 80),
  note text check (note is null or char_length(note) <= 500),
  access_code text unique,
  created_at timestamptz not null default now()
);

create index if not exists rsvps_event_id_idx on public.rsvps (event_id);

alter table public.rsvps enable row level security;

-- Access code for the ushers, given to everyone who is attending.
create or replace function public.set_rsvp_access_code()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  code text;
begin
  -- On insert the code is always generated here, so guests cannot pick their own.
  if tg_op = 'INSERT' then
    new.access_code := null;
  end if;
  if new.attending = 'Yes' and new.access_code is null then
    loop
      code := 'YIN-' || lpad((floor(random() * 10000))::int::text, 4, '0');
      exit when not exists (select 1 from public.rsvps where access_code = code);
    end loop;
    new.access_code := code;
  elsif new.attending <> 'Yes' then
    new.access_code := null;
  end if;
  return new;
end;
$$;

drop trigger if exists rsvps_access_code on public.rsvps;
create trigger rsvps_access_code
  before insert or update of attending on public.rsvps
  for each row execute function public.set_rsvp_access_code();

create policy "Guests can RSVP"
  on public.rsvps for insert to anon, authenticated
  with check (true);

create policy "Hosts and admins read RSVPs"
  on public.rsvps for select to authenticated
  using ((select public.can_manage_event(event_id)));

create policy "Hosts and admins update RSVPs"
  on public.rsvps for update to authenticated
  using ((select public.can_manage_event(event_id)))
  with check ((select public.can_manage_event(event_id)));

create policy "Hosts and admins delete RSVPs"
  on public.rsvps for delete to authenticated
  using ((select public.can_manage_event(event_id)));

-- ─── Contributions ───────────────────────────────────────────────────────────
create table if not exists public.contributions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) <= 120),
  anonymous boolean not null default false,
  amount numeric(12, 2) not null check (amount > 0 and amount <= 100000000),
  message text check (message is null or char_length(message) <= 500),
  status text not null default 'pending' check (status in ('pending', 'confirmed')),
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  check (anonymous or display_name is not null)
);

create index if not exists contributions_event_id_idx on public.contributions (event_id);

alter table public.contributions enable row level security;

create policy "Guests can record a contribution as pending"
  on public.contributions for insert to anon, authenticated
  with check (status = 'pending' and confirmed_at is null);

create policy "Hosts and admins read contributions"
  on public.contributions for select to authenticated
  using ((select public.can_manage_event(event_id)));

create policy "Hosts and admins confirm contributions"
  on public.contributions for update to authenticated
  using ((select public.can_manage_event(event_id)))
  with check ((select public.can_manage_event(event_id)));

create policy "Hosts and admins delete contributions"
  on public.contributions for delete to authenticated
  using ((select public.can_manage_event(event_id)));

-- ─── Quote requests (from 0001): admin access ───────────────────────────────
create policy "Admins read quote requests"
  on public.quote_requests for select to authenticated
  using ((select public.is_admin()));

create policy "Admins update quote requests"
  on public.quote_requests for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
