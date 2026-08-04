import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button } from '@/components/ui'
import { Calendar, CalendarCheck, Clock, TrendingUp, AlertCircle, Plus, Trash2, Pencil, X, Loader2 } from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'

interface AttendanceRecord {
  id: string
  subject: string
  status?: 'present' | 'absent' | 'cancelled'
  date?: string
  [key: string]: unknown
}

function AttendanceModal({ onClose, onSave, initial }: { onClose: () => void; onSave: (data: Partial<AttendanceRecord>) => Promise<void>; initial?: AttendanceRecord }) {
  const [subject, setSubject] = React.useState(initial?.subject ?? '')
  const [status, setStatus] = React.useState<'present' | 'absent' | 'cancelled'>(
    (initial?.status as 'present' | 'absent' | 'cancelled') ?? 'present'
  )
  const [date, setDate] = React.useState(typeof initial?.date === 'string' ? initial.date : new Date().toISOString().split('T')[0])
  const [saving, setSaving] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject.trim()) return
    setSaving(true)
    await onSave({ subject: subject.trim(), status, date })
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
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Lecture' : 'Add Lecture'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Subject Name</label>
            <input className="input" placeholder="Subject..." value={subject} onChange={e => setSubject(e.target.value)} autoFocus required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Status</label>
            <select className="input" value={status} onChange={e => setStatus(e.target.value as 'present' | 'absent' | 'cancelled')}>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Date</label>
            <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={saving}>
              {initial ? 'Save Changes' : 'Add Record'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export function AttendancePage() {
  const { items, isLoading, error, create, update, remove } = useApiResource<AttendanceRecord>('/attendance')
  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<AttendanceRecord | null>(null)

  const presentCount = items.filter(a => a.status === 'present').length
  const totalCount = items.filter(a => a.status !== 'cancelled').length
  const overallPercentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0

  const handleCreate = async (data: Partial<AttendanceRecord>) => {
    const result = await create(data)
    if (result) toast.success('Attendance logged!')
  }

  const handleUpdate = async (data: Partial<AttendanceRecord>) => {
    if (!editItem) return
    const result = await update(editItem.id, data)
    if (result) toast.success('Attendance record updated!')
    setEditItem(null)
  }

  const handleDelete = async (id: string) => {
    const ok = await remove(id)
    if (ok) toast.success('Attendance record deleted!')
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
          <AttendanceModal
            onClose={() => { setShowModal(false); setEditItem(null) }}
            onSave={editItem ? handleUpdate : handleCreate}
            initial={editItem ?? undefined}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Attendance</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Track your lecture attendance and stay on top of requirements.</p>
        </div>
        <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          Add Lecture
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Classes", value: String(items.length), icon: CalendarCheck, color: 'text-primary', bg: 'bg-primary-light' },
          { label: 'Overall', value: `${overallPercentage}%`, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-100' },
          { label: 'Present', value: String(presentCount), icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-100' },
          { label: 'Absent', value: String(items.filter(a => a.status === 'absent').length), icon: AlertCircle, color: 'text-orange-600', bg: 'bg-orange-100' },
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
          <CardTitle>Attendance History</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => setShowModal(true)}>
            <Plus className="h-4 w-4 mr-1" /> Log Class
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
              icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><CalendarCheck className="h-8 w-8 text-muted" /></div>}
              title="No attendance records"
              description="Add your lecture schedule to start tracking your attendance."
              action={{ label: 'Add Lecture', onClick: () => setShowModal(true), variant: 'primary' }}
            />
          )}
          {!isLoading && items.length > 0 && (
            <div className="space-y-2">
              {items.map(item => (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl border-2 border-border-light hover:border-primary/20 transition-colors group flex-wrap">
                  <Clock className="h-4 w-4 text-muted flex-shrink-0" />
                  <span className="flex-1 text-sm font-medium text-text min-w-0 truncate">{item.subject}</span>
                  {item.date && <span className="text-xs text-muted flex-shrink-0">{String(item.date)}</span>}
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold capitalize flex-shrink-0 ${
                    item.status === 'present' ? 'bg-green-100 text-green-700' : item.status === 'absent' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {String(item.status || 'present')}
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