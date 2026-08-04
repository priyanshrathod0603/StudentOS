import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button } from '@/components/ui'
import { CheckSquare, Clock, Flag, Target, Plus, Calendar, Trash2, Pencil, X, Loader2 } from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'

interface TodoItem {
  id: string
  title: string
  completed?: boolean
  priority?: string
  [key: string]: unknown
}

function TodoModal({ onClose, onSave, initial }: { onClose: () => void; onSave: (title: string) => Promise<void>; initial?: string }) {
  const [title, setTitle] = React.useState(initial ?? '')
  const [saving, setSaving] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    await onSave(title.trim())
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
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Task' : 'Add Task'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Task Title</label>
            <input
              className="input"
              placeholder="Enter task title..."
              value={title}
              onChange={e => setTitle(e.target.value)}
              autoFocus
              required
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={saving}>
              {initial ? 'Save Changes' : 'Add Task'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export function TodoPage() {
  const { items, isLoading, error, create, update, remove } = useApiResource<TodoItem>('/todo')
  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<TodoItem | null>(null)

  const handleCreate = async (title: string) => {
    const result = await create({ title })
    if (result) toast.success('Task added!')
  }

  const handleUpdate = async (title: string) => {
    if (!editItem) return
    const result = await update(editItem.id, { title })
    if (result) toast.success('Task updated!')
    setEditItem(null)
  }

  const handleDelete = async (id: string) => {
    const ok = await remove(id)
    if (ok) toast.success('Task deleted!')
  }

  const completed = items.filter(i => i.completed)
  const pending = items.filter(i => !i.completed)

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
            initial={editItem?.title}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Todo</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Organize tasks, set priorities, and get things done.</p>
        </div>
        <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          Add Task
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Tasks", value: String(pending.length), icon: Calendar, color: 'text-primary', bg: 'bg-primary-light' },
          { label: 'Upcoming', value: String(items.length), icon: Clock, color: 'text-blue-600', bg: 'bg-blue-100' },
          { label: 'Completed', value: String(completed.length), icon: CheckSquare, color: 'text-green-600', bg: 'bg-green-100' },
          { label: 'High Priority', value: String(items.filter(i => i.priority === 'high').length), icon: Flag, color: 'text-red-600', bg: 'bg-red-100' },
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
        <CardHeader className="flex flex-row items-center justify-between">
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
          {!isLoading && !error && items.length === 0 && (
            <EmptyState
              icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><CheckSquare className="h-8 w-8 text-muted" /></div>}
              title="No tasks yet"
              description="Add a task to get started with your day."
              action={{ label: 'Add Task', onClick: () => setShowModal(true), variant: 'primary' }}
            />
          )}
          {!isLoading && items.length > 0 && (
            <div className="space-y-2">
              {items.map(item => (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl border-2 border-border-light hover:border-primary/20 transition-colors group">
                  <Target className="h-4 w-4 text-muted flex-shrink-0" />
                  <span className="flex-1 text-sm font-medium text-text truncate">{item.title}</span>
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