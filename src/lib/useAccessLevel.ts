'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'

export type AccessLevel = 'super_admin' | 'admin' | 'member' | null

let cachedLevel: AccessLevel = null

export function useAccessLevel() {
  const [accessLevel, setAccessLevel] = useState<AccessLevel>(cachedLevel ?? 'member')
  const supabase = createClient()

  useEffect(() => {
    if (cachedLevel) { setAccessLevel(cachedLevel); return }
    let cancelled = false
    async function load() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session || cancelled) return
        const { data } = await supabase.from('team_members').select('access_level').eq('user_id', session.user.id).single()
        if (!cancelled) {
          const level = (data?.access_level as AccessLevel) ?? 'member'
          cachedLevel = level
          setAccessLevel(level)
          if (!data) {
            await supabase.from('team_members').insert({ user_id: session.user.id, email: session.user.email ?? '', name: '', role: '', access_level: 'member' })
          }
        }
      } catch {}
    }
    load()
    return () => { cancelled = true }
  }, [])

  return {
    accessLevel,
    canDelete: accessLevel === 'super_admin' || accessLevel === 'admin',
    canInvite: accessLevel === 'super_admin' || accessLevel === 'admin',
    canManageTeam: accessLevel === 'super_admin',
    canViewSettings: accessLevel === 'super_admin' || accessLevel === 'admin',
  }
}
