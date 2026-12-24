import React from 'react'
import { getLabelMetadata, type LabelId } from '../lib/labels'
import styles from './LabelBadge.module.css'

// LabelBadge: Renders a classifier label for a blog post.
// Not to be confused with Callouts, which are content annotations.
interface LabelBadgeProps {
  readonly id: LabelId
}

export const LabelBadge: React.FC<LabelBadgeProps> = ({ id }) => {
  const metadata = getLabelMetadata(id)

  if (!metadata) return null

  return (
    <span className={styles.badge} title={metadata.description}>
      {metadata.label}
    </span>
  )
}
