import * as React from 'react'
import { motion } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState } from '@/components/ui'
import { CalendarCheck, BookOpen, CheckSquare, Wallet, Calendar, FileText, Clock, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { apiClient } from '@/services/api'

export function DashboardPage() {
  const [loading, setLoading] = React.useState(true)
  const [statsData, setStatsData] = React.useState({
    attendanceRate: '—',
    studyHours: '0h',
    tasksDone: '0',
    expenses: '$0.00',
  })

  React.useEffect(() => {
    let mounted = true
    async function loadDashboardData() {
      setLoading(true)
      try {
        const [attRes, studyRes, todoRes, finRes] = await Promise.allSettled([
          apiClient.get<Array<{ status?: string }>>('/attendance'),
          apiClient.get<Array<{ durationMinutes?: number }>>('/study-planner'),
          apiClient.get<Array<{ completed?: boolean }>>('/todo'),
          apiClient.get<Array<{ amount?: number; type?: string }>>('/finance'),
        ])

        if (!mounted) return

        let attRate = '—'
        if (attRes.status === 'fulfilled' && Array.isArray(attRes.value.data) && attRes.value.data.length > 0) {
          const present = attRes.value.data.filter(a => a.status === 'present').length
          attRate = `${Math.round((present / attRes.value.data.length) * 100)}%`
        }

        let studyH = '0h'
        if (studyRes.status === 'fulfilled' && Array.isArray(studyRes.value.data)) {
          const mins = studyRes.value.data.reduce((acc, curr) => acc + (Number(curr.durationMinutes) || 0), 0)
          studyH = `${(mins / 60).toFixed(1)}h`
        }

        let tasksDoneCount = '0'
        if (todoRes.status === 'fulfilled' && Array.isArray(todoRes.value.data)) {
          tasksDoneCount = String(todoRes.value.data.filter(t => t.completed).length)
        }

        let totalExp = '$0.00'
        if (finRes.status === 'fulfilled' && Array.isArray(finRes.value.data)) {
          const exp = finRes.value.data.filter(f => f.type !== 'income').reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0)
          totalExp = `$${exp.toFixed(2)}`
        }

        setStatsData({
          attendanceRate: attRate,
          studyHours: studyH,
          tasksDone: tasksDoneCount,
          expenses: totalExp,
        })
      } catch {
        // Fallback gracefully
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadDashboardData()
    return () => { mounted = false }
  }, [])

  const stats = [
    { label: 'Attendance', value: statsData.attendanceRate, icon: CalendarCheck, color: 'text-primary', bg: 'bg-primary-light', href: '/attendance' },
    { label: 'Study Hours', value: statsData.studyHours, icon: BookOpen, color: 'text-blue-600', bg: 'bg-blue-100', href: '/study' },
    { label: 'Tasks Done', value: statsData.tasksDone, icon: CheckSquare, color: 'text-purple-600', bg: 'bg-purple-100', href: '/todo' },
    { label: 'Expenses', value: statsData.expenses, icon: Wallet, color: 'text-orange-600', bg: 'bg-orange-100', href: '/finance' },
  ]

  const quickActions = [
    { label: 'Mark Attendance', icon: CalendarCheck, href: '/attendance', color: 'bg-primary-light text-primary' },
    { label: 'Start Study Session', icon: BookOpen, href: '/study', color: 'bg-blue-100 text-blue-600' },
    { label: 'Add Task', icon: CheckSquare, href: '/todo', color: 'bg-purple-100 text-purple-600' },
    { label: 'Log Expense', icon: Wallet, href: '/finance', color: 'bg-orange-100 text-orange-600' },
    { label: 'View Calendar', icon: Calendar, href: '/calendar', color: 'bg-green-100 text-green-600' },
    { label: 'Create Note', icon: FileText, href: '/notes', color: 'bg-pink-100 text-pink-600' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 sm:space-y-8 min-w-0"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Dashboard</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Welcome back! Here's your overview.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat, index) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
            <Link to={stat.href} className="card-hover group block h-full">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-muted truncate">{stat.label}</p>
                    <p className="text-2xl sm:text-3xl font-bold text-text mt-1">
                      {loading ? <Loader2 className="h-6 w-6 animate-spin text-muted" /> : stat.value}
                    </p>
                  </div>
                  <div className={`p-2.5 sm:p-3 rounded-xl ${stat.bg} group-hover:scale-110 transition-transform flex-shrink-0`}>
                    <stat.icon className={`h-5 w-5 sm:h-6 sm:w-6 ${stat.color}`} aria-hidden="true" />
                  </div>
                </div>
              </CardContent>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {quickActions.map((action) => (
                <Link key={action.label} to={action.href} className="card-hover group p-3 sm:p-4 rounded-xl border-2 border-border-light text-center transition-all duration-200">
                  <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${action.color} mb-2 sm:mb-3 group-hover:scale-110 transition-transform`}>
                    <action.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-text truncate">{action.label}</p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><Clock className="h-8 w-8 text-muted" /></div>}
              title="No activity yet"
              description="Your recent activity will appear here once you start using StudentOS."
            />
          </CardContent>
        </Card>
      </div>
    </motion.div>
  )
}
