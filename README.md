# TIQ Interiors — Dashboard Setup Guide

A premium internal dashboard for the TIQ Interiors team. Built with **Next.js 14**, **Tailwind CSS**, and **Supabase**.

---

## ✅ Prerequisites

Before you begin, make sure you have:
- **Node.js 18+** installed → [nodejs.org](https://nodejs.org)
- A **Supabase account** (free) → [supabase.com](https://supabase.com)
- A **Vercel account** (free) → [vercel.com](https://vercel.com)
- **Git** installed → [git-scm.com](https://git-scm.com)

---

## 🛠 Step 1 — Set Up Supabase

### 1.1 Create a New Project
1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **"New Project"**
3. Fill in:
   - **Name**: `tiq-interiors`
   - **Database Password**: choose a strong password and save it
   - **Region**: choose the one closest to you (e.g., Singapore for India)
4. Click **"Create new project"** — wait ~2 minutes for it to set up

### 1.2 Run the Database Schema
1. In your Supabase project, click **"SQL Editor"** in the left sidebar
2. Click **"New Query"**
3. Open the file `supabase-schema.sql` from this project
4. Copy **all** the SQL and paste it into the editor
5. Click **"Run"** (the green button)
6. You should see "Success. No rows returned" — that's correct!

### 1.3 Get Your API Keys
1. In Supabase, go to **Settings → API** (gear icon in left sidebar)
2. Copy these two values:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **anon public key** (long string starting with `eyJ...`)

### 1.4 Enable Email Confirmations (Optional but recommended)
1. Go to **Authentication → Email Templates**
2. By default, Supabase requires email confirmation for new signups
3. For internal team use, you can disable this: go to **Authentication → Providers → Email** and turn off "Confirm email"

---

## 💻 Step 2 — Set Up the Project Locally

### 2.1 Install Dependencies
Open your terminal and navigate to the project folder:

```bash
cd tiq-interiors
npm install
```

### 2.2 Create Environment Variables
1. In the project root, find the file `.env.local.example`
2. Create a new file named `.env.local` (no ".example")
3. Fill it in with your Supabase values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 2.3 Run Locally
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. You should see the TIQ Interiors login page!

### 2.4 Create Your First Account
1. Click **"Sign Up"** on the login page
2. Enter your email and password
3. If email confirmation is enabled, check your inbox
4. Once confirmed, sign in

---

## 🚀 Step 3 — Deploy to Vercel

### 3.1 Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit — TIQ Interiors dashboard"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/tiq-interiors.git
git push -u origin main
```

### 3.2 Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New Project"**
3. Click **"Import"** next to your `tiq-interiors` GitHub repo
4. In the **"Environment Variables"** section, add:
   - `NEXT_PUBLIC_SUPABASE_URL` → your Supabase URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → your Supabase anon key
5. Click **"Deploy"**
6. Wait ~2 minutes — your app is live! 🎉

### 3.3 Share with Your Team
- Share the Vercel URL with your 4–5 team members
- Each person creates their account on the signup page
- Everyone shares the same data (projects, leads, tasks, etc.)

---

## 📁 Project Structure

```
tiq-interiors/
├── src/
│   ├── app/
│   │   ├── auth/               # Login/Signup page
│   │   ├── dashboard/
│   │   │   ├── layout.tsx      # Sidebar + TopBar wrapper
│   │   │   ├── projects/       # Projects list page
│   │   │   ├── marketing/      # Marketing page
│   │   │   └── settings/       # Settings page
│   │   ├── globals.css         # Global styles
│   │   └── layout.tsx          # Root HTML layout
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx     # Navigation sidebar
│   │   │   └── TopBar.tsx      # Top header bar
│   │   ├── projects/
│   │   │   ├── ProjectCard.tsx # Project card UI
│   │   │   ├── ProjectDetail.tsx # Project detail + comments
│   │   │   └── ProjectModal.tsx  # Create project modal
│   │   ├── marketing/
│   │   │   ├── LeadsTracker.tsx
│   │   │   ├── SocialTracker.tsx
│   │   │   └── TaskTracker.tsx
│   │   └── ui/
│   │       └── StatusBadge.tsx
│   └── lib/
│       ├── supabase.ts         # Browser Supabase client
│       ├── supabase-server.ts  # Server Supabase client
│       └── types.ts            # TypeScript types
├── supabase-schema.sql         # Database schema (run in Supabase)
├── tailwind.config.js
├── next.config.js
└── .env.local.example
```

---

## 🎨 Features Overview

### Projects
- Create projects with name, client, location, status, timeline, assigned person, notes
- Color-coded status badges (Enquiry, Design, Execution, Handover)
- Progress bar based on project stage
- Filter projects by status
- Click any project to open the full detail view
- Internal comments/discussion per project

### Marketing
- **Leads Tracker**: Log lead sources and counts
- **Social Media Tracker**: Track posts planned vs. done per platform, with progress bar
- **Task Tracker**: Kanban-style (Todo → In Progress → Done), click a task to cycle its status

### Settings
- View account email
- Change password

---

## 🔒 Security Notes

- All data is protected by Supabase Row Level Security (RLS)
- Any authenticated user (your team) can read and write all shared data
- Passwords are hashed and managed by Supabase Auth
- Your anon key is safe to expose publicly — it only works with RLS rules

---

## 🛠 Common Issues

**"Error: supabaseUrl is required"**
→ Your `.env.local` file is missing or has wrong values. Double-check the Supabase URL and key.

**Login works but I see no data**
→ Make sure you ran the SQL schema in Supabase SQL Editor.

**Email confirmation loop**
→ Go to Supabase → Authentication → Providers → Email → Disable "Confirm email" for internal use.

**Build error on Vercel**
→ Make sure both environment variables are added in Vercel project settings.

---

## 🔮 Future Improvements (Post-MVP)

- File/image uploads per project
- Email notifications for project status changes
- Export projects to PDF
- Calendar view for project timelines
- Role-based access (admin vs. viewer)
- Search across projects

---

Built with ❤️ for TIQ Interiors
