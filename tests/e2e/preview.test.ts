import { file, Glob, spawn } from 'bun'
import { expect, test } from 'bun:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))

test('The production build contains no component preview @local-only', async () => {
  const dist = join(root, 'dist')
  const paths = [...new Glob('**/*').scanSync(dist)]
  expect(paths).toContain('index.html')
  expect(paths.filter(path => path.startsWith('preview/'))).toEqual([])

  // The preview page and its island are the only sources of these names.
  const leaks = await Promise.all(paths
    .filter(path => /\.(?:css|html|js|json|xml)$/.test(path))
    .map(async path => /data-abf-preview|PreviewIsland/.test(await file(join(dist, path)).text()) ? path : undefined))
  expect(leaks.filter(path => path !== undefined)).toEqual([])
})

// Also the positive control for the test above: the development server does serve the preview.
test('The capture command writes light and dark screenshots of a hydrated fixture @local-only', async () => {
  const out = await mkdtemp(join(tmpdir(), 'abf-screenshots-'))
  try {
    const command = spawn(
      ['bun', 'run', 'preview:capture', 'button/primary', '--viewport', '390x844', '--out', out],
      { cwd: root, env: { ...process.env, NODE_ENV: 'development' }, stderr: 'inherit', stdout: 'ignore' },
    )
    expect(await command.exited).toBe(0)

    const read = (theme: string) => file(join(out, `button/primary--${theme}--390x844.png`)).bytes()
    const [light, dark] = await Promise.all([read('light'), read('dark')])
    expect([...light.slice(1, 4)]).toEqual([...new TextEncoder().encode('PNG')])
    expect(Buffer.from(light).equals(Buffer.from(dark))).toBe(false)
  }
  finally {
    await rm(out, { force: true, recursive: true })
  }
}, 90_000)
