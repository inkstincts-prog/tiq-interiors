'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Shield, Users, Copy, Check, ExternalLink, Loader2, Crown, UserCog, User } from 'lucide-react'
import { useAccessLevel } from '@/lib/useAccessLevel'

interface TeamMember {
  id: string; user_id: string; email: string; name: string
  role: string; access_level: string; avatar: string; created_at: string
}

const ACCESS_ICONS: Record<string, any> = { super_admin: Crown, admin: UserCog, member: User }
const ACCESS_COLORS: Record<string, string> = {
  super_admin: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  admin: 'text-accent bg-accent/10 border-accent/20',
  member: 'text-text-secondary bg-bg-elevated border-bg-border',
}
const ACCESS_LABELS: Record<string, string> = { super_admin: 'Super Admin', admin: 'Admin', member: 'Member' }

export default function SettingsPage() {
  const [copied, setCopied] = useState(false)
  const [pw, setPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [pwLoading, setPwLoading] = useState(false)
  const [pwMsg, setPwMsg] = useState('')
  const [appUrl, setAppUrl] = useState('')
  const [team, setTeam] = useState<TeamMember[]>([])
  const [currentUserId, setCurrentUserId] = useState('')
  const { canDelete, canManageTeam, canInvite, canViewSettings } = useAccessLevel()
  const supabase = createClient()

  useEffect(() => {
    setAppUrl(window.location.origin + '/auth')
    fetchTeam()
    supabase.auth.getUser().then(({ data: { user } }) => setCurrentUserId(user?.id ?? ''))
  }, [])

  async function fetchTeam() {
    const { data } = await supabase.from('team_members').select('*').order('created_at')
    setTeam(data ?? [])
  }

  async function updateAccessLevel(memberId: string, newLevel: string) {
    await supabase.from('team_members').update({ access_level: newLevel }).eq('id', memberId)
    fetchTeam()
  }

  function copyLink() {
    navigator.clipboard.writeText(appUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function updatePassword() {
    if (pw.length < 6) { setPwMsg('At least 6 characters'); return }
    if (pw !== confirm) { setPwMsg('Passwords do not match'); return }
    setPwLoading(true)
    const { error } = await supabase.auth.updateUser({ password: pw })
    if (error) setPwMsg(error.message)
    else { setPwMsg('Password updated!'); setPw(''); setConfirm('') }
    setPwLoading(false)
    setTimeout(() => setPwMsg(''), 3000)
  }

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-text-primary">Settings</h2>
        <p className="text-text-secondary text-sm mt-1">Manage your team and account</p>
      </div>

      {/* Team Members */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-bg-border bg-bg-elevated/50">
          <Users className="w-4 h-4 text-accent" />
          <h3 className="font-display font-semibold text-sm text-text-primary">Team Members</h3>
          <span className="ml-auto text-xs text-text-muted bg-bg-base px-2 py-0.5 rounded-full">{team.length}</span>
        </div>
        <div className="divide-y divide-bg-border">
          {team.map(member => {
            const Icon = ACCESS_ICONS[member.access_level] ?? User
            const isMe = member.user_id === currentUserId
            return (
              <div key={member.id} className="flex items-center gap-3 px-5 py-3">
                <div className="w-8 h-8 rounded-full bg-accent/15 border border-accent/20 flex items-center justify-center shrink-0">
                  {member.avatar ? (
                    <img src={member.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <span className="text-xs font-bold text-accent">{(member.name || member.email).slice(0, 1).toUpperCase()}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-text-primary text-sm font-medium truncate">{member.name || member.email.split('@')[0]}</p>
                    {isMe && <span className="text-[10px] text-accent bg-accent/10 px-1.5 py-0.5 rounded-full border border-accent/20">You</span>}
                  </div>
                  <p className="text-text-muted text-xs">{member.role || member.email}</p>
                </div>
                {canManageTeam && !isMe ? (
                  <select
                    value={member.access_level}
                    onChange={e => updateAccessLevel(member.id, e.target.value)}
                    className="text-xs bg-bg-base border border-bg-border rounded-lg px-2 py-1 text-text-primary focus:outline-none focus:border-accent/40"
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                ) : (
                  <span className={`badge border text-[10px] flex items-center gap-1 ${ACCESS_COLORS[member.access_level]}`}>
                    <Icon className="w-3 h-3" />
                    {ACCESS_LABELS[member.access_level]}
                  </span>
                )}
              </div>
            )
          })}
          {team.length === 0 && <p className="text-text-muted text-sm text-center py-6">No team members yet</p>}
        </div>
      </div>

      {/* Invite Link */}
      {canInvite && (
        <div className="card overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-bg-border bg-bg-elevated/50">
            <Users className="w-4 h-4 text-accent" />
            <h3 className="font-display font-semibold text-sm text-text-primary">Invite Team Members</h3>
          </div>
          <div className="p-5 space-y-4">
            <p className="text-text-secondary text-sm">Share this link. New members join as <span className="text-accent font-medium">Member</span> — you can upgrade their role above.</p>
            <div className="bg-bg-base rounded-xl border border-bg-border p-4">
              <p className="text-text-muted text-xs uppercase tracking-wider mb-2">Signup Link</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-accent text-sm font-mono truncate">{appUrl}</code>
                <button onClick={copyLink} className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${copied ? 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20' : 'bg-accent/10 text-accent border-accent/20 hover:bg-accent/20'}`}>
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
            <div className="bg-accent/5 border border-accent/15 rounded-xl p-4 space-y-1">
              <p className="text-text-primary text-xs font-medium mb-2">How to invite:</p>
              <ol className="text-text-muted text-xs space-y-1 list-decimal list-inside">
                <li>Copy the link and send via WhatsApp</li>
                <li>They sign up with their email</li>
                <li>They appear in Team Members above as "Member"</li>
                <li>You can upgrade their role anytime ✅</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* Security */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-bg-border bg-bg-elevated/50">
          <Shield className="w-4 h-4 text-accent" />
          <h3 className="font-display font-semibold text-sm text-text-primary">Change Password</h3>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">New Password</label><input type="password" className="input" value={pw} onChange={e => setPw(e.target.value)} placeholder="••••••••" /></div>
            <div><label className="label">Confirm</label><input type="password" className="input" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="••••••••" /></div>
          </div>
          {pwMsg && <p className={`text-xs px-3 py-2 rounded-lg border ${pwMsg.includes('updated') ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' : 'text-red-400 bg-red-400/10 border-red-400/20'}`}>{pwMsg}</p>}
          <button onClick={updatePassword} disabled={pwLoading || !pw} className="btn-primary">
            {pwLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Update Password
          </button>
        </div>
      </div>

      {/* About */}
      <div className="card p-5 flex items-center justify-between">
        <div>
          <p className="text-text-primary font-semibold">TIQ Interiors Dashboard</p>
          <p className="text-text-muted text-xs mt-0.5">Version 1.0.0 · Internal Tool</p>
        </div>
        <div className="w-10 h-10 rounded-xl overflow-hidden border border-bg-border">
          <img src="/tiq-logo.png" alt="TIQ" className="w-full h-full object-cover" />
        </div>
      </div>
    </div>
  )
}
