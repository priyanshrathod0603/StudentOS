import * as React from 'react'
import { cn } from '@/utils/cn'

export interface SeparatorProps extends React.HTMLAttributes<HTMLHRElement> {
  orientation?: 'horizontal' | 'vertical'
  decorative?: boolean
}

const Separator = React.forwardRef<HTMLHRElement, SeparatorProps>(
  ({ className, orientation = 'horizontal', decorative = true, ...props }, ref) => (
    <hr
      ref={ref}
      role={decorative ? 'none' : 'separator'}
      aria-orientation={decorative ? undefined : orientation}
      className={cn(
        'border-border-light',
        orientation === 'horizontal' ? 'w-full border-t-2' : 'h-full border-l-2',
        className
      )}
      {...props}
    />
  )
)
Separator.displayName = 'Separator'

export { Separator }