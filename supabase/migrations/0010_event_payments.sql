-- Hosts build their event page for free; it goes live once the per-event fee is paid (or an admin waives it).

alter table public.events
  add column if not exists payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'pending', 'paid', 'waived')),
  add column if not exists amount_due integer check (amount_due is null or amount_due between 0 and 100000000),
  add column if not exists payment_ref text check (payment_ref is null or char_length(payment_ref) <= 120),
  add column if not exists payment_note text check (payment_note is null or char_length(payment_note) <= 500),
  add column if not exists paid_at timestamptz;

-- Only live events are public; hosts and admins still see drafts.
drop policy if exists "Anyone can read events" on public.events;
create policy "Visitors read live events" on public.events for select to anon
  using (payment_status in ('paid', 'waived'));
create policy "Signed-in users read live events, their own, or all as admin" on public.events for select to authenticated
  using (payment_status in ('paid', 'waived') or host_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "Signed-in users create their own events" on public.events;
create policy "Signed-in users create their own events" on public.events for insert to authenticated
  with check (host_id = (select auth.uid()) and payment_status = 'unpaid' and paid_at is null and payment_ref is null);

-- Hosts edit their page, never its payment fields.
revoke update on public.events from authenticated;
grant update (slug, type, title, event_date, start_time, venue, city, intro, sections_off, listing, wall_mode, allow_anonymous,
  subtitle, host_name, address, cover_url, gallery, story, people, programme, dress_note, colors, contacts, has_sides, updated_at,
  reminder_auto, reminder_days, reminder_message)
  on public.events to authenticated;

-- Host says they've paid by transfer: the event waits for an admin to confirm.
create or replace function public.report_event_payment(eid uuid, ref text, amount integer)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  update public.events
  set payment_status = 'pending', payment_ref = nullif(left(trim(coalesce(ref, '')), 120), ''), amount_due = amount
  where id = eid and host_id = auth.uid() and payment_status in ('unpaid', 'pending');
  if not found then
    raise exception 'Event not found' using errcode = 'P0002';
  end if;
end;
$$;
revoke execute on function public.report_event_payment(uuid, text, integer) from public, anon;
grant execute on function public.report_event_payment(uuid, text, integer) to authenticated;

create or replace function public.set_event_payment(eid uuid, new_status text, note text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can change payments' using errcode = '42501';
  end if;
  if new_status not in ('unpaid', 'pending', 'paid', 'waived') then
    raise exception 'Invalid status' using errcode = '22023';
  end if;
  update public.events
  set payment_status = new_status,
      payment_note = nullif(left(trim(coalesce(note, '')), 500), ''),
      paid_at = case when new_status in ('paid', 'waived') then coalesce(paid_at, now()) else null end
  where id = eid;
end;
$$;
revoke execute on function public.set_event_payment(uuid, text, text) from public, anon;
grant execute on function public.set_event_payment(uuid, text, text) to authenticated;

-- Guests can only RSVP or record gifts on live events.
do $$
declare f record;
begin
  for f in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname in ('submit_rsvp', 'record_contribution') loop
    execute replace(pg_get_functiondef(f.oid), 'from public.events where slug = p_slug',
                    'from public.events where slug = p_slug and payment_status in (''paid'', ''waived'')');
  end loop;
end $$;

insert into public.site_settings (key, value)
values ('planning_fees', '{"Birthday": 3000, "Date": 15000, "Wedding": 25000, "Naming ceremony": 10000, "Burial": 30000, "Other": 3000}')
on conflict (key) do update set value = public.site_settings.value || jsonb_build_object('Other', coalesce(public.site_settings.value -> 'Other', '3000'::jsonb));
