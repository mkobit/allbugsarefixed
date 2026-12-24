import { dev } from 'astro'
import { serve, sleep, WebView, write } from 'bun'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

export interface Viewport {
  readonly height: number
  readonly width: number
}

export type CaptureTheme = 'dark' | 'light'

const themes: ReadonlyArray<CaptureTheme> = ['light', 'dark']
const defaultViewports = ['390x844', '1280x720']
const root = fileURLToPath(new URL('..', import.meta.url))

export function parseViewport(value: string): Viewport | undefined {
  const match = /^([1-9]\d*)x([1-9]\d*)$/.exec(value)
  return match ? { height: Number(match[2]), width: Number(match[1]) } : undefined
}

/** `<component>/<variant>--<theme>--<width>x<height>.png` */
export function screenshotPath(id: string, theme: CaptureTheme, { height, width }: Viewport): string {
  return `${id}--${theme}--${width}x${height}.png`
}

/** A target selects one variant (`button/primary`) or all variants of a component (`button`). */
export function selectTargets(ids: ReadonlyArray<string>, targets: ReadonlyArray<string>): ReadonlyArray<string> {
  return targets.length === 0
    ? ids
    : ids.filter(id => targets.some(target => id === target || id.startsWith(`${target}/`)))
}

// Fonts, images, and React islands must all be complete before a capture.
const readyExpression = `document.readyState === 'complete'
  && !!document.querySelector('[data-abf-preview="root"]')
  && !document.querySelector('astro-island[ssr]')
  && document.fonts.status === 'loaded'
  && [...document.images].every(image => image.complete)`

async function waitUntilReady(view: WebView, deadline: number): Promise<void> {
  // The development server can reload a page while it optimizes dependencies, which makes `evaluate` fail.
  if (await view.evaluate<boolean>(readyExpression).catch(() => false)) return
  if (performance.now() > deadline) return Promise.reject(new Error(`The preview did not become ready: ${view.url}`))
  await sleep(100)
  return waitUntilReady(view, deadline)
}

async function open(view: WebView, url: URL): Promise<void> {
  await view.navigate(url.href)
  await waitUntilReady(view, performance.now() + 30_000)
}

async function listIds(baseUrl: URL): Promise<ReadonlyArray<string>> {
  using view = new WebView({ backend: 'chrome' })
  await open(view, new URL('preview/', baseUrl))
  // Await before `using` closes the view.
  return await view.evaluate<string[]>(`[...document.querySelectorAll('a[data-abf-preview]')]
    .map(link => link.dataset.abfPreview)`)
}

async function capture(
  baseUrl: URL,
  outDir: string,
  id: string,
  theme: CaptureTheme,
  viewport: Viewport,
): Promise<string> {
  using view = new WebView({ backend: 'chrome', ...viewport })
  await open(view, new URL(`preview/${id}/?theme=${theme}`, baseUrl))
  // Clip to the preview root. It includes the content below the fold.
  const clip = await view.evaluate<Record<string, number>>(`(() => {
    const { height, width, x, y } = document.querySelector('[data-abf-preview="root"]').getBoundingClientRect()
    return { height, scale: 1, width, x, y }
  })()`)
  const { data } = await view.cdp<{ data: string }>('Page.captureScreenshot', {
    captureBeyondViewport: true,
    clip,
    format: 'png',
  })
  const path = join(outDir, screenshotPath(id, theme, viewport))
  await write(path, Buffer.from(data, 'base64'))
  return path
}

/**
 * Under Bun, Vite cannot recover from a port that is in use and tries the next ports without end.
 * Get a free port first, and make Vite fail if the port is taken before it can listen.
 * The host must be the wildcard address: under Bun, Vite's own port probe blocks a later loopback listen.
 */
async function freePort(): Promise<number> {
  const probe = serve({ fetch: () => new Response(), port: 0 })
  const { port } = probe
  await probe.stop(true)
  return port ?? Promise.reject(new Error('No free port for the development server.'))
}

async function main(): Promise<void> {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      out: { default: join(root, '.scratch/screenshots'), type: 'string' },
      theme: { multiple: true, type: 'string' },
      viewport: { multiple: true, type: 'string' },
    },
  })
  const selectedThemes = themes.filter(theme => values.theme?.includes(theme) ?? true)
  const requested = values.viewport ?? defaultViewports
  const viewports = requested.map(parseViewport).filter(viewport => viewport !== undefined)
  if (viewports.length !== requested.length || (values.theme && selectedThemes.length !== values.theme.length)) {
    return Promise.reject(new Error('Use --theme light|dark and --viewport <width>x<height>.'))
  }

  const server = await dev({
    devToolbar: { enabled: false },
    logLevel: 'error',
    root,
    server: { host: '0.0.0.0', port: await freePort() },
    vite: { server: { strictPort: true } },
  })
  try {
    const baseUrl = new URL(`http://127.0.0.1:${server.address.port}/`)
    const ids = selectTargets(await listIds(baseUrl), positionals)
    if (ids.length === 0) return Promise.reject(new Error(`No preview fixture matches: ${positionals.join(', ')}`))

    const jobs = ids.flatMap(id => selectedThemes.flatMap(theme => viewports.map(viewport => ({ id, theme, viewport }))))
    // Capture one at a time: the views share the stored theme.
    await jobs.reduce(
      async (previous, { id, theme, viewport }) => {
        await previous
        console.log(await capture(baseUrl, resolve(values.out), id, theme, viewport))
      },
      Promise.resolve(),
    )
  }
  finally {
    await server.stop()
  }
}

if (import.meta.main) {
  await main()
  // The file watcher and the browser can keep the process alive.
  process.exit(0)
}
