'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Lead, SocialPost, MarketingTask } from '@/lib/types'
import LeadsTracker from '@/components/marketing/LeadsTracker'
import SocialTracker from '@/components/marketing/SocialTracker'
import TaskTracker from '@/components/marketing/TaskTracker'
import ExcelImport from '@/components/marketing/ExcelImport'

export default function MarketingPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [socials, setSocials] = useState<SocialPost[]>([])
  const [tasks, setTasks] = useState<MarketingTask[]>([])
  const supabase = createClient()

  async function fetchLeads() {
    const { data } = await supabase.from('leads').select('*').order('created_at', { ascending: false })
    setLeads(data ?? [])
  }
  async function fetchSocials() {
    const { data } = await supabase.from('social_posts').select('*').order('created_at', { ascending: false })
    setSocials(data ?? [])
  }
  async function fetchTasks() {
    const { data } = await supabase.from('marketing_tasks').select('*').order('created_at', { ascending: false })
    setTasks(data ?? [])
  }

  function fetchAll() {
    fetchLeads()
    fetchSocials()
    fetchTasks()
  }

  useEffect(() => { fetchAll() }, [])

  return (
    <div className="space-y-6">
      {/* Header with Import */}
      <div className="flex items-center justify-between">
        <div className="grid grid-cols-3 gap-4 flex-1 mr-4">
          {[
            { label: 'Total Leads', value: leads.reduce((s, l) => s + l.count, 0), color: 'text-amber-400' },
            { label: 'Social Platforms', value: socials.length, color: 'text-blue-400' },
            { label: 'Open Tasks', value: tasks.filter(t => t.status !== 'Done').length, color: 'text-accent' },
          ].map(stat => (
            <div key={stat.label} className="card p-4">
              <p className="text-text-muted text-xs uppercase tracking-wider">{stat.label}</p>
              <p className={`font-display font-bold text-2xl mt-1 ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>
        <ExcelImport onRefresh={fetchAll} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <LeadsTracker leads={leads} onRefresh={fetchLeads} />
        <SocialTracker socials={socials} onRefresh={fetchSocials} />
      </div>

      <TaskTracker tasks={tasks} onRefresh={fetchTasks} />
    </div>
  )
}
