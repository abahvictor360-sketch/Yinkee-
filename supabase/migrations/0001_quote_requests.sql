-- Quote / call-back requests from the homepage "Book YIN" form.
create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 120),
  phone text not null check (char_length(phone) between 7 and 30),
  event_type text not null,
  event_date date,
  guests integer check (guests is null or guests between 1 and 100000),
  city text,
  services text[] not null default '{}',
  message text check (message is null or char_length(message) <= 1000),
  status text not null default 'new' check (status in ('new', 'contacted', 'booked', 'closed'))
);

alter table public.quote_requests enable row level security;

-- Anyone may submit a request; nobody can read them with the public key.
create policy "Anyone can submit a quote request"
  on public.quote_requests for insert
  to anon, authenticated
  with check (status = 'new');
