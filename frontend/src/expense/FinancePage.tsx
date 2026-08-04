import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button } from '@/components/ui'
import { Wallet, PiggyBank, TrendingUp, DollarSign, CreditCard, Plus, Trash2, Pencil, X, Loader2 } from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'

interface ExpenseItem {
  id: string
  title: string
  amount?: number
  category?: string
  type?: 'expense' | 'income'
  [key: string]: unknown
}

function ExpenseModal({ onClose, onSave, initial }: { onClose: () => void; onSave: (data: Partial<ExpenseItem>) => Promise<void>; initial?: ExpenseItem }) {
  const [title, setTitle] = React.useState(initial?.title ?? '')
  const [amount, setAmount] = React.useState(Number(initial?.amount) || 0)
  const [type, setType] = React.useState<'expense' | 'income'>((initial?.type as 'expense' | 'income') ?? 'expense')
  const [category, setCategory] = React.useState(typeof initial?.category === 'string' ? initial.category : 'General')
  const [saving, setSaving] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    await onSave({ title: title.trim(), amount: Number(amount), type, category })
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
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Transaction' : 'Add Transaction'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Title</label>
            <input className="input" placeholder="Transaction title..." value={title} onChange={e => setTitle(e.target.value)} autoFocus required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Amount ($)</label>
            <input className="input" type="number" step="0.01" value={amount} onChange={e => setAmount(Number(e.target.value))} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Type</label>
            <select className="input" value={type} onChange={e => setType(e.target.value as 'expense' | 'income')}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Category</label>
            <input className="input" placeholder="Food, Books, Rent..." value={category} onChange={e => setCategory(e.target.value)} />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={saving}>
              {initial ? 'Save Changes' : 'Add Transaction'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export function FinancePage() {
  const { items, isLoading, error, create, update, remove } = useApiResource<ExpenseItem>('/finance')
  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<ExpenseItem | null>(null)

  const totalExpense = items.filter(i => i.type !== 'income').reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0)
  const totalIncome = items.filter(i => i.type === 'income').reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0)
  const balance = totalIncome - totalExpense

  const handleCreate = async (data: Partial<ExpenseItem>) => {
    const result = await create(data)
    if (result) toast.success('Transaction added!')
  }

  const handleUpdate = async (data: Partial<ExpenseItem>) => {
    if (!editItem) return
    const result = await update(editItem.id, data)
    if (result) toast.success('Transaction updated!')
    setEditItem(null)
  }

  const handleDelete = async (id: string) => {
    const ok = await remove(id)
    if (ok) toast.success('Transaction deleted!')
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
          <ExpenseModal
            onClose={() => { setShowModal(false); setEditItem(null) }}
            onSave={editItem ? handleUpdate : handleCreate}
            initial={editItem ?? undefined}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Finance</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Track expenses, manage budgets, and grow your savings.</p>
        </div>
        <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          Add Transaction
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Balance', value: `$${balance.toFixed(2)}`, icon: Wallet, color: 'text-primary', bg: 'bg-primary-light' },
          { label: 'Income', value: `$${totalIncome.toFixed(2)}`, icon: PiggyBank, color: 'text-green-600', bg: 'bg-green-100' },
          { label: 'Expenses', value: `$${totalExpense.toFixed(2)}`, icon: CreditCard, color: 'text-red-600', bg: 'bg-red-100' },
          { label: 'Transactions', value: String(items.length), icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-100' },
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
          <CardTitle>Recent Transactions</CardTitle>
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
              icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><DollarSign className="h-8 w-8 text-muted" /></div>}
              title="No transactions yet"
              description="Your income and expenses will appear here."
              action={{ label: 'Add Transaction', onClick: () => setShowModal(true), variant: 'primary' }}
            />
          )}
          {!isLoading && items.length > 0 && (
            <div className="space-y-2">
              {items.map(item => (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl border-2 border-border-light hover:border-primary/20 transition-colors group flex-wrap">
                  <DollarSign className="h-4 w-4 text-muted flex-shrink-0" />
                  <span className="flex-1 text-sm font-medium text-text min-w-0 truncate">{item.title}</span>
                  {item.category && <span className="text-xs text-muted truncate max-w-[100px]">{String(item.category)}</span>}
                  <span className={`text-sm font-bold flex-shrink-0 ${item.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {item.type === 'income' ? '+' : '-'}${Math.abs(Number(item.amount) || 0).toFixed(2)}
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