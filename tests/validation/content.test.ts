import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { validateContent } from '../../src/validation/content.ts'
import { writeFixtures } from '../fixtures/index.ts'
import type { Bundle } from '../../src/data/schema.ts'

let root: string
let bwl: Bundle
let psychology: Bundle
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'proposal-'))
  ;[bwl, psychology] = await writeFixtures(root)
})
afterEach(async () => { await rm(root, { recursive: true }) })

const save = (path: string, value: unknown) => writeFile(join(root, path), JSON.stringify(value))
const programme = 'data/programmes/bwl/programme.json'

it('resolves both examples offline regardless of record order', async () => {
  bwl.programme.claims.reverse()
  await save(programme, bwl.programme)
  for (const fixture of [bwl, psychology]) {
    const { bundle, diagnostics } = await validateContent(root, fixture.programme.slug)
    expect(bundle).toEqual(fixture)
    expect(diagnostics.every(item => item.severity === 'review-required')).toBe(true)
  }
})

it.each(['excerpt', 'sourceId', 'location', 'retrievedAt', 'snapshotPath'] as const)(
  'blocks an essential mismatch in %s independently', async key => {
    bwl.evidence[0][key] = key === 'sourceId' ? bwl.sources[1].id : 'missing'
    await save('data/programmes/bwl/evidence.json', bwl.evidence)
    expect((await validateContent(root, 'bwl')).bundle).toBeNull()
    expect((await validateContent(root, 'psychologie')).bundle).toEqual(psychology)
  })

it('rejects duplicate IDs, conflicting durations and wrong qualifiers', async () => {
  const duration = bwl.programme.claims.find(item => item.field === 'duration')!
  const other = structuredClone(duration)
  bwl.programme.claims.push(other)
  await save(programme, bwl.programme)
  expect((await validateContent(root, 'bwl')).diagnostics).toContainEqual(expect.objectContaining({ rule: 'content.duplicate' }))
  other.id += '-alternative'
  Object.assign(other.fact, { value: 8 })
  await save(programme, bwl.programme)
  const result = await validateContent(root, 'bwl')
  expect(result.bundle).toBeNull()
  expect(result.diagnostics.some(item => item.reason.includes('Conflicting'))).toBe(true)
  Object.assign(other.fact, { qualifier: 'almost' })
  await save(programme, bwl.programme)
  expect((await validateContent(root, 'bwl')).diagnostics.some(item => item.reason.includes('qualifier'))).toBe(true)
})

it('rejects navigation as offering support', async () => {
  const snapshot = bwl.snapshots[1]
  snapshot.passages[0].kind = 'navigation'
  await save(snapshot.snapshotPath, snapshot)
  expect((await validateContent(root, 'bwl')).bundle).toBeNull()
})

it('omits unsupported campus copy and preserves proposal bytes', async () => {
  const claim = bwl.programme.claims.find(item => item.field === 'faq')!
  claim.field = 'campus'
  claim.evidenceIds = ['bwl-evidence-campus']
  bwl.programme.faq![0].text = 'Du studierst auf dem Campus.'
  await save(programme, bwl.programme)
  const { bundle, diagnostics } = await validateContent(root, 'bwl')
  expect(bundle).not.toBeNull()
  expect(bundle?.programme.faq).toBeUndefined()
  expect(diagnostics.some(item => item.field === 'faq' && item.severity === 'warning')).toBe(true)
  expect(await readFile(join(root, programme), 'utf8')).toBe(JSON.stringify(bwl.programme))
})

it('requires a supported qualification warning', async () => {
  for (const warning of [psychology.programme.name, undefined]) {
    await save('data/programmes/psychologie/programme.json', { ...psychology.programme, warning })
    const result = await validateContent(root, 'psychologie')
    expect(result.bundle).toBeNull()
    expect(result.diagnostics.some(item => item.rule === 'content.required-warning')).toBe(true)
  }
})

it('drops an unlicensed asset and requires a local replacement', async () => {
  const image = bwl.assets[0]
  const replacement = { ...image, id: image.id + '-other' }
  bwl.programme.assetIds.push(replacement.id)
  await save(programme, bwl.programme)
  await save('data/assets/catalogue.json', [{ ...image, rights: undefined }, replacement, ...psychology.assets])
  expect((await validateContent(root, 'bwl')).bundle?.assets).toEqual([replacement])
  await rm(join(root, replacement.path))
  expect((await validateContent(root, 'bwl')).bundle).toBeNull()
  expect((await validateContent(root, 'psychologie')).bundle).toEqual(psychology)
})

it('removes a cross-format application reference and blocks a cross-format claim', async () => {
  const [virtual, dual] = bwl.programme.offerings
  virtual.applicationDestinationId = dual.applicationDestinationId
  await save(programme, bwl.programme)
  const { bundle } = await validateContent(root, 'bwl')
  expect(bundle).not.toBeNull()
  expect(bundle?.programme.offerings[0].applicationDestinationId).toBeUndefined()
  virtual.duration = dual.duration
  await save(programme, bwl.programme)
  expect((await validateContent(root, 'bwl')).bundle).toBeNull()
})

it.each(['name', 'degree', 'intro', 'overview', 'curriculum', 'careers', 'admission', 'contact'] as const)(
  'requires primary support for %s even with a valid unrelated citation', async field => {
    const item = bwl.programme[field]
    const statement = Array.isArray(item) ? item[0] : item
    const other = field === 'name' ? bwl.programme.degree : bwl.programme.name
    bwl.programme.claims = bwl.programme.claims.filter(claim => !statement.claimIds.includes(claim.id))
    statement.claimIds = other.claimIds
    await save(programme, bwl.programme)
    const result = await validateContent(root, 'bwl')
    expect(result.bundle).toBeNull()
    expect(result.diagnostics).toContainEqual(expect.objectContaining({ field, severity: 'error' }))
  })

it('keeps supplemental citations alongside primary claims and checks admission additions', async () => {
  const dual = bwl.programme.offerings[1]
  bwl.programme.degree.claimIds.unshift(...bwl.programme.name.claimIds)
  dual.tuition.claimIds.push(...dual.admissionAdditions[0].claimIds)
  await save(programme, bwl.programme)
  expect((await validateContent(root, 'bwl')).bundle).toEqual(bwl)
  dual.admissionAdditions[0].claimIds = dual.duration.claimIds
  await save(programme, bwl.programme)
  expect((await validateContent(root, 'bwl')).bundle).toBeNull()
})
