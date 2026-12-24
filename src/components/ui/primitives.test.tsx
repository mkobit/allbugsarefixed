import { describe, expect, it } from 'bun:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { JSDOM } from 'jsdom'
import { Badge } from './badge'
import { Button } from './button'
import { Callout } from './callout'
import { Container } from './container'
import { Heading } from './heading'
import { HStack, Stack } from './stack'
import { Text } from './text'
import { Time } from './time'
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

  it('exposes the callout type', () => {
    expect(render(<Callout>a</Callout>).dataset.variant).toBe('info')
    expect(render(<Callout type="error">a</Callout>).dataset.variant).toBe('error')
  })

  it('exposes the heading level and links to the section', () => {
    const heading = render(<Heading id="s" level={3}>a</Heading>)
    expect(heading.tagName).toBe('H3')
    expect(heading.dataset.level).toBe('3')
    expect(heading.querySelector('a')?.getAttribute('href')).toBe('#s')
  })

  it('exposes the text size and variant', () => {
    expect({ ...render(<Text>a</Text>).dataset }).toMatchObject({ size: 'base', variant: 'default' })
    expect({ ...render(<Text size="xs" variant="mono">a</Text>).dataset }).toMatchObject({ size: 'xs', variant: 'mono' })
  })

  it('renders a machine-readable date with its variant', () => {
    const time = render(<Time date="2024-01-02" variant="muted" />)
    expect(time.getAttribute('datetime')).toBe('2024-01-02')
    expect(time.dataset.variant).toBe('muted')
  })

  it('exposes the container size', () => {
    expect(render(<Container />).dataset.size).toBe('default')
    expect(render(<Container size="sm" />).dataset.size).toBe('sm')
  })

  it('exposes the stack layout, with row defaults for HStack', () => {
    expect({ ...render(<Stack />).dataset }).toMatchObject({ align: 'start', direction: 'column', gap: 'md', justify: 'start' })
    expect({ ...render(<HStack gap="lg" justify="center" />).dataset })
      .toMatchObject({ align: 'center', direction: 'row', gap: 'lg', justify: 'center' })
  })
})
