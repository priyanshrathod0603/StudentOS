import * as React from 'react'
import { Outlet, NavLink, Navigate } from 'react-router-dom'
import { Navbar } from './Navbar'
import { MobileDrawer } from './MobileDrawer'
import { useAuth } from '@/contexts'

export function MainLayout() {
  const { isAuthenticated } = useAuth()
  const [drawerOpen, setDrawerOpen] = React.useState(false)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Navbar (Sticky for Desktop & Mobile/Tablet) */}
      <Navbar onOpenDrawer={() => setDrawerOpen(true)} />

      {/* Mobile / Tablet Left Navigation Drawer */}
      <MobileDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Main Page Content - Starts directly below Navbar */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 min-w-0">
        <Outlet />
      </main>
    </div>
  )
}

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Outlet />
      </div>
    </div>
  )
}

export function LandingLayout() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="page-header">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <span className="text-2xl font-bold text-text">StudentOS</span>
              <div className="hidden md:flex items-center gap-6">
                <NavLink
                  to="/#features"
                  className="text-sm font-medium text-muted hover:text-text transition-colors"
                >
                  Features
                </NavLink>
                <NavLink
                  to="/#about"
                  className="text-sm font-medium text-muted hover:text-text transition-colors"
                >
                  About
                </NavLink>
                <NavLink
                  to="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-muted hover:text-text transition-colors"
                >
                  GitHub
                </NavLink>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <NavLink
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] bg-transparent hover:bg-border-light focus-visible:ring-border"
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] bg-primary text-white hover:bg-primary-hover focus-visible:ring-primary"
              >
                Get Started
              </NavLink>
            </div>
          </div>
        </nav>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t-2 border-border-light py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-muted text-sm">
            © 2025 StudentOS. Built for students, by students.
          </p>
        </div>
      </footer>
    </div>
  )
}
