import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button, Badge, Select } from '@/components/ui'
import {
  Calendar as CalendarIcon, Plus, Trash2, Pencil, X, Loader2,
  ChevronLeft, ChevronRight, CalendarDays, Grid, List, Clock, GraduationCap,
  BookOpen, CheckSquare, Target, PartyPopper,
  Sun, RotateCw,
  CalendarCheck, FileText
} from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'
import { cn } from '@/utils/cn'

type CalendarEventType = 'exam' | 'assignment' | 'attendance' | 'study' | 'todo' | 'habit' | 'class' | 'personal' | 'holiday'

interface CalendarEvent {
  id: string
  title: string
  description?: string
  date?: string
  startTime?: string
  endTime?: string
  type?: CalendarEventType
  color?: string
  sourceId?: string
  sourceType?: string
  completed?: boolean
  allDay?: boolean
  [key: string]: unknown
}

interface UnifiedEvent {
  id: string
  title: string
  description?: string
  date: string
  startTime?: string
  endTime?: string
  type: CalendarEventType
  color: string
  sourceId: string
  sourceType: string
  completed?: boolean
  allDay?: boolean
}

const TYPE_COLORS: Record<CalendarEventType, string> = {
  exam: '#ef4444',
  assignment: '#8b5cf6',
  attendance: '#3b82f6',
  study: '#10b981',
  todo: '#f59e0b',
  habit: '#ec4899',
  class: '#06b6d4',
  personal: '#6366f1',
  holiday: '#f97316',
}

const TYPE_LABELS: Record<CalendarEventType, string> = {
  exam: 'Exam',
  assignment: 'Assignment',
  attendance: 'Attendance',
  study: 'Study',
  todo: 'Task',
  habit: 'Habit',
  class: 'Class',
  personal: 'Personal',
  holiday: 'Holiday',
}

const TYPE_ICONS: Record<CalendarEventType, React.ComponentType<{ className?: string }>> = {
  exam: GraduationCap,
  assignment: FileText,
  attendance: CalendarCheck,
  study: BookOpen,
  todo: CheckSquare,
  habit: Target,
  class: GraduationCap,
  personal: Sun,
  holiday: PartyPopper,
}

function EventModal({
  onClose,
  onSave,
  initial
}: {
  onClose: () => void
  onSave: (data: Partial<CalendarEvent>) => Promise<void>
  initial?: CalendarEvent
}) {
  const [title, setTitle] = React.useState(initial?.title ?? '')
  const [description, setDescription] = React.useState(initial?.description ?? '')
  const [date, setDate] = React.useState(typeof initial?.date === 'string' ? initial.date : new Date().toISOString().split('T')[0])
  const [startTime, setStartTime] = React.useState(initial?.startTime ?? '09:00')
  const [endTime, setEndTime] = React.useState(initial?.endTime ?? '10:00')
  const [type, setType] = React.useState<CalendarEventType>((initial?.type as CalendarEventType) || 'personal')
  const [allDay, setAllDay] = React.useState(initial?.allDay ?? false)
  const [color, setColor] = React.useState(initial?.color ?? TYPE_COLORS[type])
  const [saving, setSaving] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    await onSave({ title: title.trim(), description, date, startTime: allDay ? undefined : startTime, endTime: allDay ? undefined : endTime, type, color, allDay })
    setSaving(false)
    onClose()
  }

  const types: { value: CalendarEventType; label: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
    { value: 'exam', label: 'Exam', icon: GraduationCap, color: 'text-red-500' },
    { value: 'assignment', label: 'Assignment', icon: FileText, color: 'text-purple-500' },
    { value: 'attendance', label: 'Attendance', icon: CalendarCheck, color: 'text-blue-500' },
    { value: 'study', label: 'Study', icon: BookOpen, color: 'text-green-500' },
    { value: 'todo', label: 'Task', icon: CheckSquare, color: 'text-orange-500' },
    { value: 'habit', label: 'Habit', icon: Target, color: 'text-pink-500' },
    { value: 'class', label: 'Class', icon: GraduationCap, color: 'text-cyan-500' },
    { value: 'personal', label: 'Personal', icon: Sun, color: 'text-indigo-500' },
    { value: 'holiday', label: 'Holiday', icon: PartyPopper, color: 'text-orange-500' },
  ]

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
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Event' : 'Add Event'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Title *</label>
            <input className="input" placeholder="Event title..." value={title} onChange={e => setTitle(e.target.value)} autoFocus required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Description</label>
            <textarea className="input min-h-[80px] resize-y" placeholder="Add details..." value={description} onChange={e => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Date *</label>
              <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Type *</label>
              <select className="input" value={type} onChange={e => { const t = e.target.value as CalendarEventType; setType(t); setColor(TYPE_COLORS[t]) }}>
                {types.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="allDay" checked={allDay} onChange={e => setAllDay(e.target.checked)} className="checkbox" />
            <label htmlFor="allDay" className="text-sm text-text">All day event</label>
          </div>
          {!allDay && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text mb-1">Start Time</label>
                <input className="input" type="time" value={startTime} onChange={e => setStartTime(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-1">End Time</label>
                <input className="input" type="time" value={endTime} onChange={e => setEndTime(e.target.value)} />
              </div>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-text mb-1">Color</label>
            <input className="input" type="color" value={color} onChange={e => setColor(e.target.value)} />
          </div>
          <div className="flex gap-3 pt-2 border-t">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={saving}>
              {initial ? 'Save Changes' : 'Add Event'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

function MonthView({
  events,
  currentDate,
  onDateChange,
  onEventClick,
  selectedDate,
  showTypes
}: {
  events: UnifiedEvent[]
  currentDate: Date
  onDateChange: (date: Date) => void
  onEventClick: (event: UnifiedEvent) => void
  selectedDate: Date | null
  showTypes: Record<CalendarEventType, boolean>
}) {
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const today = new Date()
  const todayStr = today.toISOString().split('T')[0]

  const weeks = Math.ceil((firstDay + daysInMonth) / 7)
  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })

  const getEventsForDay = (day: number) => {
    const dateStr = new Date(year, month, day).toISOString().split('T')[0]
    return events.filter(e => e.date === dateStr && showTypes[e.type])
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => onDateChange(new Date(year, month - 1))}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h3 className="text-lg font-semibold text-text">{monthName}</h3>
        <Button variant="ghost" size="sm" onClick={() => onDateChange(new Date(year, month + 1))}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className="text-center text-xs font-medium text-muted py-2">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {Array.from({ length: weeks }).map((_, weekIndex) =>
          Array.from({ length: 7 }).map((_, dayIndex) => {
            const dayNumber = weekIndex * 7 + dayIndex - firstDay + 1
            if (dayNumber < 1 || dayNumber > daysInMonth) {
              return <div key={`${weekIndex}-${dayIndex}`} className="aspect-square bg-background/50" />
            }
            const dateStr = new Date(year, month, dayNumber).toISOString().split('T')[0]
            const dayEvents = getEventsForDay(dayNumber)
            const isToday = dateStr === todayStr
            const isSelected = selectedDate && dateStr === selectedDate.toISOString().split('T')[0]

            return (
              <button
                key={`${weekIndex}-${dayIndex}`}
                onClick={() => onDateChange(new Date(year, month, dayNumber))}
                className={cn(
                  'relative aspect-square p-1 rounded-lg transition-colors text-left',
                  isToday && 'bg-primary-light ring-2 ring-primary',
                  isSelected && 'ring-2 ring-blue-500',
                  'hover:bg-border-light/50'
                )}
                style={{ minHeight: '100px' }}
              >
                <span className={cn('text-sm font-medium', isToday && 'text-primary', isSelected && 'text-blue-600')}>
                  {dayNumber}
                </span>
                <div className="mt-1 space-y-0.5 max-h-[80px] overflow-y-auto">
                  {dayEvents.slice(0, 4).map(event => (
                    <div
                      key={event.id}
                      onClick={e => { e.stopPropagation(); onEventClick(event) }}
                      className="text-xs px-1.5 py-0.5 rounded truncate cursor-pointer"
                      style={{ backgroundColor: event.color + '20', borderLeft: `2px solid ${event.color}` }}
                    >
                      <span style={{ color: event.color }}>{event.title}</span>
                    </div>
                  ))}
                  {dayEvents.length > 4 && (
                    <div className="text-xs text-muted text-center">+{dayEvents.length - 4} more</div>
                  )}
                </div>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

function WeekView({
  events,
  currentDate,
  onDateChange,
  onEventClick,
  showTypes
}: {
  events: UnifiedEvent[]
  currentDate: Date
  onDateChange: (date: Date) => void
  onEventClick: (event: UnifiedEvent) => void
  showTypes: Record<CalendarEventType, boolean>
}) {
  const weekStart = new Date(currentDate)
  weekStart.setDate(currentDate.getDate() - currentDate.getDay())
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 6)

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(weekStart.getDate() + i)
    return d
  })

  const hours = Array.from({ length: 24 }, (_, i) => i)

  const getEventsForDay = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0]
    return events.filter(e => e.date === dateStr && showTypes[e.type])
  }

  const formatHour = (hour: number) => {
    if (hour === 0) return '12 AM'
    if (hour < 12) return `${hour} AM`
    if (hour === 12) return '12 PM'
    return `${hour - 12} PM`
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => onDateChange(new Date(weekStart.getTime() - 7 * 24 * 60 * 60 * 1000))}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h3 className="text-lg font-semibold text-text">
          {weekStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - {weekEnd.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
        </h3>
        <Button variant="ghost" size="sm" onClick={() => onDateChange(new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000))}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] border-collapse">
          <thead>
            <tr className="border-b border-border-light">
              <th className="w-20 text-left text-xs text-muted py-2 px-1">Time</th>
              {days.map((day, i) => (
                <th key={i} className="text-center text-xs font-medium text-muted py-2 px-1 border-l border-border-light">
                  <div className={cn('font-medium', day.toDateString() === new Date().toDateString() && 'text-primary')}>
                    {day.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hours.map(hour => (
              <tr key={hour} className="border-b border-border-light/50">
                <td className="w-20 text-right text-xs text-muted py-1 px-1 sticky left-0 bg-background z-10">
                  {formatHour(hour)}
                </td>
                {days.map((day, dayIndex) => (
                  <td key={dayIndex} className="relative h-16 border-l border-border-light p-1">
                    {getEventsForDay(day).filter(e => {
                      if (!e.startTime) return hour >= 8 && hour < 22
                      const startHour = parseInt(e.startTime.split(':')[0])
                      const endHour = e.endTime ? parseInt(e.endTime.split(':')[0]) : startHour + 1
                      return hour >= startHour && hour < endHour
                    }).map(event => (
                      <div
                        key={event.id}
                        onClick={e => { e.stopPropagation(); onEventClick(event) }}
                        className="absolute inset-x-1 rounded text-xs px-1 py-0.5 cursor-pointer truncate"
                        style={{
                          backgroundColor: event.color + '30',
                          borderLeft: `2px solid ${event.color}`,
                          top: `${((parseInt(event.startTime?.split(':')[0] || '8') - hour) * 60 + parseInt(event.startTime?.split(':')[1] || '0')) / 60 * 100}%`,
                          height: `${((parseInt(event.endTime?.split(':')[0] || '9') - parseInt(event.startTime?.split(':')[0] || '8')) * 60 + (parseInt(event.endTime?.split(':')[1] || '0') - parseInt(event.startTime?.split(':')[1] || '0'))) / 60 * 100}%`
                        }}
                      >
                        {event.title}
                      </div>
                    ))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function DayView({
  events,
  currentDate,
  onDateChange,
  onEventClick,
  showTypes
}: {
  events: UnifiedEvent[]
  currentDate: Date
  onDateChange: (date: Date) => void
  onEventClick: (event: UnifiedEvent) => void
  showTypes: Record<CalendarEventType, boolean>
}) {
  const dayEvents = events.filter(e => e.date === currentDate.toISOString().split('T')[0] && showTypes[e.type])
  const allDayEvents = dayEvents.filter(e => e.allDay)
  const timedEvents = dayEvents.filter(e => !e.allDay).sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => onDateChange(new Date(currentDate.getTime() - 24 * 60 * 60 * 1000))}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h3 className="text-lg font-semibold text-text">
          {currentDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          {currentDate.toDateString() === new Date().toDateString() && <Badge variant="secondary" className="ml-2">Today</Badge>}
        </h3>
        <Button variant="ghost" size="sm" onClick={() => onDateChange(new Date(currentDate.getTime() + 24 * 60 * 60 * 1000))}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {allDayEvents.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted">All Day</h4>
          {allDayEvents.map(event => (
            <div
              key={event.id}
              onClick={() => onEventClick(event)}
              className="p-3 rounded-xl border border-border-light cursor-pointer hover:bg-border-light/50"
              style={{ borderLeft: `3px solid ${event.color}` }}
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: event.color }} />
                <span className="font-medium text-text">{event.title}</span>
                <Badge variant="outline" className="text-xs" style={{ backgroundColor: event.color + '20', color: event.color }}>
                  {TYPE_LABELS[event.type]}
                </Badge>
              </div>
              {event.description && <p className="text-xs text-muted mt-1">{event.description}</p>}
            </div>
          ))}
        </div>
      )}

      <div className="space-y-1 max-h-[600px] overflow-y-auto">
        {Array.from({ length: 24 }).map((_, hour) => {
          const eventsInHour = timedEvents.filter(e => {
            if (!e.startTime) return false
            const startHour = parseInt(e.startTime.split(':')[0])
            const endHour = e.endTime ? parseInt(e.endTime.split(':')[0]) : startHour + 1
            return hour >= startHour && hour < endHour
          })
          return (
            <div key={hour} className="flex items-start gap-3 min-h-[60px] border-b border-border-light/50">
              <span className="w-16 text-right text-xs text-muted pt-2 shrink-0">
                {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
              </span>
              <div className="flex-1 relative">
                {eventsInHour.map(event => (
                  <div
                    key={event.id}
                    onClick={() => onEventClick(event)}
                    className="absolute inset-x-0 rounded-lg p-2 cursor-pointer"
                    style={{
                      backgroundColor: event.color + '20',
                      borderLeft: `3px solid ${event.color}`,
                      top: `${parseInt(event.startTime?.split(':')[1] || '0')}%`,
                      height: `${(parseInt(event.endTime?.split(':')[0] || String(hour + 1)) - hour) * 100 - parseInt(event.startTime?.split(':')[1] || '0')}%`
                    }}
                  >
                    <div className="font-medium text-text truncate">{event.title}</div>
                    <div className="text-xs text-muted flex items-center gap-1">
                      <span>{event.startTime} - {event.endTime || ''}</span>
                      <Badge variant="outline" className="text-xs" style={{ backgroundColor: event.color + '20', color: event.color }}>
                        {TYPE_LABELS[event.type]}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function EventListView({
  events,
  onEventClick,
  selectedEvent,
  showTypes
}: {
  events: UnifiedEvent[]
  onEventClick: (event: UnifiedEvent) => void
  selectedEvent: UnifiedEvent | null
  showTypes: Record<CalendarEventType, boolean>
}) {
  const filteredEvents = events.filter(e => showTypes[e.type])
  const grouped = filteredEvents.reduce((acc, event) => {
    const date = event.date || 'Unknown'
    if (!acc[date]) acc[date] = []
    acc[date].push(event)
    return acc
  }, {} as Record<string, UnifiedEvent[]>)

  const sortedDates = Object.keys(grouped).sort((a, b) => new Date(b).getTime() - new Date(a).getTime())

  return (
    <div className="space-y-4">
      {sortedDates.length === 0 ? (
        <EmptyState
          icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><CalendarIcon className="h-8 w-8 text-muted" /></div>}
          title="No events"
          description="Add events or adjust filters to see them here."
        />
      ) : (
        <div className="space-y-4">
          {sortedDates.map(date => (
            <div key={date} className="border border-border-light rounded-xl overflow-hidden">
              <div className="px-4 py-2 bg-border-light font-medium text-text flex items-center justify-between">
                <span>{new Date(date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                <span className="text-sm text-muted">{grouped[date].length} event{grouped[date].length !== 1 ? 's' : ''}</span>
              </div>
              <div className="divide-y divide-border-light">
{grouped[date].map(event => {
                    const EventIcon = TYPE_ICONS[event.type]
                    return (
                      <button
                        key={event.id}
                        onClick={() => onEventClick(event)}
                        className={cn('w-full p-4 flex items-center gap-3 text-left hover:bg-border-light/50 transition-colors', selectedEvent?.id === event.id && 'bg-primary-light/30 border-l-4 border-primary')}
                        style={{ borderLeftColor: selectedEvent?.id === event.id ? '#3B82F6' : event.color }}
                      >
                        <div className={cn('p-2 rounded-lg flex-shrink-0', selectedEvent?.id === event.id ? 'bg-primary-light' : event.color + '20')}>
                          <EventIcon className={cn('h-4 w-4', selectedEvent?.id === event.id ? 'text-primary' : event.color)} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={cn('font-medium text-text truncate', selectedEvent?.id === event.id && 'text-primary')}>{event.title}</p>
                          <p className="text-xs text-muted flex items-center gap-2">
                            {event.startTime && !event.allDay && <span>{event.startTime}{event.endTime && ` - ${event.endTime}`}</span>}
                            {event.allDay && <span className="text-orange-500">All day</span>}
                            <Badge variant="outline" className="text-xs" style={{ backgroundColor: event.color + '20', color: event.color }}>
                              {TYPE_LABELS[event.type]}
                            </Badge>
                          </p>
                          {event.description && <p className="text-xs text-muted mt-1 line-clamp-1">{event.description}</p>}
                        </div>
                        {selectedEvent?.id === event.id && <CheckSquare className="h-5 w-5 text-primary" />}
                      </button>
                    )
                  })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function CalendarPage() {
  const { items: calendarEvents, isLoading: calLoading, create, update, remove, fetchAll: fetchCal } = useApiResource<CalendarEvent>('/calendar')
  const { items: exams } = useApiResource<{ id: string; title: string; date?: string; subject?: string }>('/exams')
  const { items: assignments } = useApiResource<{ id: string; title: string; dueDate?: string; subject?: string; priority?: string; completed?: boolean }>('/assignments')
  const { items: attendance } = useApiResource<{ id: string; subject: string; date?: string; status?: string }>('/attendance')
  const { items: study } = useApiResource<{ id: string; title: string; date?: string; subject?: string; durationMinutes?: number; completed?: boolean }>('/study-planner')
  const { items: todos } = useApiResource<{ id: string; title: string; dueDate?: string; priority?: string; completed?: boolean }>('/todo')
  const { items: habits } = useApiResource<{ id: string; title: string; category?: string }>('/habits')

  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<CalendarEvent | null>(null)
  const [selectedEvent, setSelectedEvent] = React.useState<UnifiedEvent | null>(null)
  const [currentDate, setCurrentDate] = React.useState(new Date())
  const [viewMode, setViewMode] = React.useState<'month' | 'week' | 'day' | 'list'>('month')
  const [showTypes, setShowTypes] = React.useState<Record<CalendarEventType, boolean>>({
    exam: true, assignment: true, attendance: true, study: true, todo: true, habit: true, class: true, personal: true, holiday: true
  })

  const handleCreate = async (data: Partial<CalendarEvent>) => {
    const result = await create(data)
    if (result) toast.success('Event added!')
  }

  const handleUpdate = async (data: Partial<CalendarEvent>) => {
    if (!editItem) return
    const result = await update(editItem.id, data)
    if (result) toast.success('Event updated!')
    setEditItem(null)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this event?')) return
    const ok = await remove(id)
    if (ok) toast.success('Event deleted!')
  }

  // Build unified events from all sources
  const unifiedEvents: UnifiedEvent[] = React.useMemo(() => {
    const events: UnifiedEvent[] = []

    // Calendar events
    calendarEvents.forEach(e => {
      events.push({
        id: e.id,
        title: e.title,
        description: e.description,
        date: e.date || new Date().toISOString().split('T')[0],
        startTime: e.startTime,
        endTime: e.endTime,
        type: (e.type as CalendarEventType) || 'personal',
        color: e.color || TYPE_COLORS[(e.type as CalendarEventType) || 'personal'],
        sourceId: e.id,
        sourceType: 'calendar',
        completed: e.completed,
        allDay: e.allDay,
      })
    })

    // Exams
    exams.forEach(e => {
      if (e.date) {
        events.push({
          id: `exam-${e.id}`,
          title: e.title,
          description: e.subject,
          date: e.date.split('T')[0],
          type: 'exam',
          color: TYPE_COLORS.exam,
          sourceId: e.id,
          sourceType: 'exam',
        })
      }
    })

    // Assignments
    assignments.forEach(a => {
      if (a.dueDate && !a.completed) {
        events.push({
          id: `assign-${a.id}`,
          title: a.title,
          description: a.subject,
          date: a.dueDate.split('T')[0],
          type: 'assignment',
          color: TYPE_COLORS.assignment,
          sourceId: a.id,
          sourceType: 'assignment',
        })
      }
    })

    // Attendance
    attendance.forEach(a => {
      if (a.date) {
        events.push({
          id: `att-${a.id}`,
          title: `${a.subject} (${a.status || 'present'})`,
          description: a.subject,
          date: a.date.split('T')[0],
          type: 'attendance',
          color: a.status === 'present' ? '#22c55e' : a.status === 'absent' ? '#ef4444' : '#6b7280',
          sourceId: a.id,
          sourceType: 'attendance',
        })
      }
    })

    // Study sessions
    study.forEach(s => {
      if (s.date && s.completed) {
        events.push({
          id: `study-${s.id}`,
          title: s.title || s.subject || 'Study Session',
          description: s.subject,
          date: s.date.split('T')[0],
          type: 'study',
          color: TYPE_COLORS.study,
          sourceId: s.id,
          sourceType: 'study',
        })
      }
    })

    // Todos
    todos.forEach(t => {
      if (t.dueDate && !t.completed) {
        events.push({
          id: `todo-${t.id}`,
          title: t.title,
          description: `Priority: ${t.priority || 'medium'}`,
          date: t.dueDate.split('T')[0],
          type: 'todo',
          color: TYPE_COLORS.todo,
          sourceId: t.id,
          sourceType: 'todo',
        })
      }
    })

    // Habits (show for today and next 7 days)
    const today = new Date()
    habits.forEach(h => {
      for (let i = 0; i < 7; i++) {
        const d = new Date(today)
        d.setDate(today.getDate() + i)
        events.push({
          id: `habit-${h.id}-${i}`,
          title: h.title,
          description: h.category,
          date: d.toISOString().split('T')[0],
          type: 'habit',
          color: TYPE_COLORS.habit,
          sourceId: h.id,
          sourceType: 'habit',
        })
      }
    })

    return events
  }, [calendarEvents, exams, assignments, attendance, study, todos, habits])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 min-w-0"
    >
      <AnimatePresence>
        {(showModal || editItem) && (
          <EventModal
            onClose={() => { setShowModal(false); setEditItem(null) }}
            onSave={editItem ? handleUpdate : handleCreate}
            initial={editItem ?? undefined}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Calendar</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Unified view of exams, assignments, attendance, study, tasks, and habits.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => { fetchCal(); toast.success('Refreshed!') }}>
            <RotateCw className="h-4 w-4 mr-1" /> Refresh
          </Button>
          <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
            <Plus className="h-5 w-5" aria-hidden="true" />
            Add Event
          </Button>
        </div>
      </div>

      {/* View Mode & Filters */}
      <Card variant="hover" padding="md">
        <CardContent className="pt-0">
          <div className="flex flex-col sm:flex-row gap-4 mb-4 flex-wrap">
            <div className="flex gap-1 bg-border-light p-1 rounded-xl">
              {(['month', 'week', 'day', 'list'] as const).map(mode => (
                <Button
                  key={mode}
                  variant={viewMode === mode ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode(mode)}
                  className="gap-1"
                >
                  {mode === 'month' && <Grid className="h-4 w-4" />}
                  {mode === 'week' && <Grid className="h-4 w-4" />}
                  {mode === 'day' && <Sun className="h-4 w-4" />}
                  {mode === 'list' && <List className="h-4 w-4" />}
                  <span className="hidden sm:inline">{mode.charAt(0).toUpperCase() + mode.slice(1)}</span>
                </Button>
              ))}
            </div>
            <Button variant="ghost" size="sm" onClick={() => setCurrentDate(new Date())}>
              <CalendarDays className="h-4 w-4 mr-1" /> Today
            </Button>
            <div className="flex items-center gap-2 flex-1">
              <Select
                value={viewMode}
                onChange={e => setViewMode(e.target.value as any)}
                options={[{ value: 'month', label: 'Month' }, { value: 'week', label: 'Week' }, { value: 'day', label: 'Day' }, { value: 'list', label: 'List' }]}
                placeholder="View"
                className="w-full sm:w-32"
              />
              <div className="flex gap-1 flex-wrap">
                {(['exam', 'assignment', 'attendance', 'study', 'todo', 'habit', 'class', 'personal', 'holiday'] as CalendarEventType[]).map(type => (
                  <label key={type} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showTypes[type]}
                      onChange={e => setShowTypes(prev => ({ ...prev, [type]: e.target.checked }))}
                      className="checkbox"
                    />
                    <span className="text-xs text-muted hidden sm:inline" style={{ color: TYPE_COLORS[type] }}>
                      {TYPE_LABELS[type]}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calendar View */}
      <Card variant="hover" padding="lg">
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
          <CardTitle>Calendar</CardTitle>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowModal(true)}>
              <Plus className="h-4 w-4 mr-1" /> Add Event
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {(calLoading || unifiedEvents.length === 0) && !editItem && (
            <div className="flex items-center justify-center py-12">
              {calLoading ? <Loader2 className="h-8 w-8 animate-spin text-primary" /> : (
                <EmptyState
                  icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><CalendarIcon className="h-8 w-8 text-muted" /></div>}
                  title="No events"
                  description="Add events or enable sources to populate your calendar."
                  action={{ label: 'Add Event', onClick: () => setShowModal(true), variant: 'primary' }}
                />
              )}
            </div>
          )}
          {!calLoading && unifiedEvents.length > 0 && (
            <>
              {viewMode === 'month' && (
                <MonthView
                  events={unifiedEvents}
                  currentDate={currentDate}
                  onDateChange={setCurrentDate}
                  onEventClick={setSelectedEvent}
                  selectedDate={selectedEvent?.date ? new Date(selectedEvent.date) : null}
                  showTypes={showTypes}
                />
              )}
              {viewMode === 'week' && (
                <WeekView
                  events={unifiedEvents}
                  currentDate={currentDate}
                  onDateChange={setCurrentDate}
                  onEventClick={setSelectedEvent}
                  showTypes={showTypes}
                />
              )}
              {viewMode === 'day' && (
                <DayView
                  events={unifiedEvents}
                  currentDate={currentDate}
                  onDateChange={setCurrentDate}
                  onEventClick={setSelectedEvent}
                  showTypes={showTypes}
                />
              )}
              {viewMode === 'list' && (
                <EventListView
                  events={unifiedEvents}
                  onEventClick={setSelectedEvent}
                  selectedEvent={selectedEvent}
                  showTypes={showTypes}
                />
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Selected Event Details */}
      {selectedEvent && (
        <Card variant="hover" padding="lg">
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Event Details</CardTitle>
            <button onClick={() => setSelectedEvent(null)} className="p-2 rounded-xl hover:bg-border-light transition-colors">
              <X className="h-4 w-4 text-muted" />
            </button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl" style={{ backgroundColor: selectedEvent.color + '20' }}>
                {(() => {
                  const Icon = TYPE_ICONS[selectedEvent.type]
                  return Icon ? (
                    <span style={{ color: selectedEvent.color }}>
                      <Icon className="h-6 w-6" />
                    </span>
                  ) : null
                })()}
              </div>
              <div>
                <h3 className="text-lg font-bold text-text">{selectedEvent.title}</h3>
                <Badge variant="outline" className="mt-1" style={{ backgroundColor: selectedEvent.color + '20', color: selectedEvent.color }}>
                  {TYPE_LABELS[selectedEvent.type]}
                </Badge>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              {selectedEvent.description && <p className="text-muted">{selectedEvent.description}</p>}
              <p className="text-muted flex items-center gap-2">
                <CalendarIcon className="h-4 w-4" />
                {new Date(selectedEvent.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
              {selectedEvent.startTime && !selectedEvent.allDay && (
                <p className="text-muted flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {selectedEvent.startTime} - {selectedEvent.endTime || '—'}
                </p>
              )}
              {selectedEvent.allDay && (
                <p className="text-muted flex items-center gap-2 text-orange-500">
                  <Sun className="h-4 w-4" /> All day event
                </p>
              )}
              <p className="text-muted flex items-center gap-2">
                <RotateCw className="h-4 w-4" />
                Source: {selectedEvent.sourceType}
              </p>
            </div>
            <div className="flex gap-2 pt-2 border-t border-border-light">
              <Button variant="outline" size="sm" onClick={() => {
                  const { id, ...rest } = selectedEvent
                  setEditItem({ id: selectedEvent.sourceId, ...rest } as CalendarEvent)
                }}>
                <Pencil className="h-4 w-4 mr-1" /> Edit
              </Button>
              <Button variant="outline" size="sm" onClick={() => { if (confirm('Delete?')) handleDelete(selectedEvent.id); setSelectedEvent(null) }}>
                <Trash2 className="h-4 w-4 mr-1" /> Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Legend */}
      <Card variant="hover" padding="md">
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-3 text-sm">
            {(['exam', 'assignment', 'attendance', 'study', 'todo', 'habit', 'class', 'personal', 'holiday'] as CalendarEventType[]).map(type => (
              <span key={type} className="flex items-center gap-1" style={{ color: TYPE_COLORS[type] }}>
                <span className="w-3 h-3 rounded" style={{ backgroundColor: TYPE_COLORS[type] }} />
                {TYPE_LABELS[type]}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}