import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button, Badge, Select } from '@/components/ui'
import { 
  Target, Flame, Droplets, BookOpen, Code, Brain, Moon, Utensils, Dumbbell, 
  Plus, Trash2, Pencil, X, Loader2, CheckCircle, Calendar, BarChart3, 
  TrendingUp, Grid, ChevronLeft, ChevronRight, Settings, Copy
} from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'
import { cn } from '@/utils/cn'
import { eventEmitter, DASHBOARD_EVENTS } from '@/utils/eventEmitter'

const HABIT_CATEGORIES = [
  { id: 'gym', label: 'Gym', icon: Dumbbell, color: 'bg-red-500', bg: 'bg-red-100' },
  { id: 'water', label: 'Water Intake', icon: Droplets, color: 'bg-blue-500', bg: 'bg-blue-100' },
  { id: 'sleep', label: 'Sleep', icon: Moon, color: 'bg-purple-500', bg: 'bg-purple-100' },
  { id: 'reading', label: 'Reading', icon: BookOpen, color: 'bg-green-500', bg: 'bg-green-100' },
  { id: 'coding', label: 'Coding', icon: Code, color: 'bg-orange-500', bg: 'bg-orange-100' },
  { id: 'meditation', label: 'Meditation', icon: Brain, color: 'bg-pink-500', bg: 'bg-pink-100' },
  { id: 'food', label: 'Food Tracker', icon: Utensils, color: 'bg-amber-500', bg: 'bg-amber-100' },
  { id: 'custom', label: 'Custom', icon: Target, color: 'bg-gray-500', bg: 'bg-gray-100' },
]

interface Habit {
  id: string
  title: string
  description?: string
  frequency?: string
  streak?: number
  category?: string
  completedDates?: string[]
  createdAt?: string
  updatedAt?: string
  [key: string]: unknown
}

interface HabitCompletion {
  habitId: string
  date: string
  completed: boolean
}

function HabitModal({ 
  onClose, 
  onSave, 
  initial 
}: { 
  onClose: () => void; 
  onSave: (data: Partial<Habit>) => Promise<void>; 
  initial?: Habit 
}) {
  const [title, setTitle] = React.useState(initial?.title ?? '')
  const [description, setDescription] = React.useState(initial?.description ?? '')
  const [category, setCategory] = React.useState(initial?.category ?? 'custom')
  const [frequency, setFrequency] = React.useState(initial?.frequency ?? 'daily')
  const [saving, setSaving] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    await onSave({ 
      title: title.trim(), 
      description: description.trim(), 
      category, 
      frequency 
    })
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
        className="w-full max-w-md bg-background rounded-2xl border-2 border-border-light shadow-xl p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Habit' : 'Create New Habit'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Habit Name</label>
            <input 
              className="input" 
              placeholder="e.g., Morning Run" 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              autoFocus 
              required 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Description (optional)</label>
            <textarea 
              className="input min-h-[80px] resize-y" 
              placeholder="Add details..." 
              value={description} 
              onChange={e => setDescription(e.target.value)} 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Category</label>
            <Select
              value={category}
              onChange={e => setCategory(e.target.value)}
              options={HABIT_CATEGORIES.map(cat => ({ value: cat.id, label: cat.label }))}
              placeholder="Select category"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Frequency</label>
            <Select
              value={frequency}
              onChange={e => setFrequency(e.target.value)}
              options={[
                { value: 'daily', label: 'Daily' },
                { value: 'weekly', label: 'Weekly' },
                { value: 'custom', label: 'Custom Days' },
              ]}
              placeholder="Select frequency"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={saving}>
              {initial ? 'Save Changes' : 'Create Habit'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

function Heatmap({ habits }: { habits: Habit[] }) {
  const [currentDate, setCurrentDate] = React.useState(new Date())
  
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    return { firstDay, daysInMonth, year, month }
  }

  const { firstDay, daysInMonth, year, month } = getDaysInMonth(currentDate)
  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })

  const getCompletionForDay = (day: number) => {
    const dateStr = new Date(year, month, day).toISOString().split('T')[0]
    let completed = 0
    let total = 0
    
    habits.forEach(habit => {
      const completedDates = (habit.completedDates as string[]) || []
      if (completedDates.includes(dateStr)) {
        completed++
      }
      total++
    })
    
    if (total === 0) return { level: 0, tooltip: 'No habits' }
    const percentage = (completed / total) * 100
    if (percentage === 100) return { level: 4, tooltip: `${completed}/${total} habits` }
    if (percentage >= 75) return { level: 3, tooltip: `${completed}/${total} habits` }
    if (percentage >= 50) return { level: 2, tooltip: `${completed}/${total} habits` }
    if (percentage > 0) return { level: 1, tooltip: `${completed}/${total} habits` }
    return { level: 0, tooltip: 'No completions' }
  }

  const levels = [
    'bg-gray-100 dark:bg-gray-800',
    'bg-green-200 dark:bg-green-900/30',
    'bg-green-300 dark:bg-green-900/50',
    'bg-green-400 dark:bg-green-800',
    'bg-green-500 dark:bg-green-700',
  ]

  const weeks = Math.ceil((firstDay + daysInMonth) / 7)
  const days = []
  
  for (let i = 0; i < firstDay; i++) {
    days.push(null)
  }
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(d)
  }

  return (
    <Card variant="hover" padding="lg">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Activity Heatmap</CardTitle>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="font-medium text-text">{monthName}</span>
          <Button variant="ghost" size="sm" onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
            <div key={d} className="text-muted font-medium py-1">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: weeks }).map((_, weekIndex) => (
            Array.from({ length: 7 }).map((_, dayIndex) => {
              const dayNumber = weekIndex * 7 + dayIndex - firstDay + 1
              if (dayNumber < 1 || dayNumber > daysInMonth) {
                return <div key={`${weekIndex}-${dayIndex}`} className="aspect-square" />
              }
              const { level, tooltip } = getCompletionForDay(dayNumber)
              const isToday = dayNumber === new Date().getDate() && 
                month === new Date().getMonth() && 
                year === new Date().getFullYear()
              return (
                <div 
                  key={`${weekIndex}-${dayIndex}`}
                  className={cn(
                    'aspect-square rounded-md transition-colors relative cursor-help',
                    levels[level],
                    isToday && 'ring-2 ring-primary'
                  )}
                  title={tooltip}
                >
                  <span className="text-xs font-medium text-text absolute bottom-1 left-1/2 -translate-x-1/2">
                    {dayNumber}
                  </span>
                </div>
              )
            })
          ))}
        </div>
        <div className="flex items-center justify-center gap-4 mt-4 text-xs text-muted">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-gray-100 dark:bg-gray-800" />
            <span>None</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-green-200 dark:bg-green-900/30" />
            <span>Low</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-green-400 dark:bg-green-800" />
            <span>Medium</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-green-500 dark:bg-green-700" />
            <span>High</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function HabitCard({ 
  habit, 
  onEdit, 
  onDelete, 
  onToggle,
  todayStr
}: { 
  habit: Habit
  onEdit: () => void
  onDelete: () => void
  onToggle: () => void
  todayStr: string
}) {
  const category = HABIT_CATEGORIES.find(c => c.id === habit.category) || HABIT_CATEGORIES[7]
  const completedDates = (habit.completedDates as string[]) || []
  const isCompletedToday = completedDates.includes(todayStr)
  const streak = habit.streak || 0
  const totalCompletions = completedDates.length

  return (
    <div className="group p-4 rounded-xl border-2 border-border-light hover:border-primary/20 transition-colors bg-background">
      <div className="flex items-start gap-3">
        <div className={cn('p-3 rounded-xl flex-shrink-0', category.bg)}>
          <category.icon className={`h-6 w-6 ${category.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-text truncate">{habit.title}</h3>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={onEdit} className="p-1.5 rounded-lg hover:bg-border-light transition-colors" aria-label="Edit">
                <Pencil className="h-3.5 w-3.5 text-muted" />
              </button>
              <button onClick={onDelete} className="p-1.5 rounded-lg hover:bg-red-50 transition-colors" aria-label="Delete">
                <Trash2 className="h-3.5 w-3.5 text-red-500" />
              </button>
            </div>
          </div>
          {habit.description && <p className="text-sm text-muted mt-1 line-clamp-2">{habit.description}</p>}
          <div className="flex flex-wrap items-center gap-3 mt-3">
            <Badge variant="outline" className={cn('gap-1', category.bg)}>
              <category.icon className={`h-3 w-3 ${category.color}`} />
              {category.label}
            </Badge>
            <Badge variant="secondary">
              <Flame className="h-3 w-3 text-orange-500" />
              {streak} day streak
            </Badge>
            <Badge variant="outline">
              <CheckCircle className="h-3 w-3 text-green-500" />
              {totalCompletions} total
            </Badge>
          </div>
        </div>
        <div className="flex-shrink-0">
          <button 
            onClick={onToggle}
            className={cn(
              'w-12 h-12 rounded-xl border-2 transition-all duration-200 flex items-center justify-center',
              isCompletedToday 
                ? 'bg-green-500 border-green-500 text-white' 
                : 'border-border-light text-muted hover:border-primary hover:text-primary'
            )}
            aria-label={isCompletedToday ? 'Mark incomplete' : 'Mark complete'}
          >
            {isCompletedToday ? (
              <CheckCircle className="h-6 w-6" />
            ) : (
              <CheckCircle className="h-6 w-6 opacity-0" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

function StatsCards({ habits }: { habits: Habit[] }) {
  const todayStr = new Date().toISOString().split('T')[0]
  const totalHabits = habits.length
  const completedToday = habits.filter(h => ((h.completedDates as string[]) || []).includes(todayStr)).length
  const totalStreak = habits.reduce((acc, h) => acc + (h.streak || 0), 0)
  const avgStreak = totalHabits > 0 ? Math.round(totalStreak / totalHabits) : 0
  const completionRate = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0

  const stats = [
    { label: 'Total Habits', value: String(totalHabits), icon: Target, color: 'text-primary', bg: 'bg-primary-light' },
    { label: 'Completed Today', value: `${completedToday}/${totalHabits}`, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Today\'s Rate', value: `${completionRate}%`, icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Avg Streak', value: `${avgStreak} days`, icon: Flame, color: 'text-orange-600', bg: 'bg-orange-100' },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
          <Card variant="hover" padding="md">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted truncate">{stat.label}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-text mt-1">{stat.value}</p>
                </div>
                <div className={`p-2 sm:p-3 rounded-xl ${stat.bg} flex-shrink-0`}>
                  <stat.icon className={`h-5 w-5 sm:h-6 sm:w-6 ${stat.color}`} aria-hidden="true" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  )
}

function CategoryBreakdown({ habits }: { habits: Habit[] }) {
  const todayStr = new Date().toISOString().split('T')[0]
  
  const categoryStats = HABIT_CATEGORIES.map(cat => {
    const catHabits = habits.filter(h => h.category === cat.id)
    const completed = catHabits.filter(h => ((h.completedDates as string[]) || []).includes(todayStr)).length
    const total = catHabits.length
    return { ...cat, completed, total, rate: total > 0 ? Math.round((completed / total) * 100) : 0 }
  }).filter(c => c.total > 0)

  if (categoryStats.length === 0) return null

  return (
    <Card variant="hover" padding="lg">
      <CardHeader>
        <CardTitle>Category Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {categoryStats.map(cat => (
          <div key={cat.id} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <cat.icon className={cn('h-4 w-4', cat.color)} />
                <span className="font-medium text-text">{cat.label}</span>
              </div>
              <span className="text-muted">{cat.completed}/{cat.total} ({cat.rate}%)</span>
            </div>
            <div className="h-2 bg-border-light rounded-full overflow-hidden">
              <div 
                className={cn('h-full rounded-full transition-all duration-500', cat.color)}
                style={{ width: `${cat.rate}%` }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export function HabitsPage() {
  const { items, isLoading, error, create, update, remove } = useApiResource<Habit>('/habits')
  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<Habit | null>(null)
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid')
  
  const todayStr = new Date().toISOString().split('T')[0]

  const handleCreate = async (data: Partial<Habit>) => {
    const result = await create(data)
    if (result) toast.success('Habit created!')
  }

  const handleUpdate = async (data: Partial<Habit>) => {
    if (!editItem) return
    const result = await update(editItem.id, data)
    if (result) toast.success('Habit updated!')
    setEditItem(null)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this habit? This cannot be undone.')) return
    const ok = await remove(id)
    if (ok) toast.success('Habit deleted!')
  }

  const handleToggle = async (habit: Habit) => {
    const completedDates = (habit.completedDates as string[]) || []
    const isCompleted = completedDates.includes(todayStr)
    const newCompletedDates = isCompleted 
      ? completedDates.filter(d => d !== todayStr)
      : [...completedDates, todayStr]
    
    const currentStreak = habit.streak || 0
    let newStreak = currentStreak
    
    if (!isCompleted) {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const yesterdayStr = yesterday.toISOString().split('T')[0]
      if (completedDates.includes(yesterdayStr)) {
        newStreak = currentStreak + 1
      } else if (currentStreak === 0) {
        newStreak = 1
      }
    } else {
      newStreak = Math.max(0, currentStreak - 1)
    }

    await update(habit.id, { 
      completedDates: newCompletedDates,
      streak: newStreak
    })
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
          <HabitModal
            onClose={() => { setShowModal(false); setEditItem(null) }}
            onSave={editItem ? handleUpdate : handleCreate}
            initial={editItem ?? undefined}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Habit Tracker</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Build routines, track progress, and maintain streaks.</p>
        </div>
        <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          New Habit
        </Button>
      </div>

      <StatsCards habits={items} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card variant="hover" padding="lg">
            <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
              <CardTitle>Your Habits</CardTitle>
              <div className="flex gap-2">
                <Button 
                  variant={viewMode === 'grid' ? 'primary' : 'outline'} 
                  size="sm" 
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button 
                  variant={viewMode === 'list' ? 'primary' : 'outline'} 
                  size="sm" 
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                >
                  <Calendar className="h-4 w-4" />
                </Button>
              </div>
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
              {!isLoading && !error && items.length === 0 && (
                <EmptyState
                  icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><Target className="h-8 w-8 text-muted" /></div>}
                  title="No habits yet"
                  description="Create your first habit to start building streaks."
                  action={{ label: 'Create Habit', onClick: () => setShowModal(true), variant: 'primary' }}
                />
              )}
              {!isLoading && items.length > 0 && (
                <div className={cn('space-y-3', viewMode === 'list' && 'space-y-2')}>
                  {items.map(habit => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      onEdit={() => setEditItem(habit)}
                      onDelete={() => handleDelete(habit.id)}
                      onToggle={() => handleToggle(habit)}
                      todayStr={todayStr}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Heatmap habits={items} />
          <CategoryBreakdown habits={items} />
        </div>
      </div>
    </motion.div>
  )
}