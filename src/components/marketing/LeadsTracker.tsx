'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Lead } from '@/lib/types'
import { Plus, Trash2, TrendingUp, Pencil, Check, X } from 'lucide-react'
import { useAccessLevel } from '@/lib/useAccessLevel'

export default function LeadsTracker({ leads, onRefresh }: { leads: Lead[]; onRefresh: () => void }) {
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ source: '', count: '', notes: '' })
  const [editForm, setEditForm] = useState({ source: '', count: '', notes: '' })
  const { canDelete } = useAccessLevel()
  const supabase = createClient()

  async function addLead() {
    if (!form.source.trim()) return
    const { data: { session } } = await supabase.auth.getSession()
    await supabase.from('leads').insert({ source: form.source, count: parseInt(form.count) || 0, notes: form.notes, user_id: session?.user.id })
    setForm({ source: '', count: '', notes: '' })
    setAdding(false)
    onRefresh()
  }

  async function deleteLead(id: string) {
    if (!confirm('Delete this lead?')) return
    await supabase.from('leads').delete().eq('id', id)
    onRefresh()
  }

  function startEdit(lead: Lead) {
    setEditingId(lead.id)
    setEditForm({ source: lead.source, count: String(lead.count), notes: lead.notes })
  }

  async function saveEdit(id: string) {
    await supabase.from('leads').update({ source: editForm.source, count: parseInt(editForm.count) || 0, notes: editForm.notes }).eq('id', id)
    setEditingId(null)
    onRefresh()
  }

  const totalLeads = leads.reduce((s, l) => s + l.count, 0)

  return (
    <div className="card">
      <div className="flex items-center justify-between px-5 py-4 border-b border-bg-border">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-amber-400" />
          <h3 className="font-display font-semibold text-sm text-text-primary">Leads Tracker</h3>
          <span className="text-amber-400 font-bold text-sm ml-1">{totalLeads} total</span>
        </div>
        <button onClick={() => setAdding(true)} className="btn-ghost text-xs px-2 py-1.5"><Plus className="w-3.5 h-3.5" /> Add</button>
      </div>

      {adding && (
        <div className="p-4 border-b border-bg-border bg-bg-elevated space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <input className="input text-xs" placeholder="Source (e.g. Instagram)" value={form.source} onChange={e => setForm(f => ({ ...f, source: e.target.value }))} />
            <input className="input text-xs" type="number" placeholder="# of leads" value={form.count} onChange={e => setForm(f => ({ ...f, count: e.target.value }))} />
          </div>
          <input className="input text-xs" placeholder="Notes" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
          <div className="flex gap-2">
            <button onClick={() => setAdding(false)} className="btn-ghost text-xs flex-1 justify-center">Cancel</button>
            <button onClick={addLead} className="btn-primary text-xs flex-1 justify-center">Save</button>
          </div>
        </div>
      )}

      <div className="divide-y divide-bg-border">
        {leads.length === 0 ? (
          <p className="text-text-muted text-sm text-center py-8">No leads tracked yet</p>
        ) : (
          leads.map(lead => (
            <div key={lead.id} className="px-5 py-3 group hover:bg-bg-elevated/50 transition-colors">
              {editingId === lead.id ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input className="input text-xs" value={editForm.source} onChange={e => setEditForm(f => ({ ...f, source: e.target.value }))} />
                    <input className="input text-xs" type="number" value={editForm.count} onChange={e => setEditForm(f => ({ ...f, count: e.target.value }))} />
                  </div>
                  <input className="input text-xs" value={editForm.notes} onChange={e => setEditForm(f => ({ ...f, notes: e.target.value }))} />
                  <div className="flex gap-2">
                    <button onClick={() => setEditingId(null)} className="btn-ghost text-xs flex-1 justify-center"><X className="w-3 h-3" /> Cancel</button>
                    <button onClick={() => saveEdit(lead.id)} className="btn-primary text-xs flex-1 justify-center"><Check className="w-3 h-3" /> Save</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-text-primary text-sm font-medium">{lead.source}</p>
                    {lead.notes && <p className="text-text-muted text-xs mt-0.5 truncate">{lead.notes}</p>}
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    <span className="text-amber-400 font-display font-semibold text-sm">{lead.count}</span>
                    <button onClick={() => startEdit(lead)} className="opacity-0 group-hover:opacity-100 transition-opacity text-text-muted hover:text-accent p-1"><Pencil className="w-3 h-3" /></button>
                    {canDelete && <button onClick={() => deleteLead(lead.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-text-muted hover:text-red-400 p-1"><Trash2 className="w-3 h-3" /></button>}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
