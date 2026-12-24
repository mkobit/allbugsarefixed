import React from 'react'
import { cn } from '../../lib/ui'
import { formatDateToHumanString } from '../../lib/date'
import styles from './time.module.css'

export type TimeVariant = 'default' | 'muted'

export interface TimeProps extends React.TimeHTMLAttributes<HTMLTimeElement> {
  readonly date: Temporal.PlainDateLike | string
  readonly format?: boolean
  readonly variant?: TimeVariant
}

export function Time({ className, variant = 'default', date, format = true, children, ...props }: Readonly<TimeProps>) {
  const plainDate = date instanceof Temporal.PlainDate ? date : Temporal.PlainDate.from(date)
  const dateTimeString = plainDate.toString()
  const content = children || (format ? formatDateToHumanString(plainDate) : dateTimeString)

  return (
    <time dateTime={dateTimeString} className={cn(styles.time, className)} data-variant={variant} {...props}>
      {content}
    </time>
  )
}
