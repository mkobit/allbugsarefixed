import { describe, expect, it } from 'bun:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { JSDOM } from 'jsdom'
import { Badge } from './badge'
import { Button } from './button'
import { Link } from './link'

const render = (node: React.ReactElement) =>
  new JSDOM(renderToStaticMarkup(node)).window.document.body.firstElementChild as HTMLElement

describe('UI primitive variant attributes', () => {
  it('exposes the badge variant', () => {
    expect(render(<Badge>a</Badge>).dataset.variant).toBe('default')
    expect(render(<Badge variant="solid">a</Badge>).dataset.variant).toBe('solid')
  })

  it('exposes button variant, size and width', () => {
    expect({ ...render(<Button>a</Button>).dataset }).toMatchObject({ fullWidth: 'false', size: 'md', variant: 'primary' })
    expect({ ...render(<Button fullWidth size="sm" variant="outline">a</Button>).dataset })
      .toMatchObject({ fullWidth: 'true', size: 'sm', variant: 'outline' })
  })

  it('exposes the link variant and keeps caller classes', () => {
    const link = render(<Link className="extra" href="#a" variant="nav">a</Link>)
    expect(link.dataset.variant).toBe('nav')
    expect(link.classList.contains('extra')).toBe(true)
  })
})
