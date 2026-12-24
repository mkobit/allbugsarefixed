import dynamicIconImports from 'lucide-react/dynamicIconImports.mjs'
import type { LucideIcon } from 'lucide-react'
import React, { Suspense, lazy, useMemo } from 'react'
import { isDynamicIconName } from './dynamic-icon.ts'
import { cn } from '../lib/ui'
import styles from './IconBlock.module.css'

// Design tokens for semantic colors
export type IconVariant = 'default' | 'brand' | 'success' | 'warning' | 'danger' | 'info'

const FallbackIcon = ({ className }: Readonly<{ className: string }>) => (
  <div className={cn(className, styles.fallback)} />
)

function ResolvedIcon({ icon, className }: Readonly<{ icon: LucideIcon | string, className: string }>) {
  // useMemo keeps the lazy() component identity stable across re-renders with
  // the same icon name -- calling lazy() fresh every render would remount the
  // Suspense boundary and re-trigger the dynamic import each time.
  const LazyIcon = useMemo(() => (isDynamicIconName(icon) ? lazy(dynamicIconImports[icon]) : null), [icon])

  if (typeof icon === 'string') {
    if (!LazyIcon) {
      return null
    }

    return (
      <Suspense fallback={<FallbackIcon className={className} />}>
        <LazyIcon className={className} aria-hidden="true" />
      </Suspense>
    )
  }

  const IconComponent = icon
  return <IconComponent className={className} aria-hidden="true" />
}

// A component reference cannot cross into a hydrated island: Astro serializes it to a plain object.
// TypeScript types a lucide-react component as a function, but it is an object at run time.
const isLostComponent = (icon: unknown) =>
  typeof icon === 'object' && icon !== null && !('$$typeof' in icon && icon.$$typeof)

interface IconBlockProps {
  readonly icon: LucideIcon | string
  readonly label?: string
  readonly variant?: IconVariant
}

export default function IconBlock({ icon, label, variant = 'default' }: Readonly<IconBlockProps>) {
  if (!icon) {
    return null
  }

  return (
    <div className={styles.block} data-variant={variant}>
      {isLostComponent(icon)
        // Keep the icon that the server drew. React leaves this markup alone during hydration.
        ? <span className={styles.slot} dangerouslySetInnerHTML={{ __html: '' }} suppressHydrationWarning />
        : <span className={styles.slot}><ResolvedIcon icon={icon} className={styles.icon} /></span>}
      {label && <span className={styles.label}>{label}</span>}
    </div>
  )
}
