import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button, Badge, Select, Input } from '@/components/ui'
import {
  Calendar, CalendarCheck, TrendingUp, AlertCircle, Plus, Trash2, Pencil, X, Loader2,
  Search, Calculator, Target, CalendarDays, Star, Download, GraduationCap
} from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'
import { cn } from '@/utils/cn'
import { eventEmitter, DASHBOARD_EVENTS } from '@/utils/eventEmitter'

type AttendanceStatus = 'present' | 'absent' | 'cancelled' | 'holiday' | 'extra'

interface AttendanceRecord {
  id: string
  subject: string
  status?: AttendanceStatus
  date?: string
  time?: string
  lectureNumber?: number
  notes?: string
  [key: string]: unknown
}

interface SubjectStats {
  subject: string
  present: number
  absent: number
  cancelled: number
  holiday: number
  extra: number
  total: number
  percentage: number
  bunkable: number
}

function AttendanceModal({
  onClose,
  onSave,
  initial,
  subjects
}: {
  onClose: () => void
  onSave: (data: Partial<AttendanceRecord>) => Promise<void>
  initial?: AttendanceRecord
  subjects: string[]
}) {
  const [subject, setSubject] = React.useState(initial?.subject ?? '')
  const [status, setStatus] = React.useState<AttendanceStatus>(
    (initial?.status as AttendanceStatus) ?? 'present'
  )
  const [date, setDate] = React.useState(typeof initial?.date === 'string' ? initial.date : new Date().toISOString().split('T')[0])
  const [time, setTime] = React.useState(typeof initial?.time === 'string' ? initial.time : '09:00')
  const [lectureNumber, setLectureNumber] = React.useState(Number(initial?.lectureNumber) || 1)
  const [notes, setNotes] = React.useState(typeof initial?.notes === 'string' ? initial.notes : '')
  const [saving, setSaving] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject.trim()) return
    setSaving(true)
    await onSave({ subject: subject.trim(), status, date, time, lectureNumber, notes })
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
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Lecture' : 'Add Lecture'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Subject</label>
            <Select
              value={subject}
              onChange={e => setSubject(e.target.value)}
              options={subjects.map(s => ({ value: s, label: s }))}
              placeholder="Select or type subject..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Status</label>
            <select className="input" value={status} onChange={e => setStatus(e.target.value as AttendanceStatus)}>
              <option value="present">Present ✓</option>
              <option value="absent">Absent ✗</option>
              <option value="cancelled">Cancelled 🚫</option>
              <option value="holiday">Holiday 🎉</option>
              <option value="extra">Extra Lecture ⭐</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Date</label>
              <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Time</label>
              <input className="input" type="time" value={time} onChange={e => setTime(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Lecture #</label>
              <input className="input" type="number" min="1" max="100" value={lectureNumber} onChange={e => setLectureNumber(Number(e.target.value))} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Notes (optional)</label>
            <textarea className="input min-h-[80px] resize-y" placeholder="Any notes..." value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={saving}>
              {initial ? 'Save Changes' : 'Add Record'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

function SafeBunkCalculator({ subjectStats }: { subjectStats: SubjectStats[] }) {
  const [selectedSubject, setSelectedSubject] = React.useState<string>('')
  const [targetPercentage, setTargetPercentage] = React.useState(75)

  const stats = subjectStats.find(s => s.subject === selectedSubject)
  const canBunk = stats ? stats.bunkable : 0
  const neededToAttend = stats ? Math.max(0, Math.ceil((stats.total * targetPercentage / 100 - stats.present) / (1 - targetPercentage / 100))) : 0

  return (
    <Card variant="hover" padding="lg">
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-orange-500" />
          Safe Bunk Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text mb-1">Select Subject</label>
          <Select
            value={selectedSubject}
            onChange={e => {
              const subj = e.target.value
              setSelectedSubject(subj)
              const s = subjectStats.find(st => st.subject === subj)
              if (s) setTargetPercentage(s.percentage)
            }}
            options={subjectStats.map(s => ({ value: s.subject, label: `${s.subject} (${s.percentage}%)` }))}
            placeholder="Choose a subject..."
          />
        </div>
        {stats && (
          <>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-green-50 text-center">
                <p className="text-2xl font-bold text-green-600">{stats.present}</p>
                <p className="text-xs text-muted">Present</p>
              </div>
              <div className="p-3 rounded-xl bg-red-50 text-center">
                <p className="text-2xl font-bold text-red-600">{stats.absent}</p>
                <p className="text-xs text-muted">Absent</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 text-center">
                <p className="text-2xl font-bold text-blue-600">{stats.percentage}%</p>
                <p className="text-xs text-muted">Current %</p>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-text mb-1">Target Attendance %</label>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={targetPercentage}
                  onChange={e => setTargetPercentage(Number(e.target.value))}
                  className="w-full h-2 bg-border-light rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <p className="text-sm text-muted text-center">{targetPercentage}%</p>
              </div>
              <div className="p-4 rounded-xl bg-primary-light border border-primary/20 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Classes you can safely bunk:</span>
                  <span className="font-bold text-text">{canBunk}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Classes needed to reach target:</span>
                  <span className="font-bold text-text">{neededToAttend}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Total classes so far:</span>
                  <span className="font-bold text-text">{stats.total}</span>
                </div>
              </div>
            </div>
          </>
        )}
        {!selectedSubject && (
          <p className="text-center text-muted py-4">Select a subject to calculate safe bunks</p>
        )}
      </CardContent>
    </Card>
  )
}

function AttendancePrediction({ subjectStats }: { subjectStats: SubjectStats[] }) {
  return (
    <Card variant="hover" padding="lg">
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5 text-blue-500" />
          Attendance Prediction
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {subjectStats.length === 0 ? (
          <p className="text-center text-muted py-4">No data to predict</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {subjectStats.map(stat => (
              <div key={stat.subject} className="p-3 rounded-xl border border-border-light">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-text">{stat.subject}</span>
                  <Badge variant={stat.percentage >= 75 ? 'success' : stat.percentage >= 60 ? 'warning' : 'error'}>
                    {stat.percentage}%
                  </Badge>
                </div>
                <div className="h-2 bg-border-light rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${stat.percentage}%`,
                      backgroundColor: stat.percentage >= 75 ? '#22c55e' : stat.percentage >= 60 ? '#f59e0b' : '#ef4444'
                    }}
                  />
                </div>
                <p className="text-xs text-muted mt-1">
                  {stat.bunkable > 0
                    ? `Safe to bunk ${stat.bunkable} more class${stat.bunkable !== 1 ? 'es' : ''}`
                    : `Need to attend ${stat.absent} more class${stat.absent !== 1 ? 'es' : ''} to reach 75%`}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function StatCard({ label, value, icon: Icon, color, bg }: {
  label: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
  color: string
  bg: string
}) {
  return (
    <Card variant="hover" padding="md">
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-medium text-muted truncate">{label}</p>
            <p className="text-2xl sm:text-3xl font-bold text-text mt-1">{value}</p>
          </div>
          <div className={`p-2 sm:p-3 rounded-xl ${bg} flex-shrink-0`}>
            <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${color}`} aria-hidden="true" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function AttendancePage() {
  const { items, isLoading, error, create, update, remove, fetchAll } = useApiResource<AttendanceRecord>('/attendance')
  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<AttendanceRecord | null>(null)
  const [viewMode, setViewMode] = React.useState<'list' | 'subject' | 'calendar'>('list')
  const [filterStatus, setFilterStatus] = React.useState<AttendanceStatus | 'all'>('all')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [dateRange, setDateRange] = React.useState<'today' | 'week' | 'month' | 'semester' | 'all'>('all')

  const subjects = [...new Set(items.map(i => i.subject).filter(Boolean))] as string[]

  const handleCreate = async (data: Partial<AttendanceRecord>) => {
    const result = await create(data)
    if (result) {
      toast.success('Attendance logged!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handleUpdate = async (data: Partial<AttendanceRecord>) => {
    if (!editItem) return
    const result = await update(editItem.id, data)
    if (result) {
      toast.success('Attendance record updated!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
      setEditItem(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this attendance record?')) return
    const ok = await remove(id)
    if (ok) {
      toast.success('Attendance record deleted!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  // Compute subject-wise stats
  const subjectStats: SubjectStats[] = subjects.map(subject => {
    const subjectItems = items.filter(i => i.subject === subject)
    const present = subjectItems.filter(i => i.status === 'present').length
    const absent = subjectItems.filter(i => i.status === 'absent').length
    const cancelled = subjectItems.filter(i => i.status === 'cancelled').length
    const holiday = subjectItems.filter(i => i.status === 'holiday').length
    const extra = subjectItems.filter(i => i.status === 'extra').length
    const total = present + absent + extra // cancelled and holiday don't count
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0
    // Safe bunk: how many more absent before dropping below 75%
    // (present / (total + x)) >= 0.75 => x <= present/0.75 - total
    const bunkable = total > 0 ? Math.max(0, Math.floor(present / 0.75 - total)) : 0
    return { subject, present, absent, cancelled, holiday, extra, total, percentage, bunkable }
  })

  // Overall stats
  const presentCount = items.filter(a => a.status === 'present').length
  const absentCount = items.filter(a => a.status === 'absent').length
  const cancelledCount = items.filter(a => a.status === 'cancelled').length
  const holidayCount = items.filter(a => a.status === 'holiday').length
  const extraCount = items.filter(a => a.status === 'extra').length
  const totalCount = presentCount + absentCount + extraCount
  const overallPercentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0

  // Filter items
  const filteredItems = items.filter(item => {
    if (searchQuery && !item.subject.toLowerCase().includes(searchQuery.toLowerCase())) return false
    if (filterStatus !== 'all' && item.status !== filterStatus) return false
    if (dateRange !== 'all' && item.date) {
      const itemDate = new Date(item.date)
      const now = new Date()
      if (dateRange === 'today') {
        if (itemDate.toDateString() !== now.toDateString()) return false
      } else if (dateRange === 'week') {
        const weekStart = new Date(now)
        weekStart.setDate(now.getDate() - now.getDay())
        if (itemDate < weekStart || itemDate > now) return false
      } else if (dateRange === 'month') {
        if (itemDate.getMonth() !== now.getMonth() || itemDate.getFullYear() !== now.getFullYear()) return false
      } else if (dateRange === 'semester') {
        const semesterStart = now.getMonth() < 6 ? new Date(now.getFullYear(), 0, 1) : new Date(now.getFullYear(), 6, 1)
        if (itemDate < semesterStart || itemDate > now) return false
      }
    }
    return true
  })

  // Sort by date descending
  const sortedItems = [...filteredItems].sort((a, b) => {
    if (!a.date || !b.date) return 0
    return new Date(b.date).getTime() - new Date(a.date).getTime()
  })

  // Group by date for calendar view
  const groupedByDate = sortedItems.reduce((acc, item) => {
    const date = item.date || 'Unknown'
    if (!acc[date]) acc[date] = []
    acc[date].push(item)
    return acc
  }, {} as Record<string, AttendanceRecord[]>)

  const statusColors: Record<AttendanceStatus, string> = {
    present: 'bg-green-100 text-green-700',
    absent: 'bg-red-100 text-red-700',
    cancelled: 'bg-gray-100 text-gray-700',
    holiday: 'bg-yellow-100 text-yellow-700',
    extra: 'bg-purple-100 text-purple-700',
  }

  const statusIcons: Record<AttendanceStatus, React.ComponentType<{ className?: string }>> = {
    present: CalendarCheck,
    absent: AlertCircle,
    cancelled: Calendar,
    holiday: CalendarDays,
    extra: Star,
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 min-w-0"
    >
      <AnimatePresence>
        {(showModal || editItem) && (
          <AttendanceModal
            onClose={() => { setShowModal(false); setEditItem(null) }}
            onSave={editItem ? handleUpdate : handleCreate}
            initial={editItem ?? undefined}
            subjects={subjects}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Attendance</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Track your lecture attendance and stay on top of requirements.</p>
        </div>
        <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          Add Lecture
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
          <StatCard label="Total Classes" value={items.length} icon={CalendarCheck} color="text-primary" bg="bg-primary-light" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <StatCard label="Overall %" value={`${overallPercentage}%`} icon={TrendingUp} color="text-green-600" bg="bg-green-100" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <StatCard label="Present" value={presentCount} icon={CalendarCheck} color="text-green-600" bg="bg-green-100" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <StatCard label="Absent" value={absentCount} icon={AlertCircle} color="text-red-600" bg="bg-red-100" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <StatCard label="Cancelled" value={cancelledCount} icon={Calendar} color="text-gray-600" bg="bg-gray-100" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <StatCard label="Holidays" value={holidayCount} icon={CalendarDays} color="text-yellow-600" bg="bg-yellow-100" />
        </motion.div>
      </div>

      {/* Filters and Search */}
      <Card variant="hover" padding="md">
        <CardContent className="pt-0">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted" />
              <Input
                placeholder="Search subjects..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-12"
              />
            </div>
            <Select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value as AttendanceStatus | 'all')}
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'present', label: 'Present' },
                { value: 'absent', label: 'Absent' },
                { value: 'cancelled', label: 'Cancelled' },
                { value: 'holiday', label: 'Holiday' },
                { value: 'extra', label: 'Extra' },
              ]}
              placeholder="Filter by status"
              className="w-full sm:w-48"
            />
            <Select
              value={dateRange}
              onChange={e => setDateRange(e.target.value as typeof dateRange)}
              options={[
                { value: 'all', label: 'All Time' },
                { value: 'today', label: 'Today' },
                { value: 'week', label: 'This Week' },
                { value: 'month', label: 'This Month' },
                { value: 'semester', label: 'This Semester' },
              ]}
              placeholder="Date range"
              className="w-full sm:w-48"
            />
            <Select
              value={viewMode}
              onChange={e => setViewMode(e.target.value as typeof viewMode)}
              options={[
                { value: 'list', label: 'List View' },
                { value: 'subject', label: 'By Subject' },
                { value: 'calendar', label: 'Calendar' },
              ]}
              placeholder="View mode"
              className="w-full sm:w-40"
            />
            <Button variant="outline" onClick={() => { fetchAll(); toast.success('Refreshed!') }} className="flex-shrink-0">
              <Download className="h-4 w-4 mr-1" /> Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Safe Bunk Calculator & Prediction */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SafeBunkCalculator subjectStats={subjectStats} />
        <AttendancePrediction subjectStats={subjectStats} />
      </div>

      {/* Subject-wise breakdown */}
      {viewMode === 'subject' && subjectStats.length > 0 && (
        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              Subject-wise Attendance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-light text-left text-muted">
                    <th className="pb-2 font-medium">Subject</th>
                    <th className="pb-2 font-medium text-center">Present</th>
                    <th className="pb-2 font-medium text-center">Absent</th>
                    <th className="pb-2 font-medium text-center">Extra</th>
                    <th className="pb-2 font-medium text-center">Cancelled</th>
                    <th className="pb-2 font-medium text-center">Holiday</th>
                    <th className="pb-2 font-medium text-center">Total</th>
                    <th className="pb-2 font-medium text-center">%</th>
                    <th className="pb-2 font-medium text-center">Safe Bunk</th>
                  </tr>
                </thead>
                <tbody>
                  {subjectStats.map(stat => (
                    <tr key={stat.subject} className="border-b border-border-light/50 hover:bg-border-light/30">
                      <td className="py-3 font-medium text-text">{stat.subject}</td>
                      <td className="py-3 text-center text-green-600 font-medium">{stat.present}</td>
                      <td className="py-3 text-center text-red-600 font-medium">{stat.absent}</td>
                      <td className="py-3 text-center text-purple-600 font-medium">{stat.extra}</td>
                      <td className="py-3 text-center text-gray-600">{stat.cancelled}</td>
                      <td className="py-3 text-center text-yellow-600">{stat.holiday}</td>
                      <td className="py-3 text-center font-medium text-text">{stat.total}</td>
                      <td className="py-3 text-center">
                        <Badge variant={stat.percentage >= 75 ? 'success' : stat.percentage >= 60 ? 'warning' : 'error'}>
                          {stat.percentage}%
                        </Badge>
                      </td>
                      <td className="py-3 text-center">
                        <span className={cn('font-medium', stat.bunkable > 0 ? 'text-green-600' : 'text-red-600')}>
                          {stat.bunkable}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Calendar View
            </CardTitle>
          </CardHeader>
          <CardContent>
            {Object.keys(groupedByDate).length === 0 ? (
              <EmptyState
                icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><Calendar className="h-8 w-8 text-muted" /></div>}
                title="No attendance records"
                description="Add lectures to see them on the calendar."
              />
            ) : (
              <div className="space-y-4">
                {Object.entries(groupedByDate)
                  .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
                  .map(([date, dayItems]) => (
                    <div key={date} className="border border-border-light rounded-xl overflow-hidden">
                      <div className="px-4 py-2 bg-border-light font-medium text-text flex items-center justify-between">
                        <span>{new Date(date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        <span className="text-sm text-muted">{dayItems.length} lecture{dayItems.length !== 1 ? 's' : ''}</span>
                      </div>
                      <div className="divide-y divide-border-light">
                        {dayItems.map(item => {
                            const StatusIcon = statusIcons[item.status || 'present']
                            return (
                              <div key={item.id} className="px-4 py-3 flex items-center gap-3 hover:bg-border-light/50 transition-colors">
                                <div className={cn('p-2 rounded-lg', statusColors[item.status || 'present'])}>
                                  <StatusIcon className="h-4 w-4" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-text truncate">{item.subject}</p>
                                  <p className="text-xs text-muted flex items-center gap-2">
                                    {item.time && <span>{item.time}</span>}
                                    {item.lectureNumber && <span>Lecture #{item.lectureNumber}</span>}
                                  </p>
                                </div>
                                <Badge variant="outline" className={cn(statusColors[item.status || 'present'], 'text-xs')}>
                                  {item.status ? item.status.charAt(0).toUpperCase() + item.status.slice(1) : 'Present'}
                                </Badge>
                                <div className="flex gap-1">
                                  <button onClick={() => setEditItem(item)} className="p-1.5 rounded-lg hover:bg-border-light transition-colors" aria-label="Edit">
                                    <Pencil className="h-3.5 w-3.5 text-muted" />
                                  </button>
                                  <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg hover:bg-red-50 transition-colors" aria-label="Delete">
                                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                                  </button>
                                </div>
                              </div>
                            )
                          })}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <Card variant="hover" padding="lg">
          <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
            <CardTitle>Attendance History</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setShowModal(true)}>
              <Plus className="h-4 w-4 mr-1" /> Log Class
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
                icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><CalendarCheck className="h-8 w-8 text-muted" /></div>}
                title="No attendance records"
                description="Add your lecture schedule to start tracking your attendance."
                action={{ label: 'Add Lecture', onClick: () => setShowModal(true), variant: 'primary' }}
              />
            )}
            {!isLoading && sortedItems.length > 0 && (
              <div className="space-y-2">
                {sortedItems.map(item => {
                    const StatusIcon = statusIcons[item.status || 'present']
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-center gap-3 p-3 rounded-xl border-2 border-border-light hover:border-primary/20 transition-colors group flex-wrap"
                      >
                        <div className={cn('p-2 rounded-lg flex-shrink-0', statusColors[item.status || 'present'])}>
                          <StatusIcon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-text truncate">{item.subject}</p>
                          <p className="text-xs text-muted flex flex-wrap items-center gap-2">
                            {item.date && <span>{new Date(item.date).toLocaleDateString()}</span>}
                            {item.time && <span>{item.time}</span>}
                            {item.lectureNumber && <span>Lecture #{item.lectureNumber}</span>}
                            {item.notes && <span className="truncate max-w-[200px]">{item.notes}</span>}
                          </p>
                        </div>
                        <Badge variant="outline" className={cn(statusColors[item.status || 'present'], 'flex-shrink-0')}>
                          {item.status ? item.status.charAt(0).toUpperCase() + item.status.slice(1) : 'Present'}
                        </Badge>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                          <button onClick={() => setEditItem(item)} className="p-1.5 rounded-lg hover:bg-border-light transition-colors" aria-label="Edit">
                            <Pencil className="h-3.5 w-3.5 text-muted" />
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg hover:bg-red-50 transition-colors" aria-label="Delete">
                            <Trash2 className="h-3.5 w-3.5 text-red-500" />
                          </button>
                        </div>
                      </motion.div>
                    )
                  })}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </motion.div>
  )
}