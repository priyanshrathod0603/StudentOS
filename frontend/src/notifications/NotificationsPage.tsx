import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button, Badge, Input } from '@/components/ui'
import { 
  Bell, Send, FileText, ClipboardList, Wallet, CheckSquare, BookOpen, 
  Plus, Trash2, X, Loader2, Share2, Copy, AlertCircle, MessageSquare
} from 'lucide-react'
import { useApiResource } from '@/hooks/useApiResource'
import { toast } from 'sonner'
import { apiClient } from '@/services/api'
import { cn } from '@/utils/cn'

interface Notification {
  id: string
  title: string
  body?: string
  is_read?: boolean
  metadata?: Record<string, unknown>
  created_at?: string
  [key: string]: unknown
}

interface ShareData {
  type: 'note' | 'assignment' | 'borrow' | 'lend' | 'todo' | 'study'
  title: string
  body: string
  url?: string
}

function generateWhatsAppLink(data: ShareData): string {
  const baseUrl = 'https://wa.me/'
  let text = ''
  
  switch (data.type) {
    case 'note':
      text = `📝 *Note: ${data.title}*\n\n${data.body}\n\nShared from StudentOS`
      break
    case 'assignment':
      text = `📋 *Assignment: ${data.title}*\n\n${data.body}\n\nShared from StudentOS`
      break
    case 'borrow':
      text = `💰 *Borrow Reminder*\n\n${data.title}\n${data.body}\n\nShared from StudentOS`
      break
    case 'lend':
      text = `💸 *Lending Reminder*\n\n${data.title}\n${data.body}\n\nShared from StudentOS`
      break
    case 'todo':
      text = `✅ *Task: ${data.title}*\n\n${data.body}\n\nShared from StudentOS`
      break
    case 'study':
      text = `📚 *Study Reminder: ${data.title}*\n\n${data.body}\n\nShared from StudentOS`
      break
  }
  
  return `${baseUrl}?text=${encodeURIComponent(text)}`
}

function ShareModal({ 
  onClose, 
  onShare,
  initialType,
  initialData
}: { 
  onClose: () => void; 
  onShare: (data: ShareData) => void;
  initialType?: ShareData['type'];
  initialData?: { title: string; body: string };
}) {
  const [shareType, setShareType] = React.useState<ShareData['type']>(initialType || 'note')
  const [title, setTitle] = React.useState(initialData?.title ?? '')
  const [body, setBody] = React.useState(initialData?.body ?? '')
  const [phone, setPhone] = React.useState('')
  const [generatedLink, setGeneratedLink] = React.useState('')

  const types: { value: ShareData['type']; label: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
    { value: 'note', label: 'Share Note', icon: FileText, color: 'text-blue-500' },
    { value: 'assignment', label: 'Share Assignment', icon: ClipboardList, color: 'text-purple-500' },
    { value: 'borrow', label: 'Borrow Reminder', icon: Wallet, color: 'text-red-500' },
    { value: 'lend', label: 'Lending Reminder', icon: Wallet, color: 'text-green-500' },
    { value: 'todo', label: 'Share Task', icon: CheckSquare, color: 'text-orange-500' },
    { value: 'study', label: 'Study Reminder', icon: BookOpen, color: 'text-teal-500' },
  ]

  const handleGenerate = () => {
    if (!title.trim()) return
    const link = generateWhatsAppLink({ type: shareType, title, body })
    setGeneratedLink(link)
  }

  const handleShare = () => {
    if (!generatedLink) return
    const data: ShareData = { type: shareType, title, body }
    onShare(data)
    window.open(generatedLink, '_blank')
    onClose()
  }

  const handleCopy = () => {
    if (!generatedLink) return
    navigator.clipboard.writeText(generatedLink)
    toast.success('Link copied to clipboard!')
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
          <h2 className="text-xl font-bold text-text">Share via WhatsApp</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-border-light transition-colors" aria-label="Close">
            <X className="h-4 w-4 text-muted" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-2">Select Type</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {types.map(t => {
                const Icon = t.icon
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => { setShareType(t.value); setGeneratedLink('') }}
                    className={cn(
                      'p-3 rounded-xl border-2 transition-all text-left',
                      shareType === t.value 
                        ? 'border-primary bg-primary-light' 
                        : 'border-border-light hover:border-primary/50'
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className={cn('h-5 w-5', t.color)} />
                      <span className="font-medium text-text">{t.label}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Title</label>
            <Input
              placeholder="Enter title..."
              value={title}
              onChange={e => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Message</label>
            <textarea
              className="input min-h-[100px] resize-y"
              placeholder="Enter message details..."
              value={body}
              onChange={e => setBody(e.target.value)}
            />
          </div>

          {generatedLink && (
            <div className="space-y-2 p-4 rounded-xl bg-primary-light border border-primary/20">
              <label className="block text-sm font-medium text-text mb-1">Generated Link</label>
              <div className="flex gap-2">
                <Input value={generatedLink} readOnly className="flex-1" />
                <Button variant="outline" onClick={handleCopy} aria-label="Copy link">
                  <Copy className="h-4 w-4" />
                </Button>
                <Button variant="primary" onClick={handleShare}>
                  <Send className="h-4 w-4 mr-1" />
                  Open WhatsApp
                </Button>
              </div>
              <p className="text-xs text-muted">Click "Open WhatsApp" to send or copy the link to share elsewhere.</p>
            </div>
          )}

          <div className="flex gap-3 pt-4 border-t border-border-light">
            <Button type="button" variant="outline" className="flex-1" onClick={() => { setGeneratedLink(''); onClose() }}>Cancel</Button>
            {!generatedLink ? (
              <Button type="button" variant="primary" className="flex-1" onClick={handleGenerate}>
                <Share2 className="h-4 w-4 mr-1" />
                Generate Link
              </Button>
            ) : (
              <Button type="button" variant="primary" className="flex-1" onClick={handleShare}>
                <Send className="h-4 w-4 mr-1" />
                Open WhatsApp
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

function NotificationCard({ notification }: { notification: Notification }) {
  const isRead = notification.is_read
  const metadata = notification.metadata as Record<string, unknown> | undefined
  const type = metadata?.type as string || 'general'
  const createdAt = notification.created_at ? new Date(notification.created_at).toLocaleDateString() : ''

  const typeConfig: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string; bg: string; label: string }> = {
    note: { icon: FileText, color: 'text-blue-500', bg: 'bg-blue-100', label: 'Note' },
    assignment: { icon: ClipboardList, color: 'text-purple-500', bg: 'bg-purple-100', label: 'Assignment' },
    finance: { icon: Wallet, color: 'text-green-500', bg: 'bg-green-100', label: 'Finance' },
    todo: { icon: CheckSquare, color: 'text-orange-500', bg: 'bg-orange-100', label: 'Task' },
    study: { icon: BookOpen, color: 'text-teal-500', bg: 'bg-teal-100', label: 'Study' },
    borrow: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-100', label: 'Borrow' },
    lend: { icon: AlertCircle, color: 'text-emerald-500', bg: 'bg-emerald-100', label: 'Lend' },
  }

  const config = typeConfig[type] || { icon: Bell, color: 'text-gray-500', bg: 'bg-gray-100', label: 'General' }
  const Icon = config.icon

  return (
    <div className={cn(
      'p-4 rounded-xl border-2 transition-colors',
      isRead ? 'border-border-light bg-background' : 'border-primary/20 bg-primary-light/30'
    )}>
      <div className="flex items-start gap-3">
        <div className={cn('p-2 rounded-lg flex-shrink-0', config.bg)}>
          <Icon className={cn('h-5 w-5', config.color)} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className={cn('font-semibold text-text truncate', !isRead && 'text-primary')}>{notification.title}</h3>
            <span className="text-xs text-muted whitespace-nowrap">{createdAt}</span>
          </div>
          {notification.body && <p className="text-sm text-muted mt-1 line-clamp-2">{notification.body}</p>}
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className={cn(config.bg, config.color)}>
              <Icon className="h-3 w-3" />
              {config.label}
            </Badge>
            {!isRead && (
              <Badge variant="secondary" className="bg-primary-light text-primary">
                New
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export function NotificationsPage() {
  const { items, isLoading, error, create, update, remove } = useApiResource<Notification>('/notifications')
  const [showShareModal, setShowShareModal] = React.useState(false)
  const [shareType, setShareType] = React.useState<ShareData['type']>('note')
  const [shareData, setShareData] = React.useState<{ title: string; body: string } | undefined>()

  const handleShare = (data: ShareData) => {
    create({ 
      title: `Shared: ${data.title}`, 
      body: `Shared ${data.type}: ${data.title}`,
      metadata: { shareType: 'share', originalType: data.type, ...data }
    })
  }

  const handleOpenShare = (type: ShareData['type'], data?: { title: string; body: string }) => {
    setShareType(type)
    setShareData(data)
    setShowShareModal(true)
  }

  const unreadCount = items.filter(n => !n.is_read).length

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 min-w-0"
    >
      <AnimatePresence>
        {showShareModal && (
          <ShareModal
            onClose={() => setShowShareModal(false)}
            onShare={handleShare}
            initialType={shareType}
            initialData={shareData}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text flex items-center gap-2">
            Notifications
            {unreadCount > 0 && (
              <Badge variant="secondary" className="bg-primary-light text-primary">
                {unreadCount} unread
              </Badge>
            )}
          </h1>
          <p className="text-muted mt-1 text-sm sm:text-base">Manage notifications and share via WhatsApp.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="primary" size="lg" onClick={() => handleOpenShare('note')}>
            <Send className="h-5 w-5" aria-hidden="true" />
            Share Note
          </Button>
          <Button variant="outline" size="lg" onClick={() => handleOpenShare('assignment')}>
            <ClipboardList className="h-5 w-5" aria-hidden="true" />
            Share Assignment
          </Button>
          <Button variant="outline" size="lg" onClick={() => handleOpenShare('todo')}>
            <CheckSquare className="h-5 w-5" aria-hidden="true" />
            Share Task
          </Button>
          <Button variant="outline" size="lg" onClick={() => handleOpenShare('study')}>
            <BookOpen className="h-5 w-5" aria-hidden="true" />
            Study Reminder
          </Button>
          <Button variant="outline" size="lg" onClick={() => handleOpenShare('borrow')}>
            <Wallet className="h-5 w-5" aria-hidden="true" />
            Borrow Reminder
          </Button>
        </div>
      </div>

      <Card variant="hover" padding="lg">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>All Notifications</CardTitle>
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
              icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><Bell className="h-8 w-8 text-muted" /></div>}
              title="No notifications"
              description="Your notifications will appear here."
            />
          )}
          {!isLoading && items.length > 0 && (
            <div className="space-y-3">
              {items.map(notification => (
                <NotificationCard key={notification.id} notification={notification} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card variant="hover" padding="lg">
        <CardHeader>
          <CardTitle>Quick Share Templates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { type: 'note', label: 'Share Note', icon: FileText, color: 'bg-blue-100 text-blue-600', desc: 'Share a note with a friend' },
              { type: 'assignment', label: 'Share Assignment', icon: ClipboardList, color: 'bg-purple-100 text-purple-600', desc: 'Send assignment details' },
              { type: 'todo', label: 'Share Task', icon: CheckSquare, color: 'bg-orange-100 text-orange-600', desc: 'Share a todo item' },
              { type: 'study', label: 'Study Reminder', icon: BookOpen, color: 'bg-teal-100 text-teal-600', desc: 'Remind yourself or others to study' },
              { type: 'borrow', label: 'Borrow Reminder', icon: Wallet, color: 'bg-red-100 text-red-600', desc: 'Remind friend to return money' },
              { type: 'lend', label: 'Lending Reminder', icon: Wallet, color: 'bg-green-100 text-green-600', desc: 'Remind about money lent' },
            ].map(t => {
              const Icon = t.icon
              return (
                <Button
                  key={t.type}
                  variant="outline"
                  className="h-auto p-4 text-left gap-3"
                  onClick={() => handleOpenShare(t.type as ShareData['type'])}
                >
                  <div className={cn('p-3 rounded-xl', t.color)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-text">{t.label}</p>
                    <p className="text-sm text-muted">{t.desc}</p>
                  </div>
                </Button>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}