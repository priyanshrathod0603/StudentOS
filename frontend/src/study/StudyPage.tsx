import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button, Badge, Select, Input } from '@/components/ui'
import {
  BookOpen, Clock, Target, Flame, Plus, TrendingUp, Trash2, Pencil, X, Loader2,
  Timer, Play, Pause, RotateCw, BarChart3, PieChart, Search,
  Flag, Trophy, ArrowUpRight
} from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'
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

interface StudySession {
  id: string
  title: string
  durationMinutes?: number
  subject?: string
  date?: string
  completed?: boolean
  type?: 'pomodoro' | 'stopwatch' | 'manual'
  [key: string]: unknown
}

interface SubjectAnalytics {
  subject: string
  totalMinutes: number
  sessions: number
  avgDuration: number
  completed: number
}

interface StudySessionModalProps {
  onClose: () => void
  onSave: (data: Partial<StudySession>) => Promise<void>
  initial?: StudySession
  subjects: string[]
}

function StudySessionModal({ onClose, onSave, initial, subjects }: StudySessionModalProps) {
  const [title, setTitle] = React.useState(initial?.title ?? '')
  const [durationMinutes, setDurationMinutes] = React.useState(Number(initial?.durationMinutes) || 60)
  const [subject, setSubject] = React.useState(typeof initial?.subject === 'string' ? initial.subject : '')
  const [date, setDate] = React.useState(typeof initial?.date === 'string' ? initial.date : new Date().toISOString().split('T')[0])
  const [type, setType] = React.useState<'pomodoro' | 'stopwatch' | 'manual'>((initial?.type as any) || 'manual')
  const [completed, setCompleted] = React.useState(initial?.completed ?? false)
  const [saving, setSaving] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    await onSave({ title: title.trim(), durationMinutes: Number(durationMinutes), subject, date, type, completed })
    setSaving(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/70 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.15 }}
        className="w-full max-w-md bg-background rounded-2xl border-2 border-border-light shadow-xl p-6 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Session' : 'New Study Session'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Session Title</label>
            <input className="input" placeholder="e.g., Math Revision" value={title} onChange={e => setTitle(e.target.value)} autoFocus required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Subject</label>
            <Select
              value={subject}
              onChange={e => setSubject(e.target.value)}
              options={subjects.map(s => ({ value: s, label: s }))}
              placeholder="Select or type subject..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Duration (minutes)</label>
              <input className="input" type="number" min="5" max="600" value={durationMinutes} onChange={e => setDurationMinutes(Number(e.target.value))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Date</label>
              <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Session Type</label>
            <select className="input" value={type} onChange={e => setType(e.target.value as any)}>
              <option value="manual">Manual Entry</option>
              <option value="pomodoro">Pomodoro</option>
              <option value="stopwatch">Stopwatch</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="completed" checked={completed} onChange={e => setCompleted(e.target.checked)} className="checkbox" />
            <label htmlFor="completed" className="text-sm text-text">Mark as completed</label>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={saving}>
              {initial ? 'Save Changes' : 'Create Session'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

function PomodoroTimer({ onComplete, subjects }: { onComplete: (minutes: number, subject: string, title: string) => void; subjects: string[] }) {
  const [timeLeft, setTimeLeft] = React.useState(25 * 60)
  const [isRunning, setIsRunning] = React.useState(false)
  const [mode, setMode] = React.useState<'focus' | 'break'>('focus')
  const [subject, setSubject] = React.useState('')
  const [title, setTitle] = React.useState('')
  const [sessions, setSessions] = React.useState(0)

  const totalSeconds = mode === 'focus' ? 25 * 60 : 5 * 60
  const progress = ((totalSeconds - timeLeft) / totalSeconds) * 100

  React.useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000)
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false)
      if (mode === 'focus') {
        setSessions(s => s + 1)
        onComplete(25, subject, title || 'Pomodoro Session')
        setMode('break')
        setTimeLeft(5 * 60)
      } else {
        setMode('focus')
        setTimeLeft(25 * 60)
      }
    }
    return () => clearInterval(interval)
  }, [isRunning, timeLeft, mode, subject, title, onComplete])

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0')
    const s = (seconds % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  return (
    <Card variant="hover" padding="lg">
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Timer className="h-5 w-5 text-orange-500" />
          Pomodoro Timer
        </CardTitle>
        <Badge variant={mode === 'focus' ? 'primary' : 'secondary'}>
          {mode === 'focus' ? 'Focus' : 'Break'}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative w-48 h-48 mx-auto">
          <svg className="w-full h-full -rotate-90">
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke="#e5e7eb"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke={mode === 'focus' ? '#f97316' : '#22c55e'}
              strokeWidth="8"
              strokeDasharray={2 * Math.PI * 88}
              strokeDashoffset={2 * Math.PI * 88 * (1 - progress / 100)}
              strokeLinecap="round"
              fill="none"
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-4xl font-mono font-bold text-text">{formatTime(timeLeft)}</p>
            <p className="text-xs text-muted">{mode === 'focus' ? 'Focus Time' : 'Break Time'}</p>
          </div>
        </div>

        <div className="space-y-3">
          <Select
            value={subject}
            onChange={e => setSubject(e.target.value)}
            options={subjects.map(s => ({ value: s, label: s }))}
            placeholder="Subject (optional)..."
          />
          <Input
            placeholder="Session title..."
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
        </div>

        <div className="flex gap-2">
          <Button
            variant={isRunning ? 'secondary' : 'primary'}
            size="lg"
            className="flex-1"
            onClick={() => setIsRunning(!isRunning)}
            disabled={!subject.trim() && mode === 'focus'}
          >
            {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            {isRunning ? 'Pause' : 'Start'}
          </Button>
          <Button variant="outline" size="lg" onClick={() => { setIsRunning(false); setTimeLeft(mode === 'focus' ? 25 * 60 : 5 * 60); setMode('focus') }}>
            <RotateCw className="h-5 w-5" /> Reset
          </Button>
        </div>

        <div className="flex items-center justify-between text-sm text-muted">
          <span>Completed sessions: {sessions}</span>
          <span>Total focus time: {Math.floor(sessions * 25 / 60)}h {sessions * 25 % 60}m</span>
        </div>
      </CardContent>
    </Card>
  )
}

function Stopwatch({ onComplete }: { onComplete: (minutes: number, subject: string, title: string) => void }) {
  const [time, setTime] = React.useState(0)
  const [isRunning, setIsRunning] = React.useState(false)
  const [laps, setLaps] = React.useState<number[]>([])
  const [subject, setSubject] = React.useState('')
  const [title, setTitle] = React.useState('')

  React.useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRunning) {
      interval = setInterval(() => setTime(t => t + 1), 1000)
    }
    return () => clearInterval(interval)
  }, [isRunning])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0')
    const s = (seconds % 60).toString().padStart(2, '0')
    const h = hours.toString().padStart(2, '0')
    return hours > 0 ? `${h}:${m}:${s}` : `${m}:${s}`
  }

  return (
    <Card variant="hover" padding="lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-blue-500" />
          Stopwatch
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <p className="text-5xl font-mono font-bold text-text tabular-nums">{formatTime(time)}</p>
        </div>

        <div className="space-y-3">
          <Select
            value={subject}
            onChange={e => setSubject(e.target.value)}
            options={[]}
            placeholder="Subject (optional)..."
          />
          <Input
            placeholder="Session title..."
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
        </div>

        <div className="flex gap-2">
          <Button
            variant={isRunning ? 'secondary' : 'primary'}
            size="lg"
            className="flex-1"
            onClick={() => setIsRunning(!isRunning)}
          >
            {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            {isRunning ? 'Pause' : 'Start'}
          </Button>
          <Button variant="outline" size="lg" onClick={() => { setLaps(l => [...l, time]) }} disabled={!isRunning}>
            <Flag className="h-5 w-5" /> Lap
          </Button>
          <Button variant="outline" size="lg" onClick={() => { setIsRunning(false); setTime(0); setLaps([]) }}>
            <RotateCw className="h-5 w-5" /> Reset
          </Button>
        </div>

        <Button variant="primary" className="w-full" onClick={() => { if (time > 0) { onComplete(Math.round(time / 60), subject, title || 'Stopwatch Session'); setTime(0); setLaps([]) } }} disabled={time === 0}>
          Save Session ({Math.round(time / 60)} min)
        </Button>

        {laps.length > 0 && (
          <div className="space-y-1 max-h-40 overflow-y-auto">
            <p className="text-xs font-medium text-muted">Laps</p>
            {laps.map((lap, i) => (
              <div key={i} className="flex justify-between text-xs text-muted">
                <span>Lap {i + 1}</span>
                <span>{formatTime(lap)}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function StatCard({ label, value, icon: Icon, color, bg, trend }: {
  label: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
  color: string
  bg: string
  trend?: { value: string; positive: boolean }
}) {
  return (
    <Card variant="hover" padding="md">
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
          <div className={`p-2.5 sm:p-3 rounded-xl ${bg} flex-shrink-0`}>
            <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${color}`} aria-hidden="true" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function BarChart({ data, labels, color }: { data: number[]; labels: string[]; color: string }) {
  if (data.length === 0) return <div className="h-full flex items-center justify-center"><span className="text-muted text-sm">No data</span></div>
  const chartData = data.map((value, i) => ({ value, label: labels[i] }))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsBarChart data={chartData} layout="vertical" margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
        <XAxis type="number" tick={{ fontSize: 10 }} />
        <YAxis dataKey="label" type="category" tick={{ fontSize: 10 }} width={80} />
        <Tooltip formatter={(value) => [Number(value ?? 0).toFixed(1), 'Hours']} />
        <Bar dataKey="value" fill={color} radius={[0, 4, 4, 0]} maxBarSize={30} />
      </RechartsBarChart>
    </ResponsiveContainer>
  )
}

function PieChartComponent({ data, colors }: { data: number[]; colors: string[] }) {
  const total = data.reduce((a, b) => a + b, 0)
  if (total === 0) return <div className="w-full h-full flex items-center justify-center"><span className="text-muted text-sm">No data</span></div>
  const chartData = data.map((value, i) => ({ value, name: `Subject ${i + 1}`, color: colors[i % colors.length] }))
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
          labelLine={false}
        >
          {chartData.map((entry, i) => (
            <Cell key={`cell-${i}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => [Number(value ?? 0).toFixed(1), 'Minutes']} />
      </RechartsPieChart>
    </ResponsiveContainer>
  )
}

function StudyStreak({ items }: { items: StudySession[] }) {
  const completedDates = [...new Set(items.filter(s => s.completed && s.date).map(s => s.date!.split('T')[0]))]
  completedDates.sort()
  let streak = 0
  const checkDate = new Date()
  for (let i = 0; i < 365; i++) {
    const dateStr = checkDate.toISOString().split('T')[0]
    if (completedDates.includes(dateStr)) {
      streak++
      checkDate.setDate(checkDate.getDate() - 1)
    } else if (i === 0) {
      checkDate.setDate(checkDate.getDate() - 1)
    } else {
      break
    }
  }
  return streak
}

export function StudyPage() {
  const { items, isLoading, error, create, update, remove, fetchAll: _fetchAll } = useApiResource<StudySession>('/study-planner')
  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<StudySession | null>(null)
  const [activeTab, setActiveTab] = React.useState<'sessions' | 'pomodoro' | 'stopwatch' | 'analytics'>('sessions')
  const [filterSubject, setFilterSubject] = React.useState<string>('all')
  const [filterType, setFilterType] = React.useState<string>('all')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [dateRange, setDateRange] = React.useState<'today' | 'week' | 'month' | 'all'>('all')

  const subjects = [...new Set(items.map(i => i.subject).filter(Boolean))] as string[]

  const handleCreate = async (data: Partial<StudySession>) => {
    const result = await create(data)
    if (result) {
      toast.success('Study session added!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handleUpdate = async (data: Partial<StudySession>) => {
    if (!editItem) return
    const result = await update(editItem.id, data)
    if (result) {
      toast.success('Study session updated!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
      setEditItem(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this study session?')) return
    const ok = await remove(id)
    if (ok) {
      toast.success('Study session deleted!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handleTimerComplete = async (minutes: number, subject: string, title: string) => {
    await create({ title, subject, durationMinutes: minutes, completed: true, date: new Date().toISOString().split('T')[0], type: 'pomodoro' })
    toast.success(`Session saved: ${minutes} minutes`)
    eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
  }

  // Compute stats
  const totalMinutes = items.reduce((acc, curr) => acc + (Number(curr.durationMinutes) || 0), 0)
  const totalHours = (totalMinutes / 60).toFixed(1)
  const completedSessions = items.filter(s => s.completed).length
  const streak = StudyStreak({ items })

  // Subject analytics
  const subjectAnalytics: SubjectAnalytics[] = subjects.map(subject => {
    const subjectItems = items.filter(i => i.subject === subject)
    const totalMins = subjectItems.reduce((a, i) => a + (Number(i.durationMinutes) || 0), 0)
    const completed = subjectItems.filter(i => i.completed).length
    return {
      subject,
      totalMinutes: totalMins,
      sessions: subjectItems.length,
      avgDuration: subjectItems.length > 0 ? Math.round(totalMins / subjectItems.length) : 0,
      completed
    }
  }).sort((a, b) => b.totalMinutes - a.totalMinutes)

  // Weekly chart data
  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - weekStart.getDay())
  const weeklyData = Array(7).fill(0)
  items.forEach(s => {
    if (!s.date || !s.completed) return
    const date = new Date(s.date)
    if (date >= weekStart) {
      weeklyData[date.getDay()] += Number(s.durationMinutes) || 0
    }
  })
  const weeklyHours = weeklyData.map(m => Math.round(m / 60 * 10) / 10)

  // Monthly chart data
  const now = new Date()
  const monthlyData = Array(12).fill(0)
  items.forEach(s => {
    if (!s.date || !s.completed) return
    const date = new Date(s.date)
    if (date.getFullYear() === now.getFullYear()) {
      monthlyData[date.getMonth()] += Number(s.durationMinutes) || 0
    }
  })
  const monthlyHours = monthlyData.map(m => Math.round(m / 60 * 10) / 10)

  // Filter items
  const filteredItems = items.filter(item => {
    if (searchQuery && !item.title.toLowerCase().includes(searchQuery.toLowerCase()) && !(item.subject?.toLowerCase().includes(searchQuery.toLowerCase()))) return false
    if (filterSubject !== 'all' && item.subject !== filterSubject) return false
    if (filterType !== 'all' && item.type !== filterType) return false
    if (dateRange !== 'all' && item.date) {
      const date = new Date(item.date)
      if (dateRange === 'today' && date.toDateString() !== new Date().toDateString()) return false
      if (dateRange === 'week' && date < weekStart) return false
      if (dateRange === 'month' && (date.getMonth() !== now.getMonth() || date.getFullYear() !== now.getFullYear())) return false
    }
    return true
  })

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (!a.date || !b.date) return 0
    return new Date(b.date).getTime() - new Date(a.date).getTime()
  })

  const stats = [
    { label: 'Total Hours', value: `${totalHours}h`, icon: Clock, color: 'text-primary', bg: 'bg-primary-light' },
    { label: 'Sessions', value: items.length, icon: BookOpen, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Completed', value: completedSessions, icon: Target, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Streak', value: `${streak} days`, icon: Flame, color: 'text-orange-600', bg: 'bg-orange-100' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 min-w-0"
    >
      <AnimatePresence>
        {(showModal || editItem) && (
          <StudySessionModal
            onClose={() => { setShowModal(false); setEditItem(null) }}
            onSave={editItem ? handleUpdate : handleCreate}
            initial={editItem ?? undefined}
            subjects={subjects}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Study Planner</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Plan sessions, track progress, and achieve learning goals.</p>
        </div>
        <Button variant="primary" size="lg" onClick={() => { setActiveTab('sessions'); setShowModal(true) }}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          New Session
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
            <StatCard {...stat} />
          </motion.div>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as any)} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="pomodoro">
            <Timer className="h-4 w-4 mr-1" /> Pomodoro
          </TabsTrigger>
          <TabsTrigger value="stopwatch">
            <Clock className="h-4 w-4 mr-1" /> Stopwatch
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <BarChart3 className="h-4 w-4 mr-1" /> Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sessions">
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted" />
              <Input placeholder="Search sessions..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-12" />
            </div>
            <Select value={filterSubject} onChange={e => setFilterSubject(e.target.value)} options={[{ value: 'all', label: 'All Subjects' }, ...subjects.map(s => ({ value: s, label: s }))]} placeholder="Subject" className="w-full sm:w-48" />
            <Select value={filterType} onChange={e => setFilterType(e.target.value)} options={[{ value: 'all', label: 'All Types' }, { value: 'manual', label: 'Manual' }, { value: 'pomodoro', label: 'Pomodoro' }, { value: 'stopwatch', label: 'Stopwatch' }]} placeholder="Type" className="w-full sm:w-40" />
            <Select value={dateRange} onChange={e => setDateRange(e.target.value as any)} options={[{ value: 'all', label: 'All Time' }, { value: 'today', label: 'Today' }, { value: 'week', label: 'This Week' }, { value: 'month', label: 'This Month' }]} placeholder="Date" className="w-full sm:w-40" />
          </div>

          <Card variant="hover" padding="lg">
            <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
              <CardTitle>Study Sessions</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setShowModal(true)}>
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            </CardHeader>
            <CardContent>
              {isLoading && (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              )}
              {error && !isLoading && (
                <div className="p-4 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>
              )}
              {!isLoading && !error && sortedItems.length === 0 && (
                <EmptyState
                  icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><BookOpen className="h-8 w-8 text-muted" /></div>}
                  title="No sessions found"
                  description="Add a study session to get started."
                  action={{ label: 'Add Session', onClick: () => setShowModal(true), variant: 'primary' }}
                />
              )}
              {!isLoading && sortedItems.length > 0 && (
                <div className="space-y-2">
                  {sortedItems.map(item => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-3 p-3 rounded-xl border-2 border-border-light hover:border-primary/20 transition-colors group flex-wrap"
                    >
                      <div className={cn('p-2 rounded-lg flex-shrink-0',
                        item.type === 'pomodoro' ? 'bg-orange-100 text-orange-600' :
                        item.type === 'stopwatch' ? 'bg-blue-100 text-blue-600' :
                        'bg-primary-light text-primary'
                      )}>
                        {item.type === 'pomodoro' ? <Timer className="h-4 w-4" /> : item.type === 'stopwatch' ? <Clock className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-text truncate">{item.title}</p>
                        <p className="text-xs text-muted flex flex-wrap items-center gap-2">
                          {item.subject && <span>{item.subject}</span>}
                          {item.date && <span>{new Date(item.date).toLocaleDateString()}</span>}
                          <span className={cn('px-2 py-0.5 rounded text-xs font-medium',
                            item.completed ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                          )}>
                            {item.completed ? 'Completed' : 'Pending'}
                          </span>
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-primary bg-primary-light px-2.5 py-1 rounded-full flex-shrink-0">
                        {Number(item.durationMinutes) || 0} mins
                      </span>
                      <Badge variant="outline" className="flex-shrink-0 capitalize">{item.type || 'manual'}</Badge>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button onClick={() => setEditItem(item)} className="p-1.5 rounded-lg hover:bg-border-light transition-colors" aria-label="Edit">
                          <Pencil className="h-3.5 w-3.5 text-muted" />
                        </button>
                        <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg hover:bg-red-50 transition-colors" aria-label="Delete">
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pomodoro">
          <PomodoroTimer onComplete={handleTimerComplete} subjects={subjects} />
        </TabsContent>

        <TabsContent value="stopwatch">
          <Stopwatch onComplete={handleTimerComplete} />
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  Weekly Study Hours
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <BarChart data={weeklyHours} labels={['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']} color="#3B82F6" />
                </div>
                <div className="flex items-center justify-between mt-4 text-sm">
                  <span className="text-muted">Total: {weeklyHours.reduce((a, b) => a + b, 0).toFixed(1)}h</span>
                  <span className="text-muted">Avg: {(weeklyHours.reduce((a, b) => a + b, 0) / 7).toFixed(1)}h/day</span>
                </div>
              </CardContent>
            </Card>

            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Monthly Study Hours
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <BarChart data={monthlyHours} labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} color="#10B981" />
                </div>
                <div className="flex items-center justify-between mt-4 text-sm">
                  <span className="text-muted">Year total: {monthlyHours.reduce((a, b) => a + b, 0).toFixed(0)}h</span>
                  <span className="text-muted">This month: {monthlyHours[now.getMonth()]?.toFixed(1) || 0}h</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-purple-500" />
                  Subject Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                {subjectAnalytics.length === 0 ? (
                  <p className="text-center text-muted py-8">No subject data yet</p>
                ) : (
                  <div className="space-y-4">
                    <div className="w-48 h-48 mx-auto">
                      <PieChartComponent
                        data={subjectAnalytics.slice(0, 6).map(s => s.totalMinutes)}
                        colors={['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']}
                      />
                    </div>
                    <div className="space-y-2">
                      {subjectAnalytics.slice(0, 6).map((s, i) => (
                        <div key={s.subject} className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'][i % 6] }} />
                          <span className="text-sm font-medium text-text truncate flex-1">{s.subject}</span>
                          <span className="text-sm text-muted">{(s.totalMinutes / 60).toFixed(1)}h</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                  Subject Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                {subjectAnalytics.length === 0 ? (
                  <p className="text-center text-muted py-8">No subject data yet</p>
                ) : (
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {subjectAnalytics.map(s => (
                      <div key={s.subject} className="p-3 rounded-xl border border-border-light">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-text">{s.subject}</span>
                          <Badge variant={s.completed === s.sessions ? 'success' : 'secondary'}>
                            {s.completed}/{s.sessions}
                          </Badge>
                        </div>
                        <div className="h-2 bg-border-light rounded-full overflow-hidden mb-1">
                          <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${s.sessions > 0 ? (s.completed / s.sessions) * 100 : 0}%` }} />
                        </div>
                        <div className="flex justify-between text-xs text-muted">
                          <span>Total: {(s.totalMinutes / 60).toFixed(1)}h</span>
                          <span>Avg: {s.avgDuration} min</span>
                          <span>Completed: {s.completed}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}