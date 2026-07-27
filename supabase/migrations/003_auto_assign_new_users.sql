-- Automatically provision every Supabase Auth user for the default workspace.
-- Run after 002_add_member_workspace_role.sql.

alter table public.workspaces
  add column if not exists is_default boolean not null default false;

comment on column public.workspaces.is_default is
  'Exactly one workspace receives new Auth users automatically.';

-- Preserve an existing explicit default. Otherwise prefer the oldest workspace
-- that already has an owner, then fall back to the oldest workspace.
do $$
declare
  target_workspace_id uuid;
begin
  if not exists (
    select 1
    from public.workspaces
    where is_default
  ) then
    select wm.workspace_id
    into target_workspace_id
    from public.workspace_members wm
    where wm.role = 'owner'::public.workspace_role
    order by wm.created_at asc, wm.workspace_id asc
    limit 1;

    if target_workspace_id is null then
      select w.id
      into target_workspace_id
      from public.workspaces w
      order by w.created_at asc, w.id asc
      limit 1;
    end if;

    if target_workspace_id is not null then
      update public.workspaces
      set is_default = (id = target_workspace_id);
    end if;
  end if;
end;
$$;

create unique index if not exists workspaces_single_default_idx
  on public.workspaces (is_default)
  where is_default;

alter table public.workspace_members
  alter column role set default 'member'::public.workspace_role;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  default_workspace_id uuid;
begin
  insert into public.profiles (
    id,
    email,
    display_name,
    preferred_language,
    notification_email
  )
  values (
    new.id,
    nullif(new.email, ''),
    nullif(
      coalesce(
        new.raw_user_meta_data ->> 'display_name',
        new.raw_user_meta_data ->> 'full_name'
      ),
      ''
    ),
    'zh',
    nullif(new.email, '')
  )
  on conflict (id) do nothing;

  select w.id
  into default_workspace_id
  from public.workspaces w
  where w.is_default
  order by w.created_at asc, w.id asc
  limit 1;

  if default_workspace_id is not null then
    insert into public.workspace_members (
      workspace_id,
      user_id,
      role
    )
    values (
      default_workspace_id,
      new.id,
      'member'::public.workspace_role
    )
    on conflict (workspace_id, user_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

revoke all on function public.handle_new_user() from public, anon, authenticated;

-- Repair users created before this migration. Existing memberships are never
-- updated, so the current owner remains owner.
insert into public.profiles (
  id,
  email,
  display_name,
  preferred_language,
  notification_email
)
select
  u.id,
  nullif(u.email, ''),
  nullif(
    coalesce(
      u.raw_user_meta_data ->> 'display_name',
      u.raw_user_meta_data ->> 'full_name'
    ),
    ''
  ),
  'zh',
  nullif(u.email, '')
from auth.users u
on conflict (id) do nothing;

insert into public.workspace_members (
  workspace_id,
  user_id,
  role
)
select
  w.id,
  u.id,
  'member'::public.workspace_role
from auth.users u
cross join lateral (
  select id
  from public.workspaces
  where is_default
  order by created_at asc, id asc
  limit 1
) w
on conflict (workspace_id, user_id) do nothing;

