'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { Upload, Download, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

interface ImportResult { success: number; errors: string[] }

export default function ExcelImport({ onRefresh }: { onRefresh: () => void }) {
  const [open, setOpen] = useState(false)
  const [importing, setImporting] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  function downloadTemplate() {
    const csv = `TYPE,FIELD1,FIELD2,FIELD3,FIELD4
lead,Instagram,25,High quality leads from reels,
lead,Referral,10,Word of mouth from past clients,
lead,Google Ads,8,Paid campaign leads,
social,Instagram,12,8,On Track
social,Facebook,8,5,Behind
social,YouTube,4,4,Ahead
task,Create Q2 content calendar,Arshitha,Todo,
task,Run Instagram ad campaign,Nikhil,In Progress,
task,Update portfolio on website,Team,Done,`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'TIQ-Marketing-Template.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    setResult(null)

    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    const userId = session?.user.id
    if (!userId) {
      setResult({ success: 0, errors: ['You must be signed in to import data.'] })
      setImporting(false)
      if (fileRef.current) fileRef.current.value = ''
      return
    }

    const text = await file.text()
    const lines = text.split('\n').filter(l => l.trim())

    let success = 0
    const errors: string[] = []

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''))
      const type = cols[0]?.toLowerCase()

      try {
        if (type === 'lead') {
          const { error } = await supabase.from('leads').insert({
            source: cols[1] || 'Unknown',
            count: parseInt(cols[2]) || 0,
            notes: cols[3] || '',
            user_id: userId,
          })
          if (error) errors.push(`Row ${i + 1}: ${error.message}`)
          else success++
        } else if (type === 'social') {
          const { error } = await supabase.from('social_posts').insert({
            platform: cols[1] || 'Unknown',
            posts_planned: parseInt(cols[2]) || 0,
            posts_done: parseInt(cols[3]) || 0,
            status: (['On Track', 'Behind', 'Ahead'].includes(cols[4]) ? cols[4] : 'On Track'),
            user_id: userId,
          })
          if (error) errors.push(`Row ${i + 1}: ${error.message}`)
          else success++
        } else if (type === 'task') {
          const { error } = await supabase.from('marketing_tasks').insert({
            task_name: cols[1] || 'Untitled Task',
            assigned_to: cols[2] || '',
            status: (['Todo', 'In Progress', 'Done'].includes(cols[3]) ? cols[3] : 'Todo'),
            user_id: userId,
          })
          if (error) errors.push(`Row ${i + 1}: ${error.message}`)
          else success++
        }
      } catch (err) {
        errors.push(`Row ${i + 1}: Network error`)
      }
    }

    setResult({ success, errors })
    setImporting(false)
    if (success > 0) onRefresh()
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div>
      <button onClick={() => setOpen(true)} className="btn-ghost text-xs px-3 py-1.5 border border-bg-border">
        <Upload className="w-3.5 h-3.5" /> Import CSV
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { setOpen(false); setResult(null) }} />
          <div className="relative card w-full max-w-md animate-slide-up">
            <div className="flex items-center justify-between p-5 border-b border-bg-border">
              <h3 className="font-display font-semibold text-text-primary">Import Marketing Data</h3>
              <button onClick={() => { setOpen(false); setResult(null) }} className="btn-ghost p-1.5"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="bg-bg-elevated rounded-xl p-4 border border-bg-border">
                <p className="text-text-primary text-sm font-medium mb-1">Step 1 — Download Template</p>
                <p className="text-text-muted text-xs mb-3">Fill in your data in Excel or Google Sheets.</p>
                <button onClick={downloadTemplate} className="btn-ghost text-xs border border-bg-border w-full justify-center py-2">
                  <Download className="w-3.5 h-3.5" /> Download TIQ-Marketing-Template.csv
                </button>
              </div>
              <div className="bg-bg-base rounded-lg p-3 border border-bg-border text-xs text-text-muted space-y-1">
                <p className="text-text-secondary font-medium mb-2">Template columns:</p>
                <p><span className="text-amber-400">lead</span> → Type, Source, Count, Notes</p>
                <p><span className="text-blue-400">social</span> → Type, Platform, Planned, Done, Status</p>
                <p><span className="text-accent">task</span> → Type, Task Name, Assigned To, Status</p>
              </div>
              <div className="bg-bg-elevated rounded-xl p-4 border border-bg-border">
                <p className="text-text-primary text-sm font-medium mb-1">Step 2 — Upload Filled CSV</p>
                <label className="btn-primary w-full justify-center py-2.5 cursor-pointer mt-2 block text-center">
                  {importing ? <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> : <Upload className="w-4 h-4 inline mr-2" />}
                  {importing ? 'Importing...' : 'Choose CSV File'}
                  <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFile} disabled={importing} />
                </label>
              </div>
              {result && (
                <div className={`rounded-lg p-3 border text-xs ${result.errors.length === 0 ? 'bg-emerald-400/10 border-emerald-400/20 text-emerald-400' : 'bg-amber-400/10 border-amber-400/20 text-amber-400'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    {result.errors.length === 0 ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    <span className="font-medium">{result.success} rows imported!</span>
                  </div>
                  {result.errors.slice(0, 3).map((e, i) => <p key={i} className="text-red-400 mt-1">{e}</p>)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
