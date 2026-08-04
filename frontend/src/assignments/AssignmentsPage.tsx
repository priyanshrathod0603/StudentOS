import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button, Badge } from '@/components/ui'
import { ClipboardList, Plus, Calendar, CheckCircle, AlertCircle, Trash2, Pencil, X, Loader2 } from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'

interface Assignment {
  id: string
  title: string
  subject?: string
  dueDate?: string
  priority?: 'high' | 'medium' | 'low'
  completed?: boolean
  [key: string]: unknown
}

function AssignmentModal({ onClose, onSave, initial }: { onClose: () => void; onSave: (data: Partial<Assignment>) => Promise<void>; initial?: Assignment }) {
  const [title, setTitle] = React.useState(initial?.title ?? '')
  const [subject, setSubject] = React.useState(typeof initial?.subject === 'string' ? initial.subject : '')
  const [dueDate, setDueDate] = React.useState(typeof initial?.dueDate === 'string' ? initial.dueDate : '')
  const [priority, setPriority] = React.useState<'high' | 'medium' | 'low'>(
    (initial?.priority as 'high' | 'medium' | 'low') ?? 'medium'
  )
  const [saving, setSaving] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    await onSave({ title: title.trim(), subject, dueDate, priority })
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
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Assignment' : 'Add Assignment'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Title</label>
            <input className="input" placeholder="Assignment title..." value={title} onChange={e => setTitle(e.target.value)} autoFocus required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Subject</label>
            <input className="input" placeholder="Subject (optional)..." value={subject} onChange={e => setSubject(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Due Date</label>
            <input className="input" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Priority</label>
            <select className="input" value={priority} onChange={e => setPriority(e.target.value as 'high' | 'medium' | 'low')}>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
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

export function AssignmentsPage() {
  const { items, isLoading, error, create, update, remove } = useApiResource<Assignment>('/assignments')
  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<Assignment | null>(null)

  const pending = items.filter(a => !a.completed)
  const completed = items.filter(a => a.completed)
  const overdue = items.filter(a => a.dueDate && new Date(String(a.dueDate)) < new Date() && !a.completed)

  const handleCreate = async (data: Partial<Assignment>) => {
    const result = await create(data)
    if (result) toast.success('Assignment added!')
  }

  const handleUpdate = async (data: Partial<Assignment>) => {
    if (!editItem) return
    const result = await update(editItem.id, data)
    if (result) toast.success('Assignment updated!')
    setEditItem(null)
  }

  const handleDelete = async (id: string) => {
    const ok = await remove(id)
    if (ok) toast.success('Assignment deleted!')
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
          <AssignmentModal
            onClose={() => { setShowModal(false); setEditItem(null) }}
            onSave={editItem ? handleUpdate : handleCreate}
            initial={editItem ?? undefined}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Assignments</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Track assignments, deadlines, and grades in one place.</p>
        </div>
        <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          Add Assignment
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Pending', value: String(pending.length), icon: ClipboardList, color: 'text-primary', bg: 'bg-primary-light' },
          { label: 'Completed', value: String(completed.length), icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100' },
          { label: 'Overdue', value: String(overdue.length), icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-100' },
          { label: 'Total', value: String(items.length), icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-100' },
        ].map((stat, index) => (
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
          {!isLoading && !error && items.length === 0 && (
            <EmptyState
              icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><ClipboardList className="h-8 w-8 text-muted" /></div>}
              title="No assignments"
              description="Add assignments to track deadlines and progress."
              action={{ label: 'Add Assignment', onClick: () => setShowModal(true), variant: 'primary' }}
            />
          )}
          {!isLoading && items.length > 0 && (
            <div className="space-y-2">
              {items.map(item => (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl border-2 border-border-light hover:border-primary/20 transition-colors group flex-wrap">
                  <ClipboardList className="h-4 w-4 text-muted flex-shrink-0" />
                  <span className="flex-1 text-sm font-medium text-text min-w-0 truncate">{item.title}</span>
                  {item.subject && <span className="text-xs text-muted truncate max-w-[100px]">{String(item.subject)}</span>}
                  {item.priority && (
                    <Badge variant={item.priority === 'high' ? 'error' : item.priority === 'medium' ? 'warning' : 'success'} className="text-xs flex-shrink-0">
                      {String(item.priority)}
                    </Badge>
                  )}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <button onClick={() => setEditItem(item)} className="p-1.5 rounded-lg hover:bg-border-light transition-colors" aria-label="Edit">
                      <Pencil className="h-3.5 w-3.5 text-muted" />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg hover:bg-red-50 transition-colors" aria-label="Delete">
                      <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}