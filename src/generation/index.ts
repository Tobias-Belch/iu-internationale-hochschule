import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, readdirSync, rmdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { Bundle, Slug } from '../data/schema.ts'
import type { Diagnostic } from '../diagnostics/index.ts'
import { validateContent } from '../validation/content.ts'
import { inventory, prepare, stages } from './ownership.ts'

export interface Selection {
  inputRoot: string
  outputRoot: string
  slugs: Slug[]
  stage: 'fixtures' | keyof typeof stages
  /** Disposable route only. */
  throwFor?: Slug | Slug[]
}

function render(selection: Selection, bundles: Bundle[]) {
  const work = mkdtempSync(join(tmpdir(), 'iu-render-'))
  try {
    const input = join(work, 'eligible.json')
    const errors = join(work, 'errors')
    writeFileSync(input, JSON.stringify(bundles))
    writeFileSync(errors, '')
    const child = spawnSync(process.execPath, ['src/generation/render.ts', work, selection.outputRoot, selection.stage], {
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', IU_GENERATION_INPUT: input,
        IU_FIXTURE_OUTPUT: selection.outputRoot, IU_GENERATION_ERRORS: errors, IU_THROW_FOR: JSON.stringify([selection.throwFor].flat()) },
    })
    return { success: child.status === 0,
      failed: readFileSync(errors, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line)) }
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

export async function generate(selection: Selection) {
  const { inputRoot, outputRoot, slugs, stage } = selection
  const remember = prepare(selection)
  const diagnostics: Diagnostic[] = []
  const eligible: Bundle[] = []
  const expected = new Set<string>()
  function error(programme: Slug | null, rule: string, reason: string) {
    diagnostics.push({ severity: 'error', stage: 'generation', programme, rule, reason,
      offering: null, hierarchy: null, viewport: null, entry: null, state: null, field: null, element: null })
  }
  for (const slug of slugs) {
    try {
      const result = await validateContent(inputRoot, slug)
      diagnostics.push(...result.diagnostics)
      if (result.bundle) eligible.push(result.bundle)
    } catch {
      error(slug, 'generation.input', 'Cannot validate programme records.')
    }
  }

  if (eligible.length) {
    const { success, failed } = render(selection, eligible)
    if (!success) error(null, 'generation.build', 'Astro build failed.')
    for (const { programme: { slug } } of eligible) {
      const page = slug + '/index.html'
      const html = inventory(outputRoot, '', true).includes(page) && readFileSync(join(outputRoot, page), 'utf8')
      if (failed.includes(slug)) error(slug, 'generation.renderer', 'Astro component failed.')
      else if (!html || !/<\/html>\s*$/i.test(html)) error(slug, 'generation.missing', 'Missing or incomplete HTML.')
      else expected.add(page)
    }
    // Only Astro can supply scripts and styles. Snapshot its output before copying images.
    if (stage !== 'fixtures') {
      for (const file of inventory(outputRoot, '', true)) {
        if (/^assets\/[\w.-]+\.(css|js)$/.test(file)) expected.add(file)
      }
    }
  }
  if (stage !== 'fixtures') {
    const { copyImages } = await import(resolve('src/generation/images.ts'))
    for (const file of await copyImages(inputRoot, outputRoot)) {
      if (!/^assets\/images\/[\w.-]+\.(?:webp|png|jpe?g|avif|svg)$/.test(file)) throw Error('Unexpected image')
      expected.add(file)
    }
  }
  const written: string[] = []
  for (const file of inventory(outputRoot, '', true)) {
    if (expected.has(file)) written.push(file)
    else {
      rmSync(join(outputRoot, file))
      error(null, 'generation.unexpected', 'Discarded unexpected output.')
    }
  }
  for (const slug of slugs) {
    if (readdirSync(outputRoot).includes(slug) && !readdirSync(join(outputRoot, slug)).length)
      rmdirSync(join(outputRoot, slug))
  }
  for (const file of expected) if (!written.includes(file)) error(null, 'generation.asset', 'Missing expected output.')
  remember(written)
  return { written, blocked: slugs.filter(slug => !written.includes(slug + '/index.html')), diagnostics }
}
