'use client'

import { usePathname } from 'next/navigation'
import { Search, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import Link from 'next/link'

const titles: Record<string, string> = {
  '/dashboard': 'Overview',
  '/dashboard/projects': 'Projects',
  '/dashboard/marketing': 'Marketing',
  '/dashboard/settings': 'Settings',
  '/dashboard/profile': 'My Profile',
}

export default function TopBar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname()
  const supabase = createClient()
  const [avatar, setAvatar] = useState<string | null>(null)
  const [name, setName] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setAvatar(user?.user_metadata?.avatar ?? null)
      setName(user?.user_metadata?.name ?? '')
    })
  }, [pathname])

  const baseRoute = Object.keys(titles).find(k => pathname === k || (k !== '/dashboard' && pathname.startsWith(k))) ?? '/dashboard'
  const title = titles[baseRoute] ?? 'Dashboard'

  async function handleSignOut() {
    await supabase.auth.signOut()
    window.location.href = '/auth'
  }

  const initials = name ? name.slice(0, 2).toUpperCase() : (userEmail || 'TQ').slice(0, 2).toUpperCase()

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-bg-border bg-bg-card shrink-0">
      <h1 className="font-display font-semibold text-lg text-text-primary">{title}</h1>

      <div className="flex items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-bg-base border border-bg-border rounded-lg pl-8 pr-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/40 w-48 transition-all duration-150"
          />
        </div>

        <div className="flex items-center gap-2 pl-2 border-l border-bg-border">
          <Link href="/dashboard/profile" className="group">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-bg-border bg-accent/15 flex items-center justify-center group-hover:border-accent/40 transition-all">
              {avatar ? (
                <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="font-display font-semibold text-xs text-accent">{initials}</span>
              )}
            </div>
          </Link>
          <button onClick={handleSignOut} className="btn-ghost p-2 rounded-lg" title="Sign out">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
