import { file, Glob, serve, sleep, WebView } from 'bun'
import { afterAll, beforeAll, expect, test } from 'bun:test'
import { fileURLToPath } from 'node:url'

const deployedUrl = process.env.E2E_BASE_URL
let previewServer: ReturnType<typeof serve> | undefined
let baseUrl: URL

// Bun starts one Chrome process for the whole test run, on the first view.
// On GitHub runners that first load can take from 1 to more than 15 seconds.
const browserStartTimeoutMs = 60_000

beforeAll(async () => {
  baseUrl = deployedUrl
    ? new URL(deployedUrl.endsWith('/') ? deployedUrl : `${deployedUrl}/`)
    : await servePreview()

  // Pay the browser startup cost here so that it does not use the time of the first test.
  using view = newView()
  await view.navigate(siteUrl('/').href)
}, browserStartTimeoutMs)

async function servePreview(): Promise<URL> {
  const dist = new URL('../../dist/', import.meta.url)
  if (!await file(new URL('index.html', dist)).exists()) {
    throw new Error('Build the site with bun run build before running the local end-to-end tests.')
  }

  const routes = new Map<string, URL>()
  for (const path of new Glob('**/*').scanSync(fileURLToPath(dist))) {
    const asset = new URL(path, dist)
    routes.set(`/${path}`, asset)
    if (path === 'index.html' || path.endsWith('/index.html')) {
      routes.set(`/${path.slice(0, -'index.html'.length)}`, asset)
    }
  }

  previewServer = serve({
    fetch(request) {
      const path = decodeURIComponent(new URL(request.url).pathname)
      const asset = routes.get(path) ?? routes.get(`${path}/`)
      return asset ? new Response(file(asset)) : new Response('Not found', { status: 404 })
    },
    hostname: '127.0.0.1',
    port: 0,
  })
  return previewServer.url
}

afterAll(async () => {
  await previewServer?.stop(true)
})

function siteUrl(path: string): URL {
  return new URL(path.replace(/^\//, ''), baseUrl)
}

function newView(consoleCapture?: WebView.ConsoleCapture): WebView {
  return new WebView({
    backend: 'chrome',
    console: consoleCapture,
    height: 720,
    width: 1280,
  })
}

async function waitFor(check: () => Promise<boolean>, description: string): Promise<void> {
  const deadline = performance.now() + 4_000
  while (performance.now() < deadline) {
    if (await check()) return
    await sleep(50)
  }

  throw new Error(`Timed out waiting for ${description}`)
}

async function emulateColorScheme(view: WebView, scheme: 'dark' | 'light'): Promise<void> {
  await view.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] })
}

// Islands with `client:visible` hydrate only after they come into view.
async function hydrateIslands(view: WebView): Promise<void> {
  await waitFor(() => view.evaluate<boolean>(`(() => {
    const pending = [...document.querySelectorAll('astro-island[ssr]')]
    pending[0]?.firstElementChild?.scrollIntoView({ behavior: 'instant', block: 'center' })
    // Lazy icons and the theme control show a placeholder until they are ready.
    return pending.length === 0 && !document.querySelector('[class*="_fallback"], [class*="_themePlaceholder"]')
  })()`), 'all islands to hydrate')
}

// The colors of every element outside third-party drawings, which follow no site style sheet.
const colorSnapshot = `[...document.querySelectorAll('body, body *:not(svg *, img, canvas, .echart-container *, .mermaid *, .mermaidTooltip)')]
  .map(element => {
    const style = getComputedStyle(element)
    return [element.localName + '.' + element.getAttribute('class'), style.color, style.backgroundColor,
      style.borderTopColor, style.borderBottomColor].join(' | ')
  })`

test('Homepage loads with the correct title @live-safe', async () => {
  using view = newView()
  await view.navigate(siteUrl('/').href)
  expect(await view.evaluate('document.title')).toBe('Home | All Bugs Are Fixed')
})

test('Homepage loads without console errors @live-safe', async () => {
  const errors: unknown[][] = []
  using view = newView((type, ...args) => {
    if (type === 'error') errors.push(args)
  })
  await view.navigate(siteUrl('/').href)
  expect(errors).toEqual([])
})

test('Homepage shows the header and main content with brand styling @live-safe', async () => {
  using view = newView()
  await view.navigate(siteUrl('/').href)
  expect(await view.evaluate('document.querySelector("header")?.checkVisibility()')).toBe(true)
  expect(await view.evaluate('document.querySelector("main")?.checkVisibility()')).toBe(true)
  // The header background is the surface token, not the transparent default.
  expect(await view.evaluate(`(() => {
    const probe = document.body.appendChild(document.createElement('div'))
    probe.style.backgroundColor = 'var(--color-brand-surface)'
    const surface = getComputedStyle(probe).backgroundColor
    probe.remove()
    return getComputedStyle(document.querySelector('header')).backgroundColor === surface
  })()`)).toBe(true)
})

test('Robots rules block AI crawlers and allow other crawlers @live-safe', async () => {
  const response = await fetch(siteUrl('/robots.txt'))
  expect(response.status).toBe(200)

  const rules = await response.text()
  for (const crawler of ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot']) {
    expect(rules).toContain(`User-agent: ${crawler}`)
  }
  expect(rules).toContain('Disallow: /')
  expect(rules).toContain('User-agent: *')
  expect(rules).toContain('Allow: /')
})

test('Changelog shows its title, heading, and filter @live-safe', async () => {
  using view = newView()
  await view.navigate(siteUrl('/changelog/').href)
  expect(await view.evaluate('document.title')).toBe('Changelog | All Bugs Are Fixed')
  expect(await view.evaluate(`[...document.querySelectorAll('h1')].some(
    heading => heading.textContent.trim() === 'Changelog' && heading.checkVisibility()
  )`)).toBe(true)
  expect(await view.evaluate(`[...document.querySelectorAll('button')].some(
    button => button.textContent.trim().startsWith('All') && button.checkVisibility()
  )`)).toBe(true)
})

test('The demo table sorts by name on click @live-safe', async () => {
  using view = newView()
  await view.navigate(siteUrl('/blog/2024-05-20_tech-demo/').href)

  const demoTable = `[...document.querySelectorAll('table')].findLast(
    table => [...table.querySelectorAll('th')].some(header => header.textContent.trim() === 'Name')
  )`
  const firstName = () => view.evaluate<string>(
    `(${demoTable})?.querySelector('tbody tr:first-child td:nth-child(2)')?.textContent.trim()`,
  )
  const clickName = () => view.evaluate(`(${demoTable})?.querySelector('th:nth-child(2) div')?.click()`)

  expect(await firstName()).toBe('John Doe')
  await waitFor(
    () => view.evaluate<boolean>(`(${demoTable})?.closest('astro-island')?.hasAttribute('ssr') === false`),
    'the demo table to hydrate',
  )
  await clickName()
  await waitFor(async () => await firstName() === 'Alice Williams', 'Alice Williams to sort first')
  await clickName()
  await waitFor(async () => await firstName() === 'John Doe', 'John Doe to sort first again')
}, 15_000)

test('The copy button copies the code of its block @live-safe', async () => {
  using view = newView()
  await view.navigate(siteUrl('/blog/2024-05-20_tech-demo/').href)
  // Record the text in place of the system clipboard, which a headless browser does not permit.
  await view.evaluate(`(navigator.clipboard.writeText = async (text) => { window.copiedText = text }, true)`)

  const button = 'button[aria-label="Copy code"]'
  await view.evaluate(`document.querySelector(${JSON.stringify(button)}).scrollIntoView({ behavior: 'instant', block: 'center' })`)
  await view.click(button)

  await waitFor(
    () => view.evaluate<boolean>(`window.copiedText?.trim() === '# Code blocks are supported inside callouts\\nbun install super-cool-package'`),
    'the source of the first block in the clipboard',
  )
  expect(await view.evaluate(`document.querySelector(${JSON.stringify(button)}).dataset.copied`)).toBe('true')
})

test('The footer and changelog badges follow the stored site theme @live-safe', async () => {
  using view = newView()
  await view.navigate(siteUrl('/changelog/').href)
  // The stored theme applies on the next page load, without a race against island hydration.
  const colorsFor = async (theme: 'dark' | 'light') => {
    await view.evaluate(`(localStorage.setItem('theme', '${theme}'), true)`)
    await view.navigate(siteUrl('/changelog/').href)
    // Wait for the new document, not only for a footer, which the previous document also has.
    await waitFor(() => view.evaluate<boolean>(
      `document.documentElement.classList.contains('dark') === ${theme === 'dark'} && !!document.querySelector('footer')`,
    ), `the ${theme} page to render`)
    return view.evaluate<string[]>(`['footer', '[data-category]'].map(
      selector => getComputedStyle(document.querySelector(selector)).backgroundColor
    )`)
  }

  const light = await colorsFor('light')
  const dark = await colorsFor('dark')
  await view.evaluate('(localStorage.removeItem("theme"), true)')
  expect(dark[0]).not.toBe(light[0])
  expect(dark[1]).not.toBe(light[1])
})

test('Every element follows the site theme and not the operating system theme @live-safe', async () => {
  using view = newView()
  await view.navigate(siteUrl('/').href)

  for (const path of ['/', '/blog/2024-05-20_tech-demo/', '/changelog/']) {
    for (const theme of ['light', 'dark'] as const) {
      const colors = []
      for (const system of ['light', 'dark'] as const) {
        await emulateColorScheme(view, system)
        await view.evaluate(`(localStorage.setItem('theme', '${theme}'), true)`)
        await view.navigate(siteUrl(path).href)
        await hydrateIslands(view)
        // Read the final colors, not a frame of a color transition.
        await view.evaluate(`(document.head.appendChild(document.createElement('style')).textContent =
          '* { transition: none !important; animation: none !important }', true)`)
        colors.push(await view.evaluate<string[]>(colorSnapshot))
      }
      expect({ colors: colors[1], path, theme }).toEqual({ colors: colors[0], path, theme })
    }
  }
  await view.evaluate('(localStorage.removeItem("theme"), true)')
}, 60_000)

test('The demo icon blocks keep their icons and size through hydration @live-safe', async () => {
  using view = new WebView({ backend: 'chrome', height: 844, width: 390 })
  await view.navigate(siteUrl('/blog/2024-05-20_tech-demo/').href)
  const blocks = () => view.evaluate<{ height: number, icons: number }[]>(`[...document.querySelectorAll('[data-variant][class*="_block"]')]
    .map(block => ({ height: block.getBoundingClientRect().height, icons: block.querySelectorAll('svg').length }))`)

  const before = await blocks()
  expect(before.map(block => block.icons)).toEqual([1, 1, 1, 1])
  await hydrateIslands(view)
  expect(await blocks()).toEqual(before)
}, 15_000)

test('Mermaid fences render as diagrams @live-safe', async () => {
  using view = newView()
  await view.navigate(siteUrl('/blog/2024-05-20_tech-demo/').href)
  await waitFor(
    () => view.evaluate<boolean>(`document.querySelectorAll('.mermaid > svg').length === 2`),
    'two diagrams to render',
  )
})

const viewports = [
  { height: 844, name: 'mobile', width: 390 },
  { height: 720, name: 'desktop', width: 1280 },
] as const

// The lowest WCAG contrast ratio, for headings and body text, between each text color and its background.
// A canvas converts every CSS color space to sRGB.
// Not measured: Mermaid labels, which use the Mermaid theme, and the accent-colored eyebrow,
// which is below this ratio by design of the brand color.
const lowestTextContrast = `(() => {
  const context = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })
  const paint = colors => {
    for (const color of colors) {
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
    }
    return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
  }
  const luminance = rgb => rgb.map(value => value / 255)
    .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0)
  const backgrounds = element => element
    ? [...backgrounds(element.parentElement), getComputedStyle(element).backgroundColor]
    : ['white']
  return Math.min(...[...document.querySelectorAll('main :is(h1, h2, h3, p, li):not([class*="_eyebrow"], .mermaid *)')]
    .filter(element => element.checkVisibility() && element.textContent.trim())
    .map(element => {
      const [low, high] = [
        paint(backgrounds(element)),
        paint([...backgrounds(element), getComputedStyle(element).color]),
      ].map(luminance).sort((a, b) => a - b)
      return (high + 0.05) / (low + 0.05)
    }))
})()`

for (const viewport of viewports) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`Pages fit and stay readable on ${viewport.name} with a ${scheme} system theme @live-safe`, async () => {
      using view = new WebView({ backend: 'chrome', height: viewport.height, width: viewport.width })
      await view.navigate(siteUrl('/').href)
      await view.evaluate('(localStorage.removeItem("theme"), true)')
      await emulateColorScheme(view, scheme)

      for (const path of ['/', '/blog/', '/blog/2024-05-20_tech-demo/', '/topics/', '/about/', '/changelog/']) {
        await view.navigate(siteUrl(path).href)
        const layout = await view.evaluate<Record<string, unknown>>(`({
          dark: document.documentElement.classList.contains('dark'),
          header: document.querySelector('header').checkVisibility(),
          heading: document.querySelector('main h1')?.checkVisibility() ?? false,
          fitsWidth: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        })`)
        expect<Record<string, unknown>>({ ...layout, path }).toEqual({ dark: scheme === 'dark', fitsWidth: true, header: true, heading: true, path })
        expect({ path, readable: await view.evaluate<number>(lowestTextContrast) >= 4.5 }).toEqual({ path, readable: true })
      }
    }, 30_000)
  }

  test(`The header navigation opens the blog index on ${viewport.name} @live-safe`, async () => {
    using view = new WebView({ backend: 'chrome', height: viewport.height, width: viewport.width })
    await view.navigate(siteUrl('/').href)
    await waitFor(
      () => view.evaluate<boolean>(`!document.querySelector('header')?.closest('astro-island').hasAttribute('ssr')
        && !document.querySelector('[class*="_themePlaceholder"]')`),
      'the header to hydrate',
    )

    const menu = 'header button[aria-label="Open navigation menu"]'
    expect(await view.evaluate<boolean>(`document.querySelector('${menu}').checkVisibility()`)).toBe(viewport.name === 'mobile')
    if (viewport.name === 'mobile') {
      await view.click(menu)
      await view.click('dialog[open] nav a[href="/blog/"]')
    }
    else {
      await view.click('header nav a[href="/blog/"]')
    }
    await waitFor(() => view.evaluate<boolean>('location.pathname === "/blog/"'), 'the blog index to open')
  }, 15_000)
}

test('Blog index links to valid posts @local-only', async () => {
  using view = newView()
  await view.navigate(siteUrl('/blog/').href)
  const links = await view.evaluate<string[]>(`[...document.querySelectorAll('a[href^="/blog/"]')]
    .map(link => link.getAttribute('href'))`)
  expect(links.length).toBeGreaterThan(0)

  for (const link of new Set(links)) {
    expect(link).not.toContain('undefined')
    const response = await fetch(siteUrl(link))
    expect(response.ok).toBe(true)
  }
})

test('Topic links open topic pages that list posts @local-only', async () => {
  using view = newView()
  const linksOn = async (path: string) => {
    await view.navigate(siteUrl(path).href)
    return view.evaluate<string[]>(`[...document.querySelectorAll('main a')].map(link => link.getAttribute('href'))`)
  }

  const topics = (await linksOn('/topics/')).filter(href => href.startsWith('/topics/'))
  expect(topics.length).toBeGreaterThan(0)

  for (const topic of topics) {
    const posts = (await linksOn(topic)).filter(href => href.startsWith('/blog/'))
    expect(posts.length).toBeGreaterThan(0)
  }

  // Each label badge on a post must open a page.
  const badges = (await linksOn('/blog/2024-05-20_tech-demo/')).filter(href => href.startsWith('/topics/'))
  expect(badges.length).toBeGreaterThan(0)
  for (const badge of badges) {
    expect((await fetch(siteUrl(badge))).ok).toBe(true)
  }
}, 15_000)

test('Scroll progress appears and returns the reader to the top @local-only', async () => {
  using view = newView()
  await view.navigate(siteUrl('/').href)

  const firstPost = 'main a[href^="/blog/"]'
  // `click` does not scroll, and the first post card can be below the fold.
  await view.evaluate(`document.querySelector(${JSON.stringify(firstPost)}).scrollIntoView({ behavior: 'instant', block: 'center' })`)
  await view.click(firstPost)
  await waitFor(() => view.evaluate<boolean>(
    'location.pathname.startsWith("/blog/") && location.pathname.length > 6',
  ), 'a blog post to open')

  const button = 'button[aria-label="Scroll to top"]'
  const opacity = () => view.evaluate<string | null>(`(() => {
    const element = document.querySelector(${JSON.stringify(button)})
    return element ? getComputedStyle(element).opacity : null
  })()`)
  const ringOffset = () => view.evaluate<number>(`parseFloat(getComputedStyle(
    document.querySelector(${JSON.stringify(`${button} circle:last-of-type`)})
  ).strokeDashoffset)`)
  await waitFor(async () => await opacity() === '0', 'the scroll button to start hidden')
  const startOffset = await ringOffset()
  await view.evaluate('window.scrollTo({ behavior: "instant", top: 300 })')
  await waitFor(async () => await opacity() === '1', 'the scroll button to appear')
  await waitFor(async () => await ringOffset() < startOffset, 'the progress ring to fill')
  await view.click(button, { timeout: 4_000 })
  await waitFor(() => view.evaluate<boolean>('window.scrollY <= 1'), 'the page to scroll to the top')
}, 15_000)

test('The table of contents is a disclosure on narrow screens and a sidebar on wide screens @live-safe', async () => {
  for (const [width, presentation] of [[390, 'details'], [1280, 'div']] as const) {
    using view = new WebView({ backend: 'chrome', height: 720, width })
    await view.navigate(siteUrl('/blog/2024-05-20_tech-demo/').href)
    const toc = 'nav[aria-label="On this page"]'
    const visible = () => view.evaluate<string[]>(`[...document.querySelectorAll('${toc} > *')]
      .filter(element => element.checkVisibility()).map(element => element.localName)`)
    expect(await visible()).toEqual([presentation])

    await waitFor(
      () => view.evaluate<boolean>(`document.querySelector('${toc}')?.closest('astro-island')?.hasAttribute('ssr') === false`),
      'the table of contents to hydrate',
    )
    // A diagram that renders during the scroll moves the target.
    await waitFor(
      () => view.evaluate<boolean>(`document.querySelectorAll('.mermaid > svg').length === 2`),
      'the diagrams to render',
    )
    if (presentation === 'details') await view.click(`${toc} summary`)
    // `click` does not scroll, and the last link of an open list is below the fold.
    const link = `${toc} ${presentation} a[href="#summary"]`
    await view.evaluate(`document.querySelector('${link}').scrollIntoView({ behavior: 'instant', block: 'center' })`)
    await view.click(link)
    await waitFor(() => view.evaluate<boolean>(
      `document.querySelector('${link}').getAttribute('aria-current') === 'location'`,
    ), 'the summary link to be current')
    // The disclosure closes after a selection, so that it does not push the target out of view.
    expect(await view.evaluate(`document.querySelector('${toc} details').open`)).toBe(false)
  }
}, 30_000)
