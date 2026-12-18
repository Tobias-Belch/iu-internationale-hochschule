import { lstat, mkdir, realpath, writeFile } from 'node:fs/promises'
import { join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import catalogue from '../../data/sources/catalogue.json' with { type: 'json' }
import { parseRecord, type Source, type Snapshot } from '../data/schema.ts'
import type { Diagnostic } from '../diagnostics/index.ts'
import { extract } from './extract.ts'

const configured = parseRecord('source', catalogue).map(source => ({ ...source }))
const reviewed = fileURLToPath(new URL('../../data/', import.meta.url))

async function stage(root: string, snapshot: Snapshot) {
  await mkdir(root, { recursive: true })
  let directory = await realpath(root)
  if (directory === resolve(reviewed, '..') || (directory + sep).startsWith(reviewed)) {
    throw new Error('Reviewed tree')
  }
  for (const component of ['data', 'sources', 'snapshots', snapshot.snapshotPath.split('/')[3]]) {
    directory = join(directory, component)
    await mkdir(directory, { recursive: true })
    if (!(await lstat(directory)).isDirectory()) throw new Error('Unsafe proposal directory')
  }
  await writeFile(join(directory, snapshot.sourceId + '.json'), JSON.stringify(snapshot, null, 2) + '\n', { flag: 'wx' })
}

export async function collectSnapshots(sources: Source[], proposalRoot: string) {
  const snapshots: Snapshot[] = []
  const diagnostics: Diagnostic[] = []
  for (const [index, request] of sources.entries()) {
    const source = configured.find(s => s.id === request.id && s.url === request.url
      && s.programme === request.programme && s.format === request.format)
    let reason = 'Use a configured public catalogue entry'
    try {
      if (!source) throw new Error(reason)
      reason = 'Could not retrieve public HTML'
      const response = await fetch(source.url, {
        credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(20000),
      })
      if (!response.ok) {
        reason = 'Check public source HTTP ' + response.status
        throw new Error(reason)
      }
      if (!/^text\/html\b/i.test(response.headers.get('content-type') ?? '')) throw new Error(reason)
      const html = await response.text()
      reason = 'Check for changed markup or missing programme passages'
      const passages = extract(html, source.url)
      if (!passages.some(p => ['paragraph', 'list', 'table'].includes(p.kind))) throw new Error(reason)
      const snapshot = parseRecord('snapshot', {
        sourceId: source.id, url: source.url, retrievedAt: new Date().toISOString().slice(0, 10),
        snapshotPath: 'data/sources/snapshots/' + source.programme + '/' + source.id + '.json',
        passages,
      })
      reason = 'Use a fresh writable proposal root outside reviewed inputs'
      await stage(proposalRoot, snapshot)
      snapshots.push(snapshot)
    } catch {
      diagnostics.push({
        severity: 'error', stage: 'refresh', rule: 'source-snapshot',
        programme: source?.programme ?? null, offering: source?.format ? source.programme + '-' + source.format : null,
        field: '/' + index, element: source?.id ?? null,
        hierarchy: null, viewport: null, entry: null, state: null, reason,
      })
    }
  }
  return { snapshots, diagnostics }
}
