# Security review

Project: SuperChat Client Dashboard V1  
Review scope: source code and SQL migration before real Supabase values are added.

## Static review

| Check | Result | Evidence |
|---|---|---|
| Service Role in frontend | NO | No Service Role variable or client initialisation exists |
| Secret Key in frontend | NO | Only `VITE_SUPABASE_PUBLISHABLE_KEY` is accepted |
| Database password in frontend | NO | No connection string or database password variable exists |
| Publishable Key hardcoded | NO | Read only from `import.meta.env` |
| `.env.local` ignored | PASS | `.gitignore` includes `.env.local` and `.env.*.local` |
| Secrets printed to Console | NO | Configuration page never prints environment values |
| All business tables include `workspace_id` | PASS | Contacts, conversations, bookings, handovers, connections, activity and support |
| RLS enabled on all 10 tables | PASS in migration | Explicit `alter table ... enable row level security` |
| `using (true)` policy | NONE |
| `with check (true)` policy | NONE |
| Anonymous business reads | DENIED in migration | All table privileges revoked from `anon` |
| Client updates Connections | DENIED | No update policy; update privilege revoked |
| Client inserts Contacts | DENIED | No insert policy; insert privilege revoked |
| Client creates own Support Request | ALLOWED | Membership + `created_by = auth.uid()` check |
| Client forges Support Workspace | DENIED | `is_workspace_member(workspace_id)` validates against membership |
| Client updates another Profile | DENIED | RLS requires Profile id = `auth.uid()` |
| Client changes restricted Profile columns | DENIED | Column-level update grant allows only three fields |

## Workspace isolation model

`is_workspace_member(target_workspace_id)`:

- Reads `auth.uid()` internally.
- Does not accept a user ID from the browser.
- Is `security definer` with a fixed empty `search_path`.
- Avoids recursive Workspace membership RLS.
- Grants execute only to `authenticated`.

Every business-table SELECT policy calls this function using the row's own `workspace_id`. A browser-provided Workspace UUID is therefore not sufficient to gain access.

`is_superchat_admin()` preserves the role model, but a browser never grants itself that role. Membership rows cannot be inserted or updated by normal authenticated clients.

## Live Supabase tests required

These are pending until the user adds real environment values and runs the migration.

### Test A — anonymous access

Using a fresh anonymous Supabase client, query each business table. Expected: no readable rows / permission denied according to PostgREST behaviour.

### Test B — User A cannot read Workspace B

1. Create Workspaces A and B through SQL Editor.
2. Create Auth Users A and B.
3. Assign each user only to its own Workspace.
4. Insert one uniquely identifiable demo record per Workspace through SQL Editor.
5. Sign in as User A and query all business tables.
6. Confirm only Workspace A rows appear.
7. Repeat as User B.

### Test C — forged Support Request

As User A, attempt an insert with Workspace B's UUID and `created_by = User A`. Expected: RLS rejection.

Attempt an insert with Workspace A but `created_by = User B`. Expected: RLS rejection.

Attempt an insert with Workspace A and `created_by = User A`. Expected: success.

### Test D — forbidden writes

As a normal owner/staff client, attempt:

- Insert/update/delete on `contacts`
- Update `bookings`
- Update `connections`
- Insert `activity_logs`
- Insert/update `workspace_members`

Expected: permission denied.

### Test E — Profile limits

As User A:

- Update User A `display_name`: success.
- Update User A `notification_email`: success.
- Update User A `preferred_language`: success.
- Update User B profile: denied.
- Update User A `email`, `id`, or timestamps: denied by column privileges.

## Migration review

- Profile creation trigger safely handles a null/empty Email and uses `on conflict do nothing`.
- Updated-at trigger uses `security invoker` and fixed search path.
- Permission functions use `security definer`, fixed search path and `auth.uid()`.
- No policy grants unrestricted access.
- Production data writers are intentionally absent from the browser.

Final live RLS status remains pending until migration execution and two-user isolation tests are completed in the real Supabase project.

## Dependency audit

`npm audit --omit=dev` reports two high-severity React Router advisories. This application uses only client-side `BrowserRouter`; it does not use React Server Components, server actions, SSR, framework mode, loaders or actions implicated by the current advisory descriptions. npm's forced remediation currently conflicts with other router advisories, so `npm audit fix --force` was not used. This should be rechecked before Preview deployment and upgraded when a non-conflicting fixed release is available.
