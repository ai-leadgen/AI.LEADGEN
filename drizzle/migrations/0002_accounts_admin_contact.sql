create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read their own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.owner_emails (email text primary key);
grant all on public.owner_emails to service_role;
alter table public.owner_emails enable row level security;
insert into public.owner_emails (email) values ('ai.leadgen.services@gmail.com'), ('dickchu99@gmail.com');

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  phone text not null default '',
  messaging_id text not null default '',
  industry text not null default '',
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Members read their own profile" on public.profiles for select to authenticated using (user_id = (select auth.uid()));
create policy "Members create their own profile" on public.profiles for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Members update their own profile" on public.profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table public.member_flags (
  user_id uuid primary key,
  status text not null default 'active' check (status in ('active', 'vip', 'suspended')),
  updated_at timestamptz not null default now()
);
grant select on public.member_flags to authenticated;
grant all on public.member_flags to service_role;
alter table public.member_flags enable row level security;
create policy "Members read their own status" on public.member_flags for select to authenticated using (user_id = (select auth.uid()));

create table public.ticket_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.ticket_categories to anon, authenticated;
grant all on public.ticket_categories to service_role;
alter table public.ticket_categories enable row level security;
create policy "Anyone reads active categories" on public.ticket_categories for select to anon, authenticated using (active);
insert into public.ticket_categories (name, sort) values ('方案與帳務', 1), ('系統操作', 2), ('名單客製', 3), ('商務合作', 4), ('其他', 5);

create table public.contact_tickets (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  contact text not null,
  subject text not null,
  body text not null,
  status text not null default 'open' check (status in ('open', 'resolved')),
  reply text,
  replied_at timestamptz,
  created_at timestamptz not null default now()
);
create index contact_tickets_created_idx on public.contact_tickets (created_at desc);
grant all on public.contact_tickets to service_role;
alter table public.contact_tickets enable row level security;

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  body text not null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.announcements to anon, authenticated;
grant all on public.announcements to service_role;
alter table public.announcements enable row level security;
create policy "Anyone reads published announcements" on public.announcements for select to anon, authenticated using (published);

create table public.custom_leads (
  id bigint generated always as identity (start with 5001) primary key,
  ind text not null,
  source text not null,
  title text not null,
  pain text not null,
  hint text not null,
  created_at timestamptz not null default now()
);
grant select on public.custom_leads to anon, authenticated;
grant all on public.custom_leads to service_role;
alter table public.custom_leads enable row level security;
create policy "Anyone reads lead teasers" on public.custom_leads for select to anon, authenticated using (true);

create table public.custom_lead_scripts (
  lead_id bigint primary key references public.custom_leads(id) on delete cascade,
  insight text not null,
  opener text not null
);
grant select on public.custom_lead_scripts to authenticated;
grant all on public.custom_lead_scripts to service_role;
alter table public.custom_lead_scripts enable row level security;
create policy "Signed-in members read lead scripts" on public.custom_lead_scripts for select to authenticated using (true);

create table public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
grant all on public.app_settings to service_role;
alter table public.app_settings enable row level security;
insert into public.app_settings (key, value) values
  ('retention', '{"autoCleanup": false, "ticketDays": 365, "attemptDays": 30}'),
  ('finance', '{"monthlyCost": 0}');

-- Admin-only summaries. Only server code holding the service role may call these.
create function public.admin_snapshot() returns jsonb language sql stable security definer set search_path = public
as $$
  select jsonb_build_object(
    'members', (select count(*) from auth.users where email_confirmed_at is not null),
    'plans', coalesce((select jsonb_agg(jsonb_build_object('plan', plan, 'n', n)) from (select plan, count(*) n from public.subscriptions where status = 'ACTIVE' group by plan) p), '[]'::jsonb),
    'tickets', coalesce((select jsonb_agg(jsonb_build_object('category', category, 'status', status, 'n', n)) from (select category, status, count(*) n from public.contact_tickets group by category, status) t), '[]'::jsonb),
    'renewals', coalesce((select jsonb_agg(r) from (select u.email, s.plan, s.next_billing_at as next from public.subscriptions s join auth.users u on u.id = s.user_id where s.status = 'ACTIVE' and s.next_billing_at is not null order by s.next_billing_at limit 50) r), '[]'::jsonb)
  )
$$;
revoke execute on function public.admin_snapshot() from public, anon, authenticated;
grant execute on function public.admin_snapshot() to service_role;

create function public.admin_members(_search text, _limit int, _offset int)
returns table (user_id uuid, email text, name text, joined timestamptz, plan smallint, sub_status text, status text, total bigint)
language sql stable security definer set search_path = public
as $$
  select u.id, u.email::text, coalesce(p.name, ''), u.created_at, s.plan, s.status, coalesce(f.status, 'active'), count(*) over ()
  from auth.users u
  left join public.profiles p on p.user_id = u.id
  left join public.member_flags f on f.user_id = u.id
  left join lateral (select plan, status from public.subscriptions where user_id = u.id order by created_at desc limit 1) s on true
  where _search = '' or u.email ilike '%' || _search || '%' or p.name ilike '%' || _search || '%'
  order by u.created_at desc, u.id
  limit least(_limit, 100) offset _offset
$$;
revoke execute on function public.admin_members(text, int, int) from public, anon, authenticated;
grant execute on function public.admin_members(text, int, int) to service_role;