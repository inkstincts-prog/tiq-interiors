'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { MarketingTask } from '@/lib/types'
import { Plus, Trash2, CheckSquare } from 'lucide-react'
import clsx from 'clsx'

const STATUSES = ['Todo', 'In Progress', 'Done'] as const
const STATUS_COLORS: Record<string, string> = {
  'Todo': 'bg-bg-elevated text-text-secondary border-bg-border',
  'In Progress': 'bg-accent/10 text-accent border-accent/20',
  'Done': 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20',
}

export default function TaskTracker({ tasks, onRefresh }: { tasks: MarketingTask[]; onRefresh: () => void }) {
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ task_name: '', assigned_to: '', status: 'Todo' })
  const supabase = createClient()

  async function addTask() {
    if (!form.task_name.trim()) return
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('marketing_tasks').insert({ ...form, user_id: user?.id })
    setForm({ task_name: '', assigned_to: '', status: 'Todo' })
    setAdding(false)
    onRefresh()
  }

  async function cycleStatus(task: MarketingTask) {
    const next = { 'Todo': 'In Progress', 'In Progress': 'Done', 'Done': 'Todo' }[task.status] as MarketingTask['status']
    await supabase.from('marketing_tasks').update({ status: next }).eq('id', task.id)
    onRefresh()
  }

  async function deleteTask(id: string) {
    await supabase.from('marketing_tasks').delete().eq('id', id)
    onRefresh()
  }

  const grouped = {
    'Todo': tasks.filter(t => t.status === 'Todo'),
    'In Progress': tasks.filter(t => t.status === 'In Progress'),
    'Done': tasks.filter(t => t.status === 'Done'),
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between px-5 py-4 border-b border-bg-border">
        <div className="flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-accent" />
          <h3 className="font-display font-semibold text-sm text-text-primary">Marketing Tasks</h3>
          <span className="text-xs text-text-muted bg-bg-base px-2 py-0.5 rounded-full">{tasks.length}</span>
        </div>
        <button onClick={() => setAdding(true)} className="btn-ghost text-xs px-2 py-1.5">
          <Plus className="w-3.5 h-3.5" /> Add Task
        </button>
      </div>

      {adding && (
        <div className="p-4 border-b border-bg-border bg-bg-elevated">
          <div className="grid grid-cols-3 gap-2">
            <input className="input text-xs col-span-1" placeholder="Task name" value={form.task_name} onChange={e => setForm(f => ({ ...f, task_name: e.target.value }))} />
            <input className="input text-xs" placeholder="Assigned to" value={form.assigned_to} onChange={e => setForm(f => ({ ...f, assigned_to: e.target.value }))} />
            <select className="input text-xs" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex gap-2 mt-2">
            <button onClick={() => setAdding(false)} className="btn-ghost text-xs flex-1 justify-center">Cancel</button>
            <button onClick={addTask} className="btn-primary text-xs flex-1 justify-center">Save Task</button>
          </div>
        </div>
      )}

      <div className="p-5">
        {tasks.length === 0 ? (
          <p className="text-text-muted text-sm text-center py-6">No tasks yet — add your first one</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(Object.entries(grouped) as [string, MarketingTask[]][]).map(([status, items]) => (
              <div key={status}>
                <div className="flex items-center gap-2 mb-3">
                  <span className={clsx('badge border text-[10px]', STATUS_COLORS[status])}>{status}</span>
                  <span className="text-text-muted text-xs">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.map(task => (
                    <div
                      key={task.id}
                      className="group bg-bg-base border border-bg-border rounded-lg p-3 hover:border-accent/20 transition-all cursor-pointer"
                      onClick={() => cycleStatus(task)}
                    >
                      <p className={clsx('text-sm font-medium leading-tight', task.status === 'Done' ? 'text-text-muted line-through' : 'text-text-primary')}>
                        {task.task_name}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        {task.assigned_to && (
                          <span className="text-text-muted text-xs">{task.assigned_to}</span>
                        )}
                        <button
                          onClick={e => { e.stopPropagation(); deleteTask(task.id) }}
                          className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-text-muted hover:text-red-400"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
