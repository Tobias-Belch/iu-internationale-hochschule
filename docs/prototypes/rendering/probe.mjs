import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { parse } from 'parse5'
import { headScript, prevalidate, publicFiles, scenarios } from './shared.ts'

const project = dirname(fileURLToPath(import.meta.url))
const frameworks = ['react', 'astro']
const programmes = ['bwl', 'psychologie']
const failures = { clean: [], missing: [], first: ['bwl'], second: ['psychologie'], both: programmes }
const assets = Object.keys(publicFiles)
const staleFiles = ['bwl/index.html.part', 'psychologie/index.html.part', '.prerender/seed.mjs']
const page = (slug) => `${slug}/index.html`

async function buildOnce(framework, scenario) {
  assert.ok(frameworks.includes(framework) && scenarios.includes(scenario),
    'Usage: npm run build -- <react|astro> <clean|missing|first|second|both>')
  await Promise.all(['dist', '.probe', 'node_modules/.astro', 'node_modules/.vite']
    .map((path) => rm(path, { recursive: true, force: true })))
  await mkdir('.probe', { recursive: true })

  for (const [file, text] of Object.entries(publicFiles)) {
    const path = join('public', file)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, text)
  }

  const { valid, errors } = prevalidate(scenario)
  for (const error of errors) console.error(`[prevalidation] ${error}`)
  const manifest = resolve('.probe/manifest.json')
  const journal = resolve('.probe/failures.txt')
  await writeFile(manifest, JSON.stringify({ programmes: valid, throwOn: failures[scenario] }))
  await writeFile(journal, '')

  let args = [join(project, 'node_modules/astro/bin/astro.mjs'), 'build']
  if (framework === 'react') {
    const bundle = '.probe/react.mjs'
    await build({
      entryPoints: ['react-build.tsx'],
      outfile: bundle,
      bundle: true,
      packages: 'external',
      platform: 'node',
      format: 'esm',
      jsx: 'automatic',
    })
    args = [bundle]
  }

  const child = spawnSync(process.execPath, args, {
    env: {
      ...process.env,
      NODE_ENV: 'production',
      ASTRO_TELEMETRY_DISABLED: '1',
      PROGRAMME_MANIFEST: manifest,
      PROGRAMME_FAILURES: journal,
    },
    stdio: 'inherit',
  })
  if (child.error) throw child.error
  console.log(`[renderer exit] ${child.status ?? child.signal}`)
  const renderFailures = await readFile(journal, 'utf8')
  return (child.status ?? 1) || Number(errors.length > 0 || renderFailures.length > 0)
}

async function inventory(directory) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true })
    .catch((error) => {
      if (error.code === 'ENOENT') return []
      throw error
    })
  return entries.filter((entry) => !entry.isDirectory()).map((entry) =>
    relative(directory, join(entry.parentPath, entry.name)).split(sep).join('/')).sort()
}

async function inspectBuild(root, framework, label, scenario, baseline) {
  const dist = join(root, 'dist')
  if (baseline) {
    await rm(dist, { recursive: true, force: true })
    await cp(baseline, dist, { recursive: true })
    for (const path of staleFiles) {
      const file = join(dist, path)
      await mkdir(dirname(file), { recursive: true })
      await writeFile(file, 'Stale fixture from an earlier build')
    }
  }
  const before = await inventory(dist)
  if (baseline) assert.deepEqual(before, [...assets, ...programmes.map(page), ...staleFiles].sort())
  if (label === 'rebuild') assert.deepEqual(before, [...assets].sort())
  const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), 'build', framework, scenario], {
    cwd: root,
    encoding: 'utf8',
  })
  if (child.error) throw child.error
  const files = await inventory(dist)
  const snapshot = join(root, label)
  if (files.length > 0) await cp(dist, snapshot, { recursive: true })
  await writeFile(join(root, `${label}.log`), child.stdout + child.stderr)

  const rendererStatus = child.stdout.match(/^\[renderer exit\] (\d+)$/m)
  const result = {
    framework, label, overallExit: child.status, signal: child.signal,
    rendererExit: rendererStatus ? Number(rendererStatus[1]) : null,
    before,
    attempts: [...child.stdout.matchAll(/\[render\] ([a-z]+)$/gm)].map((match) => match[1]),
    diagnostics: child.stderr.split('\n').filter((line) => /^\[(prevalidation|render-error)\]/.test(line)),
    files: await Promise.all(files.map(async (path) => {
      const bytes = await readFile(join(dist, path))
      return { path, size: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') }
    })),
  }
  console.log(JSON.stringify(result))
  return result
}

async function verifyBuild(root, result, scenario) {
  const excluded = scenario === 'missing' ? ['bwl'] : []
  const attempted = programmes.filter((slug) => !excluded.includes(slug))
  const healthy = attempted.filter((slug) => !failures[scenario].includes(slug))
  const expectedDiagnostics = scenario === 'missing'
    ? ['[prevalidation] bwl: missing essential evidence']
    : failures[scenario].map((slug) => `[render-error] ${slug}: Deliberate render exception: ${slug}`)

  assert.equal(result.signal, null)
  assert.equal(result.rendererExit, 0)
  assert.equal(result.overallExit, Number(expectedDiagnostics.length > 0))
  assert.deepEqual(result.attempts, attempted)
  assert.deepEqual(result.diagnostics, expectedDiagnostics)
  assert.deepEqual(result.files.map(({ path }) => path), [...assets, ...healthy.map(page)].sort())
  for (const [path, content] of Object.entries(publicFiles)) {
    assert.deepEqual(await readFile(join(root, result.label, path)), Buffer.from(content))
  }
  for (const slug of healthy) {
    assert.deepEqual(await readFile(join(root, result.label, page(slug))),
      await readFile(join(root, 'clean-1', page(slug))))
  }
}

// Ignore inter-element formatting whitespace and compare the parsed HTML trees.
function normalise(node) {
  if (node.nodeName === '#text') return node.value.trim() ? [node.nodeName, node.value] : null
  return [
    node.nodeName,
    node.name ?? null,
    node.attrs?.map(({ name, value }) => [name, value]).sort() ?? [],
    (node.childNodes ?? []).map(normalise).filter(Boolean),
  ]
}

async function compare() {
  const evidence = await mkdtemp(join(project, '.rendering-'))
  const results = []
  const cases = [
    ['clean-1', 'clean'], ['clean-2', 'clean'], ['missing', 'missing', true],
    ['first', 'first', true], ['second', 'second', true], ['both', 'both', true],
    ['rebuild', 'clean'],
  ]

  for (const framework of frameworks) {
    const root = join(evidence, framework)
    await mkdir(root)
    for (const path of ['src', 'shared.ts', 'react-build.tsx']) {
      await cp(join(project, path), join(root, path), { recursive: true })
    }
    for (const [label, scenario, seed] of cases) {
      const result = await inspectBuild(root, framework, label, scenario, seed ? join(root, 'clean-2') : null)
      results.push(result)
      await writeFile(join(evidence, 'report.json'), JSON.stringify(results, null, 2) + '\n')
      await verifyBuild(root, result, scenario)
    }
  }

  for (const slug of programmes) {
    const [react, astro] = await Promise.all(frameworks.map(async (framework) => {
      const html = await readFile(join(evidence, framework, 'clean-1', page(slug)), 'utf8')
      assert.ok(html.includes(`<script>${headScript}</script>`))
      return normalise(parse(html))
    }))
    assert.deepEqual(react, astro, slug)
  }
  console.log(`All checks passed. Logs, snapshots and report: ${relative(project, evidence)}`)
}

console.log(`[node] ${process.version} (${process.platform}/${process.arch})`)
if (process.argv[2] === 'build') {
  process.exitCode = await buildOnce(process.argv[3], process.argv[4])
} else {
  await compare()
}
