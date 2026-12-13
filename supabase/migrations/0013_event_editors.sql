-- Owners can let other people edit an event. Editors are added by email and get access
-- once they sign in with that (confirmed) email. Payment and deletion stay with the owner.

create table if not exists public.event_editors (
  event_id uuid not null references public.events (id) on delete cascade,
  email text not null check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  added_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (event_id, email)
);
alter table public.event_editors enable row level security;

-- True when the signed-in user's confirmed email is on the event's editor list.
create or replace function public.is_event_editor(eid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.event_editors ed
    join auth.users u on lower(u.email) = ed.email
    where ed.event_id = eid and u.id = (select auth.uid()) and u.email_confirmed_at is not null
  );
$$;
revoke execute on function public.is_event_editor(uuid) from public, anon;
grant execute on function public.is_event_editor(uuid) to authenticated;

-- True for the owner only (or an admin): adding editors, paying, deleting.
create or replace function public.owns_event(eid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.events e where e.id = eid and (e.host_id = (select auth.uid()) or public.is_admin()));
$$;
revoke execute on function public.owns_event(uuid) from public, anon;
grant execute on function public.owns_event(uuid) to authenticated;

-- Editors now count as managers everywhere can_manage_event is used: RSVPs, contributions,
-- payout accounts, reminders and wishes.
create or replace function public.can_manage_event(eid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.owns_event(eid) or public.is_event_editor(eid);
$$;

drop policy if exists "Signed-in users read live events, their own, or all as admin" on public.events;
create policy "Signed-in users read live events, ones they manage, or all as admin"
  on public.events for select to authenticated
  using (payment_status in ('paid', 'waived') or (select public.can_manage_event(id)));

drop policy if exists "Hosts and admins update events" on public.events;
create policy "Hosts, editors and admins update events"
  on public.events for update to authenticated
  using ((select public.can_manage_event(id)))
  with check ((select public.can_manage_event(id)));

-- The fee depends on the event type, so nobody changes the type after creating the event.
revoke update (type) on public.events from authenticated;

create policy "Owners and editors see the editor list"
  on public.event_editors for select to authenticated
  using ((select public.can_manage_event(event_id)));
create policy "Owners add editors"
  on public.event_editors for insert to authenticated
  with check ((select public.owns_event(event_id)) and added_by = (select auth.uid()));
create policy "Owners remove editors"
  on public.event_editors for delete to authenticated
  using ((select public.owns_event(event_id)));
grant select, insert, delete on public.event_editors to authenticated;
