'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { Camera, Save, Loader2, User } from 'lucide-react'

export default function ProfilePage() {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [avatar, setAvatar] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setEmail(user.email ?? '')
        setName(user.user_metadata?.name ?? '')
        setRole(user.user_metadata?.role ?? '')
        setAvatar(user.user_metadata?.avatar ?? null)
      }
    }
    load()
  }, [])

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setAvatar(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  async function handleSave() {
    setSaving(true)
    setMessage('')
    const { error } = await supabase.auth.updateUser({ data: { name, role, avatar } })
    if (error) setMessage(error.message)
    else setMessage('Profile updated successfully!')
    setSaving(false)
    setTimeout(() => setMessage(''), 3000)
  }

  const initials = name ? name.slice(0, 2).toUpperCase() : email.slice(0, 2).toUpperCase()

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-text-primary">My Profile</h2>
        <p className="text-text-secondary text-sm mt-1">Update your personal information and photo</p>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-6">
          <div className="relative group cursor-pointer" onClick={() => fileRef.current?.click()}>
            <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-bg-border bg-accent/15 flex items-center justify-center">
              {avatar ? (
                <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="font-display font-bold text-2xl text-accent">{initials}</span>
              )}
            </div>
            <div className="absolute inset-0 rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>
          <div>
            <p className="text-text-primary font-semibold text-lg">{name || 'Your Name'}</p>
            <p className="text-accent text-sm">{role || 'Your Role'}</p>
            <p className="text-text-muted text-xs mt-1">{email}</p>
            <p className="text-text-muted text-xs mt-1">Click photo to change</p>
          </div>
        </div>
      </div>

      <div className="card p-6 space-y-4">
        <h3 className="font-display font-semibold text-sm text-text-primary flex items-center gap-2">
          <User className="w-4 h-4 text-accent" /> Personal Information
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Full Name</label>
            <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div>
            <label className="label">Role</label>
            <input className="input" value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Lead Designer, Admin..." />
          </div>
        </div>
        <div>
          <label className="label">Email Address</label>
          <input className="input opacity-60" value={email} disabled />
          <p className="text-text-muted text-xs mt-1">Contact admin to change email</p>
        </div>
        {message && (
          <p className={`text-xs px-3 py-2 rounded-lg border ${message.includes('success') ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' : 'text-red-400 bg-red-400/10 border-red-400/20'}`}>{message}</p>
        )}
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </div>
  )
}
