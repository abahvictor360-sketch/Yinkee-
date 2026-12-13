-- Page extras: wishes and condolences, games, a memorable photo, social handles and confetti.

alter table public.events
  add column if not exists memory_photo_url text check (memory_photo_url is null or char_length(memory_photo_url) <= 500),
  add column if not exists memory_caption text check (memory_caption is null or char_length(memory_caption) <= 200),
  add column if not exists socials jsonb not null default '[]'::jsonb check (jsonb_typeof(socials) = 'array' and jsonb_array_length(socials) <= 8),
  add column if not exists games jsonb not null default '{}'::jsonb check (jsonb_typeof(games) = 'object'),
  add column if not exists confetti boolean not null default true;

grant update (memory_photo_url, memory_caption, socials, games, confetti) on public.events to authenticated;

-- Wishes (birthdays, weddings…) and condolence messages (burials), signed or anonymous.
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text check (name is null or char_length(name) between 1 and 80),
  anonymous boolean not null default false,
  message text not null check (char_length(message) between 2 and 1000),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  check (anonymous or name is not null)
);
create index if not exists wishes_event_idx on public.wishes (event_id, created_at desc);
alter table public.wishes enable row level security;

-- Hosts (and admins) read, hide and delete messages on their own events. Guests post through submit_wish.
create policy "Hosts read wishes" on public.wishes for select to authenticated using (public.can_manage_event(event_id));
create policy "Hosts hide wishes" on public.wishes for update to authenticated using (public.can_manage_event(event_id)) with check (public.can_manage_event(event_id));
create policy "Hosts delete wishes" on public.wishes for delete to authenticated using (public.can_manage_event(event_id));
grant select, delete on public.wishes to authenticated;
grant update (hidden) on public.wishes to authenticated;

create or replace function public.submit_wish(p_slug text, p_name text, p_anonymous boolean, p_message text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  eid uuid;
  n text := nullif(left(trim(coalesce(p_name, '')), 80), '');
  m text := left(trim(coalesce(p_message, '')), 1000);
begin
  select id into eid from public.events where slug = p_slug and payment_status in ('paid', 'waived');
  if eid is null then
    raise exception 'Event not found' using errcode = 'P0002';
  end if;
  if char_length(m) < 2 then
    raise exception 'Write a message' using errcode = '22023';
  end if;
  if not coalesce(p_anonymous, false) and n is null then
    raise exception 'Add your name or post anonymously' using errcode = '22023';
  end if;
  -- A light brake on floods: at most 30 messages a minute per event.
  if (select count(*) from public.wishes w where w.event_id = eid and w.created_at > now() - interval '1 minute') >= 30 then
    raise exception 'Too many messages, try again shortly' using errcode = '54000';
  end if;
  insert into public.wishes (event_id, name, anonymous, message)
  values (eid, case when coalesce(p_anonymous, false) then null else n end, coalesce(p_anonymous, false), m);
end;
$$;
revoke execute on function public.submit_wish(text, text, boolean, text) from public;
grant execute on function public.submit_wish(text, text, boolean, text) to anon, authenticated;

-- Visible messages for a live page. Anonymous names never leave the database.
create or replace function public.event_wishes(p_slug text)
returns table (who text, anonymous boolean, message text, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select case when w.anonymous then null else w.name end, w.anonymous, w.message, w.created_at
  from public.wishes w
  join public.events e on e.id = w.event_id
  where e.slug = p_slug and e.payment_status in ('paid', 'waived') and not w.hidden
  order by w.created_at desc
  limit 200;
$$;
revoke execute on function public.event_wishes(text) from public;
grant execute on function public.event_wishes(text) to anon, authenticated;
