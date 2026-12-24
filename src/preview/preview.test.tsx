import { describe, expect, it, mock } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseViewport, screenshotPath, selectTargets } from '../../scripts/capture-screenshots'
import { REACT_FIXTURES } from './fixtures'
import { componentPreview } from './integration'

const injectedPatterns = (command: 'build' | 'dev' | 'preview' | 'sync') => {
  const injectRoute = mock<(route: Readonly<{ pattern: string }>) => void>()
  const setup = componentPreview().hooks['astro:config:setup']
  setup?.({ command, injectRoute } as unknown as Parameters<NonNullable<typeof setup>>[0])
  return injectRoute.mock.calls.map(([route]) => route.pattern)
}

describe('component preview routes', () => {
  it('exist only on the development server', () => {
    expect(injectedPatterns('dev')).toEqual(['/preview/[...slug]'])
    expect(injectedPatterns('build')).toEqual([])
    expect(injectedPatterns('preview')).toEqual([])
    expect(injectedPatterns('sync')).toEqual([])
  })
})

describe('React preview fixtures', () => {
  const variants = Object.entries(REACT_FIXTURES).flatMap(([component, byVariant]) =>
    Object.entries(byVariant).map(([variant, element]) => ({ component, element, variant })))

  it.each(variants)('renders $component/$variant with URL-safe ids', ({ component, element, variant }) => {
    expect(`${component}/${variant}`).toMatch(/^[a-z0-9-]+\/[a-z0-9-]+$/)
    expect(renderToStaticMarkup(element)).not.toBe('')
  })
})

describe('screenshot capture arguments', () => {
  it('names a file from the component, variant, theme, and viewport', () => {
    expect(screenshotPath('button/primary', 'dark', { height: 844, width: 390 })).toBe('button/primary--dark--390x844.png')
  })

  it('accepts only positive integer viewport sizes', () => {
    expect(parseViewport('390x844')).toEqual({ height: 844, width: 390 })
    expect(['390', '0x10', '390x844px', 'x'].map(parseViewport)).toEqual([undefined, undefined, undefined, undefined])
  })

  it('selects a whole component or one variant, without prefix matches', () => {
    const ids = ['badge/solid', 'button/ghost', 'button/primary']
    expect(selectTargets(ids, [])).toEqual(ids)
    expect(selectTargets(ids, ['button'])).toEqual(['button/ghost', 'button/primary'])
    expect(selectTargets(ids, ['badge/solid'])).toEqual(['badge/solid'])
    expect(selectTargets(ids, ['butt'])).toEqual([])
  })
})
