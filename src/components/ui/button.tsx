import React from 'react'
import { Button as HeadlessButton } from '@headlessui/react'
import { cn } from '../../lib/ui'
import styles from './button.module.css'

export type ButtonVariant = 'ghost' | 'link' | 'outline' | 'primary' | 'secondary'
export type ButtonSize = 'icon' | 'lg' | 'md' | 'sm'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  readonly asChild?: boolean
  readonly fullWidth?: boolean
  readonly size?: ButtonSize
  readonly variant?: ButtonVariant
}

export function Button({ className, fullWidth = false, size = 'md', variant = 'primary', ...props }: Readonly<ButtonProps>) {
  return (
    <HeadlessButton
      className={cn(styles.button, className)}
      data-full-width={fullWidth}
      data-size={size}
      data-variant={variant}
      {...props}
    />
  )
}
