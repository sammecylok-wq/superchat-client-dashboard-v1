# Build report

Project: **SuperChat Client Dashboard V1**

## Technology

- React
- Vite
- TypeScript
- Tailwind CSS
- Supabase

## Pages

- Login
- Forgot Password
- Reset Password
- Dashboard
- Connections
- Activity
- Support
- Settings
- Public 404
- App 404
- Configuration Required

## Checks

- npm install: PASS
- TypeScript: PASS
- Lint: PASS
- Production Build: PASS
- Supabase Client: PASS
- Missing Env State: PASS
- Login Route: PASS
- Protected Routes: PASS
- Dashboard: PASS
- Connections: PASS
- Activity: PASS
- Support: PASS
- Settings: PASS
- Chinese: PASS
- English: PASS
- Mobile Layout: PASS
- Desktop Layout: PASS
- RLS Migration Created: PASS
- Seed Created: PASS
- First User Instructions: PASS
- Service Role in Frontend: NO
- Secret Key in Frontend: NO
- Existing Website Modified: NO
- Existing Domain Connected: NO
- Production Deployment: NO

## Build output

- Vite: 6.4.3
- Modules transformed: 1667
- Output directory: `dist`
- SPA redirect file: `dist/_redirects`
- Application chunk: 238.75 kB (73.41 kB gzip)
- Supabase vendor chunk: 215.74 kB (55.91 kB gzip)
- React vendor chunk: 49.48 kB (17.47 kB gzip)

## Browser checks without environment values

- Routes checked: `/login`, `/forgot-password`, `/reset-password`, all five `/app/*` pages and an unknown route
- Every route displayed Configuration Required
- Blank page: NO
- Infinite loading: NO
- Chinese / English switch: PASS
- Language persistence after navigation: PASS
- Widths checked: 320, 375, 390, 430, 768, 1024, 1280, 1440
- Horizontal overflow: NONE
- Console errors or warnings: NONE

Authenticated page/API acceptance remains pending until real Supabase values, migration, user and membership are available.

## Security summary

- Ten tables enable Row Level Security in the migration.
- There is no `using (true)` or `with check (true)` policy.
- `anon` table privileges are revoked.
- Customer business writes are denied except an RLS-validated Support Request.
- Profile updates are limited by row policy and column privileges.
- Real Supabase execution and two-user isolation testing remain pending.

## Dependency audit note

`npm audit --omit=dev` currently reports two high-severity advisories inherited from React Router. The project uses a client-only `BrowserRouter` and does not use React Server Components, server actions or React Router framework mode. The audit-proposed forced change conflicts with other published advisories, so no `--force` mutation was applied. Recheck and upgrade when the upstream package publishes a non-conflicting fixed release.

## Pending

- Real Supabase environment values
- Migration execution
- Seed execution
- Auth user creation
- First Workspace membership assignment
- Live Login / Forgot Password / Reset Password acceptance
- Live two-Workspace RLS test
- Real n8n data integration
- Cloudflare Preview deployment
- Formal `app.superchatmarketing.com` connection
