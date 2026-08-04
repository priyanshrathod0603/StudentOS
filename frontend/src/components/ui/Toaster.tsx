'use client'

import { Toaster as SonnerToaster } from 'sonner'

export function Toaster() {
  return (
    <SonnerToaster
      theme="light"
      className="toaster-group"
      toastOptions={{
        classNames: {
          toast: 'rounded-2xl border-2 border-border-light bg-card px-4 py-3 shadow-xl',
          description: 'text-muted',
          actionButton: 'btn btn-secondary',
          cancelButton: 'btn btn-ghost',
        },
      }}
    />
  )
}