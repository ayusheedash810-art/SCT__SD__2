import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-xl border-2 px-3 py-1 text-xs font-bold font-mono transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground shadow-[0_2px_0_0_hsl(var(--primary)_/_0.3)]",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground shadow-[0_2px_0_0_hsl(var(--secondary)_/_0.3)]",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground shadow-[0_2px_0_0_hsl(var(--destructive)_/_0.3)]",
        outline: "text-foreground",
        success:
          "border-transparent bg-success text-success-foreground shadow-[0_2px_0_0_hsl(var(--success)_/_0.3)]",
        warning:
          "border-transparent bg-warning text-warning-foreground shadow-[0_2px_0_0_hsl(var(--warning)_/_0.3)]",
        info:
          "border-transparent bg-info text-info-foreground shadow-[0_2px_0_0_hsl(var(--info)_/_0.3)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
