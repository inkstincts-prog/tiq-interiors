'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Project } from '@/lib/types'
import ProjectCard from '@/components/projects/ProjectCard'
import ProjectModal from '@/components/projects/ProjectModal'
import ProjectDetail from '@/components/projects/ProjectDetail'
import { Plus, FolderOpen } from 'lucide-react'
import { useAccessLevel } from '@/lib/useAccessLevel'

const STATUS_FILTERS = ['All', 'Enquiry', 'Design', 'Execution', 'Handover'] as const

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [filter, setFilter] = useState<string>('All')
  const { canDelete } = useAccessLevel()
  const supabase = createClient()

  async function fetchProjects() {
    const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false })
    setProjects(data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchProjects() }, [])

  const filtered = filter === 'All' ? projects : projects.filter(p => p.status === filter)
  const counts = {
    All: projects.length,
    Enquiry: projects.filter(p => p.status === 'Enquiry').length,
    Design: projects.filter(p => p.status === 'Design').length,
    Execution: projects.filter(p => p.status === 'Execution').length,
    Handover: projects.filter(p => p.status === 'Handover').length,
  }

  if (selectedProject) {
    return (
      <ProjectDetail
        project={selectedProject}
        onBack={() => { setSelectedProject(null); fetchProjects() }}
        onUpdate={fetchProjects}
        onDelete={() => { setSelectedProject(null); fetchProjects() }}
        canDelete={canDelete}
      />
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-text-secondary text-sm">{projects.length} total projects</p>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {STATUS_FILTERS.map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 border ${
              filter === s ? 'bg-accent/10 border-accent/30 text-accent' : 'border-bg-border text-text-secondary hover:text-text-primary bg-bg-card'
            }`}>
            {s} <span className="ml-1.5 text-text-muted">{counts[s as keyof typeof counts]}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="card h-44 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-bg-card border border-bg-border flex items-center justify-center mb-4">
            <FolderOpen className="w-6 h-6 text-text-muted" />
          </div>
          <p className="text-text-secondary font-medium">No projects yet</p>
          <button onClick={() => setShowModal(true)} className="btn-primary mt-4">
            <Plus className="w-4 h-4" /> Add Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(project => (
            <ProjectCard key={project.id} project={project}
              onClick={() => setSelectedProject(project)}
              onDelete={fetchProjects}
              canDelete={canDelete}
            />
          ))}
        </div>
      )}

      {showModal && (
        <ProjectModal onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); fetchProjects() }} />
      )}
    </div>
  )
}
