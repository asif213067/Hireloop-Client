# HireLoop — Client Application

[![Next.js](https://img.shields.io/badge/Next.js-16.4.3-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-blue?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-5.108.4-FF4154?style=flat&logo=react-query)](https://tanstack.com/query)
[![Better Auth](https://img.shields.io/badge/Better_Auth-1.7.18-black?style=flat)](https://www.better-auth.com/)

The **HireLoop Client** is a modern, dark-themed Next.js App Router frontend for the HireLoop career and recruitment platform. It delivers public job discovery, candidate profiles, role-based dashboards (**Seeker**, **Recruiter**, **Admin**), Stripe subscription checkout, real-time notifications, and smart client-side caching.

---

## Project Links

- **Live Site:** [HireLoop](https://hireloop-by-asif.vercel.app/)
- **Server Repository:** [HireLoop Server](https://github.com/asif213067/Hireloop-Server)

---

## Table of Contents

- [Architecture & Design Overview](#architecture--design-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Project Directory Structure](#project-directory-structure)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Caching & State Management](#caching--state-management)
- [Loading States & Error Handling](#loading-states--error-handling)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Author](#author)

---

## Architecture & Design Overview

HireLoop uses a decoupled client-server architecture:

```mermaid
flowchart LR
    Client["HireLoop Next.js Client<br>(Better Auth, SSR & TanStack Query)"] <-->|REST API + Bearer EdDSA JWT| Server["HireLoop Express Server<br>(Port 5000)"]
    Client <-->|Auth & Avatar Updates| DB[(MongoDB)]
    Server <-->|Collections & Indexes| DB
    Server <-->|Checkout & Webhooks| Stripe["Stripe Payment Gateway"]
```

- **Next.js Client (`http://localhost:3000`)** handles SSR/App Router pages, Better Auth sessions (Email/Password + Google OAuth), JWT issuance via `/api/auth/token`, ImgBB image uploads (`/api/profile/avatar`), and TanStack Query caching.
- **Express Server (`http://localhost:5000`)** verifies Better Auth EdDSA JWTs against `/api/auth/jwks`, enforces role-based access control, and serves job, application, profile, notification, payment, and admin APIs.

---

## Key Features

1. **Dynamic Landing Page & Job Discovery:**
   - Hero search bar, dynamic **Latest Opportunities / Jobs Picked for You** section (prioritizing role-matched openings for signed-in seekers), features grid, CTA section, and responsive footer.
   - Public `/jobs` browsing with keyword search, location, remote toggle, job type, date posted, sorting, and pagination.
   - Public `/jobs/[id]` details page with salary/location/type tiles, responsibilities, requirements, and recruiter-provided **About Company** sidebar card.
   - Public `/profiles/[id]` read-only seeker profile with experience, education, projects, skills, languages, links, and resume viewer.
2. **Authentication & Role-Based Access Control (RBAC):**
   - Email/password and Google OAuth powered by Better Auth (`lib/auth.ts`).
   - Route protection via `requireRole("seeker" | "recruiter" | "admin")` in `lib/session.ts`.
3. **Seeker Dashboard (`/dashboard/seeker`):**
   - Overview stats and recent activity, My Applications (`active` / `archived`), Saved Jobs, Billing & Subscription management, and Settings (Personal Info, Professional Details, Languages, Profile Photo, Change Password, Resume).
4. **Recruiter Dashboard (`/dashboard/recruiter`):**
   - Overview stats and recent applicants, Create/Edit Job Postings (guarded by complete company profile), Manage Jobs, Candidate Applications with status updates, and Settings with **Edit -> Save / Cancel** mode for Personal and Company profiles plus role switching.
5. **Admin Console (`/dashboard/admin`):**
   - **Overview:** Platform stats, 30-day growth deltas, CSV report export, and 5 most recent transactions.
   - **Users:** Role filter (`All Roles`, `Seekers`, `Recruiters`), CSV export, role switching, suspend/activate, delete, and 15-per-page pagination.
   - **Companies:** Search, status/industry filters, company details modal with job listings, suspend/activate, and 15-per-page pagination.
   - **Jobs:** Engagement Rate, Avg. Time to Fill, Total Applications, status/category filters, view/delete, and 15-per-page pagination.
   - **Payments:** Revenue stats, `All Plans` / `Monthly` / `Yearly` filter, CSV export, and 15-per-page pagination.
   - **Settings:** Editable profile photo (upload, change, remove) and read-only identity fields.
6. **Shared Topbar & Notification Bell:**
   - Clean dashboard topbar with sidebar toggle/mobile drawer and a `<NotificationBell />` popover with unread counts, relative timestamps, mark-as-read, mark-all-as-read, delete, and deep-link navigation.

---

## Technology Stack

| Dependency | Version | Purpose |
| :--- | :--- | :--- |
| **Next.js** | `16.4.3` | React App Router framework, SSR, and API routes |
| **React** | `19.3.1` | UI rendering library |
| **TypeScript** | `5` | Static type checking |
| **Tailwind CSS** | `4` | Utility-first styling and dark theme tokens |
| **@tanstack/react-query** | `^5.108.4` | Server-state caching, invalidation, and background refetching |
| **better-auth** | `^1.7.18` | Authentication, sessions, OAuth, and JWT plugin |
| **mongodb** | `^7.8.0` | MongoDB adapter and SSR/API database queries |
| **@stripe/stripe-js** | `^10.3.0` | Stripe Checkout client integration |
| **lucide-react** | `^1.69.0` | Icon library |
| **framer-motion** | `^14.10.1` | Landing page reveal animations |
| **sonner** | `^2.0.8` | Toast notifications |

---

## Project Directory Structure

```text
hireloop-client/
├── app/
│   ├── (site)/                  # Public pages (/, /jobs, /jobs/[id], /company, /profiles/[id], /checkout, auth)
│   ├── api/
│   │   ├── auth/[...all]/       # Better Auth API route handler
│   │   └── profile/avatar/      # ImgBB upload (POST) and photo removal (DELETE)
│   ├── dashboard/               # Role-guarded dashboards (/seeker, /recruiter, /admin) + loading/not-found
│   ├── globals.css              # Tailwind v4 theme variables
│   ├── layout.tsx               # Root layout, fonts, QueryProvider, Toaster
│   └── not-found.tsx            # Global custom 404 page
├── components/
│   ├── auth/                    # Sign-in, sign-up, Google OAuth, SignOutButton
│   ├── checkout/                # Stripe checkout & receipt actions
│   ├── dashboard/               # Shared shell, sidebar, topbar, NotificationBell, Seeker/Recruiter/Admin views
│   ├── jobs/                    # Job cards, filters, ApplyButton, SaveButton
│   ├── landing/                 # Hero, LatestJobsSection, FeaturesSection, CtaSection
│   ├── profile/                 # Public seeker profile sections
│   ├── providers/               # QueryProvider with per-user cache clearing
│   ├── shared/                  # Navbar, Footer, Logo, UserAvatar, NotFoundView, PageLoading
│   └── ui/                      # shadcn/ui components
├── lib/                         # API clients, auth/session helpers, validation, query-config.ts
├── public/images/               # Static branding & background assets
├── scripts/
│   └── seed-demo.mjs            # Idempotent demo database seeder
├── .env.example                 # Safe environment variable template
└── package.json
```

---

## Installation & Setup

### Prerequisites
- **Node.js:** v18.0.0 or higher
- **MongoDB:** Running MongoDB Atlas or local instance
- **HireLoop Server:** Running on `http://localhost:5000` (see [Server README](../hireloop-server/README.md))

### 1. Navigate & Install Dependencies
```bash
cd hireloop-client
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and populate your values:
```ini
NEXT_PUBLIC_SERVER_BASE_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000

BETTER_AUTH_SECRET=your_better_auth_secret_here
BETTER_AUTH_URL=http://localhost:3000

MONGODB_CLIENT=your_mongodb_connection_uri_here
MONGODB_NAME=hireloopDB

GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key_here

STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
```

### 3. (Optional) Seed Demo Data
Populate 36 demo accounts (1 Admin, 10 Recruiters, 25 Seekers), 64 job listings, applications, saved jobs, payments, and notifications (blocked in `NODE_ENV=production`):
```bash
npm run seed
```
All seeded accounts share the demo password `HireLoopDemo@2026`. See [DEMO_SEEDING.md](../DEMO_SEEDING.md) for details.

### 4. Start the Client
```bash
npm run dev
```
The client will run at `http://localhost:3000`.

---

## Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_SERVER_BASE_URL` | **Yes** | Base URL of the HireLoop Express server |
| `NEXT_PUBLIC_SITE_URL` | **Yes** | Canonical URL of the Next.js frontend |
| `BETTER_AUTH_SECRET` | **Yes** | Secret key for signing Better Auth sessions |
| `BETTER_AUTH_URL` | **Yes** | Canonical Better Auth base URL (must match server `BETTER_AUTH_URL`) |
| `MONGODB_CLIENT` | **Yes** | MongoDB connection URI |
| `MONGODB_NAME` | **Yes** | MongoDB database name |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth Client Secret |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Optional | ImgBB API key used server-side in `/api/profile/avatar` |
| `STRIPE_PUBLISHABLE_KEY` | Optional | Stripe publishable key |
| `STRIPE_SECRET_KEY` | Optional | Stripe secret key |

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production Next.js bundle |
| `npm run start` | Start Next.js production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type check (`tsc --noEmit`) |
| `npm run format` | Format code with Prettier |
| `npm run seed` | Seed demo data into non-production MongoDB |

---

## Caching & State Management

Centralized in `lib/query-config.ts` and `components/providers/query-provider.tsx`:

- **Admin Overview:** `2 minutes` (`120_000 ms`)
- **Job Listings & Job Details:** `5 minutes` (`300_000 ms`, aligned with `REVALIDATE_SECONDS = 300` in `lib/public-jobs.ts`)
- **Profile & Settings:** `5 minutes` (`300_000 ms`) with immediate cache updates on save
- **Payments & Stripe:** `0 ms` (on-demand only; `gcTime: 0`, `refetchOnWindowFocus: false`)
- **Notifications:** `30 seconds` (`30_000 ms`) with optimistic read/delete updates
- **Session Isolation:** `QueryProvider` and `SignOutButton` automatically run `queryClient.clear()` on sign-out or account change.

---

## Loading States & Error Handling

- Layout-matched `loading.tsx` skeletons (`components/shared/page-loading.tsx`) across `(site)`, `/jobs`, `/jobs/[id]`, `/profiles/[id]`, and `/dashboard`.
- Custom dark-themed `not-found.tsx` boundaries (`components/shared/not-found-view.tsx`) for root 404s, missing jobs, missing candidate profiles, and invalid dashboard routes.

---

## Deployment

- Build with `npm run build` and start with `npm run start` (or deploy on Vercel).
- Configure all required environment variables in your hosting provider, ensuring `BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL` match the deployed frontend origin and `NEXT_PUBLIC_SERVER_BASE_URL` points to the deployed backend API.

---

## Troubleshooting

### 1. API calls fail with `401 Unauthorized`
- **Cause:** `BETTER_AUTH_URL` mismatch between `hireloop-client` and `hireloop-server`.
- **Solution:** Ensure `BETTER_AUTH_URL` matches exactly on both client and server so JWKS verification succeeds.

### 2. Profile image upload fails
- **Cause:** Missing `NEXT_PUBLIC_IMGBB_API_KEY` in `hireloop-client/.env`.
- **Solution:** Set a valid ImgBB API key in `.env` and restart the dev server.

---

## Author

**Asif Hosen**  
Full-Stack Developer

- Website: https://asif-hosen.vercel.app/
- GitHub: https://github.com/asif213067
- LinkedIn: https://www.linkedin.com/in/asif-hosen/
