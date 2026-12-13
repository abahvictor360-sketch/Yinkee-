-- How many times guests have tapped "Celebrate" on a page.
alter table public.events add column if not exists celebrations bigint not null default 0 check (celebrations >= 0);

-- Guests send taps in small batches; each call adds at most 25. Only live pages count.
create or replace function public.celebrate(p_slug text, p_taps integer)
returns bigint
language sql
security definer
set search_path = ''
as $$
  update public.events
  set celebrations = celebrations + least(greatest(coalesce(p_taps, 0), 0), 25)
  where slug = p_slug and payment_status in ('paid', 'waived')
  returning celebrations;
$$;
revoke execute on function public.celebrate(text, integer) from public;
grant execute on function public.celebrate(text, integer) to anon, authenticated;
