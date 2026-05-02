'use client'
import { Project } from '@/lib/types'
import StatusBadge from '@/components/ui/StatusBadge'
import { MapPin, User, Calendar, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { createClient } from '@/lib/supabase'

export default function ProjectCard({ project, onClick, onDelete, canDelete }: {
  project: Project; onClick: () => void; onDelete: () => void; canDelete: boolean
}) {
  const supabase = createClient()

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation()
    if (!confirm(`Delete "${project.name}"? This cannot be undone.`)) return
    await supabase.from('comments').delete().eq('project_id', project.id)
    await supabase.from('projects').delete().eq('id', project.id)
    onDelete()
  }

  const formatDate = (d: string) => {
    try { return format(new Date(d), 'MMM d, yyyy') } catch { return d }
  }

  return (
    <button onClick={onClick} className="card card-hover p-5 text-left w-full group transition-all duration-200 relative">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-text-primary text-sm leading-tight truncate group-hover:text-accent transition-colors">{project.name}</h3>
          <p className="text-text-secondary text-xs mt-0.5">{project.client_name}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={project.status} />
          {canDelete && (
            <button onClick={handleDelete} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-red-400 text-text-muted rounded" title="Delete project">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
      <div className="space-y-1.5 mt-4">
        <div className="flex items-center gap-2 text-text-muted text-xs"><MapPin className="w-3 h-3 shrink-0" /><span className="truncate">{project.location || '—'}</span></div>
        <div className="flex items-center gap-2 text-text-muted text-xs"><User className="w-3 h-3 shrink-0" /><span className="truncate">{project.assigned_to || '—'}</span></div>
        {project.start_date && (
          <div className="flex items-center gap-2 text-text-muted text-xs"><Calendar className="w-3 h-3 shrink-0" /><span>{formatDate(project.start_date)} → {project.end_date ? formatDate(project.end_date) : 'TBD'}</span></div>
        )}
      </div>
      <div className="mt-4 h-0.5 bg-bg-base rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500"
          style={{
            width: { Enquiry: '15%', Design: '40%', Execution: '75%', Handover: '100%' }[project.status],
            background: { Enquiry: '#F59E0B', Design: '#7C6FF7', Execution: '#3B82F6', Handover: '#10B981' }[project.status],
          }}
        />
      </div>
    </button>
  )
}
