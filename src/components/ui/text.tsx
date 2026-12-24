import React from 'react'
import { cn } from '../../lib/ui'
import styles from './text.module.css'

export type TextSize = 'base' | 'lg' | 'sm' | 'xs'
export type TextVariant = 'default' | 'dim' | 'mono' | 'muted'

export interface TextProps extends React.HTMLAttributes<HTMLParagraphElement> {
  readonly as?: React.ElementType
  readonly size?: TextSize
  readonly variant?: TextVariant
}

export function Text({ className, variant = 'default', size = 'base', as: Component = 'p', ...props }: Readonly<TextProps>) {
  return <Component className={cn(styles.text, className)} data-size={size} data-variant={variant} {...props} />
}
