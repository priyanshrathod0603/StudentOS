import * as React from 'react'
import { motion } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button } from '@/components/ui'
import {
  CalendarCheck, BookOpen, CheckSquare, Wallet, Clock, FileText,
  Flame, Target, TrendingUp, BarChart3, Bell, Activity, PiggyBank,
  GraduationCap, RefreshCw, AlertCircle, ArrowUpRight
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { apiClient } from '@/services/api'
import { useAuth } from '@/contexts/useAuth'
import { cn } from '@/utils/cn'
import { eventEmitter, DASHBOARD_EVENTS } from '@/utils/eventEmitter'
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

interface DashboardStats {
  attendanceRate: string
  studyHours: string
  tasksDone: string
  expenses: string
}

interface DashboardData {
  attendance: Array<{ status?: string; date?: string; subject?: string }>
  study: Array<{ durationMinutes?: number; subject?: string; title?: string; date?: string; completed?: boolean }>
  todos: Array<{ completed?: boolean; priority?: string; dueDate?: string; title?: string }>
  finance: Array<{ amount?: number; type?: string; category?: string; title?: string; date?: string }>
  habits: Array<{ streak?: number; completedDates?: string[]; category?: string; title?: string }>
  exams: Array<{ title?: string; date?: string; subject?: string }>
  assignments: Array<{ title?: string; dueDate?: string; subject?: string; completed?: boolean; priority?: string }>
  notifications: Array<{ title?: string; body?: string; is_read?: boolean; created_at?: string; metadata?: Record<string, unknown> }>
}
 
function BarChart({ data, labels, color, _height }: { data: number[]; labels: string[]; color: string; _height?: number }) {
  if (data.length === 0) return <div className="h-full flex items-center justify-center"><span className="text-muted text-sm">No data</span></div>
  const chartData = data.map((value, i) => ({ value, label: labels[i] }))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsBarChart data={chartData} layout="vertical" margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
        <XAxis type="number" tick={{ fontSize: 10 }} />
        <YAxis dataKey="label" type="category" tick={{ fontSize: 10 }} width={80} />
        <Tooltip formatter={(value) => [Number(value ?? 0).toFixed(1), 'Value']} />
        <Bar dataKey="value" fill={color} radius={[0, 4, 4, 0]} maxBarSize={30} />
      </RechartsBarChart>
    </ResponsiveContainer>
  )
}

function StatCard({ label, value, icon: Icon, color, bg, href, trend }: {
  label: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  bg: string
  href?: string
  trend?: { value: string; positive: boolean }
}) {
  const content = (
    <CardContent className="p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-medium text-muted truncate">{label}</p>
          <div className="flex items-end gap-2 mt-1">
            <p className="text-2xl sm:text-3xl font-bold text-text">{value}</p>
            {trend && (
              <span className={cn('text-xs font-semibold flex items-center gap-0.5', trend.positive ? 'text-green-600' : 'text-red-600')}>
                <ArrowUpRight className="h-3 w-3" />
                {trend.value}
              </span>
            )}
          </div>
        </div>
        <div className={cn('p-2.5 sm:p-3 rounded-xl', bg, 'flex-shrink-0')}>
          <Icon className={cn('h-5 w-5 sm:h-6 sm:w-6', color)} aria-hidden="true" />
        </div>
      </div>
    </CardContent>
  )
  if (href) {
    return (
      <Link to={href} className="card-hover group block h-full">
        {content}
      </Link>
    )
  }
  return <Card variant="hover" padding="none">{content}</Card>
}

export function DashboardPage() {
  const { user } = useAuth()
  const [statsData, setStatsData] = React.useState<DashboardStats>({
    attendanceRate: '—',
    studyHours: '0h',
    tasksDone: '0',
    expenses: '$0.00',
  })
  const [dashboardData, setDashboardData] = React.useState<DashboardData | null>(null)
  const [refreshing, setRefreshing] = React.useState(false)

  const loadDashboardData = React.useCallback(async () => {
    if (!user) return
    setRefreshing(true)
    try {
      const [
        attRes, studyRes, todoRes, finRes,
        habitRes, examRes, assignRes, notifRes
      ] = await Promise.allSettled([
        apiClient.get<Array<{ status?: string; date?: string; subject?: string }>>('/attendance'),
        apiClient.get<Array<{ durationMinutes?: number; subject?: string; title?: string; date?: string; completed?: boolean }>>('/study-planner'),
        apiClient.get<Array<{ completed?: boolean; priority?: string; dueDate?: string; title?: string }>>('/todo'),
        apiClient.get<Array<{ amount?: number; type?: string; category?: string; title?: string; date?: string }>>('/finance'),
        apiClient.get<Array<{ streak?: number; completedDates?: string[]; category?: string; title?: string }>>('/habits'),
        apiClient.get<Array<{ title?: string; date?: string; subject?: string }>>('/exams'),
        apiClient.get<Array<{ title?: string; dueDate?: string; subject?: string; completed?: boolean; priority?: string }>>('/assignments'),
        apiClient.get<Array<{ title?: string; body?: string; is_read?: boolean; created_at?: string; metadata?: Record<string, unknown> }>>('/notifications'),
      ])

      const data: DashboardData = {
        attendance: attRes.status === 'fulfilled' && Array.isArray(attRes.value.data) ? attRes.value.data : [],
        study: studyRes.status === 'fulfilled' && Array.isArray(studyRes.value.data) ? studyRes.value.data : [],
        todos: todoRes.status === 'fulfilled' && Array.isArray(todoRes.value.data) ? todoRes.value.data : [],
        finance: finRes.status === 'fulfilled' && Array.isArray(finRes.value.data) ? finRes.value.data : [],
        habits: habitRes.status === 'fulfilled' && Array.isArray(habitRes.value.data) ? habitRes.value.data : [],
        exams: examRes.status === 'fulfilled' && Array.isArray(examRes.value.data) ? examRes.value.data : [],
        assignments: assignRes.status === 'fulfilled' && Array.isArray(assignRes.value.data) ? assignRes.value.data : [],
        notifications: notifRes.status === 'fulfilled' && Array.isArray(notifRes.value.data) ? notifRes.value.data : [],
      }

      setDashboardData(data)

      let attRate = '—'
      if (data.attendance.length > 0) {
        const present = data.attendance.filter(a => a.status === 'present').length
        const total = data.attendance.filter(a => a.status !== 'cancelled').length
        attRate = total > 0 ? `${Math.round((present / total) * 100)}%` : '—'
      }

      let studyH = '0h'
      if (data.study.length > 0) {
        const mins = data.study.reduce((acc, curr) => acc + (Number(curr.durationMinutes) || 0), 0)
        studyH = `${(mins / 60).toFixed(1)}h`
      }

      let tasksDoneCount = '0'
      if (data.todos.length > 0) {
        tasksDoneCount = String(data.todos.filter(t => t.completed).length)
      }

      let totalExp = '$0.00'
      if (data.finance.length > 0) {
        const exp = data.finance.filter(f => f.type === 'expense').reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0)
        totalExp = `$${exp.toFixed(2)}`
      }

      setStatsData({
        attendanceRate: attRate,
        studyHours: studyH,
        tasksDone: tasksDoneCount,
        expenses: totalExp,
      })
    } catch (e) {
      console.error('Dashboard load error:', e)
    } finally {
      setRefreshing(false)
    }
  }, [user])

  React.useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  React.useEffect(() => {
    const handleFocus = () => loadDashboardData()
    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [loadDashboardData])

  React.useEffect(() => {
    const unsubscribe = eventEmitter.on(DASHBOARD_EVENTS.DATA_CHANGED, () => {
      loadDashboardData()
    })
    return unsubscribe
  }, [loadDashboardData])

  const handleRefresh = () => {
    setRefreshing(true)
    loadDashboardData()
  }

  if (!user) return null

  const data = dashboardData
  const stats = [
    { label: 'Attendance', value: statsData.attendanceRate, icon: CalendarCheck, color: 'text-primary', bg: 'bg-primary-light', href: '/attendance' },
    { label: 'Study Hours', value: statsData.studyHours, icon: BookOpen, color: 'text-blue-600', bg: 'bg-blue-100', href: '/study' },
    { label: 'Tasks Done', value: statsData.tasksDone, icon: CheckSquare, color: 'text-purple-600', bg: 'bg-purple-100', href: '/todo' },
    { label: 'Expenses', value: statsData.expenses, icon: Wallet, color: 'text-orange-600', bg: 'bg-orange-100', href: '/finance' },
  ]

  const today = new Date().toISOString().split('T')[0]
  const thisWeekStart = new Date()
  thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay())

  const studyStreak = (() => {
    if (!data?.study.length) return 0
    const studyDates = [...new Set(data.study.filter(s => s.completed).map(s => s.date?.split('T')[0]).filter(Boolean))]
    studyDates.sort()
    let streak = 0
    const checkDate = new Date()
    for (let i = 0; i < 365; i++) {
      const dateStr = checkDate.toISOString().split('T')[0]
      if (studyDates.includes(dateStr)) {
        streak++
        checkDate.setDate(checkDate.getDate() - 1)
      } else if (i === 0) {
        checkDate.setDate(checkDate.getDate() - 1)
      } else {
        break
      }
    }
    return streak
  })()

  const habitSummary = (() => {
    if (!data?.habits.length) return { total: 0, completedToday: 0, avgStreak: 0 }
    const total = data.habits.length
    const completedToday = data.habits.filter(h => (h.completedDates || []).includes(today)).length
    const avgStreak = total > 0 ? Math.round(data.habits.reduce((a, h) => a + (h.streak || 0), 0) / total) : 0
    return { total, completedToday, avgStreak }
  })()

  const budgetSummary = (() => {
    if (!data?.finance.length) return { income: 0, expense: 0, balance: 0, savingsRate: 0 }
    const income = data.finance.filter(f => f.type === 'income').reduce((a, f) => a + (Number(f.amount) || 0), 0)
    const expense = data.finance.filter(f => f.type === 'expense').reduce((a, f) => a + (Number(f.amount) || 0), 0)
    const balance = income - expense
    const savingsRate = income > 0 ? Math.round((balance / income) * 100) : 0
    return { income, expense, balance, savingsRate }
  })()

  const upcomingExams = data?.exams
    ?.filter(e => e.date && new Date(e.date) >= new Date())
    .sort((a, b) => new Date(a.date || '').getTime() - new Date(b.date || '').getTime())
    .slice(0, 5) || []

  const upcomingAssignments = data?.assignments
    ?.filter(a => !a.completed && a.dueDate && new Date(a.dueDate) >= new Date())
    .sort((a, b) => new Date(a.dueDate || '').getTime() - new Date(b.dueDate || '').getTime())
    .slice(0, 5) || []

  const weeklyStudyData = (() => {
    if (!data?.study.length) return Array(7).fill(0)
    const days = Array(7).fill(0)
    data.study.forEach(s => {
      if (!s.date) return
      const date = new Date(s.date)
      const day = date.getDay()
      if (date >= thisWeekStart) {
        days[day] += Number(s.durationMinutes) || 0
      }
    })
    return days.map(m => Math.round(m / 60 * 10) / 10)
  })()

  const monthlyFinanceData = (() => {
    if (!data?.finance.length) return Array(12).fill(0)
    const months = Array(12).fill(0)
    const now = new Date()
    data.finance.forEach(f => {
      if (!f.date) return
      const date = new Date(f.date)
      if (date.getFullYear() === now.getFullYear()) {
        months[date.getMonth()] += f.type === 'income' ? Number(f.amount) || 0 : -(Number(f.amount) || 0)
      }
    })
    return months
  })()

  const recentNotifications = data?.notifications?.slice(0, 5) || []
  const unreadCount = data?.notifications?.filter(n => !n.is_read).length || 0

  const recentActivity = (() => {
    const activities: Array<{ type: string; title: string; time: string; icon: React.ComponentType<{ className?: string }>; color: string }> = []
    data?.attendance?.slice(-3).reverse().forEach(a => {
      if (a.date) activities.push({ type: 'attendance', title: `Attended ${a.subject || 'Lecture'}`, time: a.date, icon: CalendarCheck, color: 'text-green-500' })
    })
    data?.study?.slice(-3).reverse().forEach(s => {
      if (s.date) activities.push({ type: 'study', title: `Studied ${s.subject || s.title || 'Session'}`, time: s.date, icon: BookOpen, color: 'text-blue-500' })
    })
    data?.finance?.slice(-3).reverse().forEach(f => {
      if (f.date) activities.push({ type: 'finance', title: `${f.type === 'income' ? 'Received' : 'Spent'} $${Math.abs(Number(f.amount) || 0).toFixed(2)} on ${f.title}`, time: f.date, icon: Wallet, color: f.type === 'income' ? 'text-green-500' : 'text-red-500' })
    })
    data?.todos?.slice(-3).reverse().forEach(t => {
      if (t.completed) activities.push({ type: 'todo', title: `Completed: ${t.title}`, time: new Date().toISOString().split('T')[0], icon: CheckSquare, color: 'text-purple-500' })
    })
    return activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 8)
  })()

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
          <p className="text-muted mt-1 text-sm sm:text-base">Welcome back, {user.name?.split(' ')[0] || 'Student'}! Here's your overview.</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh} isLoading={refreshing} className="flex-shrink-0">
          <RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat, index) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
            <StatCard {...stat} />
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card variant="hover" padding="lg">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500" />
              Study Streak
            </CardTitle>
            <Link to="/study" className="text-sm text-primary hover:underline">View</Link>
          </CardHeader>
          <CardContent>
            <div className="text-center py-4">
              <p className="text-5xl font-bold text-text">{studyStreak}</p>
              <p className="text-muted mt-1">day{studyStreak !== 1 ? 's' : ''} streak</p>
              <p className="text-xs text-muted mt-2">Keep it up! Study daily to maintain.</p>
            </div>
          </CardContent>
        </Card>

        <Card variant="hover" padding="lg">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-500" />
              Habit Summary
            </CardTitle>
            <Link to="/habits" className="text-sm text-primary hover:underline">View</Link>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-blue-50">
                <p className="text-2xl font-bold text-text">{habitSummary.total}</p>
                <p className="text-xs text-muted">Total Habits</p>
              </div>
              <div className="p-3 rounded-xl bg-green-50">
                <p className="text-2xl font-bold text-text">{habitSummary.completedToday}</p>
                <p className="text-xs text-muted">Done Today</p>
              </div>
              <div className="p-3 rounded-xl bg-purple-50">
                <p className="text-2xl font-bold text-text">{habitSummary.avgStreak}</p>
                <p className="text-xs text-muted">Avg Streak</p>
              </div>
            </div>
            <div className="h-3 bg-border-light rounded-full overflow-hidden">
              <div className="h-full bg-green-500 rounded-full transition-all duration-500" style={{ width: `${habitSummary.total > 0 ? Math.round((habitSummary.completedToday / habitSummary.total) * 100) : 0}%` }} />
            </div>
            <p className="text-xs text-muted text-center">Today's completion rate</p>
          </CardContent>
        </Card>

        <Card variant="hover" padding="lg">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <PiggyBank className="h-5 w-5 text-green-500" />
              Budget Summary
            </CardTitle>
            <Link to="/finance" className="text-sm text-primary hover:underline">View</Link>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-green-50">
                <p className="text-xl font-bold text-green-600">${budgetSummary.income.toFixed(0)}</p>
                <p className="text-xs text-muted">Income</p>
              </div>
              <div className="p-3 rounded-xl bg-red-50">
                <p className="text-xl font-bold text-red-600">${budgetSummary.expense.toFixed(0)}</p>
                <p className="text-xs text-muted">Expenses</p>
              </div>
              <div className={cn('p-3 rounded-xl', budgetSummary.balance >= 0 ? 'bg-green-50' : 'bg-red-50')}>
                <p className={cn('text-xl font-bold', budgetSummary.balance >= 0 ? 'text-green-600' : 'text-red-600')}>
                  ${budgetSummary.balance.toFixed(0)}
                </p>
                <p className="text-xs text-muted">Balance</p>
              </div>
            </div>
            <div className="h-3 bg-border-light rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${Math.min(Math.max(budgetSummary.savingsRate, 0), 100)}%` }} />
            </div>
            <p className="text-xs text-muted text-center">Savings rate: {budgetSummary.savingsRate}%</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="hover" padding="lg">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-red-500" />
              Upcoming Exams
            </CardTitle>
            <Link to="/exams" className="text-sm text-primary hover:underline">View All</Link>
          </CardHeader>
          <CardContent>
            {upcomingExams.length === 0 ? (
              <EmptyState
                icon={<div className="w-12 h-12 rounded-xl bg-border-light flex items-center justify-center"><GraduationCap className="h-6 w-6 text-muted" /></div>}
                title="No upcoming exams"
                description="You're all caught up! Add exams to track them here."
              />
            ) : (
              <div className="space-y-3">
                {upcomingExams.map((exam, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="flex items-center gap-3 p-3 rounded-xl border border-border-light hover:border-primary/20 transition-colors">
                    <div className="p-2 rounded-lg bg-red-100 text-red-600"><GraduationCap className="h-4 w-4" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-text truncate">{exam.title}</p>
                      <p className="text-xs text-muted flex items-center gap-1">
                        {exam.subject && <span>{exam.subject} • </span>}
                        {exam.date && <span>{new Date(exam.date).toLocaleDateString()}</span>}
                      </p>
                    </div>
                    <AlertCircle className="h-5 w-5 text-orange-500" />
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card variant="hover" padding="lg">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-purple-500" />
              Upcoming Assignments
            </CardTitle>
            <Link to="/assignments" className="text-sm text-primary hover:underline">View All</Link>
          </CardHeader>
          <CardContent>
            {upcomingAssignments.length === 0 ? (
              <EmptyState
                icon={<div className="w-12 h-12 rounded-xl bg-border-light flex items-center justify-center"><FileText className="h-6 w-6 text-muted" /></div>}
                title="No upcoming assignments"
                description="Great job! All assignments are complete."
              />
            ) : (
              <div className="space-y-3">
                {upcomingAssignments.map((assign, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="flex items-center gap-3 p-3 rounded-xl border border-border-light hover:border-primary/20 transition-colors">
                    <div className="p-2 rounded-lg bg-purple-100 text-purple-600"><FileText className="h-4 w-4" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-text truncate">{assign.title}</p>
                      <p className="text-xs text-muted flex items-center gap-1">
                        {assign.subject && <span>{assign.subject} • </span>}
                        {assign.dueDate && <span>Due: {new Date(assign.dueDate).toLocaleDateString()}</span>}
                        {assign.priority && (
                          <span className={cn('px-1.5 py-0.5 rounded text-xs font-medium',
                            assign.priority === 'high' ? 'bg-red-100 text-red-700' :
                            assign.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700')}>
                            {assign.priority}
                          </span>
                        )}
                      </p>
                    </div>
                    <Clock className="h-5 w-5 text-muted" />
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Weekly Study Hours
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <BarChart
                data={weeklyStudyData}
                labels={['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']}
                color="#3B82F6"
              />
            </div>
            <div className="flex items-center justify-between mt-4 text-sm">
              <span className="text-muted">Total: {weeklyStudyData.reduce((a, b) => a + b, 0).toFixed(1)}h</span>
              <span className="text-muted">Avg: {(weeklyStudyData.reduce((a, b) => a + b, 0) / 7).toFixed(1)}h/day</span>
            </div>
          </CardContent>
        </Card>

        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              Monthly Finance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <BarChart
                data={monthlyFinanceData}
                labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
                color="#10B981"
              />
            </div>
            <div className="flex items-center justify-between mt-4 text-sm">
              <span className="text-muted">Net: ${monthlyFinanceData.reduce((a, b) => a + b, 0).toFixed(0)}</span>
              <span className="text-muted">Month: ${monthlyFinanceData[new Date().getMonth()]?.toFixed(0) || 0}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="hover" padding="lg">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-orange-500" />
              Recent Notifications
              {unreadCount > 0 && <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-primary-light text-primary rounded-full">{unreadCount} unread</span>}
            </CardTitle>
            <Link to="/notifications" className="text-sm text-primary hover:underline">View All</Link>
          </CardHeader>
          <CardContent>
            {recentNotifications.length === 0 ? (
              <EmptyState
                icon={<div className="w-12 h-12 rounded-xl bg-border-light flex items-center justify-center"><Bell className="h-6 w-6 text-muted" /></div>}
                title="No notifications"
                description="You're all caught up!"
              />
            ) : (
              <div className="space-y-2">
                {recentNotifications.map((notif, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className={cn('p-3 rounded-xl border transition-colors', !notif.is_read ? 'border-primary/20 bg-primary-light/30' : 'border-border-light')}>
                    <div className="flex items-start gap-3">
                      <div className={cn('p-2 rounded-lg flex-shrink-0', !notif.is_read ? 'bg-primary-light' : 'bg-border-light')}>
                        <Bell className={cn('h-4 w-4', !notif.is_read ? 'text-primary' : 'text-muted')} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={cn('font-medium text-text truncate', !notif.is_read && 'text-primary')}>{notif.title}</p>
                        {notif.body && <p className="text-sm text-muted mt-0.5 line-clamp-1">{notif.body}</p>}
                        <p className="text-xs text-muted mt-1">{notif.created_at ? new Date(notif.created_at).toLocaleString() : ''}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card variant="hover" padding="lg">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-500" />
              Recent Activity
            </CardTitle>
            <span className="text-sm text-muted">Last 8 actions</span>
          </CardHeader>
          <CardContent>
            {recentActivity.length === 0 ? (
              <EmptyState
                icon={<div className="w-12 h-12 rounded-xl bg-border-light flex items-center justify-center"><Activity className="h-6 w-6 text-muted" /></div>}
                title="No recent activity"
                description="Start using StudentOS to see your activity here."
              />
            ) : (
              <div className="space-y-2">
                {recentActivity.map((act, i) => (
                  <motion.div key={act.type + i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="flex items-center gap-3 p-2 rounded-lg hover:bg-border-light/50 transition-colors">
                    <div className={cn('p-2 rounded-lg flex-shrink-0', act.color.replace('text-', 'bg-').replace('500', '100'))}>
                      <act.icon className={cn('h-4 w-4', act.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text truncate">{act.title}</p>
                      <p className="text-xs text-muted">{act.time}</p>
                    </div>
                    <span className="text-xs text-muted">{act.type}</span>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-500" />
              Study This Week
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data?.study?.filter(s => s.date && new Date(s.date) >= thisWeekStart).slice(0, 5).map((s, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-lg border border-border-light">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-muted" />
                  <span className="text-sm font-medium text-text truncate max-w-[200px]">{s.title || s.subject || 'Study Session'}</span>
                </div>
                <span className="text-xs text-muted">{s.durationMinutes ? `${Math.round(s.durationMinutes / 60 * 10) / 10}h` : '—'}</span>
              </div>
            )) || (
              <p className="text-sm text-muted text-center py-4">No study sessions this week</p>
            )}
          </CardContent>
        </Card>

        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-purple-500" />
              Pending Tasks
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data?.todos?.filter(t => !t.completed).slice(0, 5).map((t, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-lg border border-border-light">
                <div className="flex items-center gap-2">
                  <CheckSquare className="h-4 w-4 text-muted" />
                  <span className="text-sm font-medium text-text truncate max-w-[200px]">{t.title}</span>
                </div>
                <span className={cn('text-xs px-2 py-0.5 rounded font-medium',
                  t.priority === 'high' ? 'bg-red-100 text-red-700' :
                  t.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700')}>
                  {t.priority || 'medium'}
                </span>
              </div>
            )) || (
              <p className="text-sm text-muted text-center py-4">All caught up!</p>
            )}
          </CardContent>
        </Card>

        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-orange-500" />
              Today's Habits
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data?.habits?.slice(0, 5).map((h, i) => {
              const done = (h.completedDates || []).includes(today)
              return (
                <div key={i} className="flex items-center justify-between p-2 rounded-lg border border-border-light">
                  <div className="flex items-center gap-2">
                    <div className={cn('p-1.5 rounded', done ? 'bg-green-100' : 'bg-border-light')}>
                      <CheckSquare className={cn('h-4 w-4', done ? 'text-green-600' : 'text-muted')} />
                    </div>
                    <span className="text-sm font-medium text-text truncate max-w-[200px]">{h.title}</span>
                  </div>
                  <span className="text-xs text-muted">🔥 {h.streak || 0}</span>
                </div>
              )
            }) || (
              <p className="text-sm text-muted text-center py-4">No habits yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  )
}
