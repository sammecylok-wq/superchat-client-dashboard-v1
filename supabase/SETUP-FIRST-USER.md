do $$
declare
  target_workspace_id uuid;
  target_user_id uuid := 'c1621ab7-ef34-40d4-bc80-21115b8d0e86'::uuid;
begin
  select id
  into target_workspace_id
  from public.workspaces
  where slug = '3-sense-organic';

  if target_workspace_id is null then
    raise exception 'Workspace 3-sense-organic was not found. Run supabase/seed.sql first.';
  end if;

  if not exists (
    select 1
    from auth.users
    where id = target_user_id
  ) then
    raise exception 'Auth user was not found. Check User UUID.';
  end if;

  insert into public.workspace_members (
    workspace_id,
    user_id,
    role
  )
  values (
    target_workspace_id,
    target_user_id,
    'owner'
  )
  on conflict (workspace_id, user_id)
  do update set role = excluded.role;
end $$;