# Cloudflare Pages Preview deployment

Create a new and independent Cloudflare Pages project. Do not reuse the existing SuperChat Marketing website project.

Recommended project name:

```text
superchat-client-dashboard-preview
```

## Build configuration

- Framework preset: `React (Vite)`
- Build command: `npm run build`
- Build output directory: `dist`
- Node.js version: `20`

Cloudflare build environment:

```text
NODE_VERSION=20
```

Application environment variables:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY
```

Use the Supabase Project URL and Publishable Key only. Never add a Secret key, Service Role Key, database password or third-party credential as a `VITE_` variable.

`.env.production.example` contains the same safe variable names for local
production-build preparation. It intentionally contains no values.

## Preview phase

1. Create the new Pages project.
2. Connect only this `superchat-client-dashboard-v1` source directory/repository.
3. Add the two environment variables to Preview.
4. Deploy to the generated `pages.dev` URL.
5. Add that Preview origin and `/reset-password` to Supabase Auth Redirect URLs.
6. Test login, logout, password recovery, protected routes and RLS.
7. Keep a rollback path and do not connect the formal subdomain.

`public/_redirects` contains:

```text
/* /index.html 200
```

This enables SPA refreshes for all Auth and `/app/*` routes.

## Formal domain gate

Do not bind `app.superchatmarketing.com` until all of these pass:

- Login and logout
- Password reset
- RLS inventory and cross-Workspace isolation
- Workspace membership
- Dashboard and support writes
- Mobile and desktop Preview acceptance
- Rollback plan

The future subdomain must use this dashboard's independent Cloudflare Pages project, never the Marketing website project.
