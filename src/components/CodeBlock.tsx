import React, { useRef, useState } from 'react'
import { Copy, Check, FileCode } from 'lucide-react'
import type { BundledLanguage } from 'shiki'
import { cn } from '../lib/ui'
import styles from './CodeBlock.module.css'

interface CodeBlockProps {
  readonly children?: React.ReactNode
  readonly className?: string
  readonly code?: string
  readonly html?: string
  readonly lang?: BundledLanguage | 'plaintext'
  readonly title?: string
  readonly showLineNumbers?: boolean | string
  readonly startLine?: number | string
  readonly [key: string]: unknown
}

export default function CodeBlock(props: CodeBlockProps) {
  const { title, lang = 'plaintext', code, html, children, className, showLineNumbers, startLine = 1, copy, ...rest } = props
  const showCopy = copy !== 'false' && copy !== false

  const dataAttrs = Object.fromEntries(
    Object.entries(rest).map(([key, value]) => [`data-${key}`, value]),
  )

  const [copied, setCopied] = useState(false)
  const codeRef = useRef<HTMLPreElement | HTMLDivElement>(null)

  const handleCopy = async () => {
    // If raw code is provided via prop (from remark plugin), use it.
    // Otherwise try to get text from ref (fallback).
    const textToCopy = code || (codeRef.current ? codeRef.current.innerText : '')

    if (textToCopy) {
      try {
        await navigator.clipboard.writeText(textToCopy)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
      catch (err) {
        console.error('Failed to copy code:', err)
      }
    }
  }

  const langLabel = lang === 'plaintext' ? 'Text' : lang

  return (
    // `not-prose` keeps article typography out of the widget.
    <div
      className={cn('not-prose', styles.root)}
      {...dataAttrs}
    >
      {/* Header Bar */}
      <div className={styles.header}>
        <div className={styles.group}>
          {title && <FileCode className={styles.fileIcon} />}
          {!title && (
            <span className={styles.lang}>{langLabel}</span>
          )}
          {title && <span className={styles.title}>{title}</span>}
        </div>

        <div className={styles.group}>
          {title && (
            <span className={styles.lang} data-position="end">{langLabel}</span>
          )}

          {showCopy && (
            <button
              type="button"
              onClick={handleCopy}
              className={styles.copy}
              data-copied={copied}
              aria-label="Copy code"
              title="Copy to clipboard"
            >
              {copied ? <Check className={styles.icon} /> : <Copy className={styles.icon} />}
            </button>
          )}
        </div>
      </div>

      {/* Code Content */}
      <div className={styles.body}>
        {html
          ? (
              <div
                ref={codeRef as React.RefObject<HTMLDivElement>}
                className={cn(
                  styles.content,
                  'shiki-container',
                  showLineNumbers && 'show-line-numbers',
                  className,
                )}
                style={{ '--_start-line': startLine } as React.CSSProperties}
                dangerouslySetInnerHTML={{ __html: html }}
              />
            )
          : (
              <pre
                ref={codeRef as React.RefObject<HTMLPreElement>}
                className={cn(styles.plain, className)}
              >
                {children || code}
              </pre>
            )}
      </div>
    </div>
  )
}
