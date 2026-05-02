'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { ProjectStatus } from '@/lib/types'
import { X, Loader2 } from 'lucide-react'

const STATUSES: ProjectStatus[] = ['Enquiry', 'Design', 'Execution', 'Handover']

export default function ProjectModal({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({
    name: '', client_name: '', location: '', status: 'Enquiry' as ProjectStatus,
    start_date: '', end_date: '', assigned_to: '', notes: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  function update(key: string, val: string) {
    setForm(f => ({ ...f, [key]: val }))
  }

  async function handleSave() {
    if (!form.name.trim()) { setError('Project name is required'); return }
    setLoading(true)
    const { data: { session } } = await supabase.auth.getSession()
    const { error } = await supabase.from('projects').insert({ ...form, user_id: session?.user?.id })
    if (error) { setError(error.message); setLoading(false); return }
    onSave()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative card w-full max-w-lg animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-bg-border">
          <h2 className="font-display font-semibold text-text-primary">New Project</h2>
          <button onClick={onClose} className="btn-ghost p-1.5"><X className="w-4 h-4" /></button>
        </div>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Project Name *</label>
              <input className="input" value={form.name} onChange={e => update('name', e.target.value)} placeholder="Modern Villa..." />
            </div>
            <div>
              <label className="label">Client Name</label>
              <input className="input" value={form.client_name} onChange={e => update('client_name', e.target.value)} placeholder="Sharma Family" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Location</label>
              <input className="input" value={form.location} onChange={e => update('location', e.target.value)} placeholder="Chennai, TN" />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={e => update('status', e.target.value)}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Start Date</label>
              <input type="date" className="input" value={form.start_date} onChange={e => update('start_date', e.target.value)} />
            </div>
            <div>
              <label className="label">End Date</label>
              <input type="date" className="input" value={form.end_date} onChange={e => update('end_date', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">Assigned To</label>
            <input className="input" value={form.assigned_to} onChange={e => update('assigned_to', e.target.value)} placeholder="Team member name" />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input resize-none" rows={3} value={form.notes} onChange={e => update('notes', e.target.value)} placeholder="Any additional notes..." />
          </div>
          {error && <p className="text-red-400 text-xs bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">{error}</p>}
        </div>

        <div className="flex gap-3 p-5 border-t border-bg-border">
          <button onClick={onClose} className="btn-ghost flex-1 justify-center">Cancel</button>
          <button onClick={handleSave} disabled={loading} className="btn-primary flex-1 justify-center">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {loading ? 'Saving...' : 'Create Project'}
          </button>
        </div>
      </div>
    </div>
  )
}
