import React from 'react'
import { cn } from '../../lib/ui'
import styles from './container.module.css'

export type ContainerSize = 'default' | 'full' | 'lg' | 'sm'

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  readonly size?: ContainerSize
}

export function Container({ className, size = 'default', ...props }: Readonly<ContainerProps>) {
  return <div className={cn(styles.container, className)} data-size={size} {...props} />
}
