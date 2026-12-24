import { useEffect, useState } from 'react'
import type { MarkdownHeading } from 'astro'
import styles from './TableOfContents.module.css'

interface Props {
  headings: MarkdownHeading[]
}

export function TableOfContents({ headings }: Props) {
  const filteredHeadings = headings.filter(h => h.depth <= 3)
  const [activeHeadingId, setActiveHeadingId] = useState<string>()

  useEffect(() => {
    const headingElements = headings
      .filter(h => h.depth <= 3)
      .map(h => document.getElementById(h.slug))
      .filter((el): el is HTMLElement => el !== null)

    if (headingElements.length === 0) return

    const observer = new IntersectionObserver(
      () => {
        const topEntry = headingElements.reduce<HTMLElement | undefined>((currentTop, header) => {
          const { bottom } = header.getBoundingClientRect()
          if (bottom < 0) return currentTop
          if (!currentTop) return header
          return bottom < currentTop.getBoundingClientRect().bottom ? header : currentTop
        }, undefined)
        if (topEntry) setActiveHeadingId(topEntry.id)
      },
      { threshold: 0.9 },
    )
    headingElements.forEach(header => observer.observe(header))

    return () => observer.disconnect()
  }, [headings])

  return (
    <nav>
      <h2 className={styles.title}>
        On this page
      </h2>
      <ul className={styles.list}>
        {filteredHeadings.map((heading) => {
          const isActive = heading.slug === activeHeadingId

          return (
            <li
              key={heading.slug}
              className={styles.item}
              data-active={isActive}
              style={{ paddingLeft: `${0.5 + (heading.depth - 2) * 1}rem` }}
            >
              <a
                href={`#${heading.slug}`}
                aria-current={isActive ? 'location' : undefined}
                className={styles.link}
              >
                {heading.text}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
