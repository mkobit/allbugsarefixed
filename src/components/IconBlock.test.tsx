/* eslint-disable functional/immutable-data -- react-dom/client reads the DOM from global objects. */
import { describe, expect, it } from 'bun:test'
import { Zap, type LucideIcon } from 'lucide-react'
import React, { act } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { JSDOM } from 'jsdom'
import IconBlock from './IconBlock'

describe('IconBlock in a hydrated island', () => {
  it('keeps the server icon when the component reference is lost in serialization', async () => {
    const dom = new JSDOM(`<div id="root">${renderToString(<IconBlock icon={Zap} label="Fast" />)}</div>`)
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true, document: dom.window.document, window: dom.window })
    const root = dom.window.document.getElementById('root') as HTMLElement
    const serverMarkup = root.innerHTML
    expect(root.querySelector('svg')).not.toBeNull()

    // Astro sends the keys of a component object, with null in place of its symbol and functions.
    const lost = { $$typeof: null, render: null } as unknown as LucideIcon
    await act(async () => {
      hydrateRoot(root, <IconBlock icon={lost} label="Fast" />)
    })

    expect(root.innerHTML).toBe(serverMarkup)
    delete (globalThis as { document?: unknown }).document
    delete (globalThis as { window?: unknown }).window
  })
})
