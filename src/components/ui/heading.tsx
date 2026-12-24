import React from 'react'
import { cn } from '../../lib/ui'
import styles from './heading.module.css'

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  readonly as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  readonly level?: HeadingLevel
}

export function Heading({ className, level, as, children, id, ...props }: Readonly<HeadingProps>) {
  const Component = as ?? (`h${level || 1}` as React.ElementType)
  return (
    <Component id={id} className={cn(styles.heading, className)} data-level={level ?? 1} {...props}>
      {children}
      {id && (
        <a
          href={`#${id}`}
          className={styles.anchor}
          aria-label="Link to this section"
        >
          #
        </a>
      )}
    </Component>
  )
}
