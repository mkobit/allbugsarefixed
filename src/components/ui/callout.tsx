import React from 'react'
import { cn } from '../../lib/ui'
import styles from './callout.module.css'

export type CalloutType = 'error' | 'info' | 'tip' | 'warning'

const icons: Readonly<Record<CalloutType, string>> = {
  error: '🚫',
  info: 'ℹ️',
  tip: '💡',
  warning: '⚠️',
}

export interface CalloutProps extends React.HTMLAttributes<HTMLDivElement> {
  readonly title?: string
  readonly type?: CalloutType
}

export function Callout({ className, title, type = 'info', children, ...props }: Readonly<CalloutProps>) {
  return (
    <div className={cn(styles.callout, className)} data-variant={type} {...props}>
      <div className={styles.icon}>{icons[type]}</div>
      <div className={styles.content}>
        {title && <h3>{title}</h3>}
        <div className="article-prose" data-size="sm">
          {children}
        </div>
      </div>
    </div>
  )
}
