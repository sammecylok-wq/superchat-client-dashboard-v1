# Supabase setup

## 1. Get the safe frontend values

In the correct Supabase project, open **Project Settings → API**:

- Copy the **Project URL**.
- Copy the **Publishable key** (the public client key shown by Supabase).

Do not use a Secret key, `service_role`, database password, direct connection string or JWT secret in this project.

## 2. Create `.env.local`

Create this file in the project root:

`superchat-client-dashboard-v1/.env.local`

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

`.env.local` is Git-ignored. Restart `npm run dev` after changing it.

## 3. Run the migration

1. Open **Supabase Dashboard → SQL Editor**.
2. Run the files in `supabase/migrations` in filename order:
   - `001_initial_dashboard.sql`
   - `002_add_member_workspace_role.sql`
   - `003_auto_assign_new_users.sql`
3. Run each file as a separate query so PostgreSQL commits the new `member`
   enum value before the next migration uses it.
4. Review the output and confirm there are no SQL errors.

Together, the migrations create the dashboard schema, RLS policies and Auth
trigger. Every new Auth user receives a profile and a `member` membership in
the default Workspace. Existing memberships are not overwritten, so the
current owner remains `owner`.

## 4. Run the demo seed

After the migration:

1. Open a new SQL Editor query.
2. Copy all of `supabase/seed.sql`.
3. Run it.

The seed is repeatable. It creates or updates the `3-sense-organic` Workspace and clearly marked demo records:

- 4 contacts
- 4 conversations
- 3 bookings
- 2 handover events
- 4 connections
- 8 activity logs

It never creates Auth users, passwords or secrets.

## 5. Create and assign the first user

Follow `supabase/SETUP-FIRST-USER.md`:

1. Create `sammecylok@gmail.com` under **Authentication → Users**.
2. Copy its UUID.
3. Run the documented SQL with `<USER_UUID>` replaced.
4. Verify role `owner` and Workspace `3-sense-organic`.

## 6. Confirm Email authentication

Under **Authentication → Providers**, confirm Email is enabled. This application has no public registration page; users are created or invited by a SuperChat administrator.

## 7. Configure Auth URLs

Under **Authentication → URL Configuration**:

Local Site URL:

```text
http://127.0.0.1:5174
```

Local Redirect URLs:

```text
http://127.0.0.1:5174/**
http://127.0.0.1:5174/reset-password
```

Future production Site URL:

```text
https://app.superchatmarketing.com
```

Future production Redirect URLs:

```text
https://app.superchatmarketing.com/**
https://app.superchatmarketing.com/reset-password
```

Do not add or use the production URLs until Preview, Auth and RLS acceptance is complete.

## 8. Test Forgot Password

1. Open `/forgot-password`.
2. Enter the test user email.
3. Confirm a reset email arrives.
4. Open its link.
5. Confirm `/reset-password` receives a valid recovery session.
6. Enter two matching passwords of at least 8 characters.
7. Confirm login with the new password.

## 9. Check RLS

Run this inventory query in SQL Editor:

```sql
select schemaname, tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in (
    'workspaces', 'profiles', 'workspace_members', 'contacts', 'conversations',
    'bookings', 'handover_events', 'connections', 'activity_logs', 'support_requests'
  )
order by tablename;
```

Every row must show `rowsecurity = true`.

Check policies:

```sql
select tablename, policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public'
order by tablename, policyname;
```

There must be no unrestricted `using (true)` or `with check (true)` policy.

## 10. Test cross-Workspace isolation

1. Create a second temporary Workspace and a second Auth user.
2. Assign User B only to Workspace B.
3. Add one demo contact to Workspace B through the SQL Editor.
4. Sign in as User A and query the dashboard. User A must not see Workspace B or its contact.
5. Sign in as User B. User B must not see 3 Sense records.
6. From the browser, attempt a Support Request with the other Workspace UUID. RLS must reject it.
7. Attempt direct updates to `connections` and inserts to `contacts` with the authenticated client. PostgreSQL privileges/RLS must reject them.

Full test cases are recorded in `security-review.md`.

## 11. Clear demo data

Run only after checking the target project:

```sql
begin;
delete from public.activity_logs where is_demo = true;
delete from public.handover_events where is_demo = true;
delete from public.bookings where is_demo = true;
delete from public.conversations where is_demo = true;
delete from public.connections where is_demo = true;
delete from public.contacts where is_demo = true;
commit;
```

This keeps the Workspace and Auth users while removing demo business records.
