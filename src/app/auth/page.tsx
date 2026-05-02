'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Loader2 } from 'lucide-react'

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    if (mode === 'login') {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) { setError(error.message) }
      else if (data.session) {
        // Register in team_members if not exists
        const { data: existing } = await supabase.from('team_members').select('id').eq('user_id', data.user.id).single()
        if (!existing) {
          await supabase.from('team_members').insert({
            user_id: data.user.id, email: data.user.email ?? '',
            name: '', role: '', access_level: 'member',
          })
        }
        window.location.href = '/dashboard'
      }
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) { setError(error.message) }
      else if (data.user) {
        // Auto-register as member
        await supabase.from('team_members').insert({
          user_id: data.user.id, email: data.user.email ?? '',
          name: '', role: '', access_level: 'member',
        })
        setMessage('Account created! You can now sign in.')
        setMode('login')
      }
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      </div>
      <div className="w-full max-w-sm animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-bg-card border border-bg-border shadow-glow mb-4 overflow-hidden">
            <img src="/tiq-logo.png" alt="TIQ" className="w-full h-full object-cover" onError={(e) => { (e.target as any).style.display='none' }} />
          </div>
          <h1 className="font-display text-2xl font-semibold text-text-primary">TIQ Interiors</h1>
          <p className="text-text-secondary text-sm mt-1">Team workspace</p>
        </div>

        <div className="card p-6">
          <div className="flex gap-1 mb-6 p-1 bg-bg-base rounded-lg">
            {(['login', 'signup'] as const).map((m) => (
              <button key={m} onClick={() => { setMode(m); setError(''); setMessage('') }}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all duration-150 capitalize ${mode === m ? 'bg-bg-card text-text-primary shadow-card' : 'text-text-secondary hover:text-text-primary'}`}>
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div><label className="label">Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@tiqinteriors.com" className="input" required /></div>
            <div><label className="label">Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="input" required /></div>
            {error && <p className="text-red-400 text-xs bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">{error}</p>}
            {message && <p className="text-emerald-400 text-xs bg-emerald-400/10 border border-emerald-400/20 rounded-lg px-3 py-2">{message}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 mt-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
        <p className="text-center text-text-muted text-xs mt-6">Internal tool · TIQ Interiors © 2025</p>
      </div>
    </div>
  )
}
