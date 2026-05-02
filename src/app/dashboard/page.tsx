'use client'

import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { Project, Lead, MarketingTask } from '@/lib/types'
import { FolderOpen, TrendingUp, CheckSquare, Award, ArrowRight, Clock } from 'lucide-react'
import Link from 'next/link'
import StatusBadge from '@/components/ui/StatusBadge'
import { format } from 'date-fns'

function CountUp({ target, duration = 1200 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0)
  const ref = useRef<any>(null)
  useEffect(() => {
    setCount(0)
    if (target === 0) return
    const steps = 30
    const inc = target / steps
    const interval = duration / steps
    let cur = 0
    ref.current = setInterval(() => {
      cur += inc
      if (cur >= target) { setCount(target); clearInterval(ref.current) }
      else setCount(Math.floor(cur))
    }, interval)
    return () => clearInterval(ref.current)
  }, [target])
  return <span>{count}</span>
}

export default function OverviewPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [tasks, setTasks] = useState<MarketingTask[]>([])
  const [userName, setUserName] = useState('TIQ Interiors')
  const supabase = createClient()

  useEffect(() => {
    async function fetchAll() {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        const name = session.user.user_metadata?.name
        if (name) setUserName(name)
      }
      const [{ data: p }, { data: l }, { data: t }] = await Promise.all([
        supabase.from('projects').select('*').order('created_at', { ascending: false }),
        supabase.from('leads').select('*'),
        supabase.from('marketing_tasks').select('*'),
      ])
      setProjects(p ?? [])
      setLeads(l ?? [])
      setTasks(t ?? [])
    }
    fetchAll()
  }, [])

  const stats = {
    total: projects.length,
    enquiry: projects.filter(p => p.status === 'Enquiry').length,
    design: projects.filter(p => p.status === 'Design').length,
    execution: projects.filter(p => p.status === 'Execution').length,
    handover: projects.filter(p => p.status === 'Handover').length,
    totalLeads: leads.reduce((s, l) => s + l.count, 0),
    openTasks: tasks.filter(t => t.status !== 'Done').length,
  }

  const pipeline = [
    { label: 'Enquiry', count: stats.enquiry, color: '#F59E0B', bg: 'bg-amber-400' },
    { label: 'Design', count: stats.design, color: '#7C6FF7', bg: 'bg-violet-400' },
    { label: 'Execution', count: stats.execution, color: '#3B82F6', bg: 'bg-blue-400' },
    { label: 'Handover', count: stats.handover, color: '#10B981', bg: 'bg-emerald-400' },
  ]

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome */}
      <div>
        <h2 className="font-display text-2xl font-semibold text-text-primary">{greeting}, {userName} 👋</h2>
        <p className="text-text-secondary text-sm mt-1">Here's what's happening across your projects and marketing.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Projects', value: stats.total, icon: FolderOpen, color: 'text-accent' },
          { label: 'Total Leads', value: stats.totalLeads, icon: TrendingUp, color: 'text-amber-400' },
          { label: 'Open Tasks', value: stats.openTasks, icon: CheckSquare, color: 'text-blue-400' },
          { label: 'Completed', value: stats.handover, icon: Award, color: 'text-emerald-400' },
        ].map((stat) => (
          <div key={stat.label} className="card p-5 hover:shadow-card-hover hover:-translate-y-0.5 hover:border-accent/20 transition-all duration-200 group">
            <div className="w-9 h-9 rounded-lg bg-bg-elevated border border-bg-border flex items-center justify-center mb-3 group-hover:border-accent/20 transition-all">
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <p className={`font-display font-bold text-3xl ${stat.color}`}><CountUp target={stat.value} /></p>
            <p className="text-text-muted text-xs mt-1 uppercase tracking-wider">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Pipeline */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-semibold text-text-primary">Project Pipeline</h3>
          <Link href="/dashboard/projects" className="text-accent text-xs flex items-center gap-1 hover:gap-2 transition-all">View all <ArrowRight className="w-3 h-3" /></Link>
        </div>
        <div className="flex h-2.5 rounded-full overflow-hidden gap-0.5 mb-5">
          {stats.total === 0 ? (
            <div className="flex-1 bg-bg-elevated rounded-full" />
          ) : (
            pipeline.map(p => p.count > 0 && (
              <div key={p.label} className={`${p.bg} rounded-full transition-all duration-1000`}
                style={{ width: `${(p.count / stats.total) * 100}%` }} />
            ))
          )}
        </div>
        <div className="grid grid-cols-4 gap-3">
          {pipeline.map(p => (
            <div key={p.label} className="text-center p-3 bg-bg-base rounded-xl border border-bg-border">
              <p className="font-display font-bold text-2xl" style={{ color: p.color }}><CountUp target={p.count} /></p>
              <p className="text-text-muted text-xs mt-1">{p.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Projects */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-bg-border">
            <h3 className="font-display font-semibold text-sm text-text-primary">Recent Projects</h3>
            <Link href="/dashboard/projects" className="text-accent text-xs flex items-center gap-1 hover:gap-2 transition-all">View all <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <div className="divide-y divide-bg-border">
            {projects.length === 0 ? (
              <div className="text-center py-10">
                <FolderOpen className="w-8 h-8 text-text-muted mx-auto mb-2" />
                <p className="text-text-muted text-sm">No projects yet</p>
                <Link href="/dashboard/projects" className="text-accent text-xs mt-1 inline-block hover:underline">Create your first project →</Link>
              </div>
            ) : (
              projects.slice(0, 4).map(p => (
                <div key={p.id} className="flex items-center justify-between px-5 py-3 hover:bg-bg-elevated/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-text-primary text-sm font-medium truncate">{p.name}</p>
                    <p className="text-text-muted text-xs mt-0.5">{p.client_name}</p>
                  </div>
                  <div className="flex items-center gap-3 ml-3">
                    <StatusBadge status={p.status} />
                    <span className="text-text-muted text-xs flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3" />{format(new Date(p.created_at), 'MMM d')}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Marketing Snapshot */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-bg-border">
            <h3 className="font-display font-semibold text-sm text-text-primary">Marketing Snapshot</h3>
            <Link href="/dashboard/marketing" className="text-accent text-xs flex items-center gap-1 hover:gap-2 transition-all">View all <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <div className="p-5 space-y-5">
            <div>
              <p className="text-text-muted text-xs uppercase tracking-wider mb-3">Leads by Source</p>
              {leads.length === 0 ? (
                <p className="text-text-muted text-sm">No leads tracked yet</p>
              ) : (
                <div className="space-y-2.5">
                  {leads.slice(0, 4).map(lead => (
                    <div key={lead.id} className="flex items-center gap-3">
                      <p className="text-text-secondary text-xs w-20 truncate shrink-0">{lead.source}</p>
                      <div className="flex-1 h-1.5 bg-bg-base rounded-full overflow-hidden">
                        <div className="h-full bg-accent rounded-full transition-all duration-1000"
                          style={{ width: `${Math.min(100, (lead.count / Math.max(...leads.map(l => l.count))) * 100)}%` }} />
                      </div>
                      <span className="text-amber-400 font-display font-bold text-sm w-6 text-right shrink-0">{lead.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="pt-3 border-t border-bg-border">
              <p className="text-text-muted text-xs uppercase tracking-wider mb-3">Task Status</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Todo', count: tasks.filter(t => t.status === 'Todo').length, color: 'text-text-secondary' },
                  { label: 'In Progress', count: tasks.filter(t => t.status === 'In Progress').length, color: 'text-accent' },
                  { label: 'Done', count: tasks.filter(t => t.status === 'Done').length, color: 'text-emerald-400' },
                ].map(t => (
                  <div key={t.label} className="bg-bg-base rounded-lg p-3 text-center border border-bg-border">
                    <p className={`font-display font-bold text-xl ${t.color}`}><CountUp target={t.count} /></p>
                    <p className="text-text-muted text-[10px] mt-0.5">{t.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
