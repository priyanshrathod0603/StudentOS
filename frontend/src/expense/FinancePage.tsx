import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button, Badge, Select, Input } from '@/components/ui'
import {
  Wallet, PiggyBank, TrendingUp, DollarSign, CreditCard, Plus, Trash2, Pencil, X, Loader2,
  PieChart, BarChart3, Target, Search, RotateCw, ArrowUpRight,
  Shield, Banknote, UserPlus, Users, ArrowRightLeft, ChevronDown, ChevronUp
} from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'
import { cn } from '@/utils/cn'
import { eventEmitter, DASHBOARD_EVENTS } from '@/utils/eventEmitter'
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from 'recharts'

// Tabs components (inline since not in ui)
const Tabs = ({ value, onValueChange, children, className }: { 
  value: string
  onValueChange: (value: string) => void
  children: React.ReactNode
  className?: string
}) => <div className={className}>{children}</div>

const TabsList = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={className} role="tablist">{children}</div>

const TabsTrigger = ({ value, children, className, ...props }: { 
  value: string
  children: React.ReactNode
  className?: string
  onClick?: () => void
}) => (
  <button
    role="tab"
    className={className}
    aria-selected={false}
    onClick={props.onClick}
    {...props}
  >
    {children}
  </button>
)

const TabsContent = ({ value, activeValue, children, className }: { 
  value: string
  activeValue: string
  children: React.ReactNode
  className?: string
}) => value === activeValue ? <div className={className} role="tabpanel">{children}</div> : null

type TransactionType = 'expense' | 'income' | 'investment' | 'savings' | 'borrow' | 'lend'
type AccountType = 'wallet' | 'bank' | 'upi' | 'card' | 'cash' | 'investment' | 'savings'

interface FinanceTransaction {
  id: string
  title: string
  amount?: number
  category?: string
  type?: TransactionType
  account?: string
  accountId?: string
  date?: string
  notes?: string
  recurring?: boolean
  recurringPeriod?: 'daily' | 'weekly' | 'monthly' | 'yearly'
  [key: string]: unknown
}

interface WalletAccount {
  id: string
  name: string
  type: AccountType
  balance: number
  currency: string
  isDefault: boolean
  [key: string]: unknown
}

interface Budget {
  id: string
  category: string
  spent: number
}

interface SavingGoal {
  id: string
  name: string
  target: number
  current: number
  deadline?: string
  icon?: string
}

interface FriendBalance {
  id: string
  name: string
  type: 'borrow' | 'lend'
  amount: number
  settled: boolean
  date?: string
}

function TransactionModal({
  onClose,
  onSave,
  initial,
  accounts
}: {
  onClose: () => void
  onSave: (data: Partial<FinanceTransaction>) => Promise<boolean>
  initial?: FinanceTransaction
  accounts: WalletAccount[]
}) {
  const [title, setTitle] = React.useState(initial?.title ?? '')
  const [amount, setAmount] = React.useState(Number(initial?.amount) || 0)
  const [type, setType] = React.useState<TransactionType>((initial?.type as TransactionType) || 'expense')
  const [category, setCategory] = React.useState(typeof initial?.category === 'string' ? initial.category : '')
  const [accountId, setAccountId] = React.useState(initial?.accountId ?? '')
  const [date, setDate] = React.useState(typeof initial?.date === 'string' ? initial.date : new Date().toISOString().split('T')[0])
  const [notes, setNotes] = React.useState(typeof initial?.notes === 'string' ? initial.notes : '')
  const [recurring, setRecurring] = React.useState(initial?.recurring ?? false)
  const [recurringPeriod, setRecurringPeriod] = React.useState<'daily' | 'weekly' | 'monthly' | 'yearly'>((initial?.recurringPeriod as any) || 'monthly')
  const [saving, setSaving] = React.useState(false)
  const [formError, setFormError] = React.useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !Number.isFinite(amount) || amount <= 0 || !type || !category.trim() || !accountId || !date) {
      setFormError('Enter a title, positive amount, type, category, account, and date.')
      return
    }
    setFormError('')
    setSaving(true)
    // Convert date to full ISO string with current time
    const fullDate = new Date(date).toISOString()
    const saved = await onSave({ title: title.trim(), amount: Number(amount), type, category: category.trim(), accountId, date: fullDate, notes, recurring, recurringPeriod })
    setSaving(false)
    if (saved) onClose()
  }

  const typeLabels: Record<TransactionType, string> = {
    expense: 'Expense',
    income: 'Income',
    investment: 'Investment',
    savings: 'Savings',
    borrow: 'Borrowed',
    lend: 'Lent',
  }

  const typeColors: Record<TransactionType, string> = {
    expense: 'bg-red-100 text-red-700',
    income: 'bg-green-100 text-green-700',
    investment: 'bg-purple-100 text-purple-700',
    savings: 'bg-blue-100 text-blue-700',
    borrow: 'bg-orange-100 text-orange-700',
    lend: 'bg-emerald-100 text-emerald-700',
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
          <h2 className="text-xl font-bold text-text">{initial ? 'Edit Transaction' : 'Add Transaction'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Title *</label>
            <input className="input" placeholder="Transaction title..." value={title} onChange={e => setTitle(e.target.value)} autoFocus required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Amount *</label>
              <input className="input" type="number" step="0.01" min="0.01" value={amount} onChange={e => setAmount(Number(e.target.value))} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Type *</label>
              <select className="input" value={type} onChange={e => setType(e.target.value as TransactionType)}>
                {Object.entries(typeLabels).map(([value, label]) => (
                  <option key={value} value={value} className={typeColors[value as TransactionType]}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Category *</label>
              <input className="input" value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g., Salary" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Account *</label>
              <Select
                value={accountId}
                onChange={e => setAccountId(e.target.value)}
                options={accounts.map(a => ({ value: a.id, label: a.name }))}
                placeholder="Select account..."
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Date *</label>
            <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} required />
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Notes</label>
            <textarea className="input min-h-[80px] resize-y" placeholder="Add notes..." value={notes} onChange={e => setNotes(e.target.value)} />
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="recurring" checked={recurring} onChange={e => setRecurring(e.target.checked)} className="checkbox" />
            <label htmlFor="recurring" className="text-sm text-text">Recurring transaction</label>
          </div>

          {recurring && (
            <div>
              <label className="block text-sm font-medium text-text mb-1">Repeat Every</label>
              <select className="input" value={recurringPeriod} onChange={e => setRecurringPeriod(e.target.value as any)}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          )}

          {formError && <p className="text-sm text-red-600" role="alert">{formError}</p>}

          <div className="flex gap-3 pt-2 border-t">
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

function StatCard({ label, value, icon: Icon, color, bg, trend, prefix = '$' }: {
  label: string
  value: number
  icon: React.ComponentType<{ className?: string }>
  color: string
  bg: string
  trend?: { value: string; positive: boolean }
  prefix?: string
}) {
  return (
    <Card variant="hover" padding="md">
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-medium text-muted truncate">{label}</p>
            <div className="flex items-end gap-2 mt-1">
              <p className="text-xl sm:text-2xl font-bold text-text">{prefix}{value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              {trend && (
                <span className={cn('text-xs font-semibold flex items-center gap-0.5', trend.positive ? 'text-green-600' : 'text-red-600')}>
                  <ArrowUpRight className="h-3 w-3" />
                  {trend.value}
                </span>
              )}
            </div>
          </div>
          <div className={`p-2 sm:p-2.5 rounded-xl ${bg} flex-shrink-0`}>
            <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${color}`} aria-hidden="true" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function BarChart({ data, labels, color }: { data: number[]; labels: string[]; color: string }) {
  if (data.length === 0) return <div className="h-full flex items-center justify-center"><span className="text-muted text-sm">No data</span></div>
  const chartData = data.map((value, i) => ({ value, label: labels[i] }))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsBarChart data={chartData} layout="vertical" margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
        <XAxis type="number" tick={{ fontSize: 10 }} />
        <YAxis dataKey="label" type="category" tick={{ fontSize: 10 }} width={80} />
        <Tooltip formatter={(value) => [`$${Number(value ?? 0).toFixed(2)}`, 'Amount']} />
        <Bar dataKey="value" fill={color} radius={[0, 4, 4, 0]} maxBarSize={30} />
      </RechartsBarChart>
    </ResponsiveContainer>
  )
}

function PieChartComponent({ data, colors, labels }: { data: number[]; colors: string[]; labels: string[] }) {
  const total = data.reduce((a, b) => a + b, 0)
  if (total === 0) return <div className="w-full h-full flex items-center justify-center"><span className="text-muted text-sm">No data</span></div>
  const chartData = data.map((value, i) => ({ value, name: labels[i], color: colors[i % colors.length] }))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsPieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={80}
          paddingAngle={2}
          dataKey="value"
          label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
          labelLine={false}
        >
          {chartData.map((entry, i) => (
            <Cell key={`cell-${i}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => [`$${Number(value ?? 0).toFixed(2)}`, 'Amount']} />
      </RechartsPieChart>
    </ResponsiveContainer>
  )
}

function WalletAccounts({ accounts, onCreate, onDelete }: { 
  accounts: WalletAccount[]; 
  onCreate: (data: Partial<WalletAccount>) => Promise<boolean>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [showAddModal, setShowAddModal] = React.useState(false)
  const [name, setName] = React.useState('')
  const [type, setType] = React.useState<AccountType>('wallet')
  const [balance, setBalance] = React.useState(0)
  const [saving, setSaving] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    const created = await onCreate({ name: name.trim(), type, balance: Number(balance) })
    setSaving(false)
    if (!created) return
    setShowAddModal(false)
    setName('')
    setBalance(0)
    setType('wallet')
  }

  return (
    <>
      <Card variant="hover" padding="lg">
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Wallet Accounts
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => setShowAddModal(true)}>
            <Plus className="h-4 w-4 mr-1" /> Add
          </Button>
        </CardHeader>
        <CardContent>
          {accounts.length === 0 ? (
            <div className="text-center py-8">
              <Wallet className="h-12 w-12 text-muted mx-auto mb-2" />
              <p className="text-muted">No accounts yet</p>
              <Button variant="primary" className="mt-2" onClick={() => setShowAddModal(true)}>Add First Account</Button>
            </div>
          ) : (
            <div className="space-y-3">
              {accounts.map(acc => (
                <div key={acc.id} className="flex items-center justify-between p-3 rounded-xl border border-border-light">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary-light text-primary">
                      <Wallet className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium text-text">{acc.name}</p>
                      <p className="text-xs text-muted capitalize">{acc.type}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-text">${acc.balance.toFixed(2)}</p>
                    <button 
                      onClick={() => onDelete(acc.id)} 
                      className="p-1 rounded-lg hover:bg-red-50 text-red-500 ml-2"
                      aria-label="Delete account"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              <div className="pt-2 border-t border-border-light">
                <div className="flex justify-between font-bold text-text">
                  <span>Total Balance</span>
                  <span>${accounts.reduce((a, b) => a + b.balance, 0).toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/70 backdrop-blur-sm" onClick={() => setShowAddModal(false)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="w-full max-w-md bg-background rounded-2xl border-2 border-border-light shadow-xl p-6 max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-text">Add Account</h2>
                <button onClick={() => setShowAddModal(false)} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
                  <X className="h-4 w-4 text-muted" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text mb-1">Name *</label>
                  <input className="input" placeholder="e.g., Main Wallet" value={name} onChange={e => setName(e.target.value)} autoFocus required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text mb-1">Type *</label>
                    <select className="input" value={type} onChange={e => setType(e.target.value as AccountType)}>
                      <option value="wallet">Wallet</option>
                      <option value="bank">Bank</option>
                      <option value="upi">UPI</option>
                      <option value="card">Card</option>
                      <option value="cash">Cash</option>
                      <option value="investment">Investment</option>
                      <option value="savings">Savings</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text mb-1">Initial Balance</label>
                    <input className="input" type="number" step="0.01" min="0" value={balance} onChange={e => setBalance(Number(e.target.value))} />
                  </div>
                </div>
                <div className="flex gap-3 pt-2 border-t">
                  <Button type="button" variant="outline" className="flex-1" onClick={() => setShowAddModal(false)}>Cancel</Button>
                  <Button type="submit" variant="primary" className="flex-1" isLoading={saving}>Add Account</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}

function BudgetOverview({ budgets }: { budgets: Budget[] }) {
  return (
    <Card variant="hover" padding="lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5 text-orange-500" />
          Budget Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        {budgets.length === 0 ? (
          <p className="text-center text-muted py-8">No budgets set. Add budgets to track spending limits.</p>
        ) : (
          <div className="space-y-4">
            {budgets.map(budget => (
                <div key={budget.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded bg-blue-100 text-blue-600"><Target className="h-4 w-4" /></div>
                      <span className="font-medium text-text">{budget.category}</span>
                    </div>
                    <span className="font-medium text-text">
                      ${budget.spent.toFixed(2)} spent
                    </span>
                  </div>
                </div>
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function SavingGoals({ goals }: { goals: SavingGoal[] }) {
  return (
    <Card variant="hover" padding="lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PiggyBank className="h-5 w-5 text-green-500" />
          Saving Goals
        </CardTitle>
      </CardHeader>
      <CardContent>
        {goals.length === 0 ? (
          <p className="text-center text-muted py-8">No saving goals yet. Create one to start saving!</p>
        ) : (
          <div className="space-y-4">
            {goals.map(goal => {
              const percentage = goal.target > 0 ? Math.min((goal.current / goal.target) * 100, 100) : 0
              return (
                <div key={goal.id} className="p-3 rounded-xl border border-border-light">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-green-100 text-green-600">
                        <PiggyBank className="h-4 w-4" />
                      </div>
                      <span className="font-medium text-text">{goal.name}</span>
                    </div>
                    <Badge variant={percentage >= 100 ? 'success' : 'secondary'}>
                      {percentage.toFixed(0)}%
                    </Badge>
                  </div>
                  <div className="h-2 bg-border-light rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full transition-all duration-500" style={{ width: `${percentage}%` }} />
                  </div>
                  <div className="flex justify-between text-xs text-muted mt-1">
                    <span>${goal.current.toFixed(2)} / ${goal.target.toFixed(2)}</span>
                    {goal.deadline && <span>Due: {new Date(goal.deadline).toLocaleDateString()}</span>}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function FriendBalances({ friends }: { friends: FriendBalance[] }) {
  const borrowTotal = friends.filter(f => f.type === 'borrow' && !f.settled).reduce((a, f) => a + f.amount, 0)
  const lendTotal = friends.filter(f => f.type === 'lend' && !f.settled).reduce((a, f) => a + f.amount, 0)

  return (
    <Card variant="hover" padding="lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-purple-500" />
          Friend Balances
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="p-4 rounded-xl bg-red-50 text-center">
            <p className="text-2xl font-bold text-red-600">${borrowTotal.toFixed(2)}</p>
            <p className="text-xs text-muted">You Owe</p>
          </div>
          <div className="p-4 rounded-xl bg-green-50 text-center">
            <p className="text-2xl font-bold text-green-600">${lendTotal.toFixed(2)}</p>
            <p className="text-xs text-muted">Owed to You</p>
          </div>
        </div>
        {friends.length === 0 ? (
          <p className="text-center text-muted py-4">No friend balances</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {friends.filter(f => !f.settled).map(friend => (
              <div key={friend.id} className="flex items-center justify-between p-3 rounded-xl border border-border-light">
                <div className="flex items-center gap-3">
                  <div className={cn('p-2 rounded-lg', friend.type === 'borrow' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600')}>
                    {friend.type === 'borrow' ? <ArrowRightLeft className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                  </div>
                  <div>
                    <p className="font-medium text-text">{friend.name}</p>
                    <p className="text-xs text-muted capitalize">{friend.type}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={cn('font-bold', friend.type === 'borrow' ? 'text-red-600' : 'text-green-600')}>
                    ${friend.amount.toFixed(2)}
                  </p>
                  {friend.date && <p className="text-xs text-muted">{new Date(friend.date).toLocaleDateString()}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function FinancePage() {
  const { items, isLoading, error, create, update, remove, fetchAll } = useApiResource<FinanceTransaction>('/finance')
  const { items: accounts, create: createAccount, remove: removeAccount, fetchAll: fetchAccounts } = useApiResource<WalletAccount>('/finance-accounts')
  const [showModal, setShowModal] = React.useState(false)
  const [editItem, setEditItem] = React.useState<FinanceTransaction | null>(null)
  const [activeTab, setActiveTab] = React.useState<'transactions' | 'accounts' | 'budgets' | 'goals' | 'friends' | 'analytics'>('transactions')
  const [filterType, setFilterType] = React.useState<TransactionType | 'all'>('all')
  const [filterAccount, setFilterAccount] = React.useState<string>('all')
  const [filterCategory, setFilterCategory] = React.useState<string>('all')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [dateRange, setDateRange] = React.useState<'today' | 'week' | 'month' | 'year' | 'all'>('all')
  const [sortBy, setSortBy] = React.useState<'date' | 'amount' | 'category'>('date')
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('desc')

  // Category spending is derived only from persisted expense transactions.
  const budgets: Budget[] = React.useMemo(() => {
    const categorySpending = new Map<string, number>()
    items.filter(t => t.type === 'expense' && t.category).forEach(t => {
      const cat = t.category!
      categorySpending.set(cat, (categorySpending.get(cat) || 0) + (Number(t.amount) || 0))
    })
    return Array.from(categorySpending.entries()).map(([category, spent], i) => ({
      id: String(i + 1),
      category,
      spent,
    }))
  }, [items])

  const goals: SavingGoal[] = []
  const friends: FriendBalance[] = []

  const categories = [...new Set(items.map(i => i.category).filter(Boolean))] as string[]
  const handleCreateAccount = async (data: Partial<WalletAccount>) => {
    const result = await createAccount(data)
    if (result) {
      toast.success('Account added!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
      return true
    }
    return false
  }

  const handleDeleteAccount = async (id: string) => {
    if (!confirm('Delete this account?')) return
    const ok = await removeAccount(id)
    if (ok) {
      toast.success('Account deleted!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
    }
  }

  const handleCreate = async (data: Partial<FinanceTransaction>) => {
    const result = await create(data)
    if (result) {
      toast.success('Transaction added!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
      await fetchAccounts()
      return true
    }
    return false
  }

  const handleUpdate = async (data: Partial<FinanceTransaction>) => {
    if (!editItem) return false
    const result = await update(editItem.id, data)
    if (result) {
      toast.success('Transaction updated!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
      setEditItem(null)
      await fetchAccounts()
      return true
    }
    return false
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this transaction?')) return
    const ok = await remove(id)
    if (ok) {
      toast.success('Transaction deleted!')
      eventEmitter.emit(DASHBOARD_EVENTS.DATA_CHANGED)
      await fetchAccounts()
    }
  }

  // Calculate totals
  const totalIncome = items.filter(i => i.type === 'income').reduce((a, i) => a + (Number(i.amount) || 0), 0)
  const totalExpense = items.filter(i => i.type === 'expense').reduce((a, i) => a + (Number(i.amount) || 0), 0)
  const balance = totalIncome - totalExpense

  // Expense by category
  const expenseByCategory = categories.map(cat => {
    const amount = items.filter(i => i.type === 'expense' && i.category === cat).reduce((a, i) => a + (Number(i.amount) || 0), 0)
    return { category: cat, amount }
  }).filter(c => c.amount > 0).sort((a, b) => b.amount - a.amount)

  // Monthly trend
  const now = new Date()
  const monthlyData = Array(12).fill(0)
  const monthlyIncome = Array(12).fill(0)
  items.forEach(i => {
    if (!i.date) return
    const date = new Date(i.date)
    if (date.getFullYear() === now.getFullYear()) {
      const idx = date.getMonth()
      if (i.type === 'income') monthlyIncome[idx] += Number(i.amount) || 0
      else monthlyData[idx] += Number(i.amount) || 0
    }
  })

  // Filter transactions
  const filteredItems = items.filter(item => {
    if (searchQuery && !item.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !item.category?.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !item.notes?.toLowerCase().includes(searchQuery.toLowerCase())) return false
    if (filterType !== 'all' && item.type !== filterType) return false
    if (filterAccount !== 'all' && item.accountId !== filterAccount) return false
    if (filterCategory !== 'all' && item.category !== filterCategory) return false
    if (dateRange !== 'all' && item.date) {
      const date = new Date(item.date)
      if (dateRange === 'today' && date.toDateString() !== new Date().toDateString()) return false
      if (dateRange === 'week') {
        const weekStart = new Date()
        weekStart.setDate(weekStart.getDate() - weekStart.getDay())
        if (date < weekStart || date > new Date()) return false
      }
      if (dateRange === 'month' && (date.getMonth() !== now.getMonth() || date.getFullYear() !== now.getFullYear())) return false
      if (dateRange === 'year' && date.getFullYear() !== now.getFullYear()) return false
    }
    return true
  })

  const sortedItems = [...filteredItems].sort((a, b) => {
    const order = sortOrder === 'asc' ? 1 : -1
    if (sortBy === 'date') {
      if (!a.date && !b.date) return 0
      if (!a.date) return 1 * order
      if (!b.date) return -1 * order
      return (new Date(a.date).getTime() - new Date(b.date).getTime()) * order
    }
    if (sortBy === 'amount') return ((Number(a.amount) || 0) - (Number(b.amount) || 0)) * order
    return (a.category || '').localeCompare(b.category || '') * order
  })

  const typeLabels: Record<TransactionType, string> = {
    expense: 'Expense',
    income: 'Income',
    investment: 'Investment',
    savings: 'Savings',
    borrow: 'Borrowed',
    lend: 'Lent',
  }
  const typeColors: Record<TransactionType, string> = {
    expense: 'bg-red-100 text-red-700',
    income: 'bg-green-100 text-green-700',
    investment: 'bg-purple-100 text-purple-700',
    savings: 'bg-blue-100 text-blue-700',
    borrow: 'bg-orange-100 text-orange-700',
    lend: 'bg-emerald-100 text-emerald-700',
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
          <TransactionModal
            onClose={() => { setShowModal(false); setEditItem(null) }}
            onSave={editItem ? handleUpdate : handleCreate}
            initial={editItem ?? undefined}
            accounts={accounts}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Finance</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Track expenses, manage budgets, and grow your savings.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { fetchAll(); toast.success('Refreshed!') }}>
            <RotateCw className="h-4 w-4 mr-1" /> Refresh
          </Button>
          <Button variant="primary" size="lg" onClick={() => setShowModal(true)}>
            <Plus className="h-5 w-5" aria-hidden="true" />
            Add Transaction
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
          <StatCard label="Balance" value={balance} icon={Wallet} color="text-primary" bg="bg-primary-light" prefix="" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <StatCard label="Income" value={totalIncome} icon={PiggyBank} color="text-green-600" bg="bg-green-100" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <StatCard label="Expenses" value={totalExpense} icon={CreditCard} color="text-red-600" bg="bg-red-100" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <StatCard label="Net Flow" value={balance} icon={ArrowRightLeft} color={balance >= 0 ? 'text-green-600' : 'text-red-600'} bg={balance >= 0 ? 'bg-green-100' : 'bg-red-100'} prefix="" />
        </motion.div>
      </div>

      <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as any)} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 gap-2">
          <TabsTrigger value="transactions" onClick={() => setActiveTab('transactions')} className="flex flex-col items-center gap-1 px-2 py-2">Transactions</TabsTrigger>
          <TabsTrigger value="accounts" onClick={() => setActiveTab('accounts')} className="flex flex-col items-center gap-1 px-2 py-2"><Wallet className="h-4 w-4" /> <span>Accounts</span></TabsTrigger>
          <TabsTrigger value="budgets" onClick={() => setActiveTab('budgets')} className="flex flex-col items-center gap-1 px-2 py-2"><Target className="h-4 w-4" /> <span>Budgets</span></TabsTrigger>
          <TabsTrigger value="goals" onClick={() => setActiveTab('goals')} className="flex flex-col items-center gap-1 px-2 py-2"><PiggyBank className="h-4 w-4" /> <span>Goals</span></TabsTrigger>
          <TabsTrigger value="friends" onClick={() => setActiveTab('friends')} className="flex flex-col items-center gap-1 px-2 py-2"><Users className="h-4 w-4" /> <span>Friends</span></TabsTrigger>
          <TabsTrigger value="analytics" onClick={() => setActiveTab('analytics')} className="flex flex-col items-center gap-1 px-2 py-2"><BarChart3 className="h-4 w-4" /> <span>Analytics</span></TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" activeValue={activeTab}>
          <Card variant="hover" padding="md">
            <CardContent className="pt-0">
              <div className="flex flex-col sm:flex-row gap-4 mb-4 flex-wrap">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted" />
                  <Input placeholder="Search transactions..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-12" />
                </div>
                <Select value={filterType} onChange={e => setFilterType(e.target.value as any)} options={[{ value: 'all', label: 'All Types' }, { value: 'expense', label: 'Expense' }, { value: 'income', label: 'Income' }, { value: 'investment', label: 'Investment' }, { value: 'savings', label: 'Savings' }, { value: 'borrow', label: 'Borrow' }, { value: 'lend', label: 'Lend' }]} placeholder="Type" className="w-full sm:w-36" />
                <Select value={filterAccount} onChange={e => setFilterAccount(e.target.value)} options={[{ value: 'all', label: 'All Accounts' }, ...accounts.map(a => ({ value: a.id, label: a.name }))]} placeholder="Account" className="w-full sm:w-36" />
                <Select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} options={[{ value: 'all', label: 'All Categories' }, ...categories.map(c => ({ value: c, label: c }))]} placeholder="Category" className="w-full sm:w-36" />
                <Select value={dateRange} onChange={e => setDateRange(e.target.value as any)} options={[{ value: 'all', label: 'All Time' }, { value: 'today', label: 'Today' }, { value: 'week', label: 'This Week' }, { value: 'month', label: 'This Month' }, { value: 'year', label: 'This Year' }]} placeholder="Date" className="w-full sm:w-36" />
                <div className="flex gap-1">
                  <Select value={sortBy} onChange={e => setSortBy(e.target.value as any)} options={[{ value: 'date', label: 'Date' }, { value: 'amount', label: 'Amount' }, { value: 'category', label: 'Category' }]} placeholder="Sort" className="w-full sm:w-28" />
                  <Button variant="outline" size="sm" onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
                    {sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="hover" padding="lg">
            <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
              <CardTitle>All Transactions</CardTitle>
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
                  icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><DollarSign className="h-8 w-8 text-muted" /></div>}
                  title="No transactions found"
                  description="Add a transaction or adjust your filters."
                  action={{ label: 'Add Transaction', onClick: () => setShowModal(true), variant: 'primary' }}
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
                      className="flex items-center gap-3 p-3 rounded-xl border-2 border-border-light hover:border-primary/20 transition-colors group flex-wrap"
                    >
                      <div className={cn('p-2 rounded-lg flex-shrink-0', typeColors[item.type || 'expense'])}>
                        <DollarSign className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium text-text truncate flex-1">{item.title}</p>
                          <Badge variant="outline" className={cn('gap-1', typeColors[item.type || 'expense'])}>
                            {typeLabels[item.type || 'expense']}
                          </Badge>
                          {item.category && (
                            <Badge variant="outline" className="bg-gray-100 text-gray-700">
                              {item.category}
                            </Badge>
                          )}
                          {item.account && (
                            <Badge variant="outline" className="bg-blue-100 text-blue-700 gap-1">
                              <Wallet className="h-3 w-3" />
                              {item.account}
                            </Badge>
                          )}
                          {item.recurring && (
                            <Badge variant="outline" className="bg-purple-100 text-purple-700 gap-1">
                              <RotateCw className="h-3 w-3" />
                              {item.recurringPeriod}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted flex flex-wrap items-center gap-2">
                          {item.date && <span>{new Date(item.date).toLocaleDateString()}</span>}
                          {item.notes && <span className="truncate max-w-[200px]">{item.notes}</span>}
                        </p>
                      </div>
                      <span className={cn('text-sm font-bold flex-shrink-0', item.type === 'income' || item.type === 'lend' ? 'text-green-600' : 'text-red-600')}>
                        {item.type === 'income' || item.type === 'lend' ? '+' : '-'}${Math.abs(Number(item.amount) || 0).toFixed(2)}
                      </span>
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
        </TabsContent>

        <TabsContent value="accounts" activeValue={activeTab}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <WalletAccounts accounts={accounts} onCreate={handleCreateAccount} onDelete={handleDeleteAccount} />
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Banknote className="h-5 w-5 text-green-500" />
                  Account Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {accounts.map(acc => (
                  <div key={acc.id} className="flex items-center justify-between p-3 rounded-xl border border-border-light">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary-light text-primary">
                        <Wallet className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium text-text">{acc.name}</p>
                        <p className="text-xs text-muted capitalize">{acc.type}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-text">${acc.balance.toFixed(2)}</p>
                      <p className="text-xs text-muted">{((acc.balance / accounts.reduce((a, b) => a + b.balance, 0)) * 100).toFixed(1)}% of total</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="budgets" activeValue={activeTab}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BudgetOverview budgets={budgets} />
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-orange-500" />
                  Budget Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                {budgets.length === 0 ? (
                  <p className="text-center text-muted py-8">No budget data</p>
                ) : (
                  <div className="space-y-4">
                    <div className="w-48 h-48 mx-auto">
                      <PieChartComponent
                        data={budgets.map(b => b.spent)}
                        colors={['#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#10B981']}
                        labels={budgets.map(b => b.category)}
                      />
                    </div>
                    <div className="space-y-2">
                      {budgets.map((b, i) => (
                        <div key={b.id} className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ['#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#10B981'][i % 6] }} />
                          <span className="text-sm font-medium text-text truncate flex-1">{b.category}</span>
                          <span className="text-sm text-muted">${b.spent.toFixed(2)} spent</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="goals" activeValue={activeTab}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SavingGoals goals={goals} />
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-green-500" />
                  Goals Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                {goals.length === 0 ? (
                  <p className="text-center text-muted py-8">No goals set</p>
                ) : (
                  <div className="space-y-4">
                    {goals.map(goal => {
                      const percentage = goal.target > 0 ? Math.min((goal.current / goal.target) * 100, 100) : 0
                      return (
                        <div key={goal.id} className="p-3 rounded-xl border border-border-light">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl">{goal.icon || '🎯'}</span>
                            <div className="flex-1">
                              <p className="font-medium text-text">{goal.name}</p>
                              <p className="text-xs text-muted">${goal.current.toFixed(2)} / ${goal.target.toFixed(2)}</p>
                            </div>
                            <Badge variant={percentage >= 100 ? 'success' : 'secondary'}>{percentage.toFixed(0)}%</Badge>
                          </div>
                          <div className="h-2 bg-border-light rounded-full overflow-hidden">
                            <div className="h-full bg-green-500 rounded-full transition-all duration-500" style={{ width: `${percentage}%` }} />
                          </div>
                          {goal.deadline && <p className="text-xs text-muted mt-1 text-right">Due: {new Date(goal.deadline).toLocaleDateString()}</p>}
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="friends" activeValue={activeTab}>
          <FriendBalances friends={friends} />
        </TabsContent>

        <TabsContent value="analytics" activeValue={activeTab}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  Monthly Income vs Expenses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <BarChart data={monthlyData} labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} color="#EF4444" />
                </div>
                <div className="flex items-center justify-between mt-4 text-sm">
                  <span className="text-muted">Expenses: ${monthlyData.reduce((a, b) => a + b, 0).toFixed(0)}</span>
                  <span className="text-muted">Income: ${monthlyIncome.reduce((a, b) => a + b, 0).toFixed(0)}</span>
                </div>
              </CardContent>
            </Card>

            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-green-500" />
                  Expense by Category
                </CardTitle>
              </CardHeader>
              <CardContent>
                {expenseByCategory.length === 0 ? (
                  <p className="text-center text-muted py-8">No expense data</p>
                ) : (
                  <div className="space-y-4">
                    <div className="w-48 h-48 mx-auto">
                      <PieChartComponent
                        data={expenseByCategory.slice(0, 6).map(c => c.amount)}
                        colors={['#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#10B981']}
                        labels={expenseByCategory.slice(0, 6).map(c => c.category)}
                      />
                    </div>
                    <div className="space-y-2">
                      {expenseByCategory.slice(0, 6).map((c, i) => (
                        <div key={c.category} className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ['#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#10B981'][i % 6] }} />
                          <span className="text-sm font-medium text-text truncate flex-1">{c.category}</span>
                          <span className="text-sm text-muted">${c.amount.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-500" />
                  Net Worth Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <BarChart
                    data={monthlyData.map((exp, i) => monthlyIncome[i] - exp)}
                    labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
                    color="#3B82F6"
                  />
                </div>
                <p className="text-sm text-muted text-center mt-4">Green = Savings, Red = Deficit</p>
              </CardContent>
            </Card>

            <Card variant="hover" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-purple-500" />
                  Financial Health
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-green-50">
                    <p className="text-sm text-muted">Savings Rate</p>
                    <p className="text-2xl font-bold text-green-600">{totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome * 100).toFixed(1) : 0}%</p>
                  </div>
                  <div className="p-4 rounded-xl bg-blue-50">
                    <p className="text-sm text-muted">Expense Ratio</p>
                    <p className="text-2xl font-bold text-blue-600">{totalIncome > 0 ? (totalExpense / totalIncome * 100).toFixed(1) : 0}%</p>
                  </div>
                  <div className="p-4 rounded-xl bg-purple-50">
                    <p className="text-sm text-muted">Investment %</p>
                    <p className="text-2xl font-bold text-purple-600">{totalIncome > 0 ? (items.filter(i => i.type === 'investment').reduce((a, i) => a + (Number(i.amount) || 0), 0) / totalIncome * 100).toFixed(1) : 0}%</p>
                  </div>
                  <div className="p-4 rounded-xl bg-orange-50">
                    <p className="text-sm text-muted">Debt to Income</p>
                    <p className="text-2xl font-bold text-orange-600">{totalIncome > 0 ? (items.filter(i => i.type === 'borrow').reduce((a, i) => a + (Number(i.amount) || 0), 0) / totalIncome * 100).toFixed(1) : 0}%</p>
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-border-light">
                  <h4 className="font-medium text-text mb-2">Recommendations</h4>
                  <ul className="text-sm text-muted space-y-1">
                    {totalIncome > 0 && (totalIncome - totalExpense) / totalIncome < 0.2 && <li>• Consider increasing savings rate to 20%+</li>}
                    {totalExpense > totalIncome && <li>• Expenses exceed income - review spending</li>}
                    {items.filter(i => i.type === 'investment').reduce((a, i) => a + (Number(i.amount) || 0), 0) / (totalIncome || 1) < 0.1 && totalIncome > 0 && <li>• Consider investing 10%+ of income</li>}
                    {items.filter(i => i.type === 'borrow').reduce((a, i) => a + (Number(i.amount) || 0), 0) > 0 && <li>• Track borrowed amounts and set repayment plan</li>}
                    {items.filter(i => i.type === 'borrow' || i.type === 'lend').length === 0 && <li>• No friend balances - all settled! ✓</li>}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}
