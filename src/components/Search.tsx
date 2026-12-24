import React, { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Search as SearchIcon } from 'lucide-react'
import Fuse from 'fuse.js'
import { cn } from '../lib/ui'
import styles from './Search.module.css'

interface Post {
  readonly title: string
  readonly slug: string
  readonly description?: string
  readonly labels?: readonly string[]
}

interface SearchProps {
  readonly allPosts: readonly Post[]
  readonly className?: string
}

export function Search({ allPosts, className }: Readonly<SearchProps>) {
  const [searchQuery, setSearchQuery] = useState('')
  const [showSearchResults, setShowSearchResults] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  // Ties the popover to this input, so that two instances do not share an anchor.
  const anchorName = `--search-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  // Fuse instance
  const fuse = useMemo(
    () =>
      new Fuse(allPosts, {
        keys: ['title', 'description', 'labels'],
        threshold: 0.4,
      }),
    [allPosts],
  )

  const searchResults = searchQuery ? fuse.search(searchQuery).map(r => r.item) : []
  const isOpen = showSearchResults && searchQuery !== ''

  useEffect(() => {
    const popover = resultsRef.current
    const input = inputRef.current
    if (!popover || !input || popover.matches(':popover-open') === isOpen) return

    // `source` makes the input the invoker, so that a click on it does not dismiss the popover.
    if (isOpen) popover.showPopover({ source: input } as Parameters<HTMLElement['showPopover']>[0])
    else popover.hidePopover()
  }, [isOpen])

  return (
    <div
      className={cn(styles.search, className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setShowSearchResults(false)
      }}
    >
      <SearchIcon className={styles.icon} />
      <input
        ref={inputRef}
        type="text"
        placeholder="Search..."
        className={styles.input}
        style={{ anchorName } as React.CSSProperties}
        value={searchQuery}
        onChange={(e) => {
          setSearchQuery(e.target.value)
          setShowSearchResults(true)
        }}
        onClick={() => setShowSearchResults(true)}
        onFocus={() => setShowSearchResults(true)}
      />
      <div
        ref={resultsRef}
        className={styles.results}
        popover="auto"
        style={{ positionAnchor: anchorName } as React.CSSProperties}
        onToggle={(event) => {
          if (event.newState === 'closed') setShowSearchResults(false)
        }}
        // Keeps focus on the input while the reader clicks a result.
        onMouseDown={event => event.preventDefault()}
      >
        {searchResults.length > 0
          ? (
              searchResults.map(post => (
                <a key={post.slug} href={`/blog/${post.slug}/`} className={styles.resultItem}>
                  <div className={styles.resultTitle}>{post.title}</div>
                  {post.description && (
                    <div className={styles.resultDescription}>{post.description}</div>
                  )}
                </a>
              ))
            )
          : (
              <div className={styles.empty}>No results found</div>
            )}
      </div>
    </div>
  )
}
