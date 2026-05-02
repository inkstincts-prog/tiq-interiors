'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { SocialPost } from '@/lib/types'
import { Plus, Trash2, Share2, Pencil, Check, X } from 'lucide-react'
import clsx from 'clsx'
import { useAccessLevel } from '@/lib/useAccessLevel'

const STATUSES = ['On Track', 'Behind', 'Ahead'] as const
const STATUS_COLORS: Record<string, string> = {
  'On Track': 'bg-blue-400/10 text-blue-400 border-blue-400/20',
  'Behind': 'bg-red-400/10 text-red-400 border-red-400/20',
  'Ahead': 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20',
}

export default function SocialTracker({ socials, onRefresh }: { socials: SocialPost[]; onRefresh: () => void }) {
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ platform: '', posts_planned: '', posts_done: '', status: 'On Track' })
  const [editForm, setEditForm] = useState({ platform: '', posts_planned: '', posts_done: '', status: 'On Track' })
  const { canDelete } = useAccessLevel()
  const supabase = createClient()

  async function addSocial() {
    if (!form.platform.trim()) return
    const { data: { session } } = await supabase.auth.getSession()
    await supabase.from('social_posts').insert({ platform: form.platform, posts_planned: parseInt(form.posts_planned) || 0, posts_done: parseInt(form.posts_done) || 0, status: form.status, user_id: session?.user.id })
    setForm({ platform: '', posts_planned: '', posts_done: '', status: 'On Track' })
    setAdding(false)
    onRefresh()
  }

  async function deleteSocial(id: string) {
    if (!confirm('Delete this entry?')) return
    await supabase.from('social_posts').delete().eq('id', id)
    onRefresh()
  }

  function startEdit(s: SocialPost) {
    setEditingId(s.id)
    setEditForm({ platform: s.platform, posts_planned: String(s.posts_planned), posts_done: String(s.posts_done), status: s.status })
  }

  async function saveEdit(id: string) {
    await supabase.from('social_posts').update({ platform: editForm.platform, posts_planned: parseInt(editForm.posts_planned) || 0, posts_done: parseInt(editForm.posts_done) || 0, status: editForm.status }).eq('id', id)
    setEditingId(null)
    onRefresh()
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between px-5 py-4 border-b border-bg-border">
        <div className="flex items-center gap-2">
          <Share2 className="w-4 h-4 text-blue-400" />
          <h3 className="font-display font-semibold text-sm text-text-primary">Social Media</h3>
        </div>
        <button onClick={() => setAdding(true)} className="btn-ghost text-xs px-2 py-1.5"><Plus className="w-3.5 h-3.5" /> Add</button>
      </div>

      {adding && (
        <div className="p-4 border-b border-bg-border bg-bg-elevated space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <input className="input text-xs" placeholder="Platform" value={form.platform} onChange={e => setForm(f => ({ ...f, platform: e.target.value }))} />
            <select className="input text-xs" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input className="input text-xs" type="number" placeholder="Posts planned" value={form.posts_planned} onChange={e => setForm(f => ({ ...f, posts_planned: e.target.value }))} />
            <input className="input text-xs" type="number" placeholder="Posts done" value={form.posts_done} onChange={e => setForm(f => ({ ...f, posts_done: e.target.value }))} />
          </div>
          <div className="flex gap-2">
            <button onClick={() => setAdding(false)} className="btn-ghost text-xs flex-1 justify-center">Cancel</button>
            <button onClick={addSocial} className="btn-primary text-xs flex-1 justify-center">Save</button>
          </div>
        </div>
      )}

      <div className="divide-y divide-bg-border">
        {socials.length === 0 ? (
          <p className="text-text-muted text-sm text-center py-8">No platforms tracked yet</p>
        ) : (
          socials.map(s => (
            <div key={s.id} className="px-5 py-3 group hover:bg-bg-elevated/50 transition-colors">
              {editingId === s.id ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input className="input text-xs" value={editForm.platform} onChange={e => setEditForm(f => ({ ...f, platform: e.target.value }))} />
                    <select className="input text-xs" value={editForm.status} onChange={e => setEditForm(f => ({ ...f, status: e.target.value }))}>
                      {STATUSES.map(st => <option key={st}>{st}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input className="input text-xs" type="number" value={editForm.posts_planned} onChange={e => setEditForm(f => ({ ...f, posts_planned: e.target.value }))} />
                    <input className="input text-xs" type="number" value={editForm.posts_done} onChange={e => setEditForm(f => ({ ...f, posts_done: e.target.value }))} />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingId(null)} className="btn-ghost text-xs flex-1 justify-center"><X className="w-3 h-3" /> Cancel</button>
                    <button onClick={() => saveEdit(s.id)} className="btn-primary text-xs flex-1 justify-center"><Check className="w-3 h-3" /> Save</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-text-primary text-sm font-medium">{s.platform}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1.5 bg-bg-base rounded-full overflow-hidden">
                        <div className="h-full bg-blue-400 rounded-full transition-all"
                          style={{ width: s.posts_planned ? `${Math.min(100, (s.posts_done / s.posts_planned) * 100)}%` : '0%' }} />
                      </div>
                      <span className="text-text-muted text-xs shrink-0">{s.posts_done}/{s.posts_planned}</span>
                    </div>
                  </div>
                  <span className={clsx('badge border text-[10px] shrink-0', STATUS_COLORS[s.status])}>{s.status}</span>
                  <button onClick={() => startEdit(s)} className="opacity-0 group-hover:opacity-100 transition-opacity text-text-muted hover:text-accent p-1"><Pencil className="w-3 h-3" /></button>
                  {canDelete && <button onClick={() => deleteSocial(s.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-text-muted hover:text-red-400 p-1"><Trash2 className="w-3 h-3" /></button>}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
