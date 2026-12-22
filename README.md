# Zenith College and Career Prep — Website

A Next.js 15 (App Router) marketing + admin site for **Zenith College and Career Prep**, an early-college STEAM high school being designed with the Maryvale community of Phoenix, approved by the Arizona State Board for Charter Schools and opening with its first class of ninth graders in August 2027.

## Stack

- **Framework**: Next.js 15 (App Router, React 19, Server Components)
- **Styling**: Tailwind CSS 4 (CSS-based `@theme` in `app/globals.css`)
- **Typography**: Montserrat via `next/font/google` (Light/Regular/Medium/SemiBold/Bold)
- **Database**: Postgres via `@vercel/postgres` *(see "Database driver migration" below)*
- **Email**: Resend (`resend` npm package)
- **Forms**: Server Actions + Zod validation
- **Admin auth**: named logins (email and password, scrypt-hashed in the `admin_users` table) with two roles, **School** and **Board**, plus a **developer** login that is the `ADMIN_PASSWORD` environment variable. Sign-in is an HMAC-signed httpOnly cookie that is re-checked against the database on every request, so switching someone off, resetting their password, or changing their role signs them out at once, and changing `ADMIN_PASSWORD` signs out every developer session. What each role can open is one list in `lib/admin-access.ts`.
- **Icons**: lucide-react

## Local setup

```bash
npm install
cp .env.local.example .env.local
# Fill in real values for at least ADMIN_PASSWORD (everything else is optional
# for local dev — DB and email gracefully no-op when unset).
npm run dev
```

Open <http://localhost:3000>.

### Graceful fallbacks

The site is designed to **build and run with zero env vars set**:

- If `POSTGRES_URL` is not set, every database call is a no-op and admin lists render empty states. In **local development** form submissions still return success messages but are **not persisted**. In **production** the public forms instead refuse with an error and log `[zenith][db] ... REFUSED`, so a family is never thanked for an entry that was discarded.
- If `RESEND_API_KEY` is not set, emails are logged to the dev console instead of sent. Form submissions still succeed.
- If `ADMIN_PASSWORD` is not set, the **developer** login is disabled (intentional). Named logins still work, but with no `AUTH_SECRET` or `ADMIN_PASSWORD` in production nothing can be signed, so sign-in fails closed.

When you're ready to wire things up, add the variables to `.env.local` and restart `npm run dev`.

## Initializing the database

After `POSTGRES_URL` and `ADMIN_PASSWORD` are set:

```bash
# locally
curl -X POST "http://localhost:3000/api/init?password=YOUR_ADMIN_PASSWORD"

# in production (after deploy)
curl -X POST "https://zenithccprep.org/api/init?password=YOUR_ADMIN_PASSWORD"
```

You can also visit the URL in a browser. The route is idempotent — it uses `CREATE TABLE IF NOT EXISTS` for all six tables (`families`, `community`, `partners`, `surveys`, `contacts`, `updates`).

## Admin

- Sign in at `/admin/login`. The developer signs in with `ADMIN_PASSWORD` (the **Developer sign-in** link), opens **Logins**, and creates each person's login. The site shows a temporary password once; the person chooses their own at first sign-in. Run `/api/init` after deploying to create the `admin_users` table.
- Dashboard, per-table list views, CSV export, and updates CRUD all live under `/admin/*`.
- Sign out clears the auth cookie.

CSV exports stream from `/api/admin/export/{families|community|partners|surveys|contacts}` and require an authenticated admin session.

## Deploy on Vercel

1. Push this repo to GitHub.
2. Import the project on Vercel.
3. Set environment variables in **Project → Settings → Environment Variables**:
   - `POSTGRES_URL` (provision a Postgres integration from the Vercel Marketplace, e.g. Neon)
     - Storage integrations may expose this prefixed (e.g. `ZenStore_POSTGRES_URL`). `lib/db.ts`
       only reads the unprefixed names, so an unprefixed `POSTGRES_URL` must exist.
   - `RESEND_API_KEY`, `EMAIL_FROM`, `NOTIFICATION_EMAIL`
   - `ADMIN_PASSWORD`, optionally `AUTH_SECRET`
   - `NEXT_PUBLIC_SITE_URL`: optional. If set, it must be `https://www.zenithccprep.org` (with www), the address the site is served from. The bare domain redirects to www, so pointing search engines at it sends them to a redirect.
   - `NEXT_PUBLIC_APPLICATION_URL`: where Apply Now goes. Use `/apply` (the on-site application page that embeds the Cognito form) or a full `https://` link. Unset, the site's main button is "Join the interest list". When set, **Apply Now** becomes the main button site-wide (home banner and hero, floating button, footer, Get Involved, family email) and the interest list becomes a smaller option. The enrollment pop-up is set separately in the admin under Site settings.
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` (bot protection on the public forms)
4. Deploy.
5. Run `POST /api/init?password=…` once to create tables.

Environment variables are injected at build time, so **changing one requires a redeploy**
before it takes effect.

### Deploying changes

**Vercel's Production Branch must match this repo's default branch (`main`).** If they differ,
every push builds a *preview* instead — no error, no warning, and the live domain silently keeps
serving whatever was last promoted. This repo once sat three months and four merged PRs behind
production for exactly that reason. Check it under **Project → Settings → Git → Production
Branch**.

After merging, confirm the change actually went live rather than trusting a green build:

- The deployment should report `target: "production"` and hold the custom domain aliases. A
  deployment with `target: null` is a preview, whatever its build status.
- Load the live site and look at the thing you changed.

A preview deployment aliased onto a production domain is not a substitute: Vercel serves previews
with `X-Robots-Tag: noindex`, which would deindex the site. Promote properly instead.

Schema changes need `POST /api/init?password=…` re-run against the **new** deployment — running it
before the code is live executes the old bundle and creates nothing new. Prefer the header form so
the password stays out of browser history and request logs:

```bash
curl -X POST -H "Authorization: Bearer $ADMIN_PASSWORD" https://zenithccprep.org/api/init
```

## Project structure

```
app/
  layout.tsx                     # Root: <html>, fonts, metadata
  globals.css                    # Tailwind theme (brand colors, typography)
  (site)/                        # Public site (header + footer)
    layout.tsx
    page.tsx                     # Home
    our-story/page.tsx
    our-leadership/page.tsx
    faq/page.tsx
    get-involved/page.tsx
    contact/page.tsx
    updates/page.tsx
    updates/[slug]/page.tsx
  admin/
    login/page.tsx               # Public-facing login
    (panel)/                     # Auth-gated admin shell
      layout.tsx
      page.tsx                   # Dashboard
      families/page.tsx
      community/page.tsx
      partners/page.tsx
      surveys/page.tsx
      contacts/page.tsx
      updates/page.tsx           # Manage posts
      updates/new/page.tsx
      updates/[id]/edit/page.tsx
  actions/                       # Server actions
    family.ts community.ts partner.ts survey.ts contact.ts update.ts
  api/
    init/route.ts                # DB initialization (password-gated)
    admin/login/route.ts
    admin/logout/route.ts
    admin/export/[type]/route.ts # CSV export
components/                      # Shared UI
  Header.tsx Footer.tsx Logo.tsx Section.tsx CometBackdrop.tsx BoardSilhouette.tsx
  forms/                         # FamilyForm, CommunityForm, PartnerForm, SurveyForm, ContactForm, FormStatus, SubmitButton
  admin/                         # SubmissionTable, UpdateForm, LoginForm, LogoutButton, DeleteUpdateButton
lib/
  db.ts                          # Postgres client + safeSql/safeQuery + initDatabase
  email.ts                       # Resend wrapper + branded HTML templates
  auth.ts                        # HMAC cookie auth
  validators.ts                  # Zod schemas + ActionState helpers
  cn.ts
middleware.ts                    # Gates /admin/* (admin/login excluded)
public/brand/                    # Logo PNGs (full-dark, full-light, mark, wordmark variants, shield variants)
_source/                         # Original source materials (brand guidelines, strategy memo, punch list) — git-ignored
```

## Brand specs (applied)

| Token | Value | Use |
| --- | --- | --- |
| `midnight` | `#06243F` | Primary navy |
| `ion` | `#BEE5EE` | Light blue accent |
| `eventide` | `#42778C` | Mid teal-blue |
| `aurora` | `#6AAD8D` | Green-blue accent |
| `ion-soft` | `#EFF8FB` | Near-white background |
| `midnight-soft` | `#C1C8CF` | Functional grey |
| `--font-sans` | Montserrat | Body + headings |

Tailwind 4 generates utilities from these tokens (e.g. `bg-midnight`, `text-eventide`, `border-ion`). Expanded tints (`*-75`, `*-50`, `*-25`) follow the guideline's percentage scale.

## Content gaps (team to provide)

Items the site is rendering with placeholder treatments:

1. **Board headshots** — currently rendered as branded silhouettes. Drop final headshots into `/public/board/{firstname-lastname}.jpg`, then wire them into `app/(site)/our-leadership/page.tsx`.
2. **Full founder + board bios** — currently render "Full bio coming soon." Provide bio copy and we'll switch the placeholder text out.
3. **Hero photography** — intentionally **not** included (no AI imagery, no unlicensed photography). Currently using a brand-colored SVG comet motif. Replace with licensed photography of Maryvale or community work when available.
4. **Charter timeline milestones** — `/updates` is empty until the first post is published from `/admin/updates/new`.
5. **Specific opening date** — the FAQ says "Target opening: Fall 2027". Tighten this once authorization timeline is firm.
6. **Verified Resend sender domain** — `EMAIL_FROM` needs to point to a domain verified on your Resend account.

## Database driver migration

`@vercel/postgres` is marked deprecated as of early 2026. It still works against any standard Postgres connection string. When you're ready to swap, the canonical Vercel migration target is **`@neondatabase/serverless`** (one-click via `vercel integration add neon`). The query surface in `lib/db.ts` is intentionally narrow — `safeSql` (template tag) and `safeQuery` (positional params) — so the driver swap should be a single-file change.

## Acceptance checklist

- [x] Responsive on mobile, tablet, desktop
- [x] All five forms submit through Server Actions (Family, Community, Partner, Survey, Contact)
- [x] Submissions persist to Postgres when configured, no-op safely when not
- [x] Notification + confirmation emails sent via Resend when configured
- [x] Admin login → httpOnly cookie → middleware protects `/admin/*`
- [x] CSV export per submission type
- [x] Updates CRUD (create / edit / delete) from `/admin/updates`
- [x] Brand colors + Montserrat applied via Tailwind config
- [x] No AI-generated or unlicensed photography
- [x] TypeScript strict mode (no `any` in app code)
- [x] `npm run build` succeeds with zero errors

## Scripts

```bash
npm run dev      # local dev with HMR
npm run build    # production build
npm run start    # serve the production build
npm run lint     # ESLint
```
