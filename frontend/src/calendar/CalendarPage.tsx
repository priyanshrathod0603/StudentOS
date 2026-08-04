import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button } from '@/components/ui'
import { Calendar as CalendarIcon, Plus, Trash2, Pencil, X, Loader2 } from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'

interface CalendarEvent {
  id: string
  title: string
  date?: string
  type?: string
  [key: string]: unknown
}

function EventModal({ onClose, onSave, initial }: { onClose: () => void; onSave: (data: Partial<CalendarEvent>) => Promise<void>; initial?: CalendarEvent }) {
  const [title, setTitle] = React.useState(initial?.title ?? '')
  const [date, setDate] = React.useState(typeof initial?.date === 'string' ? initial.date : new Date().toISOString().split('T')[0])
  const [type, setType] = React.useState(typeof initial?.type === 'string' ? initial.type : 'general')
  const [saving, setSaving] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    await onSave({ title: title.trim(), date, type })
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
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Event' : 'Add Event'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Event Title</label>
            <input className="input" placeholder="Event title..." value={title} onChange={e => setTitle(e.target.value)} autoFocus required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Date</label>
            <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Event Type</label>
            <select className="input" value={type} onChange={e => setType(e.target.value)}>
              <option value="class">Class</option>
              <option value="assignment">Assignment</option>
              <option value="exam">Exam</option>
              <option value="personal">Personal</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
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

export function CalendarPage() {
  const { items, isLoading, error, create, update, remove } = useApiResource<CalendarEvent>('/calendar')
  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<CalendarEvent | null>(null)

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
    const ok = await remove(id)
    if (ok) toast.success('Event deleted!')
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
          <p className="text-muted mt-1 text-sm sm:text-base">Unified view of classes, assignments, exams, and personal events.</p>
        </div>
        <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          Add Event
        </Button>
      </div>

      <Card variant="hover" padding="lg">
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
          <CardTitle>Events Schedule</CardTitle>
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
              icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><CalendarIcon className="h-8 w-8 text-muted" /></div>}
              title="No events scheduled"
              description="Add classes, assignments, study sessions, or personal events to populate your calendar."
              action={{ label: 'Add Event', onClick: () => setShowModal(true), variant: 'primary' }}
            />
          )}
          {!isLoading && items.length > 0 && (
            <div className="space-y-2">
              {items.map(item => (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl border-2 border-border-light hover:border-primary/20 transition-colors group flex-wrap">
                  <CalendarIcon className="h-4 w-4 text-muted flex-shrink-0" />
                  <span className="flex-1 text-sm font-medium text-text min-w-0 truncate">{item.title}</span>
                  {item.date && <span className="text-xs text-muted flex-shrink-0">{String(item.date)}</span>}
                  <span className="text-xs px-2.5 py-1 rounded-full font-semibold capitalize bg-primary-light text-primary flex-shrink-0">
                    {String(item.type || 'general')}
                  </span>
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