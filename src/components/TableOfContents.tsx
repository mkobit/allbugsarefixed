import { useEffect, useRef, useState } from 'react'
import type { MarkdownHeading } from 'astro'
import styles from './TableOfContents.module.css'

interface Props {
  readonly headings: readonly MarkdownHeading[]
}

const MAX_DEPTH = 3
const TITLE = 'On this page'

/** A heading is current when its top edge is above this line below the viewport top, in pixels. */
const ACTIVE_LINE = 96

export function TableOfContents({ headings }: Readonly<Props>) {
  const filteredHeadings = headings.filter(h => h.depth <= MAX_DEPTH)
  const [activeHeadingId, setActiveHeadingId] = useState<string>()
  const disclosureRef = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const headingElements = headings
      .filter(h => h.depth <= MAX_DEPTH)
      .map(h => document.getElementById(h.slug))
      .filter((el): el is HTMLElement => el !== null)

    if (headingElements.length === 0) return

    const update = () => {
      // The last sections can be too short to reach the line.
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
      const current = atEnd
        ? headingElements.at(-1)
        : headingElements.findLast(el => el.getBoundingClientRect().top <= ACTIVE_LINE)
      setActiveHeadingId((current ?? headingElements[0])?.id)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [headings])

  if (filteredHeadings.length === 0) return null

  // Close the disclosure before the browser scrolls to the fragment, so the target position is correct.
  const closeDisclosure = () => disclosureRef.current?.removeAttribute('open')

  const list = (
    <ul className={styles.list}>
      {filteredHeadings.map((heading) => {
        const isActive = heading.slug === activeHeadingId

        return (
          <li
            key={heading.slug}
            className={styles.item}
            data-active={isActive}
            data-depth={heading.depth}
          >
            <a
              href={`#${heading.slug}`}
              aria-current={isActive ? 'location' : undefined}
              className={styles.link}
              onClick={closeDisclosure}
            >
              {heading.text}
            </a>
          </li>
        )
      })}
    </ul>
  )

  // CSS shows only one of the two presentations, based on the width of the article.
  return (
    <nav aria-label={TITLE}>
      <details ref={disclosureRef} className={styles.disclosure}>
        <summary className={styles.title}>{TITLE}</summary>
        {list}
      </details>
      <div className={styles.rail}>
        <h2 className={styles.title}>{TITLE}</h2>
        {list}
      </div>
    </nav>
  )
}
