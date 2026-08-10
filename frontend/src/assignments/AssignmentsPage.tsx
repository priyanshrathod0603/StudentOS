import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button, Badge, Select, Input, Textarea } from '@/components/ui'
import {
  ClipboardList, Plus, Calendar, CheckCircle, AlertCircle, Trash2, Pencil, X, Loader2,
  Search, RotateCw, ChevronDown, ChevronUp, Award, BookOpen, Flag, Target,
  Share2, MoreVertical, Copy
} from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'
import { cn } from '@/utils/cn'
import { eventEmitter, DASHBOARD_EVENTS } from '@/utils/eventEmitter'

type Priority = 'high' | 'medium' | 'low'
type Status = 'pending' | 'in_progress' | 'completed' | 'overdue'

interface Assignment {
  id: string
  title: string
  subject?: string
  description?: string
  dueDate?: string
  priority?: Priority
  status?: Status
  completed?: boolean
  grade?: number
  maxGrade?: number
  progress?: number
  weight?: number
  attachments?: string[]
  createdAt?: string
  updatedAt?: string
  [key: string]: unknown
}

function AssignmentModal({
  onClose,
  onSave,
  initial,
  subjects
}: {
  onClose: () => void
  onSave: (data: Partial<Assignment>) => Promise<void>
  initial?: Assignment
  subjects: string[]
}) {
  const [title, setTitle] = React.useState(initial?.title ?? '')
  const [subject, setSubject] = React.useState(typeof initial?.subject === 'string' ? initial.subject : '')
  const [description, setDescription] = React.useState(initial?.description ?? '')
  const [dueDate, setDueDate] = React.useState(typeof initial?.dueDate === 'string' ? initial.dueDate : '')
  const [priority, setPriority] = React.useState<Priority>((initial?.priority as Priority) || 'medium')
  const [status, setStatus] = React.useState<Status>((initial?.status as Status) || 'pending')
  const [grade, setGrade] = React.useState(initial?.grade ?? '')
  const [maxGrade, setMaxGrade] = React.useState(initial?.maxGrade ?? 100)
  const [progress, setProgress] = React.useState(initial?.progress ?? 0)
  const [weight, setWeight] = React.useState(initial?.weight ?? 100)
  const [saving, setSaving] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    await onSave({
      title: title.trim(),
      subject: subject || undefined,
      description,
      dueDate: dueDate || undefined,
      priority,
      status,
      grade: grade ? Number(grade) : undefined,
      maxGrade: Number(maxGrade),
      progress: Number(progress),
      weight: Number(weight)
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
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Assignment' : 'Add Assignment'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Title *</label>
            <input className="input" placeholder="Assignment title..." value={title} onChange={e => setTitle(e.target.value)} autoFocus required />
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

          <div>
            <label className="block text-sm font-medium text-text mb-1">Description</label>
            <Textarea className="input min-h-[80px] resize-y" placeholder="Assignment details..." value={description} onChange={e => setDescription(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Due Date</label>
              <input className="input" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Priority</label>
              <select className="input" value={priority} onChange={e => setPriority(e.target.value as Priority)}>
                <option value="high">High 🔴</option>
                <option value="medium">Medium 🟡</option>
                <option value="low">Low 🟢</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Status</label>
              <select className="input" value={status} onChange={e => setStatus(e.target.value as Status)}>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Weight (%)</label>
              <input className="input" type="number" min="0" max="100" value={weight} onChange={e => setWeight(Number(e.target.value))} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Grade</label>
              <input className="input" type="number" step="0.1" min="0" value={grade} onChange={e => setGrade(e.target.value)} placeholder="e.g., 85" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Max Grade</label>
              <input className="input" type="number" min="1" value={maxGrade} onChange={e => setMaxGrade(Number(e.target.value))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Progress (%)</label>
              <input type="range" min="0" max="100" value={progress} onChange={e => setProgress(Number(e.target.value))} className="mt-2 w-full" />
              <div className="flex justify-between text-xs text-muted">
                <span>0%</span>
                <span>{progress}%</span>
                <span>100%</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2 border-t">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={saving}>
              {initial ? 'Save Changes' : 'Add Assignment'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

function AssignmentCard({
  assignment,
  onEdit,
  onDelete,
  onDuplicate,
  onShare,
  onStatusChange
}: {
  assignment: Assignment
  onEdit: () => void
  onDelete: () => void
  onDuplicate: () => void
  onShare: () => void
  onStatusChange: (status: Status) => void
}) {
  const [showMenu, setShowMenu] = React.useState(false)

  const isOverdue = assignment.dueDate && new Date(assignment.dueDate) < new Date() && assignment.status !== 'completed'
  const gradePercent = assignment.grade && assignment.maxGrade ? Math.round((assignment.grade / assignment.maxGrade) * 100) : null

  const priorityConfig = {
    high: { className: 'bg-red-100 text-red-700', label: 'High', icon: <Flag className="h-3 w-3" /> },
    medium: { className: 'bg-yellow-100 text-yellow-700', label: 'Medium', icon: <Flag className="h-3 w-3" /> },
    low: { className: 'bg-green-100 text-green-700', label: 'Low', icon: <Flag className="h-3 w-3" /> },
  }

  const statusConfig = {
    pending: { className: 'bg-gray-100 text-gray-700', label: 'Pending' },
    in_progress: { className: 'bg-blue-100 text-blue-700', label: 'In Progress' },
    completed: { className: 'bg-green-100 text-green-700', label: 'Completed' },
    overdue: { className: 'bg-red-100 text-red-700', label: 'Overdue' },
  }

  const p = priorityConfig[assignment.priority || 'medium']
  const s = statusConfig[assignment.status || 'pending']

  return (
    <div className={cn('group relative p-4 rounded-xl border-2 transition-colors', isOverdue ? 'border-red-300 bg-red-50' : 'border-border-light hover:border-primary/30')}>
      <div className="flex items-start gap-3 mb-2">
        <div className="p-2 rounded-lg bg-primary-light text-primary flex-shrink-0">
          <ClipboardList className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-text truncate">{assignment.title}</h3>
          {assignment.subject && <p className="text-xs text-muted">{assignment.subject}</p>}
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={onEdit} className="p-1.5 rounded-lg hover:bg-background/80 transition-colors bg-background/80 backdrop-blur" aria-label="Edit">
            <Pencil className="h-3.5 w-3.5 text-muted" />
          </button>
          <div className="relative">
            <button onClick={() => setShowMenu(!showMenu)} className="p-1.5 rounded-lg hover:bg-background/80 transition-colors bg-background/80 backdrop-blur" aria-label="More">
              <MoreVertical className="h-3.5 w-3.5 text-muted" />
            </button>
            {showMenu && (
              <div className="absolute right-0 top-full mt-1 w-44 bg-background border border-border-light rounded-xl shadow-lg py-1 z-10">
                <button onClick={onDuplicate} className="w-full px-3 py-2 text-left text-sm text-text hover:bg-border-light flex items-center gap-2">
                  <Copy className="h-4 w-4" /> Duplicate
                </button>
                <button onClick={onShare} className="w-full px-3 py-2 text-left text-sm text-text hover:bg-border-light flex items-center gap-2">
                  <Share2 className="h-4 w-4" /> Share
                </button>
                <hr className="my-1 border-border-light" />
                <div className="px-2 py-1 text-xs text-muted">Status</div>
                {(['pending', 'in_progress', 'completed'] as Status[]).map(st => (
                  <button
                    key={st}
                    onClick={() => onStatusChange(st)}
                    className={cn('w-full px-3 py-2 text-left text-sm hover:bg-border-light flex items-center gap-2', assignment.status === st && 'text-primary')}
                  >
                    {assignment.status === st && <CheckCircle className="h-4 w-4" />}
                    {st.charAt(0).toUpperCase() + st.slice(1).replace('_', ' ')}
                  </button>
                ))}
                <hr className="my-1 border-border-light" />
                <button onClick={onDelete} className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-2">
        <Badge variant="outline" className={cn('gap-1', p.className)}>
          {p.icon} {p.label}
        </Badge>
        <Badge variant="outline" className={cn('gap-1', s.className)}>
          {s.label}
        </Badge>
        {isOverdue && (
          <Badge variant="outline" className="bg-red-100 text-red-700 gap-1">
            <AlertCircle className="h-3 w-3" /> Overdue
          </Badge>
        )}
        {assignment.grade !== undefined && (
          <Badge variant="outline" className="bg-purple-100 text-purple-700 gap-1">
            <Award className="h-3 w-3" /> Grade: {assignment.grade}/{assignment.maxGrade || 100}
          </Badge>
        )}
        {assignment.weight !== undefined && (
          <Badge variant="outline" className="bg-orange-100 text-orange-700 gap-1">
            <Target className="h-3 w-3" /> Weight: {assignment.weight}%
          </Badge>
        )}
      </div>

      {assignment.progress !== undefined && assignment.progress > 0 && (
        <div className="mb-2">
          <div className="flex justify-between text-xs text-muted mb-1">
            <span>Progress</span>
            <span>{assignment.progress}%</span>
          </div>
          <div className="h-2 bg-border-light rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${assignment.progress}%` }} />
          </div>
        </div>
      )}

      {gradePercent !== null && (
        <div className="mb-2">
          <div className="flex justify-between text-xs text-muted mb-1">
            <span>Grade</span>
            <span>{gradePercent}%</span>
          </div>
          <div className="h-2 bg-border-light rounded-full overflow-hidden">
            <div className="h-full bg-purple-500 rounded-full transition-all duration-500" style={{ width: `${gradePercent}%` }} />
          </div>
        </div>
      )}

      {assignment.description && <p className="text-sm text-muted line-clamp-2 mb-2">{assignment.description}</p>}

      <div className="flex items-center justify-between pt-2 border-t border-border-light/50">
        <span className="text-xs text-muted">
          {assignment.dueDate ? `Due: ${new Date(assignment.dueDate).toLocaleDateString()}` : 'No due date'}
        </span>
        <span className="text-xs text-muted">
          {assignment.updatedAt ? new Date(assignment.updatedAt).toLocaleDateString() : assignment.createdAt ? new Date(assignment.createdAt).toLocaleDateString() : '—'}
        </span>
      </div>
    </div>
  )
}

export function AssignmentsPage() {
  const { items, isLoading, error, create, update, remove, fetchAll } = useApiResource<Assignment>('/assignments')
  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<Assignment | null>(null)
  const [activeTab, setActiveTab] = React.useState<'all' | 'pending' | 'in_progress' | 'completed' | 'overdue'>('all')
  const [filterSubject, setFilterSubject] = React.useState<string>('all')
  const [filterPriority, setFilterPriority] = React.useState<Priority | 'all'>('all')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [sortBy, setSortBy] = React.useState<'dueDate' | 'priority' | 'grade' | 'progress' | 'created' | 'title'>('dueDate')
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('asc')
  const [viewMode, setViewMode] = React.useState<'list' | 'kanban'>('list')

  const subjects = [...new Set(items.map(i => i.subject).filter(Boolean))] as string[]

  const handleCreate = async (data: Partial<Assignment>) => {
    const result = await create(data)
    if (result) {
      toast.success('Assignment added!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handleUpdate = async (data: Partial<Assignment>) => {
    if (!editItem) return
    const result = await update(editItem.id, data)
    if (result) {
      toast.success('Assignment updated!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
      setEditItem(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this assignment?')) return
    const ok = await remove(id)
    if (ok) {
      toast.success('Assignment deleted!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handleStatusChange = async (status: Status) => {
    if (!editItem) return
    await update(editItem.id, { status, completed: status === 'completed' })
    toast.success(`Status updated to ${status}`)
    eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
  }

  const handleDuplicate = async (assignment: Assignment) => {
    const result = await create({ ...assignment, title: `${assignment.title} (Copy)`, id: undefined, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
    if (result) {
      toast.success('Assignment duplicated!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handleShare = (assignment: Assignment) => {
    const text = `${assignment.title}\n${assignment.description || ''}\nDue: ${assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : 'No due date'}\nPriority: ${assignment.priority}\nStatus: ${assignment.status}`
    navigator.clipboard.writeText(text)
    toast.success('Assignment copied to clipboard!')
  }

  // Stats
  const pending = items.filter(a => a.status === 'pending')
  const inProgress = items.filter(a => a.status === 'in_progress')
  const completed = items.filter(a => a.status === 'completed')
  const overdue = items.filter(a => a.status === 'overdue' || (a.dueDate && new Date(a.dueDate) < new Date() && a.status !== 'completed'))
  const graded = items.filter(a => a.grade !== undefined)
  const avgGrade = graded.length > 0 ? Math.round(graded.reduce((a, g) => a + (g.grade || 0) / (g.maxGrade || 100), 0) / graded.length * 100) : 0

  // Filter assignments
  const filtered = items.filter(item => {
    if (activeTab !== 'all' && item.status !== activeTab) return false
    if (searchQuery && !item.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !item.subject?.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !item.description?.toLowerCase().includes(searchQuery.toLowerCase())) return false
    if (filterSubject !== 'all' && item.subject !== filterSubject) return false
    if (filterPriority !== 'all' && item.priority !== filterPriority) return false
    return true
  })

  // Sort assignments
  const sorted = [...filtered].sort((a, b) => {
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
    if (sortBy === 'grade') {
      return (((b.grade || 0) / (b.maxGrade || 100)) - ((a.grade || 0) / (a.maxGrade || 100))) * order
    }
    if (sortBy === 'progress') {
      return ((b.progress || 0) - (a.progress || 0)) * order
    }
    if (sortBy === 'created') {
      return (new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()) * order
    }
    return a.title.localeCompare(b.title) * order
  })

  // Kanban columns
  const kanbanColumns = [
    { id: 'pending', label: 'Pending', status: 'pending' as Status },
    { id: 'in_progress', label: 'In Progress', status: 'in_progress' as Status },
    { id: 'completed', label: 'Completed', status: 'completed' as Status },
    { id: 'overdue', label: 'Overdue', status: 'overdue' as Status },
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
          <AssignmentModal
            onClose={() => { setShowModal(false); setEditItem(null) }}
            onSave={editItem ? handleUpdate : handleCreate}
            initial={editItem ?? undefined}
            subjects={subjects}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Assignments</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Track assignments, deadlines, grades, and progress in one place.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { fetchAll(); toast.success('Refreshed!') }}>
            <RotateCw className="h-4 w-4 mr-1" /> Refresh
          </Button>
          <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
            <Plus className="h-5 w-5" aria-hidden="true" />
            Add Assignment
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <Card variant="hover" padding="md">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-text">{items.length}</p>
            <p className="text-xs text-muted">Total</p>
          </CardContent>
        </Card>
        <Card variant="hover" padding="md">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-primary">{pending.length + inProgress.length}</p>
            <p className="text-xs text-muted">Active</p>
          </CardContent>
        </Card>
        <Card variant="hover" padding="md">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{completed.length}</p>
            <p className="text-xs text-muted">Completed</p>
          </CardContent>
        </Card>
        <Card variant="hover" padding="md">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-red-600">{overdue.length}</p>
            <p className="text-xs text-muted">Overdue</p>
          </CardContent>
        </Card>
        <Card variant="hover" padding="md">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-purple-600">{graded.length}</p>
            <p className="text-xs text-muted">Graded</p>
          </CardContent>
        </Card>
        <Card variant="hover" padding="md">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-text">{avgGrade}%</p>
            <p className="text-xs text-muted">Avg Grade</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card variant="hover" padding="md">
        <CardContent className="pt-0">
          <div className="flex flex-col sm:flex-row gap-4 mb-4 flex-wrap">
            <div className="relative flex-1 min-w-[250px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted" />
              <Input placeholder="Search assignments..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-12" />
            </div>
            <Select value={activeTab} onChange={e => setActiveTab(e.target.value as any)} options={[{ value: 'all', label: 'All' }, { value: 'pending', label: 'Pending' }, { value: 'in_progress', label: 'In Progress' }, { value: 'completed', label: 'Completed' }, { value: 'overdue', label: 'Overdue' }]} placeholder="Status" className="w-full sm:w-32" />
            <Select value={filterSubject} onChange={e => setFilterSubject(e.target.value)} options={[{ value: 'all', label: 'All Subjects' }, ...subjects.map(s => ({ value: s, label: s }))]} placeholder="Subject" className="w-full sm:w-40" />
            <Select value={filterPriority} onChange={e => setFilterPriority(e.target.value as any)} options={[{ value: 'all', label: 'All Priority' }, { value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' }]} placeholder="Priority" className="w-full sm:w-36" />
            <Select value={sortBy} onChange={e => setSortBy(e.target.value as any)} options={[{ value: 'dueDate', label: 'Due Date' }, { value: 'priority', label: 'Priority' }, { value: 'grade', label: 'Grade' }, { value: 'progress', label: 'Progress' }, { value: 'created', label: 'Created' }, { value: 'title', label: 'Title' }]} placeholder="Sort" className="w-full sm:w-32" />
            <Button variant="outline" size="sm" onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
              {sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
            <Select value={viewMode} onChange={e => setViewMode(e.target.value as any)} options={[{ value: 'list', label: 'List' }, { value: 'kanban', label: 'Board' }]} placeholder="View" className="w-full sm:w-28" />
          </div>
        </CardContent>
      </Card>

      {/* Kanban View */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kanbanColumns.map((col, colIndex) => (
            <motion.div key={col.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: colIndex * 0.05 }} className="flex flex-col min-h-[400px]">
              <div className="p-3 rounded-xl bg-border-light flex items-center justify-between mb-2">
                <h3 className="font-semibold text-text">{col.label}</h3>
                <Badge variant="secondary">{sorted.filter(a => a.status === col.status).length}</Badge>
              </div>
              <div className="flex-1 space-y-2 min-h-[300px] p-2 rounded-xl bg-border-light/50" style={{ minHeight: '300px' }}>
                {sorted.filter(a => a.status === col.status).map((assignment, index) => (
                  <motion.div
                    key={assignment.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className="p-3 rounded-xl border border-border-light bg-background hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => setEditItem(assignment)}
                  >
                    <div className="flex items-start gap-2">
                      <div className="p-2 rounded-lg bg-primary-light text-primary flex-shrink-0">
                        <ClipboardList className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-text truncate">{assignment.title}</p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          {assignment.priority && (
                            <Badge variant="outline" className="gap-1 text-xs" style={{ backgroundColor: assignment.priority === 'high' ? '#fef2f2' : assignment.priority === 'medium' ? '#fef9c3' : '#f0fdf4', color: assignment.priority === 'high' ? '#dc2626' : assignment.priority === 'medium' ? '#ca8a04' : '#16a34a' }}>
                              <Flag className="h-3 w-3" />
                              {assignment.priority}
                            </Badge>
                          )}
                          {assignment.dueDate && (
                            <Badge variant="outline" className="gap-1 text-xs" style={{ backgroundColor: new Date(assignment.dueDate) < new Date() && assignment.status !== 'completed' ? '#fef2f2' : '#eff6ff', color: new Date(assignment.dueDate) < new Date() && assignment.status !== 'completed' ? '#dc2626' : '#2563eb' }}>
                              <Calendar className="h-3 w-3" />
                              {new Date(assignment.dueDate).toLocaleDateString()}
                            </Badge>
                          )}
                          {assignment.subject && (
                            <Badge variant="outline" className="bg-purple-100 text-purple-700 text-xs gap-1">
                              <BookOpen className="h-3 w-3" />
                              {assignment.subject}
                            </Badge>
                          )}
                          {assignment.grade !== undefined && (
                            <Badge variant="outline" className="bg-purple-100 text-purple-700 text-xs gap-1">
                              <Award className="h-3 w-3" />
                              {Math.round((assignment.grade / (assignment.maxGrade || 100)) * 100)}%
                            </Badge>
                          )}
                          {assignment.progress !== undefined && (
                            <Badge variant="outline" className="bg-blue-100 text-blue-700 text-xs gap-1">
                              <Target className="h-3 w-3" />
                              {assignment.progress}%
                            </Badge>
                          )}
                        </div>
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
            <CardTitle>All Assignments</CardTitle>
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
            {!isLoading && !error && sorted.length === 0 && (
              <EmptyState
                icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><ClipboardList className="h-8 w-8 text-muted" /></div>}
                title="No assignments found"
                description="Add an assignment or adjust your filters."
                action={{ label: 'Add Assignment', onClick: () => setShowModal(true), variant: 'primary' }}
              />
            )}
            {!isLoading && sorted.length > 0 && (
              <div className="space-y-2">
                {sorted.map((assignment) => (
                  <AssignmentCard
                    key={assignment.id}
                    assignment={assignment}
                    onEdit={() => setEditItem(assignment)}
                    onDelete={() => handleDelete(assignment.id)}
                    onDuplicate={() => handleDuplicate(assignment)}
                    onShare={() => handleShare(assignment)}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </motion.div>
  )
}