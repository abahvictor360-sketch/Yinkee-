-- Admin-editable settings (prices), the budget item catalogue, and budgets users save.

create table if not exists public.site_settings (
  key text primary key check (key ~ '^[a-z_]{2,40}$'),
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
create policy "Anyone reads settings" on public.site_settings for select to anon, authenticated using (true);
create policy "Admins change settings" on public.site_settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant select on public.site_settings to anon;
grant select, insert, update on public.site_settings to authenticated;

insert into public.site_settings (key, value) values
  ('planning_fees', '{"Birthday": 3000, "Date": 15000, "Wedding": 25000, "Naming ceremony": 10000, "Burial": 30000}'),
  ('vendor_plan_prices', '{"starter": 30000, "featured": 60000, "premium": 100000}')
on conflict (key) do nothing;

create table if not exists public.budget_items (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  vendor_category text,
  basis text not null default 'fixed' check (basis in ('fixed', 'per_guest')),
  estimate integer not null check (estimate between 0 and 100000000),
  event_types text[] not null default '{}',
  position smallint not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.budget_items enable row level security;
create policy "Anyone reads active budget items" on public.budget_items for select to anon using (active);
create policy "Signed-in users read active items; admins read all" on public.budget_items for select to authenticated
  using (active or (select public.is_admin()));
create policy "Admins manage budget items" on public.budget_items for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant select on public.budget_items to anon;
grant select, insert, update, delete on public.budget_items to authenticated;

-- Starting estimates in naira. Admins can change them in the admin dashboard.
insert into public.budget_items (name, vendor_category, basis, estimate, event_types, position) values
  ('Venue or hall', null, 'fixed', 400000, '{Wedding,Birthday,"Naming ceremony",Burial,Other}', 1),
  ('Food and catering', 'Catering', 'per_guest', 6000, '{Wedding,Birthday,"Naming ceremony",Burial,Other}', 2),
  ('Drinks', null, 'per_guest', 2500, '{Wedding,Birthday,"Naming ceremony",Burial,Other}', 3),
  ('Cake', 'Cakes & baking', 'fixed', 120000, '{Wedding,Birthday,"Naming ceremony"}', 4),
  ('Decor', 'Decor', 'fixed', 350000, '{Wedding,Birthday,"Naming ceremony",Burial,Other}', 5),
  ('DJ', 'DJ', 'fixed', 150000, '{Wedding,Birthday,"Naming ceremony",Other}', 6),
  ('MC', 'MC', 'fixed', 150000, '{Wedding,Birthday,"Naming ceremony",Burial,Other}', 7),
  ('Live band', null, 'fixed', 300000, '{Wedding,Burial}', 8),
  ('Photography and video', 'Photography & video', 'fixed', 250000, '{Wedding,Birthday,"Naming ceremony",Burial,Other}', 9),
  ('Event planner', 'Event planner', 'fixed', 200000, '{Wedding,Birthday,"Naming ceremony",Burial,Other}', 10),
  ('Ushers', null, 'fixed', 80000, '{Wedding,Birthday,"Naming ceremony",Burial,Other}', 11),
  ('Canopies, chairs and tables', null, 'per_guest', 1000, '{Birthday,"Naming ceremony",Burial,Other}', 12),
  ('Souvenirs', null, 'per_guest', 1500, '{Wedding,Birthday,"Naming ceremony",Burial}', 13),
  ('Attire and asoebi', null, 'fixed', 150000, '{Wedding,Burial}', 14),
  ('Church or officiant fees', null, 'fixed', 50000, '{Wedding,"Naming ceremony",Burial}', 15),
  ('Casket and funeral services', null, 'fixed', 600000, '{Burial}', 16),
  ('Security', null, 'fixed', 60000, '{Wedding,Burial,Other}', 17),
  ('Transport and logistics', null, 'fixed', 50000, '{Wedding,Birthday,"Naming ceremony",Burial,Date,Other}', 18),
  ('Surprise setup', 'Surprise planner', 'fixed', 100000, '{Birthday,Date}', 19),
  ('Restaurant or dinner', null, 'fixed', 60000, '{Date}', 20),
  ('Hotel stay', null, 'fixed', 80000, '{Date}', 21),
  ('Flowers and a gift', null, 'fixed', 30000, '{Date}', 22)
on conflict do nothing;

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 2 and 120),
  event_type text not null check (char_length(event_type) <= 40),
  guests integer not null default 100 check (guests between 1 and 100000),
  lines jsonb not null default '[]' check (jsonb_typeof(lines) = 'array' and jsonb_array_length(lines) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists budgets_owner_idx on public.budgets (owner_id, updated_at desc);
alter table public.budgets enable row level security;
create policy "Owners read budgets; admins read all" on public.budgets for select to authenticated
  using (owner_id = (select auth.uid()) or (select public.is_admin()));
create policy "Owners create budgets" on public.budgets for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "Owners update budgets" on public.budgets for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "Owners delete budgets" on public.budgets for delete to authenticated using (owner_id = (select auth.uid()));
grant select, insert, update, delete on public.budgets to authenticated;
