import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-ring/50 focus-visible:ring-2 focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        // Filled dark/neutral button
        default: 'bg-foreground text-background hover:bg-foreground/90 active:bg-foreground/80',
        // Filled primary/blue button
        primary: 'bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80',
        // Outline neutral button
        outline: 'border border-border bg-background text-foreground hover:bg-muted active:bg-muted/80',
        // Outline primary/blue button
        'outline-primary': 'border border-primary bg-background text-primary hover:bg-primary/5 active:bg-primary/10',
        // Ghost/text button
        ghost: 'text-foreground hover:bg-muted active:bg-muted/80',
        // Ghost primary/blue button
        'ghost-primary': 'text-primary hover:bg-primary/5 active:bg-primary/10',
        // Link style
        link: 'text-primary underline-offset-4 hover:underline',
        // Secondary
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/70',
        // Destructive
        destructive: 'bg-destructive text-white hover:bg-destructive/90 active:bg-destructive/80',
      },
      size: {
        sm: 'h-8 px-3 text-sm gap-1.5 has-[>svg]:px-2.5',
        default: 'h-9 px-4 py-2 text-sm has-[>svg]:px-3',
        lg: 'h-11 px-6 text-base has-[>svg]:px-4',
        icon: 'size-9',
        'icon-sm': 'size-8',
        'icon-lg': 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

interface ButtonProps extends React.ComponentProps<'button'>,
  VariantProps<typeof buttonVariants> {
  asChild?: boolean
  loading?: boolean
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          {children}
        </>
      ) : (
        children
      )}
    </Comp>
  )
}

export { Button, buttonVariants }
