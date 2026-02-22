# AIML Department Daily Progress Report

A professional full-stack web application for tracking daily learning and project progress in the AIML department. Built with **Next.js 15**, **Supabase**, and a custom AIML glassmorphism theme.

---

## Features

### Role-Based Access Control
| Role | Capabilities |
|------|-------------|
| **Staff** | View all teams & reports, promote members → leaders, create teams, delete reports |
| **Team Leader** | Manage own team members (add/remove), view & edit any member's report, delete reports |
| **Team Member** | Submit/edit own daily report (one per day), view own team reports (read-only) |

### Daily Report
- **Date**: Defaults to today; past dates selectable via date-picker
- **What I Studied**: Learning, courses, papers, concepts
- **Project Progress**: Tasks, features, milestones
- **Notes** *(optional)*: Blockers, plans, remarks
- One report per member per date (unique constraint)

### UI / Theme
- Deep dark AIML background with neural-network dot pattern
- Glassmorphism cards (backdrop-blur, neon-blue/violet accent glow)
- Smooth hover effects + glossy table rows
- Framer Motion–ready page structure
- Mobile-responsive collapsible sidebar

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS with custom AIML theme |
| Auth & DB | Supabase (PostgreSQL + Email/Password Auth) |
| Forms | React Hook Form + Zod |
| Notifications | react-hot-toast |
| Icons | Lucide React |
| Deployment | Vercel |

---

## Getting Started

### 1. Clone & Install
```bash
git clone https://github.com/your-org/report-aiml.git
cd report-aiml
npm install
```

### 2. Set Up Supabase
1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`
3. Enable **Email** auth provider under **Authentication → Providers**

### 3. Configure Environment Variables
```bash
cp .env.local.example .env.local
```

Fill in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 4. Create First Staff Account
1. Run the app: `npm run dev`
2. Sign up via `/auth/signup`
3. In Supabase SQL Editor, manually set your role:
```sql
UPDATE profiles SET role = 'staff' WHERE email = 'your@email.com';
```

### 5. Run
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
src/
├── app/
│   ├── auth/
│   │   ├── login/         # Login page
│   │   └── signup/        # Signup page
│   └── dashboard/
│       ├── page.tsx       # Role-aware home (stats)
│       ├── reports/       # Reports list + detail + new
│       ├── team/          # Team view/management
│       ├── teams/         # Staff: all teams + create
│       ├── users/         # Staff: user management + promote
│       └── profile/       # Profile edit
├── components/
│   ├── auth/              # Login/Signup forms
│   ├── dashboard/         # Sidebar, Topbar, StatsCard, UserTable
│   ├── reports/           # ReportForm, DeleteReportButton
│   └── team/              # AddMemberForm, RemoveMemberButton, CreateTeamForm
├── lib/
│   ├── supabase/          # Browser + server + middleware clients
│   └── utils.ts           # cn(), formatDate(), roleLabel(), etc.
└── types/
    └── database.ts        # TypeScript interfaces for all DB tables
supabase/
└── schema.sql             # Full PostgreSQL schema + RLS policies
```

---

## Deployment (Vercel)

1. Push to GitHub
2. Import repo in [vercel.com](https://vercel.com)
3. Add environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
4. Deploy!

---

## Database Schema

See [`supabase/schema.sql`](./supabase/schema.sql) for the full schema including:
- `profiles` — user info + role
- `teams` — team with leader reference
- `team_members` — team membership junction
- `daily_reports` — progress entries (unique per user per date)
- Row-Level Security policies for full data isolation
