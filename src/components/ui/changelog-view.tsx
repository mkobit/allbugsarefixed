import React, { useMemo, useState } from 'react'
import type { ChangelogCategory, ChangelogData, ChangelogEntry } from '../../lib/changelog'
import { Badge } from './badge'
import { Button } from './button'
import styles from './changelog-view.module.css'

interface ChangelogViewProps {
  readonly data: ChangelogData
}

const CATEGORY_LABELS: Record<ChangelogCategory, string> = {
  'authoring-tooling': 'Authoring Tooling',
  'info': 'Info & Docs',
  'platform': 'Platform Features',
  'testing': 'Testing & CI',
}

const CATEGORY_BADGES: Record<ChangelogCategory, string> = {
  'authoring-tooling': 'Authoring',
  'info': 'Info',
  'platform': 'Platform',
  'testing': 'Testing',
}

function formatDate(isoString: string): string {
  try {
    return Temporal.Instant.from(isoString).toZonedDateTimeISO('UTC').toPlainDate().toString()
  }
  catch {
    return isoString.split('T')[0] ?? isoString
  }
}

export function ChangelogView({ data }: Readonly<ChangelogViewProps>) {
  const [selectedCategory, setSelectedCategory] = useState<ChangelogCategory | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const counts = useMemo(() => {
    return data.entries.reduce<Record<string, number>>(
      (acc, entry) => {
        const catCount = acc[entry.category] ?? 0
        return {
          ...acc,
          all: acc.all + 1,
          [entry.category]: catCount + 1,
        }
      },
      { all: 0 },
    )
  }, [data.entries])

  const filteredEntries = useMemo(() => {
    return data.entries.filter((entry: ChangelogEntry) => {
      if (selectedCategory !== 'all' && entry.category !== selectedCategory) {
        return false
      }
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase()
        const matchesTitle = entry.title.toLowerCase().includes(q)
        const matchesId = entry.id.toLowerCase().includes(q)
        return matchesTitle || matchesId
      }
      return true
    })
  }, [data.entries, selectedCategory, searchQuery])

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Changelog</h1>
          <p className={styles.intro}>
            Automated release log derived from closed beads issue history.
          </p>
        </div>
        <div className={styles.updated}>
          Last updated:
          {' '}
          <time dateTime={data.generatedAt}>
            {formatDate(data.generatedAt)}
          </time>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.filters}>
          <Button
            size="sm"
            variant={selectedCategory === 'all' ? 'primary' : 'outline'}
            onClick={() => setSelectedCategory('all')}
          >
            All (
            {counts.all ?? 0}
            )
          </Button>
          {(Object.keys(CATEGORY_LABELS) as ChangelogCategory[]).map(cat => (
            <Button
              key={cat}
              size="sm"
              variant={selectedCategory === cat ? 'primary' : 'outline'}
              onClick={() => setSelectedCategory(cat)}
            >
              {CATEGORY_LABELS[cat]}
              {' '}
              (
              {counts[cat] ?? 0}
              )
            </Button>
          ))}
        </div>

        <div className={styles.search}>
          <input
            className={styles.input}
            placeholder="Search changes..."
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.entries}>
        {filteredEntries.length === 0
          ? (
              <div className={styles.empty}>
                No changes match the selected filter.
              </div>
            )
          : (
              filteredEntries.map((entry: ChangelogEntry) => {
                return (
                  <div
                    key={entry.id}
                    className={styles.entry}
                  >
                    <div className={styles.summary}>
                      <span className={styles.id}>
                        {entry.id}
                      </span>
                      <span className={styles.entryTitle}>
                        {entry.title}
                      </span>
                    </div>
                    <div className={styles.meta}>
                      <Badge variant="outline" className={styles.category} data-category={entry.category}>
                        {CATEGORY_BADGES[entry.category]}
                      </Badge>
                      <time dateTime={entry.closedAt} className={styles.closed}>
                        {formatDate(entry.closedAt)}
                      </time>
                    </div>
                  </div>
                )
              })
            )}
      </div>
    </div>
  )
}
