import * as React from 'react'
import { cn } from '@/utils/cn'

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  isLoading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]'

    const variants = {
      primary: 'bg-primary text-white hover:bg-primary-hover focus-visible:ring-primary',
      secondary: 'bg-secondary text-text hover:bg-secondary-hover focus-visible:ring-secondary',
      outline: 'border-2 border-border bg-transparent hover:bg-border-light focus-visible:ring-border',
      ghost: 'bg-transparent hover:bg-border-light focus-visible:ring-border',
      destructive: 'bg-error text-white hover:bg-red-600 focus-visible:ring-error',
    }

    const sizes = {
      sm: 'rounded-lg px-3 py-1.5 text-xs',
      md: 'rounded-xl px-5 py-3 text-sm',
      lg: 'rounded-xl px-6 py-4 text-base',
      xl: 'rounded-2xl px-8 py-5 text-lg',
    }

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    )
  }
)
Button.displayName = 'Button'

export { Button }