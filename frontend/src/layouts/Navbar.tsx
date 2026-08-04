import * as React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts'
import { Avatar } from '@/components/ui'
import { NAV_ITEMS } from '@/types/common'
import { Menu, LogOut } from 'lucide-react'
import { cn } from '@/utils/cn'

interface NavbarProps {
  onOpenDrawer: () => void
}

export function Navbar({ onOpenDrawer }: NavbarProps) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [showProfileMenu, setShowProfileMenu] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)

  // Close profile dropdown on outside click
  React.useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false)
      }
    }
    window.addEventListener('mousedown', handleOutsideClick)
    return () => window.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  return (
    <header className="sticky top-0 z-40 w-full bg-background/95 backdrop-blur border-b-2 border-border-light shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          
          {/* Left section: Hamburger (mobile/tablet) & Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenDrawer}
              className="lg:hidden p-2 rounded-xl text-muted hover:text-text hover:bg-border-light transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>

            <NavLink to="/dashboard" className="flex items-center gap-2 group">
              <span className="text-xl sm:text-2xl font-black text-text tracking-tight group-hover:text-primary transition-colors">
                StudentOS
              </span>
            </NavLink>
          </div>

          {/* Desktop Navigation Links (>=1024px lg) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 overflow-x-auto py-1" aria-label="Top navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/')

              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive: active }) => cn(
                    'px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all duration-200 whitespace-nowrap flex items-center gap-1.5',
                    active
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-muted hover:text-text hover:bg-border-light'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span>{item.label}</span>
                  {item.badge && item.badge > 0 && (
                    <span className={cn(
                      'px-1.5 py-0.5 text-[10px] font-bold rounded-full',
                      isActive ? 'bg-white/20 text-white' : 'bg-primary-light text-primary'
                    )}>
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              )
            })}
          </nav>

          {/* Right section: User Avatar & Profile Dropdown */}
          <div className="flex items-center gap-3 relative" ref={menuRef}>
            <button
              onClick={() => setShowProfileMenu(prev => !prev)}
              className="flex items-center gap-2 rounded-full p-1 hover:ring-2 hover:ring-primary/20 transition-all focus:outline-none"
              aria-label="User menu"
              aria-expanded={showProfileMenu}
            >
              <Avatar
                fallback={user?.name || 'U'}
                size="md"
                alt={user?.name || 'User'}
              />
              <span className="hidden xl:inline-block text-sm font-semibold text-text max-w-[120px] truncate">
                {user?.name || 'Student'}
              </span>
            </button>

            {/* Profile Dropdown Menu */}
            {showProfileMenu && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-background rounded-2xl border-2 border-border-light shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2 border-b border-border-light mb-1">
                  <p className="text-sm font-bold text-text truncate">{user?.name || 'Student'}</p>
                  <p className="text-xs text-muted truncate">{user?.email || 'user@studentos.com'}</p>
                </div>
                <button
                  onClick={() => {
                    setShowProfileMenu(false)
                    logout()
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors text-left"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  )
}
