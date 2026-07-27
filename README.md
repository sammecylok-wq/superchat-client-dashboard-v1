# SuperChat Client Dashboard V1

Independent bilingual customer dashboard for SuperChat Marketing clients. Customers can view system health, customer activity, bookings, human handovers, safe connection status, recent events, support and permitted profile settings. It is not a Bot Builder or credential-management interface.

Future domain: `https://app.superchatmarketing.com`  
Local URL: `http://127.0.0.1:5174`

## Technology

- React 19
- Vite 6
- TypeScript
- Tailwind CSS
- React Router
- Supabase JavaScript client
- Lucide React

Node.js 20 is the deployment target.

## Install and run

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5174`.

Other commands:

```bash
npm run typecheck
npm run lint
npm run build
npm run preview
```

Production output is written to `dist/`. Preview uses `http://127.0.0.1:4174`.

## Environment variables

Copy `.env.example` to a new `.env.local` in this project root:

```dotenv
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

When either value is missing, the application shows a bilingual **Configuration Required** screen instead of a blank page or endless loading state.

Only the Supabase Project URL and Publishable Key belong in the frontend. Never add:

- Secret or Service Role Key
- Database password or connection string
- JWT secret
- WhatsApp or Telegram token
- Google or n8n credential

## Supabase connection and database

1. Follow `SUPABASE-SETUP.md`.
2. Run `supabase/migrations/001_initial_dashboard.sql`.
3. Run `supabase/seed.sql` if demo data is required.
4. Follow `supabase/SETUP-FIRST-USER.md` to create `sammecylok@gmail.com` and assign it to `3-sense-organic`.

The schema enables RLS on every business table. Clients can only read rows from an assigned Workspace. The only client business insert is a Support Request for the user's own Workspace; permitted Profile updates are restricted to `display_name`, `notification_email` and `preferred_language`.

## Authentication

The application supports:

- Email/password login
- Forgot password
- Supabase recovery session
- Password update
- Persistent and auto-refreshed session
- Protected `/app/*` routes
- Profile and Workspace membership verification
- Local sign-out

There is no public registration page. Accounts are created or invited by SuperChat administrators.

## Languages

Chinese is the default. English is available in Auth pages, the desktop Topbar and mobile menu.

- Dictionary: `src/i18n/translations.ts`
- Default/storage key: `src/i18n/types.ts`
- Provider: `src/i18n/LanguageProvider.tsx`
- Storage key: `superchat-dashboard-language`

Update both dictionary branches when adding copy. Do not create duplicate Chinese and English pages.

## Support details

Support configuration is in `src/config/appConfig.ts`:

- WhatsApp: `60183505966`
- Email: `sammecylok@gmail.com`

`createWhatsAppSupportUrl()` lives in `src/utils/support.ts` and builds an encoded message containing the Workspace, signed-in email, current path and an issue placeholder.

## Production integration

Read `integration-contract.md`. Production WhatsApp/n8n data must pass through an authenticated server-side API with trusted Workspace mapping, validation, rate limiting and idempotency before writing to Supabase.

## Cloudflare Pages Preview

Read `CLOUDFLARE-DEPLOYMENT.md`.

- Create a new independent project: `superchat-client-dashboard-preview`
- Framework: Vite
- Build: `npm run build`
- Output: `dist`
- Node.js: 20

Use only a `pages.dev` Preview URL in the first phase.

## Safety boundaries

- Do not modify the existing SuperChat Marketing website.
- Do not reuse its Cloudflare Pages project.
- Do not bind `app.superchatmarketing.com` before Auth/RLS/Preview acceptance.
- Do not expose platform credentials in any client page, table or frontend environment variable.
- Do not treat demo data as real performance; the UI labels it as Demo Data.
