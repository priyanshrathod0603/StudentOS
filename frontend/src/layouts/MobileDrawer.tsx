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
  LogOut: LucideIcons.LogOut,
  X: LucideIcons.X,
}

interface MobileDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export function MobileDrawer({ isOpen, onClose }: MobileDrawerProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()
  const drawerRef = React.useRef<HTMLDivElement>(null)

  // ESC key handler & body scroll prevention
  React.useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    // Focus trap
    const focusableElements = drawerRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    if (focusableElements && focusableElements.length > 0) {
      focusableElements[0].focus()
    }

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Dark Overlay Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Drawer Sidebar */}
          <motion.aside
            ref={drawerRef}
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 280 }}
            className="fixed inset-y-0 left-0 w-[300px] max-w-[85vw] bg-background border-r-2 border-border-light shadow-2xl z-50 flex flex-col lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation drawer"
          >
            {/* Drawer Header */}
            <div className="p-5 border-b-2 border-border-light flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-text truncate">StudentOS</h2>
                <p className="text-muted text-xs mt-0.5">Personal Student OS</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-muted hover:text-text hover:bg-border-light transition-colors"
                aria-label="Close menu"
              >
                <LucideIcons.X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Nav Items */}
            <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = iconMap[item.icon] || LucideIcons.LayoutDashboard
                const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/')

                return (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    onClick={onClose}
                    className={({ isActive: active }) => cn(
                      'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200',
                      active
                        ? 'bg-primary text-white shadow-sm font-semibold'
                        : 'text-muted hover:text-text hover:bg-border-light'
                    )}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                    <span className="truncate flex-1">{item.label}</span>
                    {item.badge && item.badge > 0 && (
                      <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-primary-light text-primary">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                )
              })}
            </nav>

            {/* Fixed Logout Bottom */}
            <div className="p-4 border-t-2 border-border-light mt-auto">
              <Button
                variant="outline"
                size="lg"
                className="w-full justify-center gap-2 font-medium"
                onClick={() => {
                  logout()
                  onClose()
                  navigate('/login', { replace: true })
                }}
              >
                <LucideIcons.LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Logout</span>
              </Button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
