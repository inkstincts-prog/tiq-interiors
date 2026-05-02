-- ============================================================
-- TIQ Interiors Dashboard — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- PROJECTS
create table if not exists projects (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  client_name text default '',
  location text default '',
  status text default 'Enquiry' check (status in ('Enquiry', 'Design', 'Execution', 'Handover')),
  start_date date,
  end_date date,
  assigned_to text default '',
  notes text default '',
  created_at timestamptz default now()
);

-- COMMENTS
create table if not exists comments (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references projects(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  user_email text,
  content text not null,
  created_at timestamptz default now()
);

-- LEADS
create table if not exists leads (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  source text not null,
  count integer default 0,
  notes text default '',
  created_at timestamptz default now()
);

-- SOCIAL POSTS
create table if not exists social_posts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  platform text not null,
  posts_planned integer default 0,
  posts_done integer default 0,
  status text default 'On Track' check (status in ('On Track', 'Behind', 'Ahead')),
  created_at timestamptz default now()
);

-- MARKETING TASKS
create table if not exists marketing_tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  task_name text not null,
  assigned_to text default '',
  status text default 'Todo' check (status in ('Todo', 'In Progress', 'Done')),
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) — Allow all authenticated users
-- to read/write all rows (shared team access)
-- ============================================================

alter table projects enable row level security;
alter table comments enable row level security;
alter table leads enable row level security;
alter table social_posts enable row level security;
alter table marketing_tasks enable row level security;

-- Projects: all authenticated users can CRUD
create policy "team_projects_select" on projects for select to authenticated using (true);
create policy "team_projects_insert" on projects for insert to authenticated with check (auth.uid() = user_id);
create policy "team_projects_update" on projects for update to authenticated using (true);
create policy "team_projects_delete" on projects for delete to authenticated using (true);

-- Comments: all authenticated users can CRUD
create policy "team_comments_select" on comments for select to authenticated using (true);
create policy "team_comments_insert" on comments for insert to authenticated with check (auth.uid() = user_id);
create policy "team_comments_update" on comments for update to authenticated using (auth.uid() = user_id);
create policy "team_comments_delete" on comments for delete to authenticated using (true);

-- Leads: all authenticated users can CRUD
create policy "team_leads_select" on leads for select to authenticated using (true);
create policy "team_leads_insert" on leads for insert to authenticated with check (auth.uid() = user_id);
create policy "team_leads_update" on leads for update to authenticated using (true);
create policy "team_leads_delete" on leads for delete to authenticated using (true);

-- Social posts: all authenticated users can CRUD
create policy "team_social_select" on social_posts for select to authenticated using (true);
create policy "team_social_insert" on social_posts for insert to authenticated with check (auth.uid() = user_id);
create policy "team_social_update" on social_posts for update to authenticated using (true);
create policy "team_social_delete" on social_posts for delete to authenticated using (true);

-- Marketing tasks: all authenticated users can CRUD
create policy "team_tasks_select" on marketing_tasks for select to authenticated using (true);
create policy "team_tasks_insert" on marketing_tasks for insert to authenticated with check (auth.uid() = user_id);
create policy "team_tasks_update" on marketing_tasks for update to authenticated using (true);
create policy "team_tasks_delete" on marketing_tasks for delete to authenticated using (true);
