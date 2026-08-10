import * as React from 'react'
import { motion } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Select } from '@/components/ui'
import {
  TrendingUp, Download, BookOpen, CheckSquare, Wallet,
  BarChart3, PieChart, GraduationCap, Target, Flame, PiggyBank,
  Award, ArrowUpRight,
  Activity, Zap, Trophy,
  ClipboardList, CheckCircle
} from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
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
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from 'recharts'

// Tabs components (inline since not in ui)
const Tabs = ({ value, onValueChange, children, className }: { 
  value: string
  onValueChange: (value: string) => void
  children: React.ReactNode
  className?: string
}) => <div className={className}>{children}</div>

const TabsList = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={className} role="tablist">{children}</div>

const TabsTrigger = ({ value, children, className, ...props }: { 
  value: string
  children: React.ReactNode
  className?: string
  onClick?: () => void
}) => (
  <button
    role="tab"
    className={className}
    aria-selected={false}
    onClick={props.onClick}
    {...props}
  >
    {children}
  </button>
)

const TabsContent = ({ value, children, className }: { 
  value: string
  children: React.ReactNode
  className?: string
}) => <div className={className} role="tabpanel">{children}</div>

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

function PieChartComponent({ data, colors, labels }: { data: number[]; colors: string[]; labels: string[] }) {
  const total = data.reduce((a, b) => a + b, 0)
  if (total === 0) return <div className="w-full h-full flex items-center justify-center"><span className="text-muted text-sm">No data</span></div>
  const chartData = data.map((value, i) => ({ value, name: labels[i], color: colors[i % colors.length] }))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsPieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={80}
          paddingAngle={2}
          dataKey="value"
          label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
          labelLine={false}
        >
          {chartData.map((entry, i) => (
            <Cell key={`cell-${i}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => [Number(value ?? 0).toFixed(2), 'Amount']} />
      </RechartsPieChart>
    </ResponsiveContainer>
  )
}

function StatCard({ label, value, icon: Icon, color, bg, trend, prefix = '' }: {
  label: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
  color: string
  bg: string
  trend?: { value: string; positive: boolean }
  prefix?: string
}) {
  return (
    <Card variant="hover" padding="md">
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-medium text-muted truncate">{label}</p>
            <div className="flex items-end gap-2 mt-1">
              <p className="text-2xl sm:text-3xl font-bold text-text">{prefix}{value}</p>
              {trend && (
                <span className={cn('text-xs font-semibold flex items-center gap-0.5', trend.positive ? 'text-green-600' : 'text-red-600')}>
                  <ArrowUpRight className="h-3 w-3" />
                  {trend.value}
                </span>
              )}
            </div>
          </div>
          <div className={`p-2.5 sm:p-3 rounded-xl ${bg} flex-shrink-0`}>
            <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${color}`} aria-hidden="true" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function ReportsPage() {
  const { items: attendance, fetchAll: fetchAttendance } = useApiResource<{ id: string; status?: string; date?: string; subject?: string }>('/attendance')
  const { items: study, fetchAll: fetchStudy } = useApiResource<{ id: string; durationMinutes?: number; subject?: string; title?: string; date?: string; completed?: boolean }>('/study-planner')
  const { items: todos, fetchAll: fetchTodos } = useApiResource<{ id: string; completed?: boolean; priority?: string; dueDate?: string; title?: string }>('/todo')
  const { items: finance, fetchAll: fetchFinance } = useApiResource<{ id: string; amount?: number; type?: string; category?: string; title?: string; date?: string }>('/finance')
  const { items: habits, fetchAll: fetchHabits } = useApiResource<{ id: string; streak?: number; completedDates?: string[]; category?: string; title?: string }>('/habits')
  const { items: assignments, fetchAll: fetchAssignments } = useApiResource<{ id: string; title?: string; dueDate?: string; subject?: string; completed?: boolean; priority?: string; grade?: number; maxGrade?: number; progress?: number; status?: string }>('/assignments')

  const [dateRange, setDateRange] = React.useState<'week' | 'month' | 'semester' | 'year' | 'all'>('month')
  const [activeTab, setActiveTab] = React.useState<'overview' | 'attendance' | 'study' | 'habits' | 'finance' | 'assignments' | 'productivity'>('overview')

  // Listen for data changes and refresh all data
  React.useEffect(() => {
    const unsubscribe = eventEmitter.on(DASHBOARD_EVENTS.DATA_CHANGED, () => {
      fetchAttendance()
      fetchStudy()
      fetchTodos()
      fetchFinance()
      fetchHabits()
      fetchAssignments()
    })
    return unsubscribe
  }, [fetchAttendance, fetchStudy, fetchTodos, fetchFinance, fetchHabits, fetchAssignments])

  // Compute all analytics
  const today = new Date().toISOString().split('T')[0]
  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - weekStart.getDay())

  // Attendance Analytics
  const attPresent = attendance.filter(a => a.status === 'present').length
  const attTotal = attendance.filter(a => a.status !== 'cancelled' && a.status !== 'holiday').length
  const attRate = attTotal > 0 ? Math.round((attPresent / attTotal) * 100) : 0
  const attBySubject = attendance.reduce((acc, a) => {
    if (!a.subject) return acc
    if (!acc[a.subject]) acc[a.subject] = { present: 0, total: 0 }
    if (a.status === 'present') acc[a.subject].present++
    if (a.status !== 'cancelled' && a.status !== 'holiday') acc[a.subject].total++
    return acc
  }, {} as Record<string, { present: number; total: number }>)

  // Study Analytics
  const totalStudyMins = study.reduce((a, s) => a + (Number(s.durationMinutes) || 0), 0)
  const totalStudyHours = (totalStudyMins / 60).toFixed(1)
  const completedStudy = study.filter(s => s.completed).length
  const studyBySubject = study.reduce((acc, s) => {
    if (!s.subject) return acc
    acc[s.subject] = (acc[s.subject] || 0) + (Number(s.durationMinutes) || 0)
    return acc
  }, {} as Record<string, number>)
  const weeklyStudyData = Array(7).fill(0)
  study.forEach(s => {
    if (!s.date || !s.completed) return
    const date = new Date(s.date)
    if (date >= weekStart) {
      weeklyStudyData[date.getDay()] += Number(s.durationMinutes) || 0
    }
  })
  const weeklyStudyHours = weeklyStudyData.map(m => Math.round(m / 60 * 10) / 10)

  // Habit Analytics
  const totalHabits = habits.length
  const completedToday = habits.filter(h => (h.completedDates || []).includes(today)).length
  const avgStreak = totalHabits > 0 ? Math.round(habits.reduce((a, h) => a + (h.streak || 0), 0) / totalHabits) : 0
  const habitByCategory = habits.reduce((acc, h) => {
    const cat = h.category || 'custom'
    acc[cat] = (acc[cat] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Finance Analytics
  const totalIncome = finance.filter(f => f.type === 'income').reduce((a, f) => a + (Number(f.amount) || 0), 0)
  const totalExpense = finance.filter(f => f.type !== 'income').reduce((a, f) => a + (Number(f.amount) || 0), 0)
  const balance = totalIncome - totalExpense
  const savingsRate = totalIncome > 0 ? Math.round((balance / totalIncome) * 100) : 0
  const expenseByCategory = finance.filter(f => f.type !== 'income').reduce((acc, f) => {
    const cat = f.category || 'Other'
    acc[cat] = (acc[cat] || 0) + (Number(f.amount) || 0)
    return acc
  }, {} as Record<string, number>)
  const monthlyFinance = Array(12).fill(0)
  const monthlyIncome = Array(12).fill(0)
  const now = new Date()
  finance.forEach(f => {
    if (!f.date) return
    const date = new Date(f.date)
    if (date.getFullYear() === now.getFullYear()) {
      const idx = date.getMonth()
      if (f.type === 'income') monthlyIncome[idx] += Number(f.amount) || 0
      else monthlyFinance[idx] += Number(f.amount) || 0
    }
  })

  // Assignment Analytics
  const pendingAssign = assignments.filter(a => !a.completed && a.status !== 'completed')
  const completedAssign = assignments.filter(a => a.completed || a.status === 'completed')
  const overdueAssign = assignments.filter(a => a.dueDate && new Date(a.dueDate) < new Date() && !a.completed && a.status !== 'completed')
  const gradedAssign = assignments.filter(a => a.grade !== undefined)
  const avgGrade = gradedAssign.length > 0 ? Math.round(gradedAssign.reduce((a, g) => a + (g.grade || 0) / (g.maxGrade || 100), 0) / gradedAssign.length * 100) : 0
  const avgProgress = assignments.length > 0 ? Math.round(assignments.reduce((a, g) => a + (g.progress || 0), 0) / assignments.length) : 0

  // Productivity Score
  const productivityScore = Math.round(
    (attRate * 0.25) +
    (Math.min(completedStudy / Math.max(1, study.length) * 100, 100) * 0.2) +
    (totalHabits > 0 ? (completedToday / totalHabits * 100) : 0) * 0.2 +
    (todos.length > 0 ? (todos.filter(t => t.completed).length / todos.length * 100) : 0) * 0.15 +
    (savingsRate * 0.1) +
    (avgGrade * 0.1)
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 min-w-0"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Reports & Analytics</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Comprehensive insights across all your student data.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-1" /> Export PDF
          </Button>
          <Select value={dateRange} onChange={e => setDateRange(e.target.value as any)} options={[{ value: 'week', label: 'This Week' }, { value: 'month', label: 'This Month' }, { value: 'semester', label: 'This Semester' }, { value: 'year', label: 'This Year' }, { value: 'all', label: 'All Time' }]} placeholder="Period" className="w-full sm:w-40" />
        </div>
      </div>

      {/* Overall Score */}
      <Card variant="hover" padding="lg" className="bg-gradient-to-r from-primary-light to-blue-50 border-primary/20">
        <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left">
            <p className="text-sm text-muted">Overall Productivity Score</p>
            <p className="text-5xl font-bold text-text">{productivityScore}%</p>
            <div className="h-2 bg-border-light rounded-full overflow-hidden mt-2 w-full sm:w-64 mx-auto sm:mx-0">
              <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${productivityScore}%` }} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-primary">{attRate}%</p>
              <p className="text-xs text-muted">Attendance</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">{totalStudyHours}h</p>
              <p className="text-xs text-muted">Study Hours</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">{balance >= 0 ? '+' : ''}${balance.toFixed(0)}</p>
              <p className="text-xs text-muted">Net Balance</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as any)} className="space-y-4">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="attendance"><GraduationCap className="h-4 w-4 mr-1" /> Attendance</TabsTrigger>
          <TabsTrigger value="study"><BookOpen className="h-4 w-4 mr-1" /> Study</TabsTrigger>
          <TabsTrigger value="habits"><Target className="h-4 w-4 mr-1" /> Habits</TabsTrigger>
          <TabsTrigger value="finance"><Wallet className="h-4 w-4 mr-1" /> Finance</TabsTrigger>
          <TabsTrigger value="assignments"><ClipboardList className="h-4 w-4 mr-1" /> Assignments</TabsTrigger>
          <TabsTrigger value="productivity"><Zap className="h-4 w-4 mr-1" /> Productivity</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Attendance Rate" value={`${attRate}%`} icon={GraduationCap} color="text-red-600" bg="bg-red-100" />
            <StatCard label="Study Hours" value={`${totalStudyHours}h`} icon={BookOpen} color="text-blue-600" bg="bg-blue-100" />
            <StatCard label="Tasks Done" value={todos.filter(t => t.completed).length} icon={CheckSquare} color="text-green-600" bg="bg-green-100" />
            <StatCard label="Habits Active" value={totalHabits} icon={Target} color="text-pink-600" bg="bg-pink-100" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Weekly Study Hours
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <BarChart data={weeklyStudyHours} labels={['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']} color="#3B82F6" />
                </div>
                <p className="text-sm text-muted text-center mt-4">Total: {weeklyStudyHours.reduce((a, b) => a + b, 0).toFixed(1)}h</p>
              </CardContent>
            </Card>

            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-green-500" />
                  Expense Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                {Object.keys(expenseByCategory).length === 0 ? (
                  <p className="text-center text-muted py-8">No expense data</p>
                ) : (
                  <PieChartComponent
                    data={Object.values(expenseByCategory)}
                    colors={['#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#10B981']}
                    labels={Object.keys(expenseByCategory)}
                  />
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-purple-500" />
                  Monthly Finance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <BarChart data={monthlyFinance.map((e, i) => monthlyIncome[i] - e)} labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} color="#8B5CF6" />
                </div>
                <p className="text-sm text-muted text-center mt-4">Green = Savings, Red = Deficit</p>
              </CardContent>
            </Card>

            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-yellow-500" />
                  Assignment Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted">Avg Grade</span>
                      <span className="font-bold text-text">{avgGrade}%</span>
                    </div>
                    <div className="h-2 bg-border-light rounded-full overflow-hidden">
                      <div className="h-full bg-purple-500 rounded-full transition-all duration-500" style={{ width: `${avgGrade}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted">Avg Progress</span>
                      <span className="font-bold text-text">{avgProgress}%</span>
                    </div>
                    <div className="h-2 bg-border-light rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${avgProgress}%` }} />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 rounded-xl bg-green-50"><p className="text-2xl font-bold text-green-600">{completedAssign.length}</p><p className="text-xs text-muted">Completed</p></div>
                    <div className="p-3 rounded-xl bg-blue-50"><p className="text-2xl font-bold text-blue-600">{pendingAssign.length}</p><p className="text-xs text-muted">Pending</p></div>
                    <div className="p-3 rounded-xl bg-red-50"><p className="text-2xl font-bold text-red-600">{overdueAssign.length}</p><p className="text-xs text-muted">Overdue</p></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-red-500" />
                  Attendance Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center py-4">
                  <p className="text-5xl font-bold text-text">{attRate}%</p>
                  <p className="text-muted mt-1">Overall Attendance Rate</p>
                  <p className="text-sm text-muted mt-2">{attPresent} / {attTotal} classes</p>
                </div>
                <div className="h-3 bg-border-light rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full transition-all duration-500" style={{ width: `${attRate}%` }} />
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-green-50"><p className="text-2xl font-bold text-green-600">{attPresent}</p><p className="text-xs text-muted">Present</p></div>
                  <div className="p-3 rounded-xl bg-red-50"><p className="text-2xl font-bold text-red-600">{attendance.filter(a => a.status === 'absent').length}</p><p className="text-xs text-muted">Absent</p></div>
                  <div className="p-3 rounded-xl bg-gray-50"><p className="text-2xl font-bold text-gray-600">{attendance.filter(a => a.status === 'cancelled').length}</p><p className="text-xs text-muted">Cancelled</p></div>
                </div>
              </CardContent>
            </Card>

            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  Subject-wise Attendance
                </CardTitle>
              </CardHeader>
              <CardContent>
                {Object.keys(attBySubject).length === 0 ? (
                  <p className="text-center text-muted py-8">No subject data</p>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {Object.entries(attBySubject).map(([subject, data]) => {
                      const pct = data.total > 0 ? Math.round((data.present / data.total) * 100) : 0
                      return (
                        <div key={subject} className="p-3 rounded-xl border border-border-light">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-text">{subject}</span>
                            <Badge variant={pct >= 75 ? 'success' : pct >= 60 ? 'warning' : 'error'}>{pct}%</Badge>
                          </div>
                          <div className="h-2 bg-border-light rounded-full overflow-hidden">
                            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: pct >= 75 ? '#22c55e' : pct >= 60 ? '#f59e0b' : '#ef4444' }} />
                          </div>
                          <p className="text-xs text-muted mt-1">{data.present} / {data.total} classes</p>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card variant="hover" padding="lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-500" />
                Attendance Trend (Last 30 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <BarChart
                  data={(() => {
                    const last30Days = Array(30).fill(0)
                    const thirtyDaysAgo = new Date()
                    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
                    attendance.forEach(a => {
                      if (!a.date || !a.status) return
                      const date = new Date(a.date)
                      if (date >= thirtyDaysAgo) {
                        const dayIndex = 29 - Math.floor((new Date().getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
                        if (dayIndex >= 0 && dayIndex < 30 && a.status === 'present') {
                          last30Days[dayIndex] += 1
                        }
                      }
                    })
                    return last30Days.map(d => d > 0 ? 100 : 0)
                  })()}
                  labels={Array(30).fill(0).map((_, i) => (i + 1).toString())}
                  color="#3B82F6"
                />
              </div>
              <p className="text-sm text-muted text-center mt-4">Daily attendance percentage over the last 30 days</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Study Tab */}
        <TabsContent value="study">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-500" />
                  Study Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center py-4">
                  <p className="text-5xl font-bold text-text">{totalStudyHours}h</p>
                  <p className="text-muted mt-1">Total Study Time</p>
                  <p className="text-sm text-muted mt-2">{completedStudy} / {study.length} sessions completed</p>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-blue-50"><p className="text-2xl font-bold text-blue-600">{study.length}</p><p className="text-xs text-muted">Total Sessions</p></div>
                  <div className="p-3 rounded-xl bg-green-50"><p className="text-2xl font-bold text-green-600">{completedStudy}</p><p className="text-xs text-muted">Completed</p></div>
                  <div className="p-3 rounded-xl bg-purple-50"><p className="text-2xl font-bold text-purple-600">{Object.keys(studyBySubject).length}</p><p className="text-xs text-muted">Subjects</p></div>
                </div>
              </CardContent>
            </Card>

            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-green-500" />
                  Subject Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                {Object.keys(studyBySubject).length === 0 ? (
                  <p className="text-center text-muted py-8">No study data</p>
                ) : (
                  <PieChartComponent
                    data={Object.values(studyBySubject).map(m => Math.round(m / 60 * 10) / 10)}
                    colors={['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']}
                    labels={Object.keys(studyBySubject)}
                  />
                )}
              </CardContent>
            </Card>
          </div>

          <Card variant="hover" padding="lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Weekly Study Pattern
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <BarChart data={weeklyStudyHours} labels={['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']} color="#3B82F6" />
              </div>
              <div className="grid grid-cols-3 gap-4 mt-4 text-center">
                <div className="p-3 rounded-xl bg-blue-50"><p className="text-xl font-bold text-blue-600">{weeklyStudyHours.reduce((a, b) => a + b, 0).toFixed(1)}h</p><p className="text-xs text-muted">This Week</p></div>
                <div className="p-3 rounded-xl bg-green-50"><p className="text-xl font-bold text-green-600">{(weeklyStudyHours.reduce((a, b) => a + b, 0) / 7).toFixed(1)}h</p><p className="text-xs text-muted">Daily Avg</p></div>
                <div className="p-3 rounded-xl bg-purple-50"><p className="text-xl font-bold text-purple-600">{Math.max(...weeklyStudyHours).toFixed(1)}h</p><p className="text-xs text-muted">Peak Day</p></div>
              </div>
            </CardContent>
          </Card>

          <Card variant="hover" padding="lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Subject Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              {Object.keys(studyBySubject).length === 0 ? (
                <p className="text-center text-muted py-8">No study data</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {Object.entries(studyBySubject)
                    .sort(([, a], [, b]) => b - a)
                    .map(([subject, mins]) => {
                      const hours = (mins / 60).toFixed(1)
                      const pct = totalStudyMins > 0 ? Math.round((mins / totalStudyMins) * 100) : 0
                      return (
                        <div key={subject} className="p-3 rounded-xl border border-border-light">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-text">{subject}</span>
                            <span className="font-bold text-primary">{hours}h</span>
                          </div>
                          <div className="h-2 bg-border-light rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                          </div>
                          <p className="text-xs text-muted mt-1">{pct}% of total study time</p>
                        </div>
                      )
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Habits Tab */}
        <TabsContent value="habits">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-pink-500" />
                  Habit Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center py-4">
                  <p className="text-5xl font-bold text-text">{completedToday}/{totalHabits}</p>
                  <p className="text-muted mt-1">Completed Today</p>
                  <div className="h-3 bg-border-light rounded-full overflow-hidden mt-2">
                    <div className="h-full bg-pink-500 rounded-full transition-all duration-500" style={{ width: `${totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0}%` }} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-pink-50"><p className="text-2xl font-bold text-pink-600">{totalHabits}</p><p className="text-xs text-muted">Total Habits</p></div>
                  <div className="p-3 rounded-xl bg-orange-50"><p className="text-2xl font-bold text-orange-600">{avgStreak}</p><p className="text-xs text-muted">Avg Streak</p></div>
                  <div className="p-3 rounded-xl bg-green-50"><p className="text-2xl font-bold text-green-600">{totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0}%</p><p className="text-xs text-muted">Today's Rate</p></div>
                </div>
              </CardContent>
            </Card>

            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-green-500" />
                  Habits by Category
                </CardTitle>
              </CardHeader>
              <CardContent>
                {Object.keys(habitByCategory).length === 0 ? (
                  <p className="text-center text-muted py-8">No habit data</p>
                ) : (
                  <PieChartComponent
                    data={Object.values(habitByCategory)}
                    colors={['#EF4444', '#3B82F6', '#8B5CF6', '#10B981', '#EC4899', '#F59E0B', '#F97316']}
                    labels={Object.keys(habitByCategory)}
                  />
                )}
              </CardContent>
            </Card>
          </div>

          <Card variant="hover" padding="lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-500" />
                Streak Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {habits
                  .sort((a, b) => (b.streak || 0) - (a.streak || 0))
                  .map(h => (
                    <div key={h.title} className="p-3 rounded-xl border border-border-light">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-lg bg-pink-100 text-pink-600">
                            <Target className="h-4 w-4" />
                          </div>
                          <span className="font-medium text-text">{h.title}</span>
                        </div>
                        <Badge variant="secondary">🔥 {h.streak || 0} days</Badge>
                      </div>
                      <div className="h-2 bg-border-light rounded-full overflow-hidden">
                        <div className="h-full bg-pink-500 rounded-full transition-all duration-500" style={{ width: `${Math.min((h.streak || 0) / 30 * 100, 100)}%` }} />
                      </div>
                      <p className="text-xs text-muted mt-1">{(h.completedDates || []).length} total completions</p>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Finance Tab */}
        <TabsContent value="finance">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-green-500" />
                  Financial Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-green-50"><p className="text-2xl font-bold text-green-600">${totalIncome.toFixed(0)}</p><p className="text-xs text-muted">Income</p></div>
                  <div className="p-3 rounded-xl bg-red-50"><p className="text-2xl font-bold text-red-600">${totalExpense.toFixed(0)}</p><p className="text-xs text-muted">Expenses</p></div>
                  <div className={cn('p-3 rounded-xl', balance >= 0 ? 'bg-green-50' : 'bg-red-50')}>
                    <p className={cn('text-2xl font-bold', balance >= 0 ? 'text-green-600' : 'text-red-600')}>
                      ${balance.toFixed(0)}
                    </p>
                    <p className="text-xs text-muted">Balance</p>
                  </div>
                </div>
                <div className="h-3 bg-border-light rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${Math.min(Math.max(savingsRate, 0), 100)}%` }} />
                </div>
                <p className="text-xs text-muted text-center">Savings Rate: {savingsRate}%</p>
              </CardContent>
            </Card>

            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-orange-500" />
                  Expense Categories
                </CardTitle>
              </CardHeader>
              <CardContent>
                {Object.keys(expenseByCategory).length === 0 ? (
                  <p className="text-center text-muted py-8">No expense data</p>
                ) : (
                  <PieChartComponent
                    data={Object.values(expenseByCategory)}
                    colors={['#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#10B981']}
                    labels={Object.keys(expenseByCategory)}
                  />
                )}
              </CardContent>
            </Card>
          </div>

          <Card variant="hover" padding="lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-500" />
                Monthly Income vs Expenses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <BarChart data={monthlyFinance} labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} color="#EF4444" />
              </div>
              <div className="flex items-center justify-between mt-4 text-sm">
                <span className="text-muted">Total Expenses: ${monthlyFinance.reduce((a, b) => a + b, 0).toFixed(0)}</span>
                <span className="text-muted">Total Income: ${monthlyIncome.reduce((a, b) => a + b, 0).toFixed(0)}</span>
              </div>
            </CardContent>
          </Card>

          <Card variant="hover" padding="lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-purple-500" />
                Net Worth Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <BarChart
                  data={monthlyFinance.map((e, i) => monthlyIncome[i] - e)}
                  labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
                  color="#8B5CF6"
                />
              </div>
              <p className="text-sm text-muted text-center mt-4">Green = Savings, Red = Deficit</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Assignments Tab */}
        <TabsContent value="assignments">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-purple-500" />
                  Assignment Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-blue-50"><p className="text-2xl font-bold text-blue-600">{pendingAssign.length}</p><p className="text-xs text-muted">Pending</p></div>
                  <div className="p-3 rounded-xl bg-green-50"><p className="text-2xl font-bold text-green-600">{completedAssign.length}</p><p className="text-xs text-muted">Completed</p></div>
                  <div className="p-3 rounded-xl bg-red-50"><p className="text-2xl font-bold text-red-600">{overdueAssign.length}</p><p className="text-xs text-muted">Overdue</p></div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-purple-50"><p className="text-2xl font-bold text-purple-600">{avgGrade}%</p><p className="text-xs text-muted">Avg Grade</p></div>
                  <div className="p-3 rounded-xl bg-blue-50"><p className="text-2xl font-bold text-blue-600">{avgProgress}%</p><p className="text-xs text-muted">Avg Progress</p></div>
                </div>
              </CardContent>
            </Card>

            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-yellow-500" />
                  Grade Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                {gradedAssign.length === 0 ? (
                  <p className="text-center text-muted py-8">No graded assignments</p>
                ) : (
                  <div className="space-y-3">
                    {['A (90-100%)', 'B (80-89%)', 'C (70-79%)', 'D (60-69%)', 'F (<60%)'].map((range, i) => {
                      const min = [90, 80, 70, 60, 0][i]
                      const max = [100, 89, 79, 69, 59][i]
                      const count = gradedAssign.filter(g => {
                        const pct = (g.grade || 0) / (g.maxGrade || 100) * 100
                        return pct >= min && pct <= max
                      }).length
                      return (
                        <div key={range} className="p-3 rounded-xl border border-border-light">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-text">{range}</span>
                            <Badge variant="secondary">{count}</Badge>
                          </div>
                          <div className="h-2 bg-border-light rounded-full overflow-hidden">
                            <div className="h-full bg-purple-500 rounded-full transition-all duration-500" style={{ width: `${gradedAssign.length > 0 ? (count / gradedAssign.length) * 100 : 0}%` }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card variant="hover" padding="lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-500" />
                Assignment Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <BarChart
                  data={(() => {
                    const months = Array(12).fill(0)
                    const now = new Date()
                    assignments.forEach(a => {
                      if (!a.dueDate) return
                      const date = new Date(a.dueDate)
                      if (date.getFullYear() === now.getFullYear()) {
                        months[date.getMonth()] += 1
                      }
                    })
                    return months
                  })()}
                  labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
                  color="#8B5CF6"
                />
              </div>
              <p className="text-sm text-muted text-center mt-4">Assignments due per month</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Productivity Tab */}
        <TabsContent value="productivity">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  Productivity Score
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center py-8">
                <p className="text-6xl font-bold text-text">{productivityScore}%</p>
                <div className="h-4 bg-border-light rounded-full overflow-hidden mt-4 mx-auto max-w-xs">
                  <div className="h-full bg-yellow-500 rounded-full transition-all duration-500" style={{ width: `${productivityScore}%` }} />
                </div>
                <p className="text-sm text-muted mt-2">Based on attendance, study, habits, tasks, finance, and grades</p>
              </CardContent>
            </Card>

            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-blue-500" />
                  Consistency Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted">Study Consistency</span>
                      <span className="font-bold text-text">{study.length > 0 ? Math.round(completedStudy / study.length * 100) : 0}%</span>
                    </div>
                    <div className="h-2 bg-border-light rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${study.length > 0 ? Math.round(completedStudy / study.length * 100) : 0}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted">Habit Consistency</span>
                      <span className="font-bold text-text">{totalHabits > 0 ? Math.round(completedToday / totalHabits * 100) : 0}%</span>
                    </div>
                    <div className="h-2 bg-border-light rounded-full overflow-hidden">
                      <div className="h-full bg-pink-500 rounded-full transition-all duration-500" style={{ width: `${totalHabits > 0 ? Math.round(completedToday / totalHabits * 100) : 0}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted">Task Completion</span>
                      <span className="font-bold text-text">{todos.length > 0 ? Math.round(todos.filter(t => t.completed).length / todos.length * 100) : 0}%</span>
                    </div>
                    <div className="h-2 bg-border-light rounded-full overflow-hidden">
                      <div className="h-full bg-green-500 rounded-full transition-all duration-500" style={{ width: `${todos.length > 0 ? Math.round(todos.filter(t => t.completed).length / todos.length * 100) : 0}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted">Attendance Rate</span>
                      <span className="font-bold text-text">{attRate}%</span>
                    </div>
                    <div className="h-2 bg-border-light rounded-full overflow-hidden">
                      <div className="h-full bg-red-500 rounded-full transition-all duration-500" style={{ width: `${attRate}%` }} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                  Achievements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { condition: attRate >= 90, label: 'Attendance Master', desc: '90%+ attendance rate', icon: <GraduationCap className="h-5 w-5" />, color: 'text-red-500' },
                  { condition: parseFloat(totalStudyHours) >= 50, label: 'Study Scholar', desc: '50+ hours studied', icon: <BookOpen className="h-5 w-5" />, color: 'text-blue-500' },
                  { condition: avgStreak >= 7, label: 'Habit Hero', desc: '7+ day average streak', icon: <Target className="h-5 w-5" />, color: 'text-pink-500' },
                  { condition: completedAssign.length >= 20, label: 'Assignment Ace', desc: '20+ assignments completed', icon: <ClipboardList className="h-5 w-5" />, color: 'text-purple-500' },
                  { condition: savingsRate >= 20, label: 'Smart Saver', desc: '20%+ savings rate', icon: <PiggyBank className="h-5 w-5" />, color: 'text-green-500' },
                  { condition: avgGrade >= 85, label: 'Grade Guru', desc: '85%+ average grade', icon: <Award className="h-5 w-5" />, color: 'text-yellow-500' },
                ].map((achievement, i) => (
                  <div key={i} className={cn('p-3 rounded-xl border transition-colors flex items-center gap-3', achievement.condition ? 'border-green-300 bg-green-50' : 'border-border-light opacity-60')}>
                    <div className={cn('p-2 rounded-lg', achievement.condition ? 'bg-green-100' : 'bg-gray-100')}>
                      {achievement.icon}
                    </div>
                    <div className="flex-1">
                      <p className={cn('font-medium text-text', !achievement.condition && 'text-muted')}>{achievement.label}</p>
                      <p className="text-xs text-muted">{achievement.desc}</p>
                    </div>
                    {achievement.condition && <CheckCircle className="h-5 w-5 text-green-500" />}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}