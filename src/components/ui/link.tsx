import React from 'react'
import { DataInteractive } from '@headlessui/react'
import { cn } from '../../lib/ui'
import styles from './link.module.css'

export type LinkVariant = 'default' | 'nav' | 'primary' | 'unstyled'

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  readonly variant?: LinkVariant
}

export function Link({ className, variant = 'default', ...props }: Readonly<LinkProps>) {
  return (
    <DataInteractive>
      <a className={cn(styles.link, className)} data-variant={variant} {...props} />
    </DataInteractive>
  )
}
