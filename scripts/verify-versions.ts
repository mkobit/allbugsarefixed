import fs from 'node:fs'
import path from 'node:path'
import toml from '@iarna/toml'

interface MiseToml {
  tools?: {
    bun?: string
  }
}

interface MiseLock {
  tools?: {
    bun?: Array<{
      version?: string
    }>
  }
}

interface PackageJson {
  packageManager?: string
}

const read = (file: string): string => fs.readFileSync(path.join(process.cwd(), file), 'utf8')

// The mise config holds the only Bun pin. CI installs it with jdx/mise-action.
const configBun = (toml.parse(read('.mise/config.toml')) as MiseToml).tools?.bun
const lockBun = ((toml.parse(read('.mise/mise.lock')) as MiseLock).tools?.bun ?? []).map(entry => entry.version)
const sandboxBun = read('.sbx/kit/spec.yaml').match(/bun@([0-9.]+)/)?.[1]
const { packageManager } = JSON.parse(read('package.json')) as PackageJson

const errors = [
  configBun === undefined
    ? '.mise/config.toml must pin tools.bun'
    : undefined,
  lockBun.length !== 1 || lockBun[0] !== configBun
    ? `Bun version mismatch: .mise/config.toml (${configBun}) != .mise/mise.lock (${lockBun.join(', ') || 'missing'})`
    : undefined,
  sandboxBun !== configBun
    ? `Bun version mismatch: .mise/config.toml (${configBun}) != Docker Sandbox (${sandboxBun})`
    : undefined,
  packageManager !== undefined
    ? `package.json must not pin a package manager (${packageManager}); .mise/config.toml pins Bun`
    : undefined,
].filter((error): error is string => error !== undefined)

if (errors.length > 0) {
  console.error('Version verification failed:')
  errors.forEach(error => console.error(`- ${error}`))
  process.exit(1)
}

console.log(`All Bun versions match: ${configBun}`)
