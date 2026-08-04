import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button } from '@/components/ui'
import { FileText, Plus, Search, X, Trash2, Pencil, Loader2 } from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'

interface NoteItem {
  id: string
  title: string
  content?: string
  [key: string]: unknown
}

function NoteModal({ onClose, onSave, initial }: { onClose: () => void; onSave: (title: string, content: string) => Promise<void>; initial?: NoteItem }) {
  const [title, setTitle] = React.useState(initial?.title ?? '')
  const [content, setContent] = React.useState(typeof initial?.content === 'string' ? initial.content : '')
  const [saving, setSaving] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    await onSave(title.trim(), content)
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
        className="w-full max-w-lg bg-background rounded-2xl border-2 border-border-light shadow-xl p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Note' : 'New Note'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Title</label>
            <input className="input" placeholder="Note title..." value={title} onChange={e => setTitle(e.target.value)} autoFocus required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Content</label>
            <textarea className="input min-h-[120px] resize-y" placeholder="Write your note here..." value={content} onChange={e => setContent(e.target.value)} />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={saving}>
              {initial ? 'Save Changes' : 'Create Note'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export function NotesPage() {
  const { items, isLoading, error, create, update, remove } = useApiResource<NoteItem>('/notes')
  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<NoteItem | null>(null)
  const [search, setSearch] = React.useState('')

  const filtered = search.trim()
    ? items.filter(n => n.title.toLowerCase().includes(search.toLowerCase()))
    : items

  const handleCreate = async (title: string, content: string) => {
    const result = await create({ title, content })
    if (result) toast.success('Note created!')
  }

  const handleUpdate = async (title: string, content: string) => {
    if (!editItem) return
    const result = await update(editItem.id, { title, content })
    if (result) toast.success('Note updated!')
    setEditItem(null)
  }

  const handleDelete = async (id: string) => {
    const ok = await remove(id)
    if (ok) toast.success('Note deleted!')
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
          <NoteModal
            onClose={() => { setShowModal(false); setEditItem(null) }}
            onSave={editItem ? handleUpdate : handleCreate}
            initial={editItem ?? undefined}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Notes</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Capture ideas, lecture notes, and important information.</p>
        </div>
        <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          New Note
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted pointer-events-none" aria-hidden="true" />
        <input
          type="text"
          placeholder="Search notes..."
          className="input pl-12"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <Card variant="hover" padding="lg">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>All Notes {items.length > 0 && <span className="text-muted text-base font-normal">({items.length})</span>}</CardTitle>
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
              icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><FileText className="h-8 w-8 text-muted" /></div>}
              title="No notes yet"
              description="Create your first note to start building your knowledge base."
              action={{ label: 'Create Note', onClick: () => setShowModal(true), variant: 'primary' }}
            />
          )}
          {!isLoading && filtered.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(note => (
                <div key={note.id} className="p-4 rounded-xl border-2 border-border-light hover:border-primary/30 transition-colors group relative">
                  <h3 className="font-semibold text-text truncate mb-1">{note.title}</h3>
                  {note.content && (
                    <p className="text-sm text-muted line-clamp-3">{String(note.content)}</p>
                  )}
                  <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setEditItem(note)} className="p-1.5 rounded-lg hover:bg-border-light transition-colors bg-background" aria-label="Edit note">
                      <Pencil className="h-3.5 w-3.5 text-muted" />
                    </button>
                    <button onClick={() => handleDelete(note.id)} className="p-1.5 rounded-lg hover:bg-red-50 transition-colors bg-background" aria-label="Delete note">
                      <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {!isLoading && search && filtered.length === 0 && items.length > 0 && (
            <div className="text-center py-8 text-muted text-sm">No notes matching "{search}"</div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}