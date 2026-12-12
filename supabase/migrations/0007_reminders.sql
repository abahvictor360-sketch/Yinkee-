-- Guest reminders: per-event settings, and a log of every reminder sent (manual or automatic).

alter table public.events
  add column if not exists reminder_auto boolean not null default false,
  add column if not exists reminder_days smallint not null default 3 check (reminder_days between 1 and 14),
  add column if not exists reminder_message text check (reminder_message is null or char_length(reminder_message) <= 600);

create table if not exists public.reminder_sends (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  rsvp_id uuid not null references public.rsvps (id) on delete cascade,
  channel text not null check (channel in ('whatsapp', 'sms')),
  mode text not null check (mode in ('manual', 'auto')),
  status text not null default 'sent' check (status in ('sent', 'failed')),
  error text check (error is null or char_length(error) <= 300),
  created_at timestamptz not null default now()
);
create index if not exists reminder_sends_event_idx on public.reminder_sends (event_id, created_at desc);
-- The daily job reminds each guest automatically at most once.
create unique index if not exists reminder_sends_auto_once on public.reminder_sends (rsvp_id) where mode = 'auto' and status = 'sent';

alter table public.reminder_sends enable row level security;

create policy "Hosts and admins read reminders"
  on public.reminder_sends for select to authenticated
  using ((select public.can_manage_event(event_id)));

-- Hosts log manual sends for their own guests only.
create policy "Hosts and admins log manual reminders"
  on public.reminder_sends for insert to authenticated
  with check (
    mode = 'manual'
    and (select public.can_manage_event(event_id))
    and exists (select 1 from public.rsvps r where r.id = rsvp_id and r.event_id = reminder_sends.event_id)
  );

grant select, insert on public.reminder_sends to authenticated;
