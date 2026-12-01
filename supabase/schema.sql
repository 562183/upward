-- Upward database schema. Paste into Supabase → SQL Editor → Run.

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  title text not null default 'My hike',
  data jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  share_id text unique not null default substr(replace(gen_random_uuid()::text, '-', ''), 1, 16),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.plan_members (
  plan_id uuid not null references public.plans(id) on delete cascade,
  email text not null,
  role text not null default 'editor' check (role in ('editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (plan_id, email)
);

create table if not exists public.gear_lists (
  owner uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.plans enable row level security;
alter table public.plan_members enable row level security;
alter table public.gear_lists enable row level security;

-- helper: is the signed-in user a member of this plan?
create or replace function public.is_plan_member(pid uuid, want_edit boolean default false)
returns boolean language sql security definer set search_path = public stable as $$
  select exists (
    select 1 from plan_members m
    where m.plan_id = pid
      and lower(m.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and (not want_edit or m.role = 'editor')
  );
$$;

create or replace function public.is_plan_owner(pid uuid)
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from plans p where p.id = pid and p.owner = auth.uid());
$$;

drop policy if exists "plans read" on public.plans;
drop policy if exists "plans insert" on public.plans;
drop policy if exists "plans update" on public.plans;
drop policy if exists "plans delete" on public.plans;
create policy "plans read"   on public.plans for select using (owner = auth.uid() or public.is_plan_member(id));
create policy "plans insert" on public.plans for insert with check (owner = auth.uid());
create policy "plans update" on public.plans for update using (owner = auth.uid() or public.is_plan_member(id, true));
create policy "plans delete" on public.plans for delete using (owner = auth.uid());

drop policy if exists "members read" on public.plan_members;
drop policy if exists "members write" on public.plan_members;
create policy "members read"  on public.plan_members for select using (public.is_plan_owner(plan_id) or lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
create policy "members write" on public.plan_members for all using (public.is_plan_owner(plan_id)) with check (public.is_plan_owner(plan_id));

drop policy if exists "gear own" on public.gear_lists;
create policy "gear own" on public.gear_lists for all using (owner = auth.uid()) with check (owner = auth.uid());

-- public, read-only share links
create or replace function public.get_shared_plan(sid text)
returns setof public.plans language sql security definer set search_path = public stable as $$
  select * from plans where share_id = sid and is_public = true limit 1;
$$;
grant execute on function public.get_shared_plan(text) to anon, authenticated;

-- Data API access for signed-in users (row level security above still limits rows)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.plans, public.plan_members, public.gear_lists to authenticated;
grant execute on function public.is_plan_member(uuid, boolean), public.is_plan_owner(uuid) to authenticated;
