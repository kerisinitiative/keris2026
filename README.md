# KERIS Website

![KERIS Logo](public/reallogo.png)

Empowering Kelantanese and Malaysian post-SPM students to discover scholarships and scholar stories.

**[Live Site](https://www.kerismy.com)** · **[Team Workflow](WORKFLOW.md)** · **[Pull Requests](https://github.com/kerisinitiative/keris2026/pulls)**

[![CI Build](https://github.com/kerisinitiative/keris2026/actions/workflows/ci.yml/badge.svg?branch=dev)](https://github.com/kerisinitiative/keris2026/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-E6A122.svg)](LICENSE)
![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite 5](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![TailwindCSS 3](https://img.shields.io/badge/TailwindCSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3FCF8E?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Deployed-000000?logo=vercel&logoColor=white)

[Preview](#preview) · [Architecture](#architecture) · [Quick Start](#quick-start) · [Features](#features) · [Routes](#routes) · [Deployment](#development--deployment) · [License](#license)

---

## Preview

| Landing Page | Scholarships Hub |
| :---: | :---: |
| ![KERIS Landing Page](docs/screenshots/landing.webp) | ![KERIS Scholarships Hub](docs/screenshots/scholarships.webp) |
| **Landing Page** — Hero, impact charts, milestones & committee showcase | **Scholarships Hub** — Eligibility filters, status badges & search |

---

## Why KERIS Website?

- **Built for Malaysian & Kelantanese post-SPM students** — Filters scholarships specifically by `Open` / `Opening Soon` / `Closed` status, `Bumiputera`, and `Anak Negeri Kelantan` eligibility.
- **Real scholar stories, not just links** — Searchable directory featuring SPM/KERIS batches, university placements, courses, and scholar vlog journeys.
- **No-code `/admin` CMS for student committees** — Annual committees can update scholarships, scholars, committee members, news, and milestones without editing code.

---

## Architecture

```mermaid
flowchart LR
    User["Students & Admins"] --> App["React 18 + Vite SPA (Vercel)"]
    App --> DB["Supabase PostgreSQL + RLS"]
    App --> Auth["Supabase Auth & Role Check"]
    App --> Storage["Supabase Storage (6 Buckets)"]

    Dev["Git dev branch"] --> CI["GitHub Actions CI (build + .env check)"]
    Dev --> Preview["Vercel Preview URL"]
    Dev -->|"PR (dev -> main)"| Prod["Vercel Production (www.kerismy.com)"]
```

---

## Quick Start

```bash
git clone -b dev https://github.com/kerisinitiative/keris2026.git
cd keris2026
npm install
npm run dev
```

Open `http://localhost:5173`. To load live or sandbox data, copy `.env.example` to `.env` and fill in your **personal sandbox** Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-sandbox-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

### Optional: Local Supabase Sandbox Setup

> [!WARNING]
> `supabase/schema.sql` is intended **only for fresh local/sandbox Supabase projects**. **Never** run it against the live production Supabase project, which holds live scholar and committee data. Apply only incremental `ALTER` / `CREATE POLICY` migrations in production.

1. Open your **sandbox** Supabase Dashboard → **SQL Editor** → **New query**.
2. Paste and run [`supabase/schema.sql`](supabase/schema.sql) to create:
   - **6 tables**: `users`, `scholars`, `scholarships`, `committee`, `news_entries`, `history_entries` (with RLS policies).
   - **6 storage buckets**: `scholarship-logos`, `scholar-photos`, `committee-photos`, `news-images`, `history-images` (public), and `documents` (private).
3. *(Optional)* Seed sample data via [`supabase/seed.sql`](supabase/seed.sql) in the SQL Editor, or add `SUPABASE_SERVICE_ROLE_KEY` to `.env` and run:

   ```bash
   npm run seed
   ```

4. *(Optional, for testing `/admin` locally)* Create an admin user in your **sandbox** Supabase Dashboard → **Authentication → Users → Add user** (check **Auto Confirm User**), then promote it in the **SQL Editor**:

   ```sql
   UPDATE public.users SET role = 'admin' WHERE email = 'your-admin@example.com';
   ```

---

## Features

- **Scholarship Hub (`/scholarships`)**: Filter by application status (`Open`, `Opening Soon`, `Closed`), eligibility (`Bumiputera`, `Anak Negeri Kelantan`), course, and keyword, plus interactive Recharts analytics.
- **Scholars Directory (`/scholars`)**: Searchable alumni/scholar profiles with KERIS & SPM batch filtering, university/course details, and vlog journey links.
- **Resources & News (`/resume`, `/essay`, `/news`)**: Standardized resume templates, curated essay repository, and announcements feed.
- **Protected Admin Portal (`/admin`)**: CRUD dashboards for scholars, scholarships, committee members, news, and timeline milestones (`/admin/history`), with live record counts, automatic client-side WebP upload compression (`src/lib/imageUtils.js`, 1-year cache control), and strict Supabase Auth + `private.is_admin()` RLS (`public.users` `role = 'admin'`).
- **Performance & Security**: SWR data caching with `sessionStorage` and in-flight deduplication (`src/lib/dataCache.js`), `React.lazy` route code-splitting, aspect-ratio skeleton loaders, `content-visibility: auto`, WebP assets, and HTTP security/cache headers in `vercel.json`.
- **Technical SEO & Accessibility**: Dynamic per-route `<title>`, description, canonical URL, and `noindex` on `/admin*`, `robots.txt`, `sitemap.xml`, Open Graph/Twitter tags, `Organization` JSON-LD, WebP assets, WCAG AA contrast, and semantic form labels.

---

## Routes

| Route | Access | Description |
| :--- | :--- | :--- |
| `/` | Public | Landing page, impact report, milestones & committee showcase |
| `/scholarships` | Public | Scholarship hub with search, filters & analytics |
| `/scholarships/:id` | Public | Scholarship details & application link |
| `/scholars` | Public | Scholars directory with search & batch filters |
| `/scholars/:id` | Public | Individual scholar profile & vlog link |
| `/news` / `/news/:id` | Public | News & event updates |
| `/resume` | Public | Standardized scholarship resume templates |
| `/essay` | Public | Curated scholarship essay repository |
| `/admin` | Protected | Admin dashboard with live record counts |
| `/admin/scholars` | Protected | Manage scholar profiles |
| `/admin/scholarships` | Protected | Manage scholarships, statuses & links |
| `/admin/committee` | Protected | Manage committee members & departments |
| `/admin/news` | Protected | Manage news & event posts |
| `/admin/history` | Protected | Manage timeline milestones & history |

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 18, Vite 5, React Router v6 |
| Styling | TailwindCSS 3 + custom CSS design tokens |
| Backend / DB | Supabase (PostgreSQL, Auth, Storage) |
| State & Charts | Zustand, Recharts |
| PDF Export | `html2pdf.js` |
| CI & Hosting | GitHub Actions (`.github/workflows/ci.yml`), Vercel (`vercel.json` SPA rewrites, security & cache headers) |

---

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite local development server |
| `npm run build` | Run production build check |
| `npm run preview` | Preview built `dist/` bundle locally |
| `npm run seed` | Seed sandbox Supabase database (`scripts/seed.js`) |

---

## Development & Deployment

Contributors push to **`dev`** (auto-checked by GitHub Actions CI and previewed on Vercel). Releases promote to **`main`** via Pull Request, which auto-deploys to **`https://www.kerismy.com`**.

- See [`WORKFLOW.md`](WORKFLOW.md) for the beginner-friendly VS Code guide, `dev → main` release steps, and GitHub branch protection setup.
- Production deploys use `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` on Vercel, with `vercel.json` handling SPA rewrites, security headers (`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`), and `Cache-Control` rules.

---

## Brand Palette & Typography

| Token | Hex | Purpose |
| :--- | :--- | :--- |
| Gold | `#E6A122` | Primary accent, icons, CTAs |
| Crimson | `#840E20` | Buttons, badges, highlights |
| Maroon | `#290101` | Deep primary background |
| Wine | `#591D1F` | Mid-layer background & cards |
| Cream | `#FDF6E3` | Primary text and headings |

- **Headings & UI Labels**: League Spartan (Google Fonts)
- **Body & Story Text**: Times New Roman / Georgia

---

## License

Released under the [MIT License](LICENSE).
