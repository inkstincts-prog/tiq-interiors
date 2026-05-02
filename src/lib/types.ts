export type ProjectStatus = 'Enquiry' | 'Design' | 'Execution' | 'Handover'

export interface Project {
  id: string
  name: string
  client_name: string
  location: string
  status: ProjectStatus
  start_date: string
  end_date: string
  assigned_to: string
  notes: string
  created_at: string
  user_id: string
}

export interface Comment {
  id: string
  project_id: string
  user_id: string
  content: string
  created_at: string
  user_email?: string
}

export interface Lead {
  id: string
  source: string
  count: number
  notes: string
  created_at: string
  user_id: string
}

export interface SocialPost {
  id: string
  platform: string
  posts_planned: number
  posts_done: number
  status: 'On Track' | 'Behind' | 'Ahead'
  created_at: string
  user_id: string
}

export interface MarketingTask {
  id: string
  task_name: string
  assigned_to: string
  status: 'Todo' | 'In Progress' | 'Done'
  created_at: string
  user_id: string
}
