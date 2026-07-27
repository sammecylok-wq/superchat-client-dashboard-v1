# QA checklist

## Project isolation

- [x] New independent `superchat-client-dashboard-v1` directory
- [x] Existing Marketing website files not modified
- [x] Existing Cloudflare project not connected
- [x] Formal domain not connected
- [x] No production deployment

## Environment and Auth

- [x] `.env.example` contains only Project URL and Publishable Key
- [x] `.env.local` and local environment variants are Git-ignored
- [x] Missing environment shows Configuration Required
- [x] Missing environment does not white-screen or loop forever
- [x] Email/password login implemented
- [x] Forgot Password implemented
- [x] Recovery Session password update implemented
- [x] No public registration route
- [x] Session persistence, refresh and URL detection configured
- [x] Protected routes wait for Auth state
- [x] Protected routes verify Profile and Workspace membership
- [x] Logout clears the local session and replaces navigation

## Pages and data

- [x] Dashboard reads Supabase and defaults empty counts to zero
- [x] No fake KPI percentages
- [x] Recent conversations limited to five
- [x] Phone masking utility added
- [x] Upcoming bookings limited to four
- [x] Human takeover list limited to four
- [x] Four connection providers only
- [x] Tokens and credentials never rendered
- [x] Activity filters and Load More implemented
- [x] Support WhatsApp URL encoded safely
- [x] Support Request uses Workspace and signed-in user
- [x] Duplicate Support submissions disabled while loading
- [x] Settings updates only permitted Profile fields
- [x] Loading, Empty, Error and Retry states included
- [x] Demo records are labelled Demo Data

## Bilingual and accessibility

- [x] Central Chinese/English dictionary
- [x] Chinese default
- [x] Language preference key `superchat-dashboard-language`
- [x] Desktop and mobile language switches
- [x] Document language updates to `zh-CN` or `en`
- [x] Skip link
- [x] Semantic headings and labels
- [x] Visible keyboard focus
- [x] Drawer overlay and Escape close
- [x] `aria-expanded` on mobile menu
- [x] Status labels include icons and text, not colour alone
- [x] Loading announcements
- [x] Reduced-motion support
- [x] Accessible native logout confirmation

## Database

- [x] 10 required tables
- [x] Required enum types
- [x] Required indexes
- [x] Updated-at triggers
- [x] Auth Profile creation trigger
- [x] Workspace membership/owner/admin functions
- [x] RLS enabled on all tables
- [x] No unrestricted policy
- [x] Anonymous table access revoked
- [x] Contacts/bookings/connections/activity are read-only for clients
- [x] Support Request insert validates Workspace membership and `auth.uid()`
- [x] Profile update limited to owner row and allowed columns
- [x] Repeatable seed with requested record counts
- [x] Seed includes no user/password/secret
- [x] First user assignment guide uses `<USER_UUID>`

## Responsive

- [x] No fixed-width dashboard content
- [x] Mobile Sidebar becomes a Drawer
- [x] KPI grid collapses safely
- [x] Long Workspace names truncate in Topbar
- [x] Lists remain readable without wide tables
- [x] Support form stacks on mobile
- [x] Language control does not overlap mobile Header
- [x] Missing-env page checked at 320px
- [x] Missing-env page checked at 375px
- [x] Missing-env page checked at 390px
- [x] Missing-env page checked at 430px
- [x] Missing-env page checked at 768px
- [x] Missing-env page checked at 1024px
- [x] Missing-env page checked at 1280px
- [x] Missing-env page checked at 1440px
- [x] No horizontal overflow in browser checks
- [x] Browser Console has no errors or warnings

## Automated checks

- [x] `npm install`
- [x] `npm run typecheck`
- [x] `npm run lint`
- [x] `npm run build`

## Pending live acceptance

- [ ] Real environment values
- [ ] Migration executed in Supabase
- [ ] Seed executed in Supabase
- [ ] `sammecylok@gmail.com` created
- [ ] Owner membership assigned
- [ ] Login/Logout tested against Supabase
- [ ] Password reset email tested
- [ ] Two-user, two-Workspace RLS isolation tested
- [ ] Support Request insert tested live
- [ ] Settings update tested live
- [ ] Authenticated Dashboard responsive layout checked with real data
- [ ] Cloudflare Pages Preview deployed
