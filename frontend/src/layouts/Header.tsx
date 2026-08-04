import * as React from 'react'
import { useAuth } from '@/contexts'
import { Avatar } from '@/components/ui'
import { Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'

interface HeaderProps {
  showHamburger: boolean
  onHambClick: () => void
}

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/attendance': 'Attendance',
  '/study': 'Study Planner',
  '/todo': 'Todo',
  '/finance': 'Finance',
  '/calendar': 'Calendar',
  '/notes': 'Notes',
  '/assignments': 'Assignments',
  '/reports': 'Reports',
}

export function Header({ showHamburger, onHambClick }: HeaderProps) {
  const { user } = useAuth()
  const location = useLocation()
  const title = PAGE_TITLES[location.pathname] ?? 'StudentOS'

  return (
    <header className="page-header px-4 sm:px-6 py-3 sm:py-4">
      <div className="flex items-center justify-between min-w-0">
        <div className="flex items-center gap-3 min-w-0">
          {showHamburger && (
            <button
              onClick={onHambClick}
              className="flex-shrink-0 rounded-xl p-2 text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] hover:bg-border-light focus-visible:ring-border"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-bold text-text truncate">{title}</h1>
            <p className="text-muted text-xs sm:text-sm mt-0.5 truncate">
              Welcome back, {user?.name || 'Student'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <Avatar
            fallback={user?.name || 'U'}
            size="md"
            alt={user?.name || 'User'}
          />
        </div>
      </div>
    </header>
  )
}
