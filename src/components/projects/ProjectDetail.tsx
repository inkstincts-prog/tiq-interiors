'use client'

import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { Project, Comment, ProjectStatus } from '@/lib/types'
import { ArrowLeft, MapPin, User, Calendar, FileText, MessageSquare, Send, Trash2, Loader2 } from 'lucide-react'
import { format } from 'date-fns'

const STATUSES: ProjectStatus[] = ['Enquiry', 'Design', 'Execution', 'Handover']

interface TeamMember { id: string; email: string; name: string; avatar: string }

export default function ProjectDetail({ project, onBack, onUpdate, onDelete, canDelete }: {
  project: Project; onBack: () => void; onUpdate: () => void; onDelete: () => void; canDelete: boolean
}) {
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [posting, setPosting] = useState(false)
  const [status, setStatus] = useState<ProjectStatus>(project.status)
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [mentionSearch, setMentionSearch] = useState('')
  const [showMentions, setShowMentions] = useState(false)
  const [mentionPos, setMentionPos] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const formatDate = (d: string) => {
    try { return format(new Date(d), 'MMM d, yyyy') } catch { return d ?? '—' }
  }

  async function fetchComments() {
    const { data } = await supabase.from('comments').select('*').eq('project_id', project.id).order('created_at', { ascending: true })
    setComments(data ?? [])
  }

  async function fetchTeam() {
    const { data } = await supabase.from('team_members').select('*')
    setTeamMembers(data ?? [])
  }

  useEffect(() => { fetchComments(); fetchTeam() }, [project.id])

  function handleCommentChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value
    setNewComment(val)
    const lastAt = val.lastIndexOf('@')
    if (lastAt !== -1 && lastAt === val.length - 1) {
      setShowMentions(true)
      setMentionSearch('')
      setMentionPos(lastAt)
    } else if (lastAt !== -1 && val.slice(lastAt).match(/^@\w*$/)) {
      setShowMentions(true)
      setMentionSearch(val.slice(lastAt + 1))
      setMentionPos(lastAt)
    } else {
      setShowMentions(false)
    }
  }

  function insertMention(member: TeamMember) {
    const displayName = member.name || member.email.split('@')[0]
    const before = newComment.slice(0, mentionPos)
    const after = newComment.slice(mentionPos + mentionSearch.length + 1)
    setNewComment(`${before}@${displayName} ${after}`)
    setShowMentions(false)
    inputRef.current?.focus()
  }

  const filteredMembers = teamMembers.filter(m => {
    const display = (m.name || m.email).toLowerCase()
    return display.includes(mentionSearch.toLowerCase())
  })

  function renderComment(content: string) {
    const parts = content.split(/(@\w+)/g)
    return parts.map((part, i) =>
      part.startsWith('@')
        ? <span key={i} className="text-accent font-medium">{part}</span>
        : <span key={i}>{part}</span>
    )
  }

  async function postComment() {
    if (!newComment.trim()) return
    setPosting(true)
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('comments').insert({
      project_id: project.id, user_id: user?.id,
      content: newComment.trim(), user_email: user?.email,
    })
    setNewComment('')
    await fetchComments()
    setPosting(false)
  }

  async function deleteComment(id: string) {
    await supabase.from('comments').delete().eq('id', id)
    fetchComments()
  }

  async function updateStatus(newStatus: ProjectStatus) {
    setStatus(newStatus)
    await supabase.from('projects').update({ status: newStatus }).eq('id', project.id)
    onUpdate()
  }

  async function handleDeleteProject() {
    if (!confirm(`Delete "${project.name}"? This cannot be undone.`)) return
    await supabase.from('comments').delete().eq('project_id', project.id)
    await supabase.from('projects').delete().eq('id', project.id)
    onDelete()
  }

  return (
    <div className="animate-slide-up">
      <div className="flex items-center justify-between mb-5">
        <button onClick={onBack} className="btn-ghost -ml-1"><ArrowLeft className="w-4 h-4" /> Back to Projects</button>
        {canDelete && (
          <button onClick={handleDeleteProject} className="flex items-center gap-2 px-3 py-2 rounded-lg text-red-400 hover:bg-red-400/10 border border-transparent hover:border-red-400/20 text-sm transition-all">
            <Trash2 className="w-4 h-4" /> Delete Project
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="font-display font-semibold text-xl text-text-primary">{project.name}</h2>
                <p className="text-text-secondary text-sm mt-1">{project.client_name}</p>
              </div>
              <div>
                <label className="label">Status</label>
                <select value={status} onChange={e => updateStatus(e.target.value as ProjectStatus)} className="input text-xs py-1.5 w-36">
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-bg-border">
              <div className="flex items-center gap-2 text-sm"><MapPin className="w-4 h-4 text-text-muted" /><div><p className="text-text-muted text-xs">Location</p><p className="text-text-primary">{project.location || '—'}</p></div></div>
              <div className="flex items-center gap-2 text-sm"><User className="w-4 h-4 text-text-muted" /><div><p className="text-text-muted text-xs">Assigned To</p><p className="text-text-primary">{project.assigned_to || '—'}</p></div></div>
              <div className="flex items-center gap-2 text-sm"><Calendar className="w-4 h-4 text-text-muted" /><div><p className="text-text-muted text-xs">Timeline</p><p className="text-text-primary text-xs">{project.start_date ? formatDate(project.start_date) : '—'} → {project.end_date ? formatDate(project.end_date) : 'TBD'}</p></div></div>
              <div className="flex items-center gap-2 text-sm"><FileText className="w-4 h-4 text-text-muted" /><div><p className="text-text-muted text-xs">Created</p><p className="text-text-primary">{formatDate(project.created_at)}</p></div></div>
            </div>
          </div>
          {project.notes && (
            <div className="card p-5"><h3 className="font-display font-semibold text-sm text-text-primary mb-3">Notes</h3><p className="text-text-secondary text-sm leading-relaxed whitespace-pre-wrap">{project.notes}</p></div>
          )}
        </div>

        {/* Comments */}
        <div className="card flex flex-col h-fit max-h-[600px]">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-bg-border">
            <MessageSquare className="w-4 h-4 text-accent" />
            <h3 className="font-display font-semibold text-sm text-text-primary">Discussion</h3>
            <span className="ml-auto text-xs text-text-muted bg-bg-base px-2 py-0.5 rounded-full">{comments.length}</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-32">
            {comments.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-text-muted text-sm">No comments yet</p>
                <p className="text-text-muted text-xs mt-1">Type @ to mention a teammate</p>
              </div>
            ) : (
              comments.map(c => (
                <div key={c.id} className="group">
                  <div className="flex items-start gap-2">
                    <div className="w-6 h-6 rounded-full bg-accent/15 border border-accent/20 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-[10px] font-bold text-accent">{(c.user_email ?? 'U').slice(0, 1).toUpperCase()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-text-secondary font-medium truncate">{c.user_email ?? 'Team'}</span>
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-text-muted shrink-0">{format(new Date(c.created_at), 'MMM d, HH:mm')}</span>
                          <button onClick={() => deleteComment(c.id)} className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:text-red-400 text-text-muted">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p className="text-text-primary text-xs mt-1 leading-relaxed">{renderComment(c.content)}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Comment Input */}
          <div className="p-3 border-t border-bg-border relative">
            {showMentions && filteredMembers.length > 0 && (
              <div className="absolute bottom-16 left-3 right-3 bg-bg-elevated border border-bg-border rounded-lg shadow-card overflow-hidden z-10">
                <p className="text-text-muted text-[10px] px-3 py-1.5 border-b border-bg-border uppercase tracking-wider">Mention a teammate</p>
                {filteredMembers.map(m => (
                  <button key={m.id} onClick={() => insertMention(m)}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-accent/10 transition-colors text-left">
                    <div className="w-6 h-6 rounded-full bg-accent/15 flex items-center justify-center text-[10px] font-bold text-accent">
                      {(m.name || m.email).slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-text-primary text-xs font-medium">{m.name || m.email.split('@')[0]}</p>
                      <p className="text-text-muted text-[10px]">{m.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input
                ref={inputRef}
                className="input flex-1 text-xs py-2"
                value={newComment}
                onChange={handleCommentChange}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !showMentions) { e.preventDefault(); postComment() } if (e.key === 'Escape') setShowMentions(false) }}
                placeholder="Add a comment... (@ to mention)"
              />
              <button onClick={postComment} disabled={posting || !newComment.trim()} className="btn-primary px-3 py-2">
                {posting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
