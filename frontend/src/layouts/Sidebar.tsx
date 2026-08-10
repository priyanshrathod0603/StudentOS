import * as React from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/utils/cn'
import { NAV_ITEMS } from '@/types/common'
import * as LucideIcons from 'lucide-react'
import { useAuth } from '@/contexts'
import { Button } from '@/components/ui'

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard: LucideIcons.LayoutDashboard,
  CalendarCheck: LucideIcons.CalendarCheck,
  BookOpen: LucideIcons.BookOpen,
  CheckSquare: LucideIcons.CheckSquare,
  Wallet: LucideIcons.Wallet,
  Calendar: LucideIcons.Calendar,
  FileText: LucideIcons.FileText,
  ClipboardList: LucideIcons.ClipboardList,
  BarChart3: LucideIcons.BarChart3,
  Target: LucideIcons.Target,
  Bell: LucideIcons.Bell,
  LogOut: LucideIcons.LogOut,
  ChevronLeft: LucideIcons.ChevronLeft,
  ChevronRight: LucideIcons.ChevronRight,
}

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
  isCollapsed: boolean
  onToggleCollapse: () => void
}

export function Sidebar({ isOpen, onClose, isCollapsed, onToggleCollapse }: SidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()

  const handleNavClick = () => {
    onClose()
  }

  // Determine if we are on desktop (lg and up)
  const [isDesktop, setIsDesktop] = React.useState(false)
  React.useEffect(() => {
    const checkIsDesktop = () => {
      setIsDesktop(window.innerWidth >= 1024) // lg breakpoint
    }
    checkIsDesktop()
    const handler = () => checkIsDesktop()
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/50 backdrop-blur-sm z-40 lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={{ x: isOpen ? 0 : -300 }}
        animate={{ x: 0 }}
        exit={{ x: -300 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className={cn(
          'flex flex-col h-screen sticky top-0 transition-all duration-300 z-50',
          // Position and width based on breakpoint
          !isDesktop && 'fixed inset-y-0 left-0', // Mobile/tablet: fixed to left
          isDesktop && 'lg:relative lg:static lg:inset-auto', // Desktop: part of flex layout
          // Width: full on mobile, w-64 on tablet and up, collapsed to w-16 on tablet and up
          'w-full',
          'md:w-64',
          'lg:w-64',
          isCollapsed && !isDesktop && 'w-full', // On mobile when collapsed? Actually we don't collapse width on mobile, just open/close drawer
          isCollapsed && isDesktop && 'md:w-16 lg:w-16', // On desktop/tablet when collapsed
          // Smooth transitions
          'duration-300'
        )}
        aria-label="Sidebar navigation"
      >
        <div className={cn('p-4 border-b-2 border-border-light flex items-center justify-between', 'lg:p-6')}>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-bold text-text truncate">StudentOS</h1>
              <p className="text-muted text-sm mt-1 truncate">Personal Student OS</p>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            className={cn('lg:hidden', !isCollapsed && 'ml-auto')}
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isCollapsed}
          >
            {isCollapsed ? (
              <LucideIcons.ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <LucideIcons.ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>
        </div>

        <nav className="flex-1 p-2 space-y-1 overflow-y-auto lg:p-4" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = iconMap[item.icon] || LucideIcons.LayoutDashboard
            const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/')

            return (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={handleNavClick}
                className={({ isActive: active }) => cn(
                  'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 relative',
                  active
                    ? 'bg-primary text-white shadow-md'
                    : 'text-muted hover:text-text hover:bg-border-light',
                  isCollapsed && 'justify-center px-2'
                )}
                aria-current={isActive ? 'page' : undefined}
                aria-label={isCollapsed ? item.label : undefined}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                {!isCollapsed && (
                  <span className="truncate">{item.label}</span>
                )}
                {!isCollapsed && item.badge && item.badge > 0 && (
                  <span className="ml-auto px-2 py-0.5 text-xs font-semibold rounded-full bg-primary-light text-primary">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className={cn('p-4 border-t-2 border-border-light', 'lg:p-4')}>
          <Button
            variant="outline"
            size="sm"
            className={cn('w-full justify-start gap-3', isCollapsed && 'justify-center px-2')}
            onClick={() => {
              logout()
              onClose()
              navigate('/login', { replace: true })
            }}
            aria-label={isCollapsed ? 'Logout' : undefined}
          >
            <LucideIcons.LogOut className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            {!isCollapsed && <span>Logout</span>}
          </Button>
        </div>
      </motion.aside>
    </>
  )
}
