import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button, Badge, Select, Input, Textarea } from '@/components/ui'
import {
  BookOpen, Plus, Trash2, Pencil, X, Loader2, Search, RotateCw,
  Palette, Hash, ChevronDown, ChevronUp, Eye, BookMarked, Archive,
  MoreVertical, Copy, Share2, Target
} from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'
import { cn } from '@/utils/cn'
import { eventEmitter, DASHBOARD_EVENTS } from '@/utils/eventEmitter'

interface Subject {
  id: string
  name: string
  code?: string
  color?: string
  createdAt?: string
  updatedAt?: string
  [key: string]: unknown
}

function SubjectModal({
  onClose,
  onSave,
  initial
}: {
  onClose: () => void
  onSave: (data: Partial<Subject>) => Promise<void>
  initial?: Subject
}) {
  const [name, setName] = React.useState(initial?.name ?? '')
  const [code, setCode] = React.useState(initial?.code ?? '')
  const [color, setColor] = React.useState(initial?.color || '#3B82F6')
  const [saving, setSaving] = React.useState(false)

  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1']

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    await onSave({ name: name.trim(), code: code.trim().toUpperCase() || undefined, color })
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
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Subject' : 'Add Subject'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Subject Name *</label>
            <input className="input" placeholder="e.g., Mathematics" value={name} onChange={e => setName(e.target.value)} autoFocus required />
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Subject Code</label>
            <input className="input" placeholder="e.g., MATH101" value={code} onChange={e => setCode(e.target.value.toUpperCase())} maxLength={10} />
          </div>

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
            <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-8 h-8 mt-2 rounded-lg border-none cursor-pointer" />
          </div>

          <div className="flex gap-3 pt-2 border-t">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={saving}>
              {initial ? 'Save Changes' : 'Create Subject'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

function SubjectCard({
  subject,
  onEdit,
  onDelete,
  onView,
  onDuplicate,
  onArchive
}: {
  subject: Subject
  onEdit: () => void
  onDelete: () => void
  onView: () => void
  onDuplicate: () => void
  onArchive: () => void
}) {
  const [showMenu, setShowMenu] = React.useState(false)
  const subjectColor = subject.color || '#3B82F6'

  return (
    <div className="group relative p-4 rounded-xl border-2 border-border-light hover:border-primary/30 transition-colors bg-background">
      <div className="flex items-start gap-3 mb-2">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: subjectColor + '20' }}>
          <BookOpen className="h-6 w-6" style={{ color: subjectColor }} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-text truncate">{subject.name}</h3>
          {subject.code && <p className="text-xs text-muted font-mono">{subject.code}</p>}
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
              <div className="absolute right-0 top-full mt-1 w-40 bg-background border border-border-light rounded-xl shadow-lg py-1 z-10">
                <button onClick={onView} className="w-full px-3 py-2 text-left text-sm text-text hover:bg-border-light flex items-center gap-2">
                  <Eye className="h-4 w-4" /> View Details
                </button>
                <button onClick={onDuplicate} className="w-full px-3 py-2 text-left text-sm text-text hover:bg-border-light flex items-center gap-2">
                  <Copy className="h-4 w-4" /> Duplicate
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

      <div className="flex items-center gap-2 mb-2">
        <div className="w-3 h-3 rounded" style={{ backgroundColor: subjectColor }} />
        <span className="text-xs text-muted font-mono">{subject.code || '—'}</span>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-border-light/50">
        <span className="text-xs text-muted">
          {subject.updatedAt ? new Date(subject.updatedAt).toLocaleDateString() : subject.createdAt ? new Date(subject.createdAt).toLocaleDateString() : '—'}
        </span>
        <div className="w-6 h-6 rounded border border-border-light flex items-center justify-center" style={{ backgroundColor: subjectColor + '20' }} />
      </div>
    </div>
  )
}

export function SubjectsPage() {
  const { items, isLoading, error, create, update, remove, fetchAll } = useApiResource<Subject>('/subjects')
  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<Subject | null>(null)
  const [searchQuery, setSearchQuery] = React.useState('')
  const [sortBy, setSortBy] = React.useState<'name' | 'code' | 'created' | 'updated'>('name')
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('asc')
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid')

  const handleCreate = async (data: Partial<Subject>) => {
    const result = await create(data)
    if (result) {
      toast.success('Subject created!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handleUpdate = async (data: Partial<Subject>) => {
    if (!editItem) return
    const result = await update(editItem.id, data)
    if (result) {
      toast.success('Subject updated!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
      setEditItem(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this subject? This will remove it from all related records.')) return
    const ok = await remove(id)
    if (ok) {
      toast.success('Subject deleted!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handleDuplicate = async (subject: Subject) => {
    const result = await create({ ...subject, name: `${subject.name} (Copy)`, id: undefined, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
    if (result) {
      toast.success('Subject duplicated!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handleArchive = (subject: Subject) => {
    update(subject.id, { archived: !subject.archived })
    toast.success(subject.archived ? 'Subject unarchived' : 'Subject archived!')
    eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
  }

  const filtered = items.filter(subject => {
    if (searchQuery.trim() && !subject.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !subject.code?.toLowerCase().includes(searchQuery.toLowerCase())) return false
    return true
  })

  const sorted = [...filtered].sort((a, b) => {
    const order = sortOrder === 'asc' ? 1 : -1
    if (sortBy === 'name') return a.name.localeCompare(b.name) * order
    if (sortBy === 'code') return (a.code || '').localeCompare(b.code || '') * order
    if (sortBy === 'created') return (new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()) * order
    return (new Date(b.updatedAt || '').getTime() - new Date(a.updatedAt || '').getTime()) * order
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 min-w-0"
    >
      <AnimatePresence>
        {(showModal || editItem) && (
          <SubjectModal
            onClose={() => { setShowModal(false); setEditItem(null) }}
            onSave={editItem ? handleUpdate : handleCreate}
            initial={editItem ?? undefined}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Subjects</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Manage your subjects, track progress, and organize your studies.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { fetchAll(); toast.success('Refreshed!') }}>
            <RotateCw className="h-4 w-4 mr-1" /> Refresh
          </Button>
          <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
            <Plus className="h-5 w-5" aria-hidden="true" />
            Add Subject
          </Button>
        </div>
      </div>

      <Card variant="hover" padding="md">
        <CardContent className="pt-0">
          <div className="flex flex-col sm:flex-row gap-4 mb-4 flex-wrap">
            <div className="relative flex-1 min-w-[250px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted" />
              <Input placeholder="Search subjects..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-12" />
            </div>
            <Select value={sortBy} onChange={e => setSortBy(e.target.value as any)} options={[{ value: 'name', label: 'Name' }, { value: 'code', label: 'Code' }, { value: 'created', label: 'Created' }, { value: 'updated', label: 'Updated' }]} placeholder="Sort by" className="w-full sm:w-32" />
            <Button variant="outline" size="sm" onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
              {sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
            <Select value={viewMode} onChange={e => setViewMode(e.target.value as any)} options={[{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }]} placeholder="View" className="w-full sm:w-28" />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="hover" padding="md">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-text">{items.length}</p>
            <p className="text-xs text-muted">Total Subjects</p>
          </CardContent>
        </Card>
        <Card variant="hover" padding="md">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-text">{items.filter(s => s.code).length}</p>
            <p className="text-xs text-muted">With Codes</p>
          </CardContent>
        </Card>
        <Card variant="hover" padding="md">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-text">{new Set(items.map(s => s.color)).size}</p>
            <p className="text-xs text-muted">Unique Colors</p>
          </CardContent>
        </Card>
        <Card variant="hover" padding="md">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-text">{items.filter(s => !s.archived).length}</p>
            <p className="text-xs text-muted">Active</p>
          </CardContent>
        </Card>
      </div>

      <Card variant="hover" padding="lg">
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
          <CardTitle>
            All Subjects {items.length > 0 && <span className="text-muted text-base font-normal">({sorted.length})</span>}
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
              icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><BookOpen className="h-8 w-8 text-muted" /></div>}
              title="No subjects yet"
              description={searchQuery ? 'Try adjusting your search.' : 'Create your first subject to start organizing your studies.'}
              action={{ label: 'Create Subject', onClick: () => setShowModal(true), variant: 'primary' }}
            />
          )}
          {!isLoading && sorted.length > 0 && (
            <div className={cn('gap-4', viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'space-y-2')}>
              {sorted.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  onEdit={() => setEditItem(subject)}
                  onDelete={() => handleDelete(subject.id)}
                  onView={() => setEditItem(subject)}
                  onDuplicate={() => handleDuplicate(subject)}
                  onArchive={() => handleArchive(subject)}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card variant="hover" padding="lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-primary" />
            Color Palette
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'].map(color => (
              <button
                key={color}
                className="w-10 h-10 rounded-xl border-2 transition-all hover:scale-110"
                style={{ backgroundColor: color, borderColor: color + '40' }}
                title={color}
              />
            ))}
          </div>
          <p className="text-xs text-muted mt-3 text-center">Click a color when creating/editing a subject to apply it.</p>
        </CardContent>
      </Card>
    </motion.div>
  )
}