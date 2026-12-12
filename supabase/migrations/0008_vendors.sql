-- Vendor directory: vendors register a profile, YIN approves it after payment, hosts send enquiries.

create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique default auth.uid() references public.profiles (id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 60),
  business_name text not null check (char_length(business_name) between 2 and 120),
  category text not null check (category in ('Cakes & baking', 'Event planner', 'MC', 'DJ', 'Surprise planner', 'Decor', 'Photography & video', 'Catering', 'Other')),
  city text not null check (char_length(city) between 2 and 80),
  about text check (about is null or char_length(about) <= 1500),
  services jsonb not null default '[]' check (jsonb_typeof(services) = 'array'),
  starting_price integer check (starting_price is null or starting_price between 0 and 100000000),
  phone text not null check (char_length(phone) between 7 and 30),
  whatsapp text check (whatsapp is null or char_length(whatsapp) <= 30),
  instagram text check (instagram is null or char_length(instagram) <= 60),
  cover_url text check (cover_url is null or char_length(cover_url) <= 500),
  photos text[] not null default '{}' check (cardinality(photos) <= 12),
  requested_plan text not null default 'starter' check (requested_plan in ('starter', 'featured', 'premium')),
  plan text check (plan is null or plan in ('starter', 'featured', 'premium')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'paused')),
  admin_note text check (admin_note is null or char_length(admin_note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists vendors_listing_idx on public.vendors (status, category, city);

alter table public.vendors enable row level security;

create policy "Visitors read approved vendors"
  on public.vendors for select to anon
  using (status = 'approved');
create policy "Signed-in users read approved vendors, their own, or all as admin"
  on public.vendors for select to authenticated
  using (status = 'approved' or owner_id = (select auth.uid()) or (select public.is_admin()));
create policy "Signed-in users register one vendor profile"
  on public.vendors for insert to authenticated
  with check (owner_id = (select auth.uid()) and status = 'pending' and plan is null and admin_note is null);
create policy "Owners edit their vendor profile"
  on public.vendors for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
create policy "Owners and admins delete vendor profiles"
  on public.vendors for delete to authenticated
  using (owner_id = (select auth.uid()) or (select public.is_admin()));

grant select on public.vendors to anon;
grant select, insert, delete on public.vendors to authenticated;
-- Owners may edit their listing, never its status or paid plan (admins use review_vendor).
grant update (slug, business_name, category, city, about, services, starting_price, phone, whatsapp, instagram, cover_url, photos, requested_plan, updated_at)
  on public.vendors to authenticated;

create or replace function public.review_vendor(vid uuid, new_status text, new_plan text, note text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can review vendors' using errcode = '42501';
  end if;
  if new_status not in ('pending', 'approved', 'rejected', 'paused') then
    raise exception 'Invalid status' using errcode = '22023';
  end if;
  if new_plan is not null and new_plan not in ('starter', 'featured', 'premium') then
    raise exception 'Invalid plan' using errcode = '22023';
  end if;
  update public.vendors
  set status = new_status, plan = new_plan, admin_note = nullif(left(trim(coalesce(note, '')), 500), ''), updated_at = now()
  where id = vid;
end;
$$;
revoke execute on function public.review_vendor(uuid, text, text, text) from public, anon;
grant execute on function public.review_vendor(uuid, text, text, text) to authenticated;

create table if not exists public.vendor_enquiries (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  sender_id uuid references public.profiles (id) on delete set null,
  from_name text not null check (char_length(from_name) between 2 and 120),
  phone text not null check (char_length(phone) between 7 and 30),
  event_type text check (event_type is null or char_length(event_type) <= 40),
  event_date date,
  message text not null check (char_length(message) between 2 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists vendor_enquiries_vendor_idx on public.vendor_enquiries (vendor_id, created_at desc);
alter table public.vendor_enquiries enable row level security;

create policy "Vendors and admins read enquiries"
  on public.vendor_enquiries for select to authenticated
  using (exists (select 1 from public.vendors v where v.id = vendor_id and v.owner_id = (select auth.uid())) or (select public.is_admin()));
grant select on public.vendor_enquiries to authenticated;

-- Anyone, signed in or not, can enquire with an approved vendor.
create or replace function public.send_vendor_enquiry(p_slug text, p_name text, p_phone text, p_event_type text, p_event_date date, p_message text)
returns void language plpgsql security definer set search_path = ''
as $$
declare vid uuid;
begin
  select id into vid from public.vendors where slug = p_slug and status = 'approved';
  if vid is null then
    raise exception 'Vendor not found' using errcode = 'P0002';
  end if;
  insert into public.vendor_enquiries (vendor_id, sender_id, from_name, phone, event_type, event_date, message)
  values (vid, auth.uid(), trim(p_name), trim(p_phone), nullif(trim(coalesce(p_event_type, '')), ''), p_event_date, trim(p_message));
end;
$$;
revoke execute on function public.send_vendor_enquiry(text, text, text, text, date, text) from public;
grant execute on function public.send_vendor_enquiry(text, text, text, text, date, text) to anon, authenticated;
