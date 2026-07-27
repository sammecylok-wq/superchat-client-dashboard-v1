-- SuperChat Client Dashboard V1
-- Run in the Supabase SQL Editor as a project owner.

create extension if not exists pgcrypto;

do $$ begin
  create type public.workspace_role as enum ('owner', 'staff', 'superchat_admin');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.connection_status as enum ('connected', 'disconnected', 'action_required', 'not_configured');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.booking_status as enum ('pending', 'confirmed', 'completed', 'cancelled');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.handover_status as enum ('open', 'in_progress', 'resolved');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.handover_priority as enum ('low', 'medium', 'high');
exception when duplicate_object then null;
end $$;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  industry text,
  timezone text not null default 'Asia/Kuala_Lumpur',
  system_status text not null default 'running',
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  email text,
  preferred_language text not null default 'zh' check (preferred_language in ('zh', 'en')),
  notification_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.workspace_role not null default 'staff',
  created_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  external_id text,
  display_name text,
  phone_masked text,
  source text not null default 'whatsapp',
  status text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete cascade,
  last_message text,
  conversation_status text,
  current_flow text,
  current_step text,
  last_message_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete set null,
  service_name text,
  booking_date date,
  booking_time time,
  status public.booking_status not null default 'pending',
  notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.handover_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete set null,
  conversation_id uuid references public.conversations(id) on delete set null,
  reason text not null,
  priority public.handover_priority not null default 'medium',
  status public.handover_status not null default 'open',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  provider text not null check (provider in ('whatsapp', 'telegram', 'google_sheets', 'google_calendar')),
  status public.connection_status not null default 'not_configured',
  last_synced_at timestamptz,
  display_message text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, provider)
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  event_type text not null check (event_type in ('conversation', 'booking', 'notification', 'connection', 'human_takeover', 'customer_record')),
  title text not null,
  description text,
  metadata jsonb not null default '{}'::jsonb,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.support_requests (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  subject text not null,
  category text check (category is null or category in ('general', 'connection', 'dashboard_data', 'booking', 'account', 'other')),
  description text not null,
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high')),
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists workspace_members_workspace_id_idx on public.workspace_members(workspace_id);
create index if not exists workspace_members_user_id_idx on public.workspace_members(user_id);
create index if not exists contacts_workspace_id_idx on public.contacts(workspace_id);
create index if not exists contacts_created_at_idx on public.contacts(created_at desc);
create index if not exists conversations_workspace_id_idx on public.conversations(workspace_id);
create index if not exists conversations_contact_id_idx on public.conversations(contact_id);
create index if not exists conversations_last_message_at_idx on public.conversations(last_message_at desc);
create index if not exists conversations_status_idx on public.conversations(conversation_status);
create index if not exists bookings_workspace_id_idx on public.bookings(workspace_id);
create index if not exists bookings_contact_id_idx on public.bookings(contact_id);
create index if not exists bookings_date_idx on public.bookings(booking_date);
create index if not exists bookings_status_idx on public.bookings(status);
create index if not exists handover_events_workspace_id_idx on public.handover_events(workspace_id);
create index if not exists handover_events_status_idx on public.handover_events(status);
create index if not exists handover_events_created_at_idx on public.handover_events(created_at desc);
create index if not exists connections_workspace_id_idx on public.connections(workspace_id);
create index if not exists connections_status_idx on public.connections(status);
create index if not exists activity_logs_workspace_id_idx on public.activity_logs(workspace_id);
create index if not exists activity_logs_created_at_idx on public.activity_logs(created_at desc);
create index if not exists activity_logs_event_type_idx on public.activity_logs(event_type);
create index if not exists support_requests_workspace_id_idx on public.support_requests(workspace_id);
create index if not exists support_requests_created_by_idx on public.support_requests(created_by);
create index if not exists support_requests_status_idx on public.support_requests(status);
create index if not exists support_requests_created_at_idx on public.support_requests(created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  table_name text;
begin
  foreach table_name in array array['workspaces', 'profiles', 'contacts', 'conversations', 'bookings', 'connections', 'support_requests']
  loop
    execute format('drop trigger if exists set_%I_updated_at on public.%I', table_name, table_name);
    execute format('create trigger set_%I_updated_at before update on public.%I for each row execute function public.set_updated_at()', table_name, table_name);
  end loop;
end $$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name, preferred_language, notification_email)
  values (
    new.id,
    nullif(new.email, ''),
    nullif(coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'full_name'), ''),
    'zh',
    nullif(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

create or replace function public.is_workspace_member(target_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = target_workspace_id
      and wm.user_id = (select auth.uid())
  );
$$;

create or replace function public.is_workspace_owner(target_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = target_workspace_id
      and wm.user_id = (select auth.uid())
      and wm.role = 'owner'::public.workspace_role
  );
$$;

create or replace function public.is_superchat_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.user_id = (select auth.uid())
      and wm.role = 'superchat_admin'::public.workspace_role
  );
$$;

revoke all on function public.is_workspace_member(uuid) from public, anon;
revoke all on function public.is_workspace_owner(uuid) from public, anon;
revoke all on function public.is_superchat_admin() from public, anon;
grant execute on function public.is_workspace_member(uuid) to authenticated;
grant execute on function public.is_workspace_owner(uuid) to authenticated;
grant execute on function public.is_superchat_admin() to authenticated;

alter table public.workspaces enable row level security;
alter table public.profiles enable row level security;
alter table public.workspace_members enable row level security;
alter table public.contacts enable row level security;
alter table public.conversations enable row level security;
alter table public.bookings enable row level security;
alter table public.handover_events enable row level security;
alter table public.connections enable row level security;
alter table public.activity_logs enable row level security;
alter table public.support_requests enable row level security;

drop policy if exists "workspace members can view workspace" on public.workspaces;
create policy "workspace members can view workspace"
on public.workspaces for select to authenticated
using (public.is_workspace_member(id) or public.is_superchat_admin());

drop policy if exists "users can view own profile" on public.profiles;
create policy "users can view own profile"
on public.profiles for select to authenticated
using (id = (select auth.uid()));

drop policy if exists "users can update own profile" on public.profiles;
create policy "users can update own profile"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

drop policy if exists "users can view own membership" on public.workspace_members;
create policy "users can view own membership"
on public.workspace_members for select to authenticated
using (user_id = (select auth.uid()) or public.is_superchat_admin());

drop policy if exists "members can view contacts" on public.contacts;
create policy "members can view contacts"
on public.contacts for select to authenticated
using (public.is_workspace_member(workspace_id) or public.is_superchat_admin());

drop policy if exists "members can view conversations" on public.conversations;
create policy "members can view conversations"
on public.conversations for select to authenticated
using (public.is_workspace_member(workspace_id) or public.is_superchat_admin());

drop policy if exists "members can view bookings" on public.bookings;
create policy "members can view bookings"
on public.bookings for select to authenticated
using (public.is_workspace_member(workspace_id) or public.is_superchat_admin());

drop policy if exists "members can view handovers" on public.handover_events;
create policy "members can view handovers"
on public.handover_events for select to authenticated
using (public.is_workspace_member(workspace_id) or public.is_superchat_admin());

drop policy if exists "members can view connections" on public.connections;
create policy "members can view connections"
on public.connections for select to authenticated
using (public.is_workspace_member(workspace_id) or public.is_superchat_admin());

drop policy if exists "members can view activity" on public.activity_logs;
create policy "members can view activity"
on public.activity_logs for select to authenticated
using (public.is_workspace_member(workspace_id) or public.is_superchat_admin());

drop policy if exists "members can view support requests" on public.support_requests;
create policy "members can view support requests"
on public.support_requests for select to authenticated
using (public.is_workspace_member(workspace_id) or public.is_superchat_admin());

drop policy if exists "members can create own support requests" on public.support_requests;
create policy "members can create own support requests"
on public.support_requests for insert to authenticated
with check (
  created_by = (select auth.uid())
  and public.is_workspace_member(workspace_id)
);

revoke all on table
  public.workspaces,
  public.profiles,
  public.workspace_members,
  public.contacts,
  public.conversations,
  public.bookings,
  public.handover_events,
  public.connections,
  public.activity_logs,
  public.support_requests
from anon;

revoke insert, update, delete on table
  public.workspaces,
  public.workspace_members,
  public.contacts,
  public.conversations,
  public.bookings,
  public.handover_events,
  public.connections,
  public.activity_logs
from authenticated;

revoke insert, update, delete on table public.profiles from authenticated;
revoke insert, update, delete on table public.support_requests from authenticated;

grant select on table
  public.workspaces,
  public.profiles,
  public.workspace_members,
  public.contacts,
  public.conversations,
  public.bookings,
  public.handover_events,
  public.connections,
  public.activity_logs,
  public.support_requests
to authenticated;

grant update (display_name, notification_email, preferred_language) on public.profiles to authenticated;
grant insert (workspace_id, created_by, subject, category, description, priority) on public.support_requests to authenticated;
