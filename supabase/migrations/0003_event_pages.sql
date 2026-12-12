-- YIN: public event pages (/e/{slug}).
-- Adds what a host fills in to customise their page, a public photo bucket,
-- and security-definer functions guests use to RSVP, give and read the wall.

-- ─── Page content on events ──────────────────────────────────────────────────
alter table public.events
  add column if not exists subtitle text check (subtitle is null or char_length(subtitle) <= 80),
  add column if not exists host_name text check (host_name is null or char_length(host_name) <= 120),
  add column if not exists address text check (address is null or char_length(address) <= 200),
  add column if not exists cover_url text check (cover_url is null or char_length(cover_url) <= 500),
  add column if not exists gallery text[] not null default '{}' check (cardinality(gallery) <= 12),
  add column if not exists story jsonb not null default '[]' check (jsonb_typeof(story) = 'array' and jsonb_array_length(story) <= 12),
  add column if not exists people jsonb not null default '[]' check (jsonb_typeof(people) = 'array' and jsonb_array_length(people) <= 60),
  add column if not exists programme jsonb not null default '[]' check (jsonb_typeof(programme) = 'array' and jsonb_array_length(programme) <= 30),
  add column if not exists dress_note text check (dress_note is null or char_length(dress_note) <= 500),
  add column if not exists colors jsonb not null default '[]' check (jsonb_typeof(colors) = 'array' and jsonb_array_length(colors) <= 6),
  add column if not exists contacts jsonb not null default '[]' check (jsonb_typeof(contacts) = 'array' and jsonb_array_length(contacts) <= 6),
  add column if not exists has_sides boolean not null default false,
  add column if not exists updated_at timestamptz not null default now();

-- ─── Photos: public bucket, each host writes only inside their own folder ───
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('event-media', 'event-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Hosts upload event photos" on storage.objects;
create policy "Hosts upload event photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'event-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Hosts replace event photos" on storage.objects;
create policy "Hosts replace event photos"
  on storage.objects for update to authenticated
  using (bucket_id = 'event-media' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'event-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Hosts delete event photos" on storage.objects;
create policy "Hosts delete event photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'event-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ─── Guest RSVP: returns the access code the guest shows at the gate ────────
create or replace function public.submit_rsvp(
  p_slug text,
  p_full_name text,
  p_phone text,
  p_attending text,
  p_party_size int,
  p_guest_of text,
  p_note text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  eid uuid;
  code text;
begin
  select id into eid from public.events where slug = p_slug;
  if eid is null then
    raise exception 'Event not found' using errcode = 'P0002';
  end if;
  insert into public.rsvps (event_id, full_name, phone, attending, party_size, guest_of, note)
  values (
    eid,
    trim(p_full_name),
    nullif(trim(coalesce(p_phone, '')), ''),
    p_attending,
    greatest(1, least(coalesce(p_party_size, 1), 20)),
    nullif(trim(coalesce(p_guest_of, '')), ''),
    nullif(trim(coalesce(p_note, '')), '')
  )
  returning access_code into code;
  return code;
end;
$$;

revoke execute on function public.submit_rsvp(text, text, text, text, int, text, text) from public;
grant execute on function public.submit_rsvp(text, text, text, text, int, text, text) to anon, authenticated;

-- ─── Guest contribution: recorded as pending until the host confirms ────────
create or replace function public.record_contribution(
  p_slug text,
  p_amount numeric,
  p_anonymous boolean,
  p_display_name text,
  p_message text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  ev record;
begin
  select id, allow_anonymous into ev from public.events where slug = p_slug;
  if ev.id is null then
    raise exception 'Event not found' using errcode = 'P0002';
  end if;
  if p_anonymous and not ev.allow_anonymous then
    raise exception 'This host has turned off anonymous contributions' using errcode = '22023';
  end if;
  insert into public.contributions (event_id, display_name, anonymous, amount, message)
  values (
    ev.id,
    nullif(trim(coalesce(p_display_name, '')), ''),
    coalesce(p_anonymous, false),
    p_amount,
    nullif(trim(coalesce(p_message, '')), '')
  );
end;
$$;

revoke execute on function public.record_contribution(text, numeric, boolean, text, text) from public;
grant execute on function public.record_contribution(text, numeric, boolean, text, text) to anon, authenticated;

-- ─── Public wall: what guests may see, following the host's wall setting ───
create or replace function public.event_wall(p_slug text)
returns table (who text, amount numeric, message text, status text, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select
    case when c.anonymous then 'Anonymous' else c.display_name end,
    case when e.wall_mode = 'Names and amounts' then c.amount end,
    c.message,
    c.status,
    c.created_at
  from public.contributions c
  join public.events e on e.id = c.event_id
  where e.slug = p_slug and e.wall_mode <> 'Hidden'
  order by c.created_at desc
  limit 100;
$$;

revoke execute on function public.event_wall(text) from public;
grant execute on function public.event_wall(text) to anon, authenticated;

-- Totals shown on the page ("received from N people") whatever the wall setting.
create or replace function public.event_totals(p_slug text)
returns table (raised numeric, givers bigint, attending bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select
    coalesce((select sum(c.amount) from public.contributions c where c.event_id = e.id and c.status = 'confirmed'), 0),
    (select count(*) from public.contributions c where c.event_id = e.id and c.status = 'confirmed'),
    coalesce((select sum(r.party_size) from public.rsvps r where r.event_id = e.id and r.attending = 'Yes'), 0)
  from public.events e
  where e.slug = p_slug;
$$;

revoke execute on function public.event_totals(text) from public;
grant execute on function public.event_totals(text) to anon, authenticated;
