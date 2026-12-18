import { readFile, realpath, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { parseRecord, type Bundle } from '../src/data/schema.ts'
import type { Diagnostic } from '../src/diagnostics/index.ts'
import { renderReview } from '../src/review/index.ts'
import { validateContent } from '../src/validation/content.ts'

// Validation filters disputed material. Compare the original schema-valid records instead.
async function original(root: string, slug: string): Promise<Bundle> {
  async function load(path: string) {
    const file = join(root, 'data', path + '.json')
    if (await realpath(file) !== file) throw Error()
    return JSON.parse(await readFile(file, 'utf8'))
  }
  const dir = 'programmes/' + slug + '/'
  const programme = parseRecord('programme', await load(dir + 'programme'))
  if (programme.slug !== slug) throw Error()
  return {
    programme,
    evidence: parseRecord('evidence', await load(dir + 'evidence')),
    destinations: parseRecord('destination', await load(dir + 'destinations')),
    sources: parseRecord('source', await load('sources/catalogue')).filter(s => s.programme === slug),
    assets: parseRecord('asset', await load('assets/catalogue')).filter(a => programme.assetIds.includes(a.id)),
    snapshots: [], // validateContent checks passages. The report compares records only.
  }
}

async function review() {
  const [baseFlag, basePath, rootFlag, rootPath, revisionFlag, revision, pagesFlag, ...pages] = process.argv.slice(2)
  if (baseFlag !== '--base' || rootFlag !== '--root' || revisionFlag !== '--revision' ||
      !/^[a-f0-9]{40}$/.test(revision) || pagesFlag !== '--pages' || !pages.length ||
      new Set(pages).size !== pages.length || pages.some(p => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p))) throw Error()
  const base = await realpath(basePath)
  const root = await realpath(rootPath)
  if (base === root || !(await stat(join(base, 'data'))).isDirectory()) throw Error()
  const approved: Bundle[] = []
  const proposed: Bundle[] = []
  const diagnostics: Diagnostic[] = []
  for (const slug of pages) {
    const result = await validateContent(root, slug)
    diagnostics.push(...result.diagnostics)
    let side = 'base'
    try {
      const existing = await stat(join(base, 'data/programmes', slug)).catch(err => {
        if (err.code !== 'ENOENT') throw err
      })
      const before = existing && await original(base, slug)
      side = 'proposal'
      const after = await original(root, slug)
      // Isolate duplicate review keys to the affected programme.
      renderReview(before ? [before] : [], [after], [], revision)
      if (before) approved.push(before)
      proposed.push(after)
    } catch {
      diagnostics.push({ severity: 'error', stage: 'review', rule: 'review.records', programme: slug,
        offering: null, hierarchy: null, viewport: null, entry: null, state: null, field: side, element: null,
        reason: 'Diff unavailable. Check programme files and shared catalogues against their schemas.' })
    }
  }
  console.log(renderReview(approved, proposed, diagnostics, revision))
  if (diagnostics.some(d => d.severity === 'error')) process.exitCode = 1
}

try {
  await review()
} catch {
  console.error('Use separate existing directories: node scripts/review.ts --base <approved> --root <proposal> --revision <full SHA> --pages <slug> ...')
  process.exitCode = 1
}
