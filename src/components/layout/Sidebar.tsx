'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, FolderOpen, TrendingUp, Settings, UserCircle } from 'lucide-react'
import clsx from 'clsx'

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Overview', exact: true },
  { href: '/dashboard/projects', icon: FolderOpen, label: 'Projects' },
  { href: '/dashboard/marketing', icon: TrendingUp, label: 'Marketing' },
]

const bottomItems = [
  { href: '/dashboard/profile', icon: UserCircle, label: 'My Profile' },
  { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar() {
  const pathname = usePathname()

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href)

  return (
    <aside className="w-56 flex flex-col bg-bg-card border-r border-bg-border shrink-0">
      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-bg-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-bg-border">
            <img src="/tiq-logo.png" alt="TIQ" className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="font-display font-semibold text-text-primary text-sm leading-none">TIQ</p>
            <p className="text-text-muted text-xs mt-0.5">Interiors</p>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 p-3 space-y-0.5">
        <p className="text-text-muted text-[10px] font-medium uppercase tracking-widest px-3 py-2">Navigation</p>
        {navItems.map(({ href, icon: Icon, label, exact }) => {
          const active = isActive(href, exact)
          return (
            <Link key={href} href={href} className={clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group border',
              active ? 'bg-accent/10 text-accent border-accent/20' : 'text-text-secondary hover:text-text-primary hover:bg-bg-elevated border-transparent'
            )}>
              <Icon className={clsx('w-4 h-4 shrink-0', active ? 'text-accent' : 'text-text-muted group-hover:text-text-secondary')} />
              {label}
              {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />}
            </Link>
          )
        })}
      </nav>

      {/* Bottom Nav */}
      <div className="p-3 border-t border-bg-border space-y-0.5">
        {bottomItems.map(({ href, icon: Icon, label }) => {
          const active = isActive(href)
          return (
            <Link key={href} href={href} className={clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group border',
              active ? 'bg-accent/10 text-accent border-accent/20' : 'text-text-secondary hover:text-text-primary hover:bg-bg-elevated border-transparent'
            )}>
              <Icon className={clsx('w-4 h-4 shrink-0', active ? 'text-accent' : 'text-text-muted group-hover:text-text-secondary')} />
              {label}
            </Link>
          )
        })}
        <p className="text-text-muted text-xs px-3 pt-2">v1.0.0 · MVP</p>
      </div>
    </aside>
  )
}
