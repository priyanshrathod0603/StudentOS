import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button, Badge, Select, Input, Textarea, Checkbox } from '@/components/ui'
import {
  FileText, Plus, Search, X, Trash2, Pencil, Loader2,
  Tag, Pin, PinOff, RotateCw, ChevronDown, ChevronUp, Archive, MoreVertical, Share2, Copy
} from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'
import { cn } from '@/utils/cn'
import { eventEmitter, DASHBOARD_EVENTS } from '@/utils/eventEmitter'

interface NoteItem {
  id: string
  title: string
  content?: string
  pinned?: boolean
  tags?: string[]
  color?: string
  createdAt?: string
  updatedAt?: string
  [key: string]: unknown
}

function NoteModal({
  onClose,
  onSave,
  initial,
  allTags
}: {
  onClose: () => void
  onSave: (data: Partial<NoteItem>) => Promise<void>
  initial?: NoteItem
  allTags: string[]
}) {
  const [title, setTitle] = React.useState(initial?.title ?? '')
  const [content, setContent] = React.useState(typeof initial?.content === 'string' ? initial.content : '')
  const [tags, setTags] = React.useState<string[]>(initial?.tags || [])
  const [color, setColor] = React.useState(initial?.color || '#3B82F6')
  const [pinned, setPinned] = React.useState(initial?.pinned ?? false)
  const [newTag, setNewTag] = React.useState('')
  const [saving, setSaving] = React.useState(false)

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()])
      setNewTag('')
    }
  }

  const removeTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addTag()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    await onSave({ title: title.trim(), content, tags, color, pinned })
    setSaving(false)
    onClose()
  }

  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16']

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
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Note' : 'New Note'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Title *</label>
            <input className="input" placeholder="Note title..." value={title} onChange={e => setTitle(e.target.value)} autoFocus required />
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Content</label>
            <Textarea className="input min-h-[150px] resize-y" placeholder="Write your note here... Supports markdown-like formatting." value={content} onChange={e => setContent(e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Tags</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map(tag => (
                <Badge key={tag} variant="outline" className="gap-1" style={{ backgroundColor: color + '20', color }}>
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="p-0.5 ml-1 hover:bg-background/50 rounded">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  className="input flex-1"
                  placeholder="Add tag (press Enter)..."
                  value={newTag}
                  onChange={e => setNewTag(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <Button type="button" variant="outline" size="sm" onClick={addTag} disabled={!newTag.trim()}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            {allTags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {allTags.filter(t => !tags.includes(t)).slice(0, 10).map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => addTag()}
                    className="px-2 py-1 text-xs rounded bg-border-light hover:bg-primary-light hover:text-primary transition-colors"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Color</label>
              <div className="flex gap-2 flex-wrap">
                {colors.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={cn('w-8 h-8 rounded-lg border-2 transition-all', color === c ? 'border-primary scale-110' : 'border-transparent hover:border-border-light')}
                    style={{ backgroundColor: c }}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Options</label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox checked={pinned} onChange={e => setPinned(e.target.checked)} />
                  <span className="text-sm text-text"><Pin className="h-4 w-4" /> Pinned</span>
                </label>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2 border-t">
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

function NoteCard({
  note,
  onEdit,
  onDelete,
  onPin,
  onArchive,
  onDuplicate,
  onShare,
  _allTags
}: {
  note: NoteItem
  onEdit: () => void
  onDelete: () => void
  onPin: () => void
  onArchive: () => void
  onDuplicate: () => void
  onShare: () => void
  _allTags: string[]
}) {
  const [showMenu, setShowMenu] = React.useState(false)

  return (
    <div className={cn('group relative p-4 rounded-xl border-2 transition-colors', note.pinned ? 'border-yellow-300 bg-yellow-50' : 'border-border-light hover:border-primary/30')}>
      {note.pinned && (
        <div className="absolute -top-2 -right-2">
          <Pin className="h-5 w-5 text-yellow-500" />
        </div>
      )}
      <div className="flex items-start gap-3 mb-2">
        <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: note.color || '#3B82F6' }} />
        <h3 className="font-semibold text-text truncate flex-1">{note.title}</h3>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={onEdit} className="p-1.5 rounded-lg hover:bg-background/80 transition-colors bg-background/80 backdrop-blur" aria-label="Edit">
            <Pencil className="h-3.5 w-3.5 text-muted" />
          </button>
          <div className="relative">
            <button onClick={() => setShowMenu(!showMenu)} className="p-1.5 rounded-lg hover:bg-background/80 transition-colors bg-background/80 backdrop-blur" aria-label="More">
              <MoreVertical className="h-3.5 w-3.5 text-muted" />
            </button>
            {showMenu && (
              <div className="absolute right-0 top-full mt-1 w-40 bg-background border border-border-light rounded-xl shadow-lg py-1 z-10">
                <button onClick={onDuplicate} className="w-full px-3 py-2 text-left text-sm text-text hover:bg-border-light flex items-center gap-2">
                  <Copy className="h-4 w-4" /> Duplicate
                </button>
                <button onClick={onShare} className="w-full px-3 py-2 text-left text-sm text-text hover:bg-border-light flex items-center gap-2">
                  <Share2 className="h-4 w-4" /> Share
                </button>
                <button onClick={onPin} className="w-full px-3 py-2 text-left text-sm text-text hover:bg-border-light flex items-center gap-2">
                  {note.pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                  {note.pinned ? 'Unpin' : 'Pin'}
                </button>
                <button onClick={onArchive} className="w-full px-3 py-2 text-left text-sm text-text hover:bg-border-light flex items-center gap-2">
                  <Archive className="h-4 w-4" /> Archive
                </button>
                <hr className="my-1 border-border-light" />
                <button onClick={onDelete} className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {note.content && <p className="text-sm text-muted line-clamp-3 mb-2">{String(note.content)}</p>}
      <div className="flex flex-wrap items-center gap-2">
        {(note.tags || []).slice(0, 4).map(tag => (
          <Badge key={tag} variant="outline" className="text-xs gap-1" style={{ backgroundColor: (note.color || '#3B82F6') + '20', color: note.color || '#3B82F6' }}>
            <Tag className="h-3 w-3" />
            {tag}
          </Badge>
        ))}
        {(note.tags || []).length > 4 && (
          <Badge variant="outline" className="text-xs text-muted">+{(note.tags || []).length - 4} more</Badge>
        )}
      </div>
      <div className="flex items-center justify-between mt-3 pt-2 border-t border-border-light/50">
        <span className="text-xs text-muted">
          {note.updatedAt ? new Date(note.updatedAt).toLocaleDateString() : note.createdAt ? new Date(note.createdAt).toLocaleDateString() : '—'}
        </span>
        <span className="text-xs text-muted">
          {note.content ? `${note.content.length} chars` : 'Empty'}
        </span>
      </div>
    </div>
  )
}

export function NotesPage() {
  const { items, isLoading, error, create, update, remove, fetchAll } = useApiResource<NoteItem>('/notes')
  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<NoteItem | null>(null)
  const [search, setSearch] = React.useState('')
  const [filterTag, setFilterTag] = React.useState<string>('all')
  const [filterPinned, setFilterPinned] = React.useState<'all' | 'pinned' | 'unpinned'>('all')
  const [sortBy, setSortBy] = React.useState<'updated' | 'created' | 'title'>('updated')
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('desc')
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid')

  const allTags = [...new Set(items.flatMap(n => n.tags || []))] as string[]

  const handleCreate = async (data: Partial<NoteItem>) => {
    const result = await create(data)
    if (result) {
      toast.success('Note created!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handleUpdate = async (data: Partial<NoteItem>) => {
    if (!editItem) return
    const result = await update(editItem.id, data)
    if (result) {
      toast.success('Note updated!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
      setEditItem(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this note?')) return
    const ok = await remove(id)
    if (ok) {
      toast.success('Note deleted!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handlePin = (note: NoteItem) => {
    update(note.id, { pinned: !note.pinned })
    toast.success(note.pinned ? 'Note unpinned' : 'Note pinned!')
    eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
  }

  const handleArchive = (note: NoteItem) => {
    update(note.id, { archived: !note.archived })
    toast.success(note.archived ? 'Note unarchived' : 'Note archived!')
    eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
  }

  const handleDuplicate = async (note: NoteItem) => {
    const result = await create({ ...note, title: `${note.title} (Copy)`, id: undefined, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
    if (result) {
      toast.success('Note duplicated!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handleShare = (note: NoteItem) => {
    const text = `${note.title}\n\n${note.content || ''}`
    navigator.clipboard.writeText(text)
    toast.success('Note copied to clipboard!')
  }

  // Filter notes
  const filtered = items.filter(note => {
    if (search.trim() && !note.title.toLowerCase().includes(search.toLowerCase()) &&
        !note.content?.toLowerCase().includes(search.toLowerCase()) &&
        !note.tags?.some(t => t.toLowerCase().includes(search.toLowerCase()))) return false
    if (filterTag !== 'all' && !note.tags?.includes(filterTag)) return false
    if (filterPinned === 'pinned' && !note.pinned) return false
    if (filterPinned === 'unpinned' && note.pinned) return false
    return true
  })

  // Sort notes
  const sorted = [...filtered].sort((a, b) => {
    const order = sortOrder === 'asc' ? 1 : -1
    if (sortBy === 'updated') {
      return (new Date(b.updatedAt || '').getTime() - new Date(a.updatedAt || '').getTime()) * order
    }
    if (sortBy === 'created') {
      return (new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()) * order
    }
    return a.title.localeCompare(b.title) * order
  })

  const pinnedNotes = sorted.filter(n => n.pinned)
  const unpinnedNotes = sorted.filter(n => !n.pinned)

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
            allTags={allTags}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Notes</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Capture ideas, lecture notes, and important information.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { fetchAll(); toast.success('Refreshed!') }}>
            <RotateCw className="h-4 w-4 mr-1" /> Refresh
          </Button>
          <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
            <Plus className="h-5 w-5" aria-hidden="true" />
            New Note
          </Button>
        </div>
      </div>

      {/* Search & Filters */}
      <Card variant="hover" padding="md">
        <CardContent className="pt-0">
          <div className="flex flex-col sm:flex-row gap-4 mb-4 flex-wrap">
            <div className="relative flex-1 min-w-[250px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted" />
              <Input placeholder="Search notes, tags, content..." value={search} onChange={e => setSearch(e.target.value)} className="pl-12" />
            </div>
            <Select value={filterTag} onChange={e => setFilterTag(e.target.value)} options={[{ value: 'all', label: 'All Tags' }, ...allTags.map(t => ({ value: t, label: `#${t}` }))]} placeholder="Filter by tag" className="w-full sm:w-40" />
            <Select value={filterPinned} onChange={e => setFilterPinned(e.target.value as any)} options={[{ value: 'all', label: 'All' }, { value: 'pinned', label: 'Pinned' }, { value: 'unpinned', label: 'Unpinned' }]} placeholder="Pinned" className="w-full sm:w-36" />
            <Select value={sortBy} onChange={e => setSortBy(e.target.value as any)} options={[{ value: 'updated', label: 'Updated' }, { value: 'created', label: 'Created' }, { value: 'title', label: 'Title' }]} placeholder="Sort" className="w-full sm:w-32" />
            <Button variant="outline" size="sm" onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
              {sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
            <Select value={viewMode} onChange={e => setViewMode(e.target.value as any)} options={[{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }]} placeholder="View" className="w-full sm:w-28" />
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="hover" padding="md">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-text">{items.length}</p>
            <p className="text-xs text-muted">Total Notes</p>
          </CardContent>
        </Card>
        <Card variant="hover" padding="md">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-yellow-500">{items.filter(n => n.pinned).length}</p>
            <p className="text-xs text-muted">Pinned</p>
          </CardContent>
        </Card>
        <Card variant="hover" padding="md">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-text">{allTags.length}</p>
            <p className="text-xs text-muted">Tags</p>
          </CardContent>
        </Card>
        <Card variant="hover" padding="md">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-text">{items.reduce((a, n) => a + (n.content?.length || 0), 0)}</p>
            <p className="text-xs text-muted">Characters</p>
          </CardContent>
        </Card>
      </div>

      {/* Notes */}
      <Card variant="hover" padding="lg">
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
          <CardTitle>
            All Notes {items.length > 0 && <span className="text-muted text-base font-normal">({sorted.length})</span>}
          </CardTitle>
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
              icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><FileText className="h-8 w-8 text-muted" /></div>}
              title="No notes found"
              description={search || filterTag !== 'all' ? 'Try adjusting your search or filters.' : 'Create your first note to start building your knowledge base.'}
              action={{ label: 'Create Note', onClick: () => setShowModal(true), variant: 'primary' }}
            />
          )}
          {!isLoading && sorted.length > 0 && (
            <>
              {pinnedNotes.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center gap-2 text-sm font-medium text-yellow-600 mb-3">
                    <Pin className="h-4 w-4" />
                    <span>Pinned ({pinnedNotes.length})</span>
                  </div>
                  <div className={cn('gap-4', viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'space-y-2')}>
                    {pinnedNotes.map((note) => (
                      <NoteCard
                        key={note.id}
                        note={note}
                        onEdit={() => setEditItem(note)}
                        onDelete={() => handleDelete(note.id)}
                        onPin={() => handlePin(note)}
                        onArchive={() => handleArchive(note)}
                        onDuplicate={() => handleDuplicate(note)}
                        onShare={() => handleShare(note)}
                        _allTags={allTags}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div className={cn('gap-4', viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'space-y-2')}>
                {unpinnedNotes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onEdit={() => setEditItem(note)}
                    onDelete={() => handleDelete(note.id)}
                    onPin={() => handlePin(note)}
                    onArchive={() => handleArchive(note)}
                    onDuplicate={() => handleDuplicate(note)}
                    onShare={() => handleShare(note)}
                    _allTags={allTags}
                  />
                ))}
              </div>
            </>
          )}
          {!isLoading && search && filtered.length === 0 && items.length > 0 && (
            <div className="text-center py-8 text-muted text-sm">No notes matching "{search}"</div>
          )}
        </CardContent>
      </Card>

      {/* Tags Sidebar */}
      {allTags.length > 0 && (
        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tag className="h-5 w-5 text-primary" />
              All Tags ({allTags.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {allTags.map(tag => {
                const count = items.filter(n => n.tags?.includes(tag)).length
                return (
                  <button
                    key={tag}
                    onClick={() => setFilterTag(filterTag === tag ? 'all' : tag)}
                    className={cn('px-3 py-1.5 rounded-lg text-sm transition-colors flex items-center gap-1', filterTag === tag ? 'bg-primary text-white' : 'bg-border-light hover:bg-primary-light hover:text-primary')}
                  >
                    <Tag className="h-3.5 w-3.5" />
                    #{tag}
                    <span className="px-1.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: filterTag === tag ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.1)' }}>
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  )
}