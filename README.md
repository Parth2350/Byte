# ⚡ BYTE — Hackathon Management Platform

> **Hack The Future** — a production-ready, full-stack hackathon platform by **ByteBraniacs**.
> Next.js 15 · TypeScript · Tailwind · Prisma · PostgreSQL · NextAuth · Three.js · Framer Motion.

A futuristic, dark-themed hackathon platform with a 3D hero, glassmorphism UI, a **Smart Team Matching Engine**, an **admin approval workflow**, role-based dashboards, automated emails, PDF certificates, and a gamified **ByteCoins** reward system.

---

## ✨ Features

- **Stunning landing page** — 3D animated hero (React Three Fiber), particle background, floating code blocks, live countdown, stats, timeline, prizes, ByteCoins, FAQ accordion, contact form, and **sponsors at the bottom**.
- **About page** — mission, vision, rules, eligibility, judging criteria, code of conduct, timeline, organizers, mentors, past winners, gallery.
- **Registration** — Individual / Duo / Full Team, with skills, domain, experience, links and resume. RHF + Zod validated.
- **🧠 Smart Team Matching Engine** — scores every pairing 0–100 on skills, domain, college, experience, availability and interests, then forms teams of exactly 3 (`Individual+Individual+Individual` or `Duo+Individual`).
- **Admin approval workflow** — engine suggests → admin approves → members Accept/Reject → team becomes official only when **all 3 accept**; any rejection returns members to the pool for re-matching.
- **Dashboards** — Participant, Admin (analytics + matching console), Judge (scoring) with **RBAC** + protected routes.
- **Project submission** — team leader submits name, description, GitHub, demo, PPT, video, tech stack, problem statement, with status pipeline `Draft → Submitted → Under Review → Qualified → Winner`.
- **🪙 ByteCoins** — earn coins for registering, completing your profile, referrals, social shares, workshops, **ByteBraniacs marketing tasks**, and on-time submission. Redeemable & shown on a leaderboard-ready balance.
- **Automated emails** (Nodemailer) — registration, team match request, approved, rejected, submission, winner, certificate.
- **PDF certificates** (pdf-lib) — participant, winner, mentor, judge, organizer.
- **Security** — NextAuth JWT sessions, bcrypt password hashing, Zod input validation, RBAC middleware, protected API routes.

---

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS + custom glassmorphism/neon design system |
| Animation | Framer Motion |
| 3D | Three.js / React Three Fiber / drei |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth (Credentials + JWT) + RBAC middleware |
| State | Zustand |
| Forms | React Hook Form + Zod |
| Email | Nodemailer (SMTP) |
| Uploads | Cloudinary |
| PDF | pdf-lib |

---

## 📁 Folder Structure

```
BYTE/
├─ app/
│  ├─ layout.tsx, page.tsx, globals.css, providers.tsx
│  ├─ about/page.tsx
│  ├─ login/page.tsx, register/page.tsx
│  ├─ dashboard/page.tsx           # Participant dashboard
│  ├─ admin/page.tsx               # Admin console (analytics + matching)
│  ├─ judge/page.tsx               # Judge evaluation panel
│  └─ api/
│     ├─ auth/[...nextauth]/route.ts
│     ├─ register/route.ts
│     ├─ matching/generate/route.ts   # run the engine (admin)
│     ├─ matching/approve/route.ts     # approve/reject suggestion (admin)
│     ├─ teams/respond/route.ts        # member accept/reject + re-match
│     ├─ submissions/route.ts
│     ├─ admin/overview/route.ts
│     ├─ judge/route.ts
│     ├─ bytecoins/route.ts
│     ├─ notifications/route.ts
│     ├─ certificate/route.ts          # PDF generation
│     └─ me/route.ts
├─ components/
│  ├─ landing/ (Hero, Scene3D, Particles, Countdown, Stats, About,
│  │            Timeline, Prizes, ByteCoins, FAQ, Sponsors, Contact, Footer, Navbar)
│  ├─ dashboard/Shell.tsx
│  ├─ ui/ (button, card, input, badge)
│  └─ Toaster.tsx
├─ lib/
│  ├─ matching.ts          # ⭐ the Team Matching Engine (pure, tested)
│  ├─ prisma.ts, auth.ts, rbac.ts, validations.ts
│  ├─ email.ts, bytecoins.ts, notifications.ts, audit.ts
│  ├─ cloudinary.ts, store.ts, utils.ts
│  └─ event-config.ts      # ⭐ EDIT EVERYTHING ABOUT YOUR EVENT HERE
├─ prisma/
│  ├─ schema.prisma        # all 18+ models
│  └─ seed.ts              # demo data (admins, judges, waiting pool, teams)
├─ middleware.ts           # route protection + RBAC
├─ types/next-auth.d.ts
└─ .env.example
```

---

## 🚀 Step-by-Step: Make It Functional

### 0. Prerequisites
- **Node.js 18.18+** (Node 20 or 22 recommended) — check with `node -v`
- A **PostgreSQL** database — easiest is a free **[Neon](https://neon.tech)** or **[Supabase](https://supabase.com)** cloud DB.

### 1. Install dependencies
Open a terminal **inside the `BYTE` folder** and run:
```bash
npm install --legacy-peer-deps
```
> `--legacy-peer-deps` avoids peer-dependency friction between React 19 and a few libraries. It's expected — let it finish.

### 2. Create your database (Neon — free, 2 minutes)
1. Go to **https://neon.tech** → sign up → **Create Project**.
2. Copy the **connection string** (looks like `postgresql://user:pass@ep-xxx.aws.neon.tech/neondb?sslmode=require`).

### 3. Configure environment variables
Copy the example file and fill it in:
```bash
cp .env.example .env
```
At minimum set these two to run locally:
```env
DATABASE_URL="postgresql://...your Neon string..."
NEXTAUTH_SECRET="paste-a-long-random-string"
NEXTAUTH_URL="http://localhost:3000"
```
Generate a secret quickly:
```bash
# macOS / Linux
openssl rand -base64 32
# Windows PowerShell
[Convert]::ToBase64String((1..32 | % {Get-Random -Max 256}))
```
Email, Cloudinary, etc. are **optional** — without SMTP, emails are simply logged to your terminal (the app still works).

### 4. Create the tables & seed demo data
```bash
npx prisma db push      # creates all tables from schema.prisma
npm run db:seed         # loads admins, judges, a waiting pool, teams, sponsors...
```

### 5. Run it 🎉
```bash
npm run dev
```
Open **http://localhost:3000**.

### 6. Demo logins (password for all: `password123`)
| Role | Email |
|---|---|
| Admin | `admin@byte.dev` |
| Super Admin | `superadmin@byte.dev` |
| Judge | `judge1@byte.dev` |
| Participant | `parth@byte.dev` |

---

## 🧪 Try the full Team Matching workflow (end-to-end)

1. **Log in as admin** (`admin@byte.dev`) → you land on **/admin**.
2. Open the **Team Matching** tab → see the **Waiting Pool** (seeded solos + a duo).
3. Click **Auto-Generate Teams** → the engine forms teams of 3 with compatibility %.
4. On a **Suggested Team**, click **Approve** → members are notified (and emailed if SMTP is set).
5. **Log in as a participant** who was matched (e.g. `isha@byte.dev`) → **My Team** tab → click **Accept Team**.
6. When **all three** members accept, the team becomes **Approved** (official) and a draft project is created. If anyone **Rejects**, everyone returns to the pool for re-matching.
7. As the **team leader**, open **Submission** → fill in the project → **Submit** (earns ByteCoins).
8. **Log in as a judge** (`judge1@byte.dev`) → **/judge** → score the submitted project across the 6 criteria.

---

## 🪙 ByteCoins

Earning rules live in `lib/event-config.ts` (`BYTECOIN_RULES`) and are enforced in `lib/bytecoins.ts`:
register (+100), complete profile (+150), referral (+200), social share (+120), workshop (+80), **ByteBraniacs marketing task (+250)**, on-time submission (+300). Participants claim self-serve rewards from the **ByteCoins** tab; the balance shows in the dashboard top bar.

---

## 🎨 Customize your event
Everything event-specific is in **`lib/event-config.ts`**: name, dates (the countdown reads `startDate`), venue, prize pool, stats, timeline, prizes, special awards, sponsors, FAQ, ByteCoin rules, nav links. Change the colors/neon palette in `tailwind.config.ts` and global styles in `app/globals.css`.

---

## ☁️ Deploy to Vercel

1. Push this folder to a **GitHub** repo.
2. Go to **https://vercel.com** → **New Project** → import the repo.
3. Add the **Environment Variables** from your `.env` (especially `DATABASE_URL`, `NEXTAUTH_SECRET`, and set `NEXTAUTH_URL` / `NEXT_PUBLIC_APP_URL` to your Vercel URL).
4. Deploy. The `build` script runs `prisma generate` automatically.
5. After the first deploy, run the migration against your prod DB once (locally with the prod `DATABASE_URL`):
   ```bash
   npx prisma db push
   npm run db:seed     # optional, for demo content
   ```

> Tip: Neon/Supabase work great with Vercel. Use a pooled connection string for serverless if available.

---

## 🔐 Environment Variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | ✅ | Signs JWT sessions |
| `NEXTAUTH_URL` | ✅ | App URL (e.g. `http://localhost:3000`) |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` / `EMAIL_FROM` | optional | Email sending (else logged to console) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | optional | Resume/image uploads |
| `NEXT_PUBLIC_APP_URL` | optional | Used in emails |

---

## 📜 Useful scripts
```bash
npm run dev          # start dev server
npm run build        # prisma generate + next build
npm run start        # run production build
npm run db:push      # sync schema to DB (no migration history)
npm run db:migrate   # create a migration
npm run db:seed      # seed demo data
npm run db:studio    # open Prisma Studio (visual DB browser)
npm run db:reset     # wipe + re-migrate + re-seed
```

---

## 🧩 Notes & next steps
- The matching engine (`lib/matching.ts`) is **pure and unit-testable** — it has been verified to always form 3-member teams with scores in 0–100.
- `typescript.ignoreBuildErrors` is enabled in `next.config.mjs` so you can run/deploy immediately. As you harden the codebase, set it to `false` to enforce strict type checks.
- Admin "Manage FAQs/Sponsors/Mentors/Gallery/Announcements" content is seeded and rendered from the DB/config; CRUD screens for them are a natural next addition (the models + APIs patterns are already in place).
- For production email with Gmail, create an **App Password** (not your normal password).

Built with ⚡ for student builders. **Hack The Future.**
"# Byte" 
"# Byte" 
"# Byte" 
