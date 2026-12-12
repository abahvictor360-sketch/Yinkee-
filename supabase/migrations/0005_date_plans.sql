-- YIN: plan a date together.
-- One partner creates a plan with options; the other opens a private link and picks.
-- Choices are saved on the plan, so they show on the creator's dashboard, and on the
-- partner's too when they were signed in while choosing.

create table if not exists public.date_plans (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  partner_id uuid references public.profiles (id) on delete set null,
  token text not null unique default replace(gen_random_uuid()::text, '-', ''),
  title text not null check (char_length(title) between 2 and 120),
  partner_name text check (partner_name is null or char_length(partner_name) <= 80),
  message text check (message is null or char_length(message) <= 1000),
  proposed_date date,
  choices jsonb not null default '{}' check (jsonb_typeof(choices) = 'object'),
  partner_note text check (partner_note is null or char_length(partner_note) <= 1000),
  chosen_by text check (chosen_by is null or char_length(chosen_by) <= 80),
  chosen_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists date_plans_owner_idx on public.date_plans (owner_id);
create index if not exists date_plans_partner_idx on public.date_plans (partner_id);

alter table public.date_plans enable row level security;

create policy "Owners and partners read their date plans"
  on public.date_plans for select to authenticated
  using (owner_id = (select auth.uid()) or partner_id = (select auth.uid()) or (select public.is_admin()));

create policy "Signed-in users create their own date plans"
  on public.date_plans for insert to authenticated
  with check (owner_id = (select auth.uid()) and partner_id is null and choices = '{}'::jsonb);

create policy "Owners update their date plans"
  on public.date_plans for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "Owners delete their date plans"
  on public.date_plans for delete to authenticated
  using (owner_id = (select auth.uid()));

create table if not exists public.date_options (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.date_plans (id) on delete cascade,
  category text not null check (category in ('Country', 'City', 'Hotel', 'Restaurant', 'Places')),
  label text not null check (char_length(label) between 1 and 120),
  detail text check (detail is null or char_length(detail) <= 300),
  position smallint not null default 0
);

create index if not exists date_options_plan_idx on public.date_options (plan_id);

alter table public.date_options enable row level security;

create or replace function public.can_see_date_plan(pid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.date_plans p
    where p.id = pid
      and (p.owner_id = (select auth.uid()) or p.partner_id = (select auth.uid()) or public.is_admin())
  );
$$;

revoke execute on function public.can_see_date_plan(uuid) from public, anon;
grant execute on function public.can_see_date_plan(uuid) to authenticated;

create policy "Owners and partners read date options"
  on public.date_options for select to authenticated
  using ((select public.can_see_date_plan(plan_id)));

create policy "Owners manage date options"
  on public.date_options for all to authenticated
  using (exists (select 1 from public.date_plans p where p.id = plan_id and p.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.date_plans p where p.id = plan_id and p.owner_id = (select auth.uid())));

-- ─── Link access for the partner ────────────────────────────────────────────
-- Returns the plan and its options for a private link, without the owner's email.
create or replace function public.get_date_plan(p_token text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'title', p.title,
    'partner_name', p.partner_name,
    'message', p.message,
    'proposed_date', p.proposed_date,
    'from_name', coalesce(pr.full_name, 'Your partner'),
    'choices', p.choices,
    'partner_note', p.partner_note,
    'chosen_by', p.chosen_by,
    'chosen_at', p.chosen_at,
    'is_owner', p.owner_id = (select auth.uid()),
    'options', coalesce((
      select jsonb_agg(jsonb_build_object('id', o.id, 'category', o.category, 'label', o.label, 'detail', o.detail) order by o.category, o.position)
      from public.date_options o where o.plan_id = p.id
    ), '[]'::jsonb)
  )
  from public.date_plans p
  left join public.profiles pr on pr.id = p.owner_id
  where p.token = p_token and char_length(p_token) = 32;
$$;

revoke execute on function public.get_date_plan(text) from public;
grant execute on function public.get_date_plan(text) to anon, authenticated;

-- Saves the partner's picks. Only option ids that belong to this plan are kept;
-- one pick per category except Places, which may have several.
create or replace function public.submit_date_choices(p_token text, p_choices jsonb, p_name text, p_note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  plan record;
  clean jsonb := '{}'::jsonb;
  cat text;
  picked jsonb;
begin
  select id, owner_id into plan from public.date_plans where token = p_token and char_length(p_token) = 32;
  if plan.id is null then
    raise exception 'Date plan not found' using errcode = 'P0002';
  end if;
  if plan.owner_id = auth.uid() then
    raise exception 'Send the link to your partner to choose' using errcode = '42501';
  end if;
  if jsonb_typeof(p_choices) <> 'object' then
    raise exception 'Invalid choices' using errcode = '22023';
  end if;

  foreach cat in array array['Country', 'City', 'Hotel', 'Restaurant', 'Places'] loop
    select coalesce(jsonb_agg(o.id order by o.position), '[]'::jsonb) into picked
    from public.date_options o
    where o.plan_id = plan.id
      and o.category = cat
      and o.id::text in (
        select jsonb_array_elements_text(
          case jsonb_typeof(p_choices -> cat)
            when 'array' then p_choices -> cat
            when 'string' then jsonb_build_array(p_choices -> cat)
            else '[]'::jsonb
          end
        )
      );
    if cat <> 'Places' and jsonb_array_length(picked) > 1 then
      picked := jsonb_build_array(picked -> 0);
    end if;
    if jsonb_array_length(picked) > 0 then
      clean := clean || jsonb_build_object(cat, picked);
    end if;
  end loop;

  update public.date_plans
  set choices = clean,
      chosen_by = nullif(left(trim(coalesce(p_name, '')), 80), ''),
      partner_note = nullif(left(trim(coalesce(p_note, '')), 1000), ''),
      chosen_at = now(),
      partner_id = coalesce(auth.uid(), partner_id)
  where id = plan.id;
end;
$$;

revoke execute on function public.submit_date_choices(text, jsonb, text, text) from public;
grant execute on function public.submit_date_choices(text, jsonb, text, text) to anon, authenticated;

-- Quote requests can now be for a date too.
-- (event_type is free text on quote_requests, so no change is needed there.)
