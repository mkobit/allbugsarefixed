import React from 'react'
import { getLabelMetadata, type LabelId } from '../lib/labels'
import { topicHref } from '../lib/topics'
import styles from './LabelBadge.module.css'

// LabelBadge: Renders a classifier label for a blog post, linked to its topic page.
// Not to be confused with Callouts, which are content annotations.
interface LabelBadgeProps {
  readonly id: LabelId
}

export const LabelBadge: React.FC<LabelBadgeProps> = ({ id }) => {
  const metadata = getLabelMetadata(id)

  if (!metadata) return null

  return (
    <a className={styles.badge} href={topicHref(id)} title={metadata.description}>
      {metadata.label}
    </a>
  )
}
