import { mkdtemp, readFile, readdir, realpath, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseRecord, type Destination } from '../src/data/schema.ts'
import type { Diagnostic } from '../src/diagnostics/index.ts'
import { verifyDestinations } from '../src/refresh/destinations.ts'
import { collectSnapshots } from '../src/refresh/snapshots.ts'
import catalogue from '../data/sources/catalogue.json' with { type: 'json' }

async function refresh() {
  const sources = parseRecord('source', catalogue)
  const root = await mkdtemp(join(await realpath(tmpdir()), 'iu-refresh-'))
  console.log(JSON.stringify({ proposal: root }))
  await writeFile(join(root, 'catalogue.json'), JSON.stringify(sources, null, 2))
  const diagnostics: Diagnostic[] = []
  function error(field: string, reason: string) {
    diagnostics.push({ severity: 'error', stage: 'refresh', rule: 'refresh.input', field, reason,
      programme: null, offering: null, hierarchy: null, viewport: null, entry: null, state: null, element: null })
  }
  const targets: Destination[] = []
  const directory = 'data/programmes'
  const entries = await readdir(directory, { withFileTypes: true }).catch(err => {
    if (err.code !== 'ENOENT') throw err
    return []
  })
  for (const entry of entries) {
    const file = join(directory, entry.name, 'destinations.json')
    if (!entry.isDirectory() || !/^[a-z0-9-]+$/.test(entry.name)) {
      error(directory, 'Check for unexpected programme paths')
      continue
    }
    try {
      const records = JSON.parse(await readFile(file, 'utf8'))
      if (!Array.isArray(records)) throw Error()
      for (const [index, item] of records.entries()) {
        try {
          targets.push(...parseRecord('destination', [item]))
        } catch {
          error(file + '/' + index, 'Correct invalid destination')
        }
      }
    } catch {
      error(file, 'Restore a readable destination array')
    }
  }
  if (!sources.length || new Set(sources.map(s => s.id)).size !== sources.length)
    error('catalogue', 'Supply non-empty sources with unique IDs')
  for (const source of sources) {
    if (!targets.some(t => t.purpose === 'source' && t.url === source.url))
      targets.push({ id: source.programme + '-destination-' + source.id, purpose: 'source', url: source.url })
  }
  if (new Set(targets.map(t => t.id)).size !== targets.length)
    error('destinations', 'Resolve duplicate destination IDs before using observations')

  const collection = await collectSnapshots(sources, root)
  diagnostics.push(...collection.diagnostics)
  try {
    diagnostics.push(...(await verifyDestinations(targets, root)).diagnostics)
  } catch {
    error('destinations.json', 'Check Chromium and proposal storage, then repeat verification')
  }
  await writeFile(join(root, 'diagnostics.json'), JSON.stringify(diagnostics, null, 2))
  for (const item of diagnostics) console.error(JSON.stringify(item))
  if (diagnostics.some(d => d.severity === 'error')) process.exitCode = 1
}

try {
  if (process.argv.length !== 2) throw Error()
  await refresh()
} catch {
  console.error('Run npm run refresh without arguments. Check source catalogue and writable temporary storage.')
  process.exitCode = 1
}
