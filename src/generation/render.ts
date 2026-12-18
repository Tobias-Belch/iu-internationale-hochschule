import { build } from 'astro'
import { readdir, copyFile, mkdir, symlink } from 'node:fs/promises'
import { join, resolve } from 'node:path'

// A separate process keeps the route context, Astro caches and Vite state per build.
const [work, output, mode] = process.argv.slice(2)
if (!process.env.IU_GENERATION_INPUT || process.env.IU_GENERATION_INPUT !== join(work, 'eligible.json') ||
    (await readdir(output)).length) throw Error('Expected prepared generation roots')
const fixture = mode === 'fixtures'
if (fixture) {
  await mkdir(join(work, 'src/pages'), { recursive: true })
  await symlink(resolve('node_modules'), join(work, 'node_modules'), 'dir')
  await copyFile('src/middleware.ts', join(work, 'src/middleware.ts'))
  await copyFile('tests/generation/route.astro', join(work, 'src/pages/[programme].astro'))
}
await build({
  configFile: false,
  root: fixture ? work : process.cwd(),
  output: 'static',
  outDir: output,
  cacheDir: join(work, 'cache'),
  publicDir: join(work, 'empty'),
  vite: { cacheDir: join(work, 'vite') },
  build: { assets: 'assets' },
  devToolbar: { enabled: false },
  logLevel: 'silent',
})
