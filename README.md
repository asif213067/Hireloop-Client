# HireLoop Client

The Next.js 16 (App Router) frontend for **HireLoop** — an AI-native career and hiring platform connecting job seekers, recruiters, and platform administrators.

> **Backend Repository / Directory:** See [HireLoop Server README](../hireloop-server/README.md) for the Express + MongoDB API documentation.

---

## Tech Stack

- **Framework:** Next.js `16.4.3` (App Router, React `19.3.1`, TypeScript `5`)
- **Styling & UI:** Tailwind CSS `4`, shadcn/ui, `@base-ui/react`, `lucide-react`, `framer-motion`, `sonner`
- **Authentication:** `better-auth` (`1.7.18`) with `@better-auth/mongo-adapter` and JWT plugin (Email/Password + Google OAuth)
- **Server-State Caching:** `@tanstack/react-query` (`^5.108.4`)
- **Payments:** `@stripe/stripe-js` & `stripe`
- **Database (Auth & SSR):** `mongodb` (`^7.8.0`)

---

## Key Features

### Public Experience
- **Landing Page (`/`):** Hero search banner, dynamic **Latest Opportunities / Jobs Picked for You** section (role-matched for signed-in seekers), platform features grid, CTA section, and footer.
- **Job Discovery (`/jobs`):** Keyword search, location, remote toggle, job type, date-posted filters, sorting, and pagination.
- **Job Details (`/jobs/[id]`):** Full job breakdown, compensation, requirements, responsibilities, **About Company** sidebar card, Save Job, and Apply Now actions.
- **Public Seeker Profiles (`/profiles/[id]`):** Read-only candidate profile with experience, education, projects, skills, languages, links, and resume preview.
- **Company Overview (`/company`):** Public platform overview and mission page.

### Role-Based Dashboards
- **Seeker (`/dashboard/seeker`):**
  - Dashboard Overview with application/saved-job/interview/offer metrics and recent activity.
  - My Applications (`/dashboard/seeker/applications`) with active/archived tabs and status tracking.
  - Saved Jobs (`/dashboard/seeker/saved-jobs`) with closing-soon indicators and unsave actions.
  - Billing & Subscription (`/dashboard/seeker/billing`) for Free/Pro status, payment history, cancel, and reactivate flows.
  - Settings (`/dashboard/seeker/settings`) for personal info, profile photo upload (ImgBB), password change, professional details (headline, bio, skills, experience, education, projects, languages, links), and resume upload.
- **Recruiter (`/dashboard/recruiter`):**
  - Dashboard Overview with job post counts, applicant counts, and recent applications.
  - Create & Edit Jobs (`/dashboard/recruiter/jobs/new`, `/dashboard/recruiter/jobs/[id]/edit`) with complete-company-profile guard.
  - Manage Jobs (`/dashboard/recruiter/jobs`) with active/expired status and delete confirmation.
  - Candidate Applications (`/dashboard/recruiter/applications`) with job/status filters, status updates, and links to candidate profiles.
  - Settings (`/dashboard/recruiter/settings`) with **Edit -> Save / Cancel** workflow for Personal Information and Company Information (including company logo upload) plus role switching.
- **Admin (`/dashboard/admin`):**
  - Dashboard Overview (`/dashboard/admin`) with platform metrics, 30-day deltas, CSV export, and 5 most recent subscription transactions.
  - User Management (`/dashboard/admin/users`) with role filter (`All Roles`, `Seekers`, `Recruiters`), CSV export, role switching, suspend/activate, delete, and 15-per-page pagination.
  - Company Management (`/dashboard/admin/companies`) with search, status/industry filters, company detail modal, suspend/activate, and 15-per-page pagination.
  - Job Management (`/dashboard/admin/jobs`) with Engagement Rate, Avg. Time to Fill, Total Applications, status/category filters, view/delete actions, and 15-per-page pagination.
  - Payments & Subscriptions (`/dashboard/admin/payments`) with revenue metrics, `Monthly`/`Yearly`/`All Plans` filtering, CSV export, and 15-per-page pagination.
  - Admin Settings (`/dashboard/admin/settings`) with editable profile photo (upload, change, remove) and read-only identity fields.

### Shared Dashboard Systems
- **Shared Topbar & Notifications:** Minimal topbar with sidebar toggle/mobile drawer and a real-time `<NotificationBell />` popover supporting unread count badges, mark-as-read, mark-all-as-read, delete, and deep-link navigation.
- **Smart Data Caching (`@tanstack/react-query`):** Centralized in `lib/query-config.ts` and `components/providers/query-provider.tsx`:
  - Admin Overview: `2 minutes`
  - Job Listings & Job Details: `5 minutes` (both TanStack Query and Next.js `revalidate = 300`)
  - Profile & Settings: `5 minutes`
  - Payments & Stripe: `0` (on-demand only, no background polling)
  - Notifications: `30 seconds`
  - Automatic `queryClient.clear()` on sign-out or user/account switch to prevent cross-account cache leakage.
- **Loading States & Custom 404s:** Dedicated `loading.tsx` skeletons and custom `not-found.tsx` boundaries (`NotFoundView`) for global routes, dashboards, jobs, and profiles.

---

## Folder Structure

```text
hireloop-client/
├── app/
│   ├── (site)/                  # Public routes (landing, /jobs, /company, /profiles/[id], /checkout, auth)
│   ├── api/                     # Next.js API routes (Better Auth handler, profile avatar upload/delete)
│   ├── dashboard/               # Role-guarded dashboards (/seeker, /recruiter, /admin) + shared loading/not-found
│   ├── globals.css              # Tailwind v4 & dark theme CSS tokens
│   ├── layout.tsx               # Root layout, fonts, QueryProvider, Toaster
│   └── not-found.tsx            # Global custom 404 page
├── components/
│   ├── auth/                    # Sign-in, sign-up, Google OAuth, sign-out (clears query cache)
│   ├── checkout/                # Stripe checkout form & receipt actions
│   ├── dashboard/               # Shared shell, sidebar, topbar, NotificationBell, role views
│   ├── jobs/                    # Job cards, filters, ApplyButton, SaveButton
│   ├── landing/                 # Hero, LatestJobsSection, FeaturesSection, CtaSection
│   ├── profile/                 # Public seeker profile sections
│   ├── providers/               # QueryProvider with session-change cache isolation
│   ├── shared/                  # Navbar, Footer, Logo, UserAvatar, NotFoundView, PageLoading
│   └── ui/                      # shadcn/ui primitives (button, dialog, input, separator, sheet, sonner)
├── lib/                         # API clients, auth/session helpers, validation, query-config.ts
├── public/images/               # Static assets (logo, hero globe, cta-bg, partner logos)
├── scripts/
│   └── seed-demo.mjs            # Idempotent database demo seeder
├── .env.example                 # Safe environment variable template
└── package.json
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in your values (never commit `.env`):

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SERVER_BASE_URL` | Yes | Base URL of the HireLoop Express server (e.g., `http://localhost:5000`) |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public URL of the Next.js client (e.g., `http://localhost:3000`) |
| `BETTER_AUTH_SECRET` | Yes | Secret key used by Better Auth to sign sessions/tokens |
| `BETTER_AUTH_URL` | Yes | Canonical Better Auth base URL (must match server `BETTER_AUTH_URL`) |
| `MONGODB_CLIENT` | Yes | MongoDB connection string |
| `MONGODB_NAME` | Yes | MongoDB database name |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth client ID for social sign-in |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth client secret |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Optional | ImgBB API key used server-side in `/api/profile/avatar` for image uploads |
| `STRIPE_PUBLISHABLE_KEY` | Optional | Stripe publishable key for checkout |
| `STRIPE_SECRET_KEY` | Optional | Stripe secret key (if used by server/client checkout integration) |

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   Create `.env` from `.env.example` and ensure the [HireLoop Server](../hireloop-server/README.md) is running.

3. **Run development server:**
   ```bash
   npm run dev
   ```

4. **Optional — Seed Demo Data (non-production only):**
   ```bash
   npm run seed
   ```
   See [DEMO_SEEDING.md](../DEMO_SEEDING.md) for demo login credentials and safety guards.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type check (`tsc --noEmit`) |
| `npm run format` | Format files with Prettier |
| `npm run seed` | Seed demo accounts, companies, jobs, applications, and payments |

---

## Deployment

- Build the application with `npm run build` and start with `npm run start` (or deploy to Vercel).
- Set all production environment variables (`NEXT_PUBLIC_SERVER_BASE_URL`, `NEXT_PUBLIC_SITE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `MONGODB_CLIENT`, `MONGODB_NAME`, Stripe/OAuth keys).
- Ensure `NEXT_PUBLIC_SERVER_BASE_URL` points to your deployed Express server and that `BETTER_AUTH_URL` matches the deployed client origin so JWKS verification succeeds.
