import React from 'react'
import { cn } from '../../lib/ui'
import styles from './stack.module.css'

export type StackAlign = 'baseline' | 'center' | 'end' | 'start' | 'stretch'
export type StackDirection = 'column' | 'column-reverse' | 'row' | 'row-reverse'
export type StackGap = 'lg' | 'md' | 'none' | 'sm' | 'xl'
export type StackJustify = 'between' | 'center' | 'end' | 'start'

export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  readonly align?: StackAlign
  readonly as?: React.ElementType
  readonly direction?: StackDirection
  readonly gap?: StackGap
  readonly justify?: StackJustify
}

export function Stack({
  className,
  align = 'start',
  direction = 'column',
  gap = 'md',
  justify = 'start',
  as: Component = 'div',
  ...props
}: Readonly<StackProps>) {
  return (
    <Component
      className={cn(styles.stack, className)}
      data-align={align}
      data-direction={direction}
      data-gap={gap}
      data-justify={justify}
      {...props}
    />
  )
}

export function HStack({ className, ...props }: Readonly<StackProps>) {
  return <Stack direction="row" align="center" {...props} className={cn(className)} />
}

export function VStack({ className, ...props }: Readonly<StackProps>) {
  return <Stack direction="column" align="start" {...props} className={cn(className)} />
}
