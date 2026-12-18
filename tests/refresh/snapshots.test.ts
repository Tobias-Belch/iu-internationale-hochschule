import { mkdtemp, readFile, rm, symlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import catalogue from '../../data/sources/catalogue.json'
import { parseRecord } from '../../src/data/schema.ts'
import { collectSnapshots } from '../../src/refresh/snapshots.ts'
import { extract } from '../../src/refresh/extract.ts'

const sources = parseRecord('source', catalogue)
const [first, second, third] = sources
const html = `<meta name="author" content="Secret">
<header><p>Secret</p></header><main><nav><p>Dual</p></nav>
<h1>Studium</h1><p data-id="Secret">Start: heute<script>Secret</script></p>
<ul><li>Ein Kurs</li></ul><table><tr><th>Dauer</th><td>Vier Wochen</td></tr></table>
<a href="/bachelor/test/?id=Secret">Mehr</a><a href="javascript:Secret">Gefahr</a>
<iframe>Secret</iframe><form><p>Secret</p></form>
<p>Secret Person</p><p>secret@example.invalid</p><p>+49 123 456 789</p>
<aside>Secret</aside><blockquote>Secret</blockquote>
<div class="testimonial"><p>Secret</p></div>
<h2>Erfahrungsberichte</h2><h3>Secret</h3><p>Secret</p>
<h2>FAQ</h2><p>Start: morgen</p></main>`

let root: string
const response = (body = html) => new Response(body, { headers: { 'Content-Type': 'text/html' } })
beforeEach(async () => { root = await mkdtemp(join(tmpdir(), 'proposal-')) })
afterEach(async () => {
  vi.unstubAllGlobals()
  await rm(root, { recursive: true, force: true })
})

it('maps programmes and their supported formats explicitly', () => {
  // https://www.iu.de/bachelor/psychologie/ lists only Fernstudium in its programme options.
  expect(new Set(sources.map(s => s.id)).size).toBe(14)
  expect(new Set(sources.map(s => s.url)).size).toBe(14)
  for (const slug of ['bwl', 'psychologie', 'soziale-arbeit', 'wirtschaftspsychologie', 'gesundheitsmanagement']) {
    expect(sources.filter(s => s.programme === slug).map(s => s.format ?? 'programme').sort())
      .toEqual(slug === 'psychologie' ? ['programme', 'virtual'] : ['dual', 'programme', 'virtual'])
  }
})

it('retains ordered evidence and conflicting observations without identities or navigation', () => {
  const passages = extract(html, first.url)
  expect(passages.map(p => [p.kind, p.text])).toEqual([
    ['heading', 'Studium'], ['paragraph', 'Start: heute'], ['list', 'Ein Kurs'],
    ['table', 'Dauer | Vier Wochen'], ['link', 'Mehr'], ['heading', 'FAQ'], ['paragraph', 'Start: morgen'],
  ])
  expect(passages[4].href).toBe('https://www.iu.de/bachelor/test/')
  expect(new Set(passages.map(p => p.location)).size).toBe(passages.length)
  expect(extract(html, first.url)).toEqual(passages)
  expect(extract(html.replace('heute', 'später'), first.url)[1].text).toBe('Start: später')
})

it('continues past missing and changed sources and never replaces an existing snapshot', async () => {
  const fetcher = vi.fn().mockRejectedValueOnce(new Error('Secret'))
    .mockResolvedValueOnce(response('<main><h1>Changed</h1></main>'))
    .mockResolvedValueOnce(response()).mockResolvedValueOnce(response(html.replace('heute', 'später')))
  vi.stubGlobal('fetch', fetcher)
  const { snapshots, diagnostics } = await collectSnapshots([first, second, third], root)
  expect(diagnostics.map(d => d.element)).toEqual([first.id, second.id])
  expect(JSON.stringify(diagnostics)).not.toContain('Secret')
  expect(snapshots).toHaveLength(1)
  expect(snapshots[0]).toMatchObject({ sourceId: third.id, url: third.url, retrievedAt: expect.stringMatching(/^\d{4}-\d\d-\d\d$/) })
  expect((await collectSnapshots([third], root)).diagnostics).toHaveLength(1)
  expect(JSON.parse(await readFile(join(root, snapshots[0].snapshotPath), 'utf8'))).toEqual(snapshots[0])
})

it('rejects substitutions, redirects and unsafe staging paths', async () => {
  const fetcher = vi.fn().mockResolvedValueOnce(Response.redirect(first.url)).mockResolvedValueOnce(response())
  vi.stubGlobal('fetch', fetcher)
  await symlink(root, join(root, 'data'))
  const { diagnostics } = await collectSnapshots([{ ...first, url: first.url + '?private' }, first, second], root)
  expect(fetcher).toHaveBeenCalledTimes(2)
  expect(fetcher).toHaveBeenCalledWith(first.url, expect.objectContaining({ redirect: 'error', credentials: 'omit' }))
  expect(diagnostics.map(d => d.reason)).toEqual([expect.stringContaining('configured'), expect.stringContaining('302'), expect.stringContaining('proposal')])
})

it('suppresses a marked testimonial through its next peer heading', () => {
  const page = `<main><h2 class="testimonial">Erfahrungsberichte</h2>
    <p>Testa Beispielmann (BWL) empfiehlt die IU.</p><h3>Details</h3><p>Secret</p>
    <h2>FAQ</h2><p>Weitere Informationen</p></main>`
  expect(extract(page, first.url).map(p => p.text)).toEqual(['FAQ', 'Weitere Informationen'])
})

it('never makes an affirmative claim by removing inline negation', () => {
  const page = `<main><p>Der Abschluss berechtigt <q>nicht</q> zur Zulassung.</p>
    <ul><li>Ein <span class="author">nicht</span> möglicher Start</li></ul>
    <table><tr><td>Ein <cite>nicht</cite> möglicher Start</td></tr></table></main>`
  expect(extract(page, first.url)).toEqual([])
})

it('retains both format headings and the contradictory public FAQ without hidden metadata', () => {
  // https://www.iu.de/bachelor/wirtschaftspsychologie/
  const page = `<main><h3>Fernstudium</h3><p>Flexibel studieren</p>
    <h3>Duales Studium</h3><p>20+ Studienorte oder virtuell</p>
    <div data-slot="accordion-item">
      <button id="q1">Wo kann ich studieren?</button>
      <div role="region" aria-labelledby="q1" hidden>
        <p>Studium am Virtuellen Campus</p><p hidden>Secret</p>
      </div>
      <div role="region" aria-labelledby="missing" hidden><p>Secret</p></div>
    </div></main>`
  expect(extract(page, first.url).map(p => [p.kind, p.text])).toEqual([
    ['heading', 'Fernstudium'], ['paragraph', 'Flexibel studieren'],
    ['heading', 'Duales Studium'], ['paragraph', '20+ Studienorte oder virtuell'],
    ['heading', 'Wo kann ich studieren?'], ['paragraph', 'Studium am Virtuellen Campus'],
  ])
})
