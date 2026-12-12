-- This project does not grant the API roles access to new tables by default, so RLS policies
-- never got a chance to run. Grant exactly what each table's policies are written for;
-- Row Level Security still decides which rows each role may touch.

grant select on public.events to anon;
grant select, insert, update, delete on public.events to authenticated;

grant select on public.event_accounts to anon;
grant select, insert, update, delete on public.event_accounts to authenticated;

grant insert on public.rsvps to anon;
grant select, insert, update, delete on public.rsvps to authenticated;

grant insert on public.contributions to anon;
grant select, insert, update, delete on public.contributions to authenticated;

-- Profiles: read your own (admins read all); update only name and phone (granted in 0002).
grant select on public.profiles to authenticated;

grant insert on public.quote_requests to anon;
grant select, insert, update on public.quote_requests to authenticated;

grant select, insert, update, delete on public.date_plans to authenticated;
grant select, insert, update, delete on public.date_options to authenticated;
