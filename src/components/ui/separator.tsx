import React from 'react'
import { cn } from '../../lib/ui'
import styles from './separator.module.css'

export function SlashSeparator({ className }: Readonly<{ className?: string }>) {
  return (
    <span className={cn(styles.slash, className)} aria-hidden="true">
      /
    </span>
  )
}
