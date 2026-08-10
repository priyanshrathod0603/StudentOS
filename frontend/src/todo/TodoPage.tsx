import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button, Badge, Select, Input, Textarea, Checkbox } from '@/components/ui'
import {
  CheckSquare, Clock, Flag, Plus, Calendar, Trash2, Pencil, X, Loader2,
  Bell, RotateCw, BookOpen, Search, ChevronDown, ChevronUp,
  ArrowUpRight, AlertCircle
} from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'
import { cn } from '@/utils/cn'
import { eventEmitter, DASHBOARD_EVENTS } from '@/utils/eventEmitter'

type Priority = 'high' | 'medium' | 'low'
type RepeatType = 'none' | 'daily' | 'weekly' | 'monthly' | 'custom'

interface ChecklistItem {
  id: string
  text: string
  completed: boolean
}

interface TodoItem {
  id: string
  title: string
  completed?: boolean
  priority?: Priority
  dueDate?: string
  reminderDate?: string
  repeat?: RepeatType
  subject?: string
  notes?: string
  checklist?: ChecklistItem[]
  createdAt?: string
  updatedAt?: string
  [key: string]: unknown
}

function TodoModal({
  onClose,
  onSave,
  initial,
  subjects
}: {
  onClose: () => void
  onSave: (data: Partial<TodoItem>) => Promise<void>
  initial?: TodoItem
  subjects: string[]
}) {
  const [title, setTitle] = React.useState(initial?.title ?? '')
  const [priority, setPriority] = React.useState<Priority>((initial?.priority as Priority) || 'medium')
  const [dueDate, setDueDate] = React.useState(typeof initial?.dueDate === 'string' ? initial.dueDate : '')
  const [reminderDate, setReminderDate] = React.useState(typeof initial?.reminderDate === 'string' ? initial.reminderDate : '')
  const [repeat, setRepeat] = React.useState<RepeatType>((initial?.repeat as RepeatType) || 'none')
  const [subject, setSubject] = React.useState(typeof initial?.subject === 'string' ? initial.subject : '')
  const [notes, setNotes] = React.useState(typeof initial?.notes === 'string' ? initial.notes : '')
  const [checklist, setChecklist] = React.useState<ChecklistItem[]>(initial?.checklist || [])
  const [saving, setSaving] = React.useState(false)
  const [showChecklist, setShowChecklist] = React.useState(false)

  const addChecklistItem = () => {
    const newItem: ChecklistItem = { id: crypto.randomUUID(), text: '', completed: false }
    setChecklist([...checklist, newItem])
  }

  const updateChecklistItem = (id: string, text: string) => {
    setChecklist(checklist.map(item => item.id === id ? { ...item, text } : item))
  }

  const toggleChecklistItem = (id: string) => {
    setChecklist(checklist.map(item => item.id === id ? { ...item, completed: !item.completed } : item))
  }

  const removeChecklistItem = (id: string) => {
    setChecklist(checklist.filter(item => item.id !== id))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    await onSave({
      title: title.trim(),
      priority,
      dueDate: dueDate || undefined,
      reminderDate: reminderDate || undefined,
      repeat,
      subject: subject || undefined,
      notes: notes || undefined,
      checklist: checklist.filter(c => c.text.trim()).length > 0 ? checklist : undefined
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
        className="w-full max-w-2xl bg-background rounded-2xl border-2 border-border-light shadow-xl p-6 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Task' : 'Add Task'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Task Title *</label>
            <input className="input" placeholder="Enter task title..." value={title} onChange={e => setTitle(e.target.value)} autoFocus required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Priority</label>
              <select className="input" value={priority} onChange={e => setPriority(e.target.value as Priority)}>
                <option value="high">High 🔴</option>
                <option value="medium">Medium 🟡</option>
                <option value="low">Low 🟢</option>
              </select>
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
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Due Date</label>
              <input className="input" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Reminder</label>
              <input className="input" type="datetime-local" value={reminderDate} onChange={e => setReminderDate(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Repeat</label>
            <select className="input" value={repeat} onChange={e => setRepeat(e.target.value as RepeatType)}>
              <option value="none">No Repeat</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="custom">Custom...</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Notes</label>
            <Textarea className="input min-h-[80px] resize-y" placeholder="Add notes..." value={notes} onChange={e => setNotes(e.target.value)} />
          </div>

          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-text">Checklist</label>
            <button type="button" className="text-sm text-primary hover:underline flex items-center gap-1" onClick={() => setShowChecklist(!showChecklist)}>
              {showChecklist ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              {showChecklist ? 'Hide' : 'Show'} Checklist
            </button>
          </div>

          {showChecklist && (
            <div className="space-y-2 border-t pt-4">
              {checklist.map((item, index) => (
                <div key={item.id} className="flex items-center gap-2">
                  <Checkbox
                    checked={item.completed}
                    onChange={() => toggleChecklistItem(item.id)}
                  />
                  <input
                    className="input flex-1"
                    placeholder={`Checklist item ${index + 1}`}
                    value={item.text}
                    onChange={e => updateChecklistItem(item.id, e.target.value)}
                  />
                  <button type="button" onClick={() => removeChecklistItem(item.id)} className="p-2 text-muted hover:text-red-500 transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={addChecklistItem} className="w-full">
                <Plus className="h-4 w-4 mr-1" /> Add Checklist Item
              </Button>
            </div>
          )}

          <div className="flex gap-3 pt-2 border-t">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={saving}>
              {initial ? 'Save Changes' : 'Create Task'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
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

function PriorityBadge({ priority }: { priority: Priority }) {
  const config = {
    high: { className: 'bg-red-100 text-red-700', label: 'High', icon: <Flag className="h-3 w-3" /> },
    medium: { className: 'bg-yellow-100 text-yellow-700', label: 'Medium', icon: <Flag className="h-3 w-3" /> },
    low: { className: 'bg-green-100 text-green-700', label: 'Low', icon: <Flag className="h-3 w-3" /> },
  }
  const c = config[priority]
  return (
    <Badge variant="outline" className={cn('gap-1', c.className)}>
      {c.icon} {c.label}
    </Badge>
  )
}

export function TodoPage() {
  const { items, isLoading, error, create, update, remove, fetchAll } = useApiResource<TodoItem>('/todo')
  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<TodoItem | null>(null)
  const [filterStatus, setFilterStatus] = React.useState<'all' | 'pending' | 'completed'>('all')
  const [filterPriority, setFilterPriority] = React.useState<Priority | 'all'>('all')
  const [filterSubject, setFilterSubject] = React.useState<string>('all')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [sortBy, setSortBy] = React.useState<'dueDate' | 'priority' | 'created' | 'title'>('dueDate')
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('asc')
  const [viewMode, setViewMode] = React.useState<'list' | 'kanban'>('list')

  const subjects = [...new Set(items.map(i => i.subject).filter(Boolean))] as string[]

  const handleCreate = async (data: Partial<TodoItem>) => {
    const result = await create(data)
    if (result) {
      toast.success('Task added!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handleUpdate = async (data: Partial<TodoItem>) => {
    if (!editItem) return
    const result = await update(editItem.id, data)
    if (result) {
      toast.success('Task updated!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
      setEditItem(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return
    const ok = await remove(id)
    if (ok) {
      toast.success('Task deleted!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handleToggleComplete = async (item: TodoItem) => {
    const result = await update(item.id, { completed: !item.completed })
    if (result) {
      toast.success(item.completed ? 'Task marked pending' : 'Task completed!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  // Stats
  const completed = items.filter(i => i.completed)
  const pending = items.filter(i => !i.completed)
  const highPriority = items.filter(i => i.priority === 'high' && !i.completed)
  const overdue = items.filter(i => !i.completed && i.dueDate && new Date(i.dueDate) < new Date())

  // Filter items
  const filteredItems = items.filter(item => {
    if (searchQuery && !item.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !item.subject?.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !item.notes?.toLowerCase().includes(searchQuery.toLowerCase())) return false
    if (filterStatus === 'pending' && item.completed) return false
    if (filterStatus === 'completed' && !item.completed) return false
    if (filterPriority !== 'all' && item.priority !== filterPriority) return false
    if (filterSubject !== 'all' && item.subject !== filterSubject) return false
    return true
  })

  // Sort items
  const sortedItems = [...filteredItems].sort((a, b) => {
    const order = sortOrder === 'asc' ? 1 : -1
    if (sortBy === 'dueDate') {
      if (!a.dueDate && !b.dueDate) return 0
      if (!a.dueDate) return 1 * order
      if (!b.dueDate) return -1 * order
      return (new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()) * order
    }
    if (sortBy === 'priority') {
      const priorityOrder = { high: 3, medium: 2, low: 1 }
      return ((priorityOrder[b.priority || 'medium'] - priorityOrder[a.priority || 'medium'])) * order
    }
    if (sortBy === 'created') {
      return (new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()) * order
    }
    return a.title.localeCompare(b.title) * order
  })

  // Kanban columns
  const kanbanColumns = [
    { id: 'backlog', label: 'Backlog', items: sortedItems.filter(i => !i.completed && !i.dueDate && i.priority !== 'high') },
    { id: 'today', label: 'Today', items: sortedItems.filter(i => !i.completed && i.dueDate && new Date(i.dueDate).toDateString() === new Date().toDateString()) },
    { id: 'upcoming', label: 'Upcoming', items: sortedItems.filter(i => !i.completed && i.dueDate && new Date(i.dueDate) > new Date()) },
    { id: 'overdue', label: 'Overdue', items: overdue },
    { id: 'done', label: 'Completed', items: sortedItems.filter(i => i.completed) },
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
          <TodoModal
            onClose={() => { setShowModal(false); setEditItem(null) }}
            onSave={editItem ? handleUpdate : handleCreate}
            initial={editItem ?? undefined}
            subjects={subjects}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Todo</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Organize tasks, set priorities, and get things done.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { fetchAll(); toast.success('Refreshed!') }}>
            <RotateCw className="h-4 w-4 mr-1" /> Refresh
          </Button>
          <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
            <Plus className="h-5 w-5" aria-hidden="true" />
            Add Task
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
          <StatCard label="Total" value={items.length} icon={CheckSquare} color="text-primary" bg="bg-primary-light" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <StatCard label="Pending" value={pending.length} icon={Clock} color="text-blue-600" bg="bg-blue-100" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <StatCard label="Completed" value={completed.length} icon={CheckSquare} color="text-green-600" bg="bg-green-100" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <StatCard label="High Priority" value={highPriority.length} icon={Flag} color="text-red-600" bg="bg-red-100" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <StatCard label="Overdue" value={overdue.length} icon={AlertCircle} color="text-orange-600" bg="bg-orange-100" />
        </motion.div>
      </div>

      {/* Filters */}
      <Card variant="hover" padding="md">
        <CardContent className="pt-0">
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted" />
              <Input placeholder="Search tasks..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-12" />
            </div>
            <Select value={filterStatus} onChange={e => setFilterStatus(e.target.value as any)} options={[{ value: 'all', label: 'All Status' }, { value: 'pending', label: 'Pending' }, { value: 'completed', label: 'Completed' }]} placeholder="Status" className="w-full sm:w-40" />
            <Select value={filterPriority} onChange={e => setFilterPriority(e.target.value as any)} options={[{ value: 'all', label: 'All Priority' }, { value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' }]} placeholder="Priority" className="w-full sm:w-40" />
            <Select value={filterSubject} onChange={e => setFilterSubject(e.target.value)} options={[{ value: 'all', label: 'All Subjects' }, ...subjects.map(s => ({ value: s, label: s }))]} placeholder="Subject" className="w-full sm:w-40" />
            <Select value={sortBy} onChange={e => setSortBy(e.target.value as any)} options={[{ value: 'dueDate', label: 'Due Date' }, { value: 'priority', label: 'Priority' }, { value: 'created', label: 'Created' }, { value: 'title', label: 'Title' }]} placeholder="Sort by" className="w-full sm:w-36" />
            <Button variant="outline" size="sm" onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')} className="flex-shrink-0">
              {sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
            <Select value={viewMode} onChange={e => setViewMode(e.target.value as any)} options={[{ value: 'list', label: 'List' }, { value: 'kanban', label: 'Board' }]} placeholder="View" className="w-full sm:w-32" />
          </div>
        </CardContent>
      </Card>

      {/* Kanban View */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {kanbanColumns.map((col, colIndex) => (
            <motion.div key={col.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: colIndex * 0.05 }} className="flex flex-col min-h-[400px]">
              <div className="p-3 rounded-xl bg-border-light flex items-center justify-between mb-2">
                <h3 className="font-semibold text-text">{col.label}</h3>
                <Badge variant="secondary">{col.items.length}</Badge>
              </div>
              <div className="flex-1 space-y-2 min-h-[300px] p-2 rounded-xl bg-border-light/50" style={{ minHeight: '300px' }}>
                {col.items.length === 0 && (
                  <div className="text-center text-muted py-8 text-sm">
                    {col.id === 'done' ? 'Completed tasks appear here' : 'Drag tasks here'}
                  </div>
                )}
                {col.items.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className="p-3 rounded-xl border border-border-light bg-background hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => setEditItem(item)}
                  >
                    <div className="flex items-start gap-2">
                      <Checkbox
                        checked={item.completed}
                        onChange={() => handleToggleComplete(item)}
                        className="mt-1 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className={cn('font-medium text-text truncate', item.completed && 'line-through text-muted')}>{item.title}</p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          {item.priority && <PriorityBadge priority={item.priority} />}
                          {item.dueDate && (
                            <Badge variant="outline" className={cn('gap-1', new Date(item.dueDate) < new Date() && !item.completed ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700')}>
                              <Calendar className="h-3 w-3" />
                              {new Date(item.dueDate).toLocaleDateString()}
                            </Badge>
                          )}
                          {item.subject && (
                            <Badge variant="outline" className="bg-purple-100 text-purple-700 gap-1">
                              <BookOpen className="h-3 w-3" />
                              {item.subject}
                            </Badge>
                          )}
                          {item.repeat && item.repeat !== 'none' && (
                            <Badge variant="outline" className="bg-gray-100 text-gray-700 gap-1">
                              <RotateCw className="h-3 w-3" />
                              {item.repeat}
                            </Badge>
                          )}
                          {item.checklist && item.checklist.length > 0 && (
                            <Badge variant="outline" className="bg-teal-100 text-teal-700 gap-1">
                              <CheckSquare className="h-3 w-3" />
                              {item.checklist.filter(c => c.completed).length}/{item.checklist.length}
                            </Badge>
                          )}
                        </div>
                        {item.notes && <p className="text-xs text-muted mt-1 line-clamp-1">{item.notes}</p>}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <Card variant="hover" padding="lg">
          <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
            <CardTitle>All Tasks</CardTitle>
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
                icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><CheckSquare className="h-8 w-8 text-muted" /></div>}
                title="No tasks found"
                description="Add a task or adjust your filters."
                action={{ label: 'Add Task', onClick: () => setShowModal(true), variant: 'primary' }}
              />
            )}
            {!isLoading && sortedItems.length > 0 && (
              <div className="space-y-2">
                {sortedItems.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className={cn('flex items-center gap-3 p-3 rounded-xl border-2 border-border-light hover:border-primary/20 transition-colors group', item.completed && 'opacity-60 bg-green-50')}
                  >
                    <Checkbox
                      checked={item.completed}
                      onChange={() => handleToggleComplete(item)}
                      className="flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className={cn('font-medium text-text truncate flex-1', item.completed && 'line-through text-muted')}>{item.title}</p>
                        {item.priority && <PriorityBadge priority={item.priority} />}
                        {item.dueDate && (
                          <Badge variant="outline" className={cn('gap-1', new Date(item.dueDate) < new Date() && !item.completed ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700')}>
                            <Calendar className="h-3 w-3" />
                            {new Date(item.dueDate).toLocaleDateString()}
                          </Badge>
                        )}
                        {item.reminderDate && (
                          <Badge variant="outline" className="bg-orange-100 text-orange-700 gap-1">
                            <Bell className="h-3 w-3" />
                            {new Date(item.reminderDate).toLocaleString()}
                          </Badge>
                        )}
                        {item.repeat && item.repeat !== 'none' && (
                          <Badge variant="outline" className="bg-gray-100 text-gray-700 gap-1">
                            <RotateCw className="h-3 w-3" />
                            {item.repeat}
                          </Badge>
                        )}
                        {item.subject && (
                          <Badge variant="outline" className="bg-purple-100 text-purple-700 gap-1">
                            <BookOpen className="h-3 w-3" />
                            {item.subject}
                          </Badge>
                        )}
                      </div>
                      {item.checklist && item.checklist.length > 0 && (
                        <div className="mt-2 flex items-center gap-2 text-xs text-muted">
                          <CheckSquare className="h-3.5 w-3.5" />
                          <span>{item.checklist.filter(c => c.completed).length} / {item.checklist.length} checklist items</span>
                          <button onClick={() => setEditItem(item)} className="text-primary hover:underline ml-2">Manage</button>
                        </div>
                      )}
                      {item.notes && <p className="text-xs text-muted mt-1 line-clamp-1">{item.notes}</p>}
                    </div>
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
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card variant="hover" padding="lg">
          <CardContent className="p-4 sm:p-6">
            <p className="text-sm text-muted">Completion Rate</p>
            <p className="text-3xl font-bold text-text mt-1">
              {items.length > 0 ? `${Math.round((completed.length / items.length) * 100)}%` : '—'}
            </p>
          </CardContent>
        </Card>
        <Card variant="hover" padding="lg">
          <CardContent className="p-4 sm:p-6">
            <p className="text-sm text-muted">Total Tasks</p>
            <p className="text-3xl font-bold text-text mt-1">{items.length}</p>
          </CardContent>
        </Card>
        <Card variant="hover" padding="lg">
          <CardContent className="p-4 sm:p-6">
            <p className="text-sm text-muted">Pending</p>
            <p className="text-3xl font-bold text-text mt-1">{pending.length}</p>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  )
}