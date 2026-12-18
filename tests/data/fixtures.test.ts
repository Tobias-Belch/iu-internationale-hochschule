import { resolve } from 'node:path'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { parseRecord } from '../../src/data/schema.ts'
import { expectedEntries, makeBundle, writeFixtures } from '../fixtures/index.ts'

it.each(['bwl', 'psychologie'] as const)('validates %s and checks quotation provenance', slug => {
  const bundle = makeBundle(slug)
  parseRecord('programme', bundle.programme)
  parseRecord('destination', bundle.destinations)
  parseRecord('evidence', bundle.evidence)
  parseRecord('source', bundle.sources)
  parseRecord('asset', bundle.assets)
  for (const snapshot of bundle.snapshots) parseRecord('snapshot', snapshot)

  for (const claim of bundle.programme.claims) {
    for (const id of claim.evidenceIds) {
      const quote = bundle.evidence.find(item => item.id === id)!
      const source = bundle.sources.find(item => item.id === quote.sourceId)!
      expect(source.programme).toBe(slug)
      expect(source.url).toBe(quote.url)
      expect(source.format ? slug + '-' + source.format : undefined).toBe(claim.offeringId)
      const snapshot = bundle.snapshots.find(item => item.sourceId === source.id)!
      expect(snapshot).toMatchObject({ url: quote.url, retrievedAt: quote.retrievedAt, snapshotPath: quote.snapshotPath })
      expect(snapshot.passages).toContainEqual({ kind: 'paragraph', text: quote.excerpt, location: quote.location })
    }
  }

  const original = structuredClone(bundle)
  const copy = makeBundle(slug)
  copy.programme.claims[0].evidenceIds.length = 0
  copy.snapshots[0].passages.length = 0
  expect(() => parseRecord('programme', copy.programme)).toThrow(/evidenceIds/)
  expect(() => parseRecord('snapshot', copy.snapshots[0])).toThrow(/passages/)
  expect(bundle).toEqual(original)
  expect(makeBundle(slug)).toEqual(original)
})

it('covers every hierarchy with no preference and each supported format', () => {
  const keys = new Set(expectedEntries.map(entry => entry.slug + entry.query))
  expect(keys.size).toBe(15)
  for (const slug of ['bwl', 'psychologie'] as const) {
    for (const hierarchy of ['balanced', 'conversion', 'exploration']) {
      const rows = expectedEntries.filter(row => row.slug === slug && row.hierarchy === hierarchy)
      expect(rows.map(row => row.format)).toEqual([null, ...makeBundle(slug).programme.offerings.map(o => o.format)])
    }
  }
})

it('writes deterministic isolated inputs and refuses to overwrite a populated directory', async () => {
  await expect(writeFixtures(resolve('pages'))).rejects.toThrow(/outside/)
  await expect(writeFixtures(resolve('data/programmes'))).rejects.toThrow(/outside/)
  const parent = await mkdtemp(join(tmpdir(), 'examples-'))
  try {
    const first = await mkdtemp(join(parent, 'first-'))
    const second = await mkdtemp(join(parent, 'second-'))
    const bundles = await writeFixtures(first)
    expect(await writeFixtures(second)).toEqual(bundles)
    await expect(writeFixtures(first)).rejects.toThrow(/empty/)
    const read = async (path: string) => JSON.parse(await readFile(join(first, path), 'utf8'))
    for (const name of ['sources', 'assets'] as const)
      expect(await read('data/' + name + '/catalogue.json')).toEqual(bundles.map(b => b[name]).flat())
    for (const bundle of bundles) {
      for (const name of ['programme', 'evidence', 'destinations'] as const)
        expect(await read(`data/programmes/${bundle.programme.slug}/${name}.json`)).toEqual(bundle[name])
      for (const snapshot of bundle.snapshots) expect(await read(snapshot.snapshotPath)).toEqual(snapshot)
      for (const asset of bundle.assets) expect(await readFile(join(first, asset.path), 'utf8')).toContain('<svg')
    }
    for (const file of await readdir(first, { recursive: true, withFileTypes: true })) {
      if (!file.isFile()) continue
      const path = join(file.parentPath, file.name)
      expect(await readFile(path)).toEqual(await readFile(path.replace(first, second)))
    }
  } finally {
    await rm(parent, { recursive: true, force: true })
  }
})
