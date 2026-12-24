import React from 'react'
import { cn } from '../../lib/ui'
import styles from './badge.module.css'

export type BadgeVariant = 'default' | 'outline' | 'solid'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  readonly variant?: BadgeVariant
}

export function Badge({ className, variant = 'default', ...props }: Readonly<BadgeProps>) {
  return <span className={cn(styles.badge, className)} data-variant={variant} {...props} />
}
